const fs = require('fs');
const Note = require('../models/Note');
const { extractTextFromFile } = require('../utils/textExtractor');

// @desc    Upload & process a new note
// @route   POST /api/notes/upload
// @access  Private
const uploadNote = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const { title } = req.body;
    if (!title) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Please add a title for your note' });
    }

    const originalName = req.file.originalname;
    const filePath = req.file.path;
    const size = req.file.size;
    // Extract file type from extension
    const ext = originalName.split('.').pop().toLowerCase();
    const fileType = ext === 'pdf' ? 'pdf' : ext === 'docx' ? 'docx' : 'txt';

    // Extract text from the uploaded file
    let extractedText = '';
    try {
      extractedText = await extractTextFromFile(filePath, fileType);
      if (!extractedText || extractedText.trim() === '') {
        throw new Error('Extracted text is empty');
      }
    } catch (extractionError) {
      // Clean up file if text extraction fails
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(422).json({
        success: false,
        message: `Could not parse text from file. Please check if it contains readable text: ${extractionError.message}`,
      });
    }

    // Create Note entry in DB
    const note = await Note.create({
      title,
      originalName,
      filePath,
      fileType,
      extractedText,
      size,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Note uploaded and processed successfully!',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notes for authenticated user
// @route   GET /api/notes
// @access  Private
const getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single note details
// @route   GET /api/notes/:id
// @access  Private
const getNoteDetails = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Delete file from disk
    if (fs.existsSync(note.filePath)) {
      fs.unlinkSync(note.filePath);
    }

    // Delete from DB using deleteOne
    await Note.deleteOne({ _id: note._id });

    res.json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadNote,
  getAllNotes,
  getNoteDetails,
  deleteNote,
};
