const express = require('express');
const router = express.Router();
const { generateSummary, getSummaryByNote } = require('../controllers/summaryController');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateSummary);
router.get('/note/:noteId', protect, getSummaryByNote);

module.exports = router;
