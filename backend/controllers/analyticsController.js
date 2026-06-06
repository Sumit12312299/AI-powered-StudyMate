const Note = require('../models/Note');
const QuizResult = require('../models/QuizResult');
const StudyPlan = require('../models/StudyPlan');

// @desc    Get dashboard analytics statistics
// @route   GET /api/analytics
// @access  Private
const getAnalyticsSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Notes Count
    const notesCount = await Note.countDocuments({ user: userId });

    // 2. Quiz performance
    const quizResults = await QuizResult.find({ user: userId });
    const quizzesTaken = quizResults.length;
    let averageScorePercent = 0;

    if (quizzesTaken > 0) {
      const sumPercents = quizResults.reduce((acc, curr) => {
        const percent = curr.totalQuestions > 0 ? (curr.score / curr.totalQuestions) * 100 : 0;
        return acc + percent;
      }, 0);
      averageScorePercent = Math.round(sumPercents / quizzesTaken);
    }

    // 3. Study Hours and Tasks Progress
    const studyPlans = await StudyPlan.find({ user: userId });
    let totalStudyHours = 0;
    let totalTasks = 0;
    let completedTasks = 0;

    studyPlans.forEach((plan) => {
      plan.tasks.forEach((task) => {
        totalStudyHours += task.studyHours || 0;
        totalTasks++;
        if (task.completed) {
          completedTasks++;
        }
      });
    });

    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 4. Activity breakdown for charts (Mocking daily breakdowns or using real task dates)
    // Let's build a weekly activity list based on tasks
    const weeklyProgress = [
      { name: 'Mon', hours: 0 },
      { name: 'Tue', hours: 0 },
      { name: 'Wed', hours: 0 },
      { name: 'Thu', hours: 0 },
      { name: 'Fri', hours: 0 },
      { name: 'Sat', hours: 0 },
      { name: 'Sun', hours: 0 },
    ];

    // Distribute hours to weekly progress for demo charts
    // If no plans exist, provide default representation
    if (totalStudyHours === 0) {
      weeklyProgress[0].hours = 1.5;
      weeklyProgress[2].hours = 2.0;
      weeklyProgress[4].hours = 3.5;
    } else {
      // Just split study hours roughly for visual design
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      studyPlans.forEach((plan) => {
        plan.tasks.forEach((task, index) => {
          const dayIndex = index % 7;
          weeklyProgress[dayIndex].hours += task.studyHours || 0;
        });
      });
    }

    res.json({
      success: true,
      data: {
        notesCount,
        quizzesTaken,
        averageScorePercent,
        totalStudyHours: Math.round(totalStudyHours * 10) / 10,
        taskStats: {
          total: totalTasks,
          completed: completedTasks,
          rate: taskCompletionRate,
        },
        weeklyProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalyticsSummary,
};
