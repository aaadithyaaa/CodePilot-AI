const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Project = require('../models/Project');
const fs = require('fs');
const { DEFAULT_SETTINGS, resolveSettingsPatch } = require('../utils/settings');

function cleanupProjectFiles(projects) {
  projects.forEach((project) => {
    if (project.reportPdfPath && fs.existsSync(project.reportPdfPath)) {
      fs.unlinkSync(project.reportPdfPath);
    }
  });
}

// Get profile
router.get('/profile', protect, async (req, res) => {
  res.json({ user: req.user.toSafeObject ? req.user.toSafeObject() : req.user });
});

// Update profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
});

// Update settings
router.put('/settings', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const patch = resolveSettingsPatch(req.body);

    if (!Object.keys(patch).length) {
      return res.json({ user: user.toSafeObject() });
    }

    user.settings = {
      ...DEFAULT_SETTINGS,
      ...(user.settings || {}),
      ...patch,
    };

    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
});

// Change password
router.put('/password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

router.get('/export', protect, async (req, res, next) => {
  try {
    const projects = await Project.find({ user: req.user._id }).select('-folderStructure');
    res.json({
      user: req.user.toSafeObject ? req.user.toSafeObject() : req.user,
      projects,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/account', protect, async (req, res, next) => {
  try {
    const projects = await Project.find({ user: req.user._id });
    cleanupProjectFiles(projects);
    await Project.deleteMany({ user: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
