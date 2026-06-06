const express = require('express');
const router = express.Router();
const {
  createStudyPlan,
  getStudyPlans,
  addTask,
  toggleTask,
  logStudyHours,
  deleteStudyPlan,
} = require('../controllers/studyPlanController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createStudyPlan);
router.get('/', protect, getStudyPlans);
router.post('/:planId/tasks', protect, addTask);
router.put('/:planId/tasks/:taskId/toggle', protect, toggleTask);
router.put('/:planId/tasks/:taskId/hours', protect, logStudyHours);
router.delete('/:id', protect, deleteStudyPlan);

module.exports = router;
