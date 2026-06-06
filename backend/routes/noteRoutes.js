const express = require('express');
const router = express.Router();
const {
  uploadNote,
  getAllNotes,
  getNoteDetails,
  deleteNote,
} = require('../controllers/noteController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', protect, upload.single('file'), uploadNote);
router.get('/', protect, getAllNotes);
router.get('/:id', protect, getNoteDetails);
router.delete('/:id', protect, deleteNote);

module.exports = router;
