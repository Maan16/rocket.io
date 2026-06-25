const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createExam = async (req, res, next) => {
  try {
    const {
      title, description, instructions, durationMins,
      startTime, endTime, passingMarks, questions = []
    } = req.body;

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.status(400).json({ error: 'End time must be after start time.' });
    }
    if (start <= new Date()) {
      return res.status(400).json({ error: 'Start time must be in the future.' });
    }

    // Calculate total marks from questions
    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const exam = await prisma.exam.create({
      data: {
        title,
        description,
        instructions,
        durationMins: parseInt(durationMins),
        startTime: start,
        endTime: end,
        totalMarks,
        passingMarks: passingMarks || Math.floor(totalMarks * 0.5),
        createdById: req.user.id,
        questions: {
          create: questions.map((q, index) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            marks: q.marks || 1,
            orderIndex: index,
            audioHint: q.audioHint,
            options: q.questionType === 'MCQ' && q.options ? {
              create: q.options.map(opt => ({
                optionText: opt.optionText,
                optionLabel: opt.optionLabel,
                isCorrect: opt.isCorrect || false,
              })),
            } : undefined,
          })),
        },
      },
      include: { questions: { include: { options: true } } },
    });

    res.status(201).json({ message: 'Exam created successfully.', exam });
  } catch (err) {
    next(err);
  }
};

const getExams = async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = {};

    if (req.user.role === 'TEACHER') {
      where.createdById = req.user.id;
    }
    if (status) where.status = status;

    const exams = await prisma.exam.findMany({
      where,
      include: {
        createdBy: { select: { fullName: true, email: true } },
        _count: { select: { questions: true, submissions: true, assignments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ exams });
  } catch (err) {
    next(err);
  }
};

const getExamById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            options: {
              select: {
                id: true,
                optionText: true,
                optionLabel: true,
                // Only include isCorrect for teachers/admins
                ...(req.user.role !== 'STUDENT' && { isCorrect: true }),
              },
            },
          },
        },
        createdBy: { select: { fullName: true, email: true } },
      },
    });

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found.' });
    }

    // Students can only access exams assigned to them
    if (req.user.role === 'STUDENT') {
      const assignment = await prisma.examAssignment.findUnique({
        where: { examId_studentId: { examId: id, studentId: req.user.id } },
      });
      if (!assignment) {
        return res.status(403).json({ error: 'You are not assigned to this exam.' });
      }
    }

    res.json({ exam });
  } catch (err) {
    next(err);
  }
};

const updateExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await prisma.exam.findUnique({ where: { id } });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }
    if (exam.status !== 'DRAFT') {
      return res.status(400).json({ error: 'Only draft exams can be edited.' });
    }

    const updated = await prisma.exam.update({
      where: { id },
      data: {
        title: req.body.title,
        description: req.body.description,
        instructions: req.body.instructions,
        durationMins: req.body.durationMins,
        startTime: req.body.startTime ? new Date(req.body.startTime) : undefined,
        endTime: req.body.endTime ? new Date(req.body.endTime) : undefined,
        status: req.body.status,
        passingMarks: req.body.passingMarks,
      },
    });

    res.json({ message: 'Exam updated.', exam: updated });
  } catch (err) {
    next(err);
  }
};

const addQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionText, questionType, marks, audioHint, options = [] } = req.body;

    const exam = await prisma.exam.findUnique({
      where: { id },
      include: { _count: { select: { questions: true } } },
    });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const question = await prisma.question.create({
      data: {
        examId: id,
        questionText,
        questionType,
        marks: marks || 1,
        orderIndex: exam._count.questions,
        audioHint,
        options: questionType === 'MCQ' ? {
          create: options.map(opt => ({
            optionText: opt.optionText,
            optionLabel: opt.optionLabel,
            isCorrect: opt.isCorrect || false,
          })),
        } : undefined,
      },
      include: { options: true },
    });

    // Update total marks
    await prisma.exam.update({
      where: { id },
      data: { totalMarks: { increment: marks || 1 } },
    });

    res.status(201).json({ message: 'Question added.', question });
  } catch (err) {
    next(err);
  }
};

const assignExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentIds } = req.body;

    const exam = await prisma.exam.findUnique({ where: { id } });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    // Verify all students exist
    const students = await prisma.user.findMany({
      where: { id: { in: studentIds }, role: 'STUDENT' },
    });

    if (students.length !== studentIds.length) {
      return res.status(400).json({ error: 'One or more student IDs are invalid.' });
    }

    // Upsert assignments (avoid duplicates)
    const assignments = await Promise.all(
      studentIds.map(studentId =>
        prisma.examAssignment.upsert({
          where: { examId_studentId: { examId: id, studentId } },
          update: {},
          create: { examId: id, studentId, assignedBy: req.user.id },
        })
      )
    );

    res.json({ message: `Exam assigned to ${assignments.length} student(s).`, count: assignments.length });
  } catch (err) {
    next(err);
  }
};

const publishExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await prisma.exam.findUnique({
      where: { id },
      include: { _count: { select: { questions: true } } },
    });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }
    if (exam._count.questions === 0) {
      return res.status(400).json({ error: 'Cannot publish exam with no questions.' });
    }

    const updated = await prisma.exam.update({
      where: { id },
      data: { status: 'PUBLISHED' },
    });

    res.json({ message: 'Exam published successfully.', exam: updated });
  } catch (err) {
    next(err);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await prisma.exam.findUnique({ where: { id } });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }
    if (exam.status !== 'DRAFT') {
      return res.status(400).json({ error: 'Only draft exams can be deleted.' });
    }

    await prisma.exam.delete({ where: { id } });
    res.json({ message: 'Exam deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createExam, getExams, getExamById, updateExam, addQuestion, assignExam, publishExam, deleteExam };
