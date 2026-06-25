const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getMyExams = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const now = new Date();

    const assignments = await prisma.examAssignment.findMany({
      where: { studentId },
      include: {
        exam: {
          include: {
            createdBy: { select: { fullName: true } },
            _count: { select: { questions: true } },
          },
        },
      },
    });

    // Get existing submissions for this student
    const submissions = await prisma.submission.findMany({
      where: { studentId },
      select: { examId: true, status: true, submittedAt: true, totalScore: true },
    });

    const submissionMap = {};
    submissions.forEach(s => { submissionMap[s.examId] = s; });

    const exams = assignments.map(a => {
      const exam = a.exam;
      const submission = submissionMap[exam.id];
      let examStatus = 'upcoming';

      if (now < exam.startTime) examStatus = 'upcoming';
      else if (now >= exam.startTime && now <= exam.endTime && exam.status === 'PUBLISHED') {
        examStatus = submission?.status === 'SUBMITTED' ? 'completed' : 'active';
      }
      else if (now > exam.endTime) examStatus = 'completed';

      return {
        ...exam,
        examStatus,
        submission: submission || null,
      };
    });

    res.json({ exams });
  } catch (err) {
    next(err);
  }
};

const getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await prisma.submission.findMany({
      where: { studentId: req.user.id },
      include: {
        exam: { select: { title: true, totalMarks: true } },
        result: true,
      },
      orderBy: { startedAt: 'desc' },
    });

    res.json({ submissions });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyExams, getMySubmissions };
