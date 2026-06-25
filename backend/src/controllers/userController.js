const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const getMe = async (req, res) => {
  res.json({ user: req.user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { fullName } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { fullName },
      select: { id: true, email: true, fullName: true, role: true },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const updateAccessibilityProfile = async (req, res, next) => {
  try {
    const {
      disabilityType, preferredInput, extraTimePercent,
      ttsEnabled, sttEnabled, highContrast, fontSize,
      autoReadQuestions, institution, studentId,
    } = req.body;

    const profile = await prisma.studentProfile.upsert({
      where: { userId: req.user.id },
      update: {
        disabilityType, preferredInput, extraTimePercent,
        ttsEnabled, sttEnabled, highContrast,
        fontSize: fontSize ? parseInt(fontSize) : undefined,
        autoReadQuestions, institution, studentId,
      },
      create: {
        userId: req.user.id,
        disabilityType: disabilityType || 'NONE',
        preferredInput: preferredInput || 'KEYBOARD',
        extraTimePercent: extraTimePercent || 0,
        ttsEnabled: ttsEnabled || false,
        sttEnabled: sttEnabled || false,
        highContrast: highContrast || false,
        fontSize: fontSize || 16,
        autoReadQuestions: autoReadQuestions || false,
        institution,
        studentId,
      },
    });

    res.json({ message: 'Accessibility profile updated.', profile });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });

    // Invalidate all refresh tokens
    await prisma.refreshToken.deleteMany({ where: { userId: req.user.id } });

    res.json({ message: 'Password changed. Please log in again.' });
  } catch (err) {
    next(err);
  }
};

// Admin only
const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const users = await prisma.user.findMany({
      where: role ? { role } : {},
      select: {
        id: true, email: true, fullName: true, role: true,
        isActive: true, createdAt: true, studentProfile: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

const toggleUserActive = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    });

    res.json({ message: `User ${updated.isActive ? 'activated' : 'deactivated'}.`, isActive: updated.isActive });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateProfile, updateAccessibilityProfile, changePassword, getAllUsers, toggleUserActive };
