const StudyPlan = require('../models/StudyPlan');

// @desc    Create a new study plan
// @route   POST /api/study-plans
// @access  Private
const createStudyPlan = async (req, res, next) => {
  try {
    const { title, startDate, endDate, weeklyGoalHours } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Please add a study plan title' });
    }

    const plan = await StudyPlan.create({
      user: req.user._id,
      title,
      startDate: startDate || Date.now(),
      endDate: endDate || null,
      weeklyGoalHours: weeklyGoalHours || 10,
      tasks: [],
    });

    res.status(201).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all study plans for user
// @route   GET /api/study-plans
// @access  Private
const getStudyPlans = async (req, res, next) => {
  try {
    const plans = await StudyPlan.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a task to study plan
// @route   POST /api/study-plans/:planId/tasks
// @access  Private
const addTask = async (req, res, next) => {
  try {
    const { title, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Please add a task title' });
    }

    const plan = await StudyPlan.findOne({ _id: req.params.planId, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Study plan not found' });
    }

    plan.tasks.push({
      title,
      dueDate: dueDate || null,
      completed: false,
      studyHours: 0,
    });

    await plan.save();

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle task completion status
// @route   PUT /api/study-plans/:planId/tasks/:taskId/toggle
// @access  Private
const toggleTask = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.planId, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Study plan not found' });
    }

    const task = plan.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.completed = !task.completed;
    await plan.save();

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log study hours on a task
// @route   PUT /api/study-plans/:planId/tasks/:taskId/hours
// @access  Private
const logStudyHours = async (req, res, next) => {
  try {
    const { hours } = req.body;
    if (hours === undefined || isNaN(hours)) {
      return res.status(400).json({ success: false, message: 'Please provide valid hours' });
    }

    const plan = await StudyPlan.findOne({ _id: req.params.planId, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Study plan not found' });
    }

    const task = plan.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.studyHours += parseFloat(hours);
    await plan.save();

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a study plan
// @route   DELETE /api/study-plans/:id
// @access  Private
const deleteStudyPlan = async (req, res, next) => {
  try {
    const result = await StudyPlan.deleteOne({ _id: req.params.id, user: req.user._id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Study plan not found' });
    }

    res.json({
      success: true,
      message: 'Study plan deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudyPlan,
  getStudyPlans,
  addTask,
  toggleTask,
  logStudyHours,
  deleteStudyPlan,
};
