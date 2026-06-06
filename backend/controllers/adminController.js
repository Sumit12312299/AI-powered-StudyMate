const User = require('../models/User');
const Note = require('../models/Note');
const Quiz = require('../models/Quiz');
const Summary = require('../models/Summary');
const StudyPlan = require('../models/StudyPlan');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user and their resources
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Cascade delete user's data
    await Note.deleteMany({ user: userId });
    await Quiz.deleteMany({ user: userId });
    await Summary.deleteMany({ user: userId });
    await StudyPlan.deleteMany({ user: userId });
    await User.deleteOne({ _id: userId });

    res.json({ success: true, message: 'User and all associated data deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all uploaded notes system-wide
// @route   GET /api/admin/notes
// @access  Private/Admin
const getAllDocuments = async (req, res, next) => {
  try {
    const notes = await Note.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system status & stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getSystemStats = async (req, res, next) => {
  try {
    const usersCount = await User.countDocuments({});
    const notesCount = await Note.countDocuments({});
    const quizzesCount = await Quiz.countDocuments({});
    const summariesCount = await Summary.countDocuments({});
    const plansCount = await StudyPlan.countDocuments({});

    res.json({
      success: true,
      data: {
        users: usersCount,
        notes: notesCount,
        quizzes: quizzesCount,
        summaries: summariesCount,
        studyPlans: plansCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  deleteUser,
  getAllDocuments,
  getSystemStats,
};
