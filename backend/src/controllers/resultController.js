const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getExamResults = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const exam = await prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    if (req.user.role === 'TEACHER' && exam.createdById !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const submissions = await prisma.submission.findMany({
      where: { examId, status: 'SUBMITTED' },
      include: {
        student: { select: { fullName: true, email: true, studentProfile: true } },
        result: true,
        answers: {
          include: { question: { select: { questionType: true, marks: true } } },
        },
      },
    });

    res.json({ exam, submissions });
  } catch (err) {
    next(err);
  }
};

const markAnswer = async (req, res, next) => {
  try {
    const { answerId } = req.params;
    const { marksAwarded, teacherComment } = req.body;

    const answer = await prisma.answer.findUnique({
      where: { id: answerId },
      include: {
        question: true,
        submission: { include: { exam: true } },
      },
    });

    if (!answer) return res.status(404).json({ error: 'Answer not found.' });

    // Verify teacher owns this exam
    if (req.user.role === 'TEACHER' && answer.submission.exam.createdById !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    if (marksAwarded > answer.question.marks) {
      return res.status(400).json({ error: `Cannot award more than ${answer.question.marks} marks for this question.` });
    }
    if (marksAwarded < 0) {
      return res.status(400).json({ error: 'Marks cannot be negative.' });
    }

    await prisma.answer.update({
      where: { id: answerId },
      data: {
        marksAwarded: parseInt(marksAwarded),
        teacherComment,
        isCorrect: marksAwarded > 0,
      },
    });

    // Recalculate total score for submission
    const allAnswers = await prisma.answer.findMany({
      where: { submissionId: answer.submissionId },
    });
    const totalScore = allAnswers.reduce((sum, a) => sum + (a.marksAwarded || 0), 0);

    await prisma.submission.update({
      where: { id: answer.submissionId },
      data: { totalScore },
    });

    // Create or update result
    const exam = answer.submission.exam;
    const percentage = (totalScore / exam.totalMarks) * 100;
    await prisma.result.upsert({
      where: { submissionId: answer.submissionId },
      update: {
        totalScore,
        percentage,
        isPassed: percentage >= (exam.passingMarks / exam.totalMarks) * 100,
        gradedById: req.user.id,
        gradedAt: new Date(),
      },
      create: {
        submissionId: answer.submissionId,
        totalScore,
        totalMarks: exam.totalMarks,
        percentage,
        isPassed: percentage >= (exam.passingMarks / exam.totalMarks) * 100,
        gradedById: req.user.id,
      },
    });

    res.json({ message: 'Answer marked.', totalScore });
  } catch (err) {
    next(err);
  }
};

const exportResults = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        submissions: {
          where: { status: 'SUBMITTED' },
          include: {
            student: { select: { fullName: true, email: true } },
            result: true,
          },
        },
      },
    });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    // Build CSV
    const header = 'Student Name,Email,Score,Total Marks,Percentage,Passed,Submitted At\n';
    const rows = exam.submissions.map(s => {
      const r = s.result;
      return [
        `"${s.student.fullName}"`,
        s.student.email,
        r ? r.totalScore : s.totalScore || 0,
        exam.totalMarks,
        r ? r.percentage.toFixed(1) + '%' : 'N/A',
        r ? (r.isPassed ? 'Yes' : 'No') : 'Not graded',
        s.submittedAt ? s.submittedAt.toISOString() : 'N/A',
      ].join(',');
    }).join('\n');

    const csv = header + rows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="results_${examId}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = { getExamResults, markAnswer, exportResults };
