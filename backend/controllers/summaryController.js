const Summary = require('../models/Summary');
const Note = require('../models/Note');
const { generateSummaryFromText } = require('../utils/gemini');

// @desc    Generate summary for a note
// @route   POST /api/summaries/generate
// @access  Private
const generateSummary = async (req, res, next) => {
  try {
    const { noteId } = req.body;

    if (!noteId) {
      return res.status(400).json({ success: false, message: 'Please provide a noteId' });
    }

    // Check if Note exists and belongs to user
    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Check if summary already exists
    let summary = await Summary.findOne({ note: noteId, user: req.user._id });
    if (summary) {
      return res.json({
        success: true,
        message: 'Retrieved existing summary',
        data: summary,
      });
    }

    // Generate summary using Gemini AI helper
    const aiResult = await generateSummaryFromText(note.extractedText);

    // Save summary in DB
    summary = await Summary.create({
      note: noteId,
      user: req.user._id,
      conciseSummary: aiResult.conciseSummary,
      detailedSummary: aiResult.detailedSummary,
      keywords: aiResult.keywords || [],
    });

    res.status(201).json({
      success: true,
      message: 'Summary generated successfully!',
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get summary for a note
// @route   GET /api/summaries/note/:noteId
// @access  Private
const getSummaryByNote = async (req, res, next) => {
  try {
    const summary = await Summary.findOne({ note: req.params.noteId, user: req.user._id });

    if (!summary) {
      return res.status(404).json({ success: false, message: 'Summary not found. Please generate it first.' });
    }

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateSummary,
  getSummaryByNote,
};
