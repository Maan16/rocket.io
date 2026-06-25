const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const logEvent = async (req, res, next) => {
  try {
    const { submissionId, eventType, description, snapshotData, severity = 1 } = req.body;
    const studentId = req.user.id;

    // Verify submission belongs to student
    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return res.status(404).json({ error: 'Submission not found.' });
    if (submission.studentId !== studentId) return res.status(403).json({ error: 'Permission denied.' });
    if (submission.status === 'SUBMITTED') {
      // Still log final events but don't error
      return res.json({ message: 'Exam already submitted.' });
    }

    // Validate snapshot size (max 2MB base64)
    if (snapshotData && snapshotData.length > 2 * 1024 * 1024 * 1.37) {
      return res.status(400).json({ error: 'Snapshot too large.' });
    }

    const log = await prisma.proctoringLog.create({
      data: {
        submissionId,
        studentId,
        eventType,
        description,
        snapshotUrl: snapshotData || null,
        severity: parseInt(severity),
      },
    });

    res.status(201).json({ message: 'Event logged.', logId: log.id });
  } catch (err) {
    next(err);
  }
};

const getLogs = async (req, res, next) => {
  try {
    const { submissionId } = req.params;

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return res.status(404).json({ error: 'Submission not found.' });

    // Only admins, teachers (who own the exam), and proctors can see logs
    if (req.user.role === 'STUDENT') {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    if (req.user.role === 'TEACHER') {
      const exam = await prisma.exam.findUnique({ where: { id: submission.examId } });
      if (exam.createdById !== req.user.id) {
        return res.status(403).json({ error: 'Permission denied.' });
      }
    }

    const logs = await prisma.proctoringLog.findMany({
      where: { submissionId },
      orderBy: { timestamp: 'asc' },
      // Don't return snapshot data in list view for performance
      select: {
        id: true,
        eventType: true,
        description: true,
        timestamp: true,
        severity: true,
        // Exclude snapshotUrl from list
      },
    });

    // Separate snapshot count
    const snapshotCount = await prisma.proctoringLog.count({
      where: { submissionId, snapshotUrl: { not: null } },
    });

    res.json({ logs, snapshotCount });
  } catch (err) {
    next(err);
  }
};

const getSnapshot = async (req, res, next) => {
  try {
    const { logId } = req.params;

    if (req.user.role === 'STUDENT') {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const log = await prisma.proctoringLog.findUnique({ where: { id: logId } });
    if (!log) return res.status(404).json({ error: 'Log not found.' });

    res.json({ snapshot: log.snapshotUrl });
  } catch (err) {
    next(err);
  }
};

module.exports = { logEvent, getLogs, getSnapshot };
