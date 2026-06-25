const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  const teacherPassword = await bcrypt.hash('Teacher@1234', 12);
  const studentPassword = await bcrypt.hash('Student@1234', 12);

  // Create admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@examplatform.pk' },
    update: {},
    create: {
      email: 'admin@examplatform.pk',
      password: adminPassword,
      fullName: 'System Administrator',
      role: 'ADMIN',
    },
  });

  // Create teacher
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@examplatform.pk' },
    update: {},
    create: {
      email: 'teacher@examplatform.pk',
      password: teacherPassword,
      fullName: 'Dr. Ayesha Khan',
      role: 'TEACHER',
    },
  });

  // Create student (blind)
  const student1 = await prisma.user.upsert({
    where: { email: 'student.blind@examplatform.pk' },
    update: {},
    create: {
      email: 'student.blind@examplatform.pk',
      password: studentPassword,
      fullName: 'Ahmed Ali',
      role: 'STUDENT',
      studentProfile: {
        create: {
          disabilityType: 'BLIND',
          preferredInput: 'VOICE',
          extraTimePercent: 25,
          ttsEnabled: true,
          sttEnabled: true,
          highContrast: false,
          fontSize: 18,
          autoReadQuestions: true,
          institution: 'University of Karachi',
          studentId: 'UOK-2024-001',
        },
      },
    },
  });

  // Create student (amputee)
  const student2 = await prisma.user.upsert({
    where: { email: 'student.amputee@examplatform.pk' },
    update: {},
    create: {
      email: 'student.amputee@examplatform.pk',
      password: studentPassword,
      fullName: 'Fatima Zahra',
      role: 'STUDENT',
      studentProfile: {
        create: {
          disabilityType: 'AMPUTEE',
          preferredInput: 'VOICE',
          extraTimePercent: 25,
          ttsEnabled: false,
          sttEnabled: true,
          highContrast: false,
          fontSize: 16,
          autoReadQuestions: false,
          institution: 'University of Punjab',
          studentId: 'UOP-2024-002',
        },
      },
    },
  });

  // Create a sample exam
  const exam = await prisma.exam.create({
    data: {
      title: 'Introduction to Computer Science',
      description: 'Mid-term examination for CS101',
      instructions: 'Read all questions carefully. For voice input, speak clearly. You have 60 minutes.',
      durationMins: 60,
      startTime: new Date(Date.now() + 60 * 60 * 1000), // starts in 1 hour
      endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // ends in 3 days
      status: 'PUBLISHED',
      totalMarks: 10,
      passingMarks: 5,
      createdById: teacher.id,
      questions: {
        create: [
          {
            questionText: 'What does CPU stand for?',
            questionType: 'MCQ',
            marks: 2,
            orderIndex: 0,
            audioHint: 'Think about the main processing unit of a computer.',
            options: {
              create: [
                { optionText: 'Central Processing Unit', optionLabel: 'A', isCorrect: true },
                { optionText: 'Computer Personal Unit', optionLabel: 'B', isCorrect: false },
                { optionText: 'Central Program Utility', optionLabel: 'C', isCorrect: false },
                { optionText: 'Core Processing Unit', optionLabel: 'D', isCorrect: false },
              ],
            },
          },
          {
            questionText: 'What is the full form of RAM?',
            questionType: 'MCQ',
            marks: 2,
            orderIndex: 1,
            options: {
              create: [
                { optionText: 'Random Access Memory', optionLabel: 'A', isCorrect: true },
                { optionText: 'Read Access Memory', optionLabel: 'B', isCorrect: false },
                { optionText: 'Random Application Memory', optionLabel: 'C', isCorrect: false },
                { optionText: 'Real-time Access Memory', optionLabel: 'D', isCorrect: false },
              ],
            },
          },
          {
            questionText: 'What is the internet in simple words?',
            questionType: 'SHORT_ANSWER',
            marks: 3,
            orderIndex: 2,
          },
          {
            questionText: 'Explain the importance of computers in education. Give at least two examples.',
            questionType: 'LONG_ANSWER',
            marks: 3,
            orderIndex: 3,
          },
        ],
      },
    },
  });

  // Assign exam to students
  await prisma.examAssignment.createMany({
    data: [
      { examId: exam.id, studentId: student1.id, assignedBy: teacher.id },
      { examId: exam.id, studentId: student2.id, assignedBy: teacher.id },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed!');
  console.log('Login credentials:');
  console.log('  Admin: admin@examplatform.pk / Admin@1234');
  console.log('  Teacher: teacher@examplatform.pk / Teacher@1234');
  console.log('  Student (blind): student.blind@examplatform.pk / Student@1234');
  console.log('  Student (amputee): student.amputee@examplatform.pk / Student@1234');
}

main().catch(console.error).finally(() => prisma.$disconnect());
