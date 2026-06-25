const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const startSubmission = async (req, res, next) => {
  try {
    const { examId } = req.body;
    const studentId = req.user.id;
    const now = new Date();

    // Verify assignment
    const assignment = await prisma.examAssignment.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!assignment) {
      return res.status(403).json({ error: 'You are not assigned to this exam.' });
    }

    // Get exam
    const exam = await prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });
    if (exam.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'This exam is not available.' });
    }
    if (now < exam.startTime) {
      return res.status(400).json({ error: 'This exam has not started yet.', startsAt: exam.startTime });
    }
    if (now > exam.endTime) {
      return res.status(400).json({ error: 'This exam has ended.' });
    }

    // Check for existing submission
    const existing = await prisma.submission.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });

    if (existing) {
      if (existing.status === 'SUBMITTED') {
        return res.status(400).json({ error: 'You have already submitted this exam.' });
      }
      // Resume existing in-progress submission
      const exam = await prisma.exam.findUnique({
        where: { id: examId },
        include: {
          questions: {
            orderBy: { orderIndex: 'asc' },
            include: { options: { select: { id: true, optionText: true, optionLabel: true } } },
          },
        },
      });
      const answers = await prisma.answer.findMany({
        where: { submissionId: existing.id },
      });
      return res.json({ submission: existing, exam, answers, resumed: true });
    }

    // Get student's extra time
    const profile = req.user.studentProfile;
    const extraMins = profile ? Math.floor(exam.durationMins * (profile.extraTimePercent / 100)) : 0;

    const submission = await prisma.submission.create({
      data: {
        examId,
        studentId,
        extraTimeGiven: extraMins,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });

    // Log exam start proctoring event
    await prisma.proctoringLog.create({
      data: {
        submissionId: submission.id,
        studentId,
        eventType: 'EXAM_START',
        description: `Exam started from IP: ${req.ip}`,
        severity: 1,
      },
    });

    const fullExam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: { options: { select: { id: true, optionText: true, optionLabel: true } } },
        },
      },
    });

    res.status(201).json({ submission, exam: fullExam, answers: [], resumed: false });
  } catch (err) {
    next(err);
  }
};

const saveAnswer = async (req, res, next) => {
  try {
    const { id: submissionId } = req.params;
    const { questionId, answerText, selectedOption, inputMethod } = req.body;
    const studentId = req.user.id;

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return res.status(404).json({ error: 'Submission not found.' });
    if (submission.studentId !== studentId) return res.status(403).json({ error: 'Permission denied.' });
    if (submission.status === 'SUBMITTED') return res.status(400).json({ error: 'Exam already submitted.' });

    // Check time hasn't expired
    const exam = await prisma.exam.findUnique({ where: { id: submission.examId } });
    const allowedEndTime = new Date(
      submission.startedAt.getTime() +
      (exam.durationMins + submission.extraTimeGiven) * 60 * 1000
    );
    if (new Date() > allowedEndTime) {
      // Auto-submit
      await autoSubmit(submissionId, studentId);
      return res.status(400).json({ error: 'Time expired. Your exam has been auto-submitted.' });
    }

    const answer = await prisma.answer.upsert({
      where: { submissionId_questionId: { submissionId, questionId } },
      update: { answerText, selectedOption, inputMethod, updatedAt: new Date() },
      create: { submissionId, questionId, answerText, selectedOption, inputMethod },
    });

    res.json({ message: 'Answer saved.', answer });
  } catch (err) {
    next(err);
  }
};

const autoSubmit = async (submissionId, studentId) => {
  await gradeAndSubmit(submissionId, studentId);
};

const submitExam = async (req, res, next) => {
  try {
    const { id: submissionId } = req.params;
    const studentId = req.user.id;

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return res.status(404).json({ error: 'Submission not found.' });
    if (submission.studentId !== studentId) return res.status(403).json({ error: 'Permission denied.' });
    if (submission.status === 'SUBMITTED') return res.status(400).json({ error: 'Exam already submitted.' });

    await gradeAndSubmit(submissionId, studentId);

    const updated = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { result: true },
    });

    res.json({ message: 'Exam submitted successfully.', submission: updated });
  } catch (err) {
    next(err);
  }
};

const gradeAndSubmit = async (submissionId, studentId) => {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      answers: true,
      exam: { include: { questions: { include: { options: true } } } },
    },
  });

  let autoScore = 0;

  // Auto-grade MCQ answers
  for (const answer of submission.answers) {
    const question = submission.exam.questions.find(q => q.id === answer.questionId);
    if (!question) continue;

    if (question.questionType === 'MCQ' && answer.selectedOption) {
      const correctOption = question.options.find(o => o.isCorrect);
      const isCorrect = correctOption && correctOption.id === answer.selectedOption;
      await prisma.answer.update({
        where: { id: answer.id },
        data: { isCorrect, marksAwarded: isCorrect ? question.marks : 0 },
      });
      if (isCorrect) autoScore += question.marks;
    }
  }

  // Mark submission as submitted
  await prisma.submission.update({
    where: { id: submissionId },
    data: { status: 'SUBMITTED', submittedAt: new Date(), totalScore: autoScore },
  });

  // Log submission event
  await prisma.proctoringLog.create({
    data: {
      submissionId,
      studentId,
      eventType: 'EXAM_SUBMIT',
      description: 'Exam submitted',
      severity: 1,
    },
  });
};

const getSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        answers: { include: { question: { include: { options: true } } } },
        exam: { select: { title: true, totalMarks: true, passingMarks: true } },
        result: true,
      },
    });

    if (!submission) return res.status(404).json({ error: 'Submission not found.' });

    // Students can only see their own submissions
    if (req.user.role === 'STUDENT' && submission.studentId !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    res.json({ submission });
  } catch (err) {
    next(err);
  }
};

const getExamSubmissions = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const exam = await prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    if (exam.createdById !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const submissions = await prisma.submission.findMany({
      where: { examId },
      include: {
        student: { select: { fullName: true, email: true } },
        result: true,
        _count: { select: { answers: true, proctoringLogs: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });

    res.json({ submissions });
  } catch (err) {
    next(err);
  }
};

module.exports = { startSubmission, saveAnswer, submitExam, getSubmission, getExamSubmissions };
