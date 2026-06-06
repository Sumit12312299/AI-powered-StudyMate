const express = require('express');
const router = express.Router();
const {
  generateQuiz,
  submitQuizAnswers,
  getQuizHistory,
  getQuizResultDetails,
} = require('../controllers/quizController');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateQuiz);
router.post('/submit', protect, submitQuizAnswers);
router.get('/history', protect, getQuizHistory);
router.get('/results/:id', protect, getQuizResultDetails);

module.exports = router;
