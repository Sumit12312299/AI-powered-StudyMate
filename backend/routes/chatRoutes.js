const express = require('express');
const router = express.Router();
const {
  askPDFQuestion,
  getChatSessions,
  getChatSessionDetails,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.post('/ask', protect, askPDFQuestion);
router.get('/sessions', protect, getChatSessions);
router.get('/sessions/:id', protect, getChatSessionDetails);

module.exports = router;
