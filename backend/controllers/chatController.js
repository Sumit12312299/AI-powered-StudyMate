const ChatHistory = require('../models/ChatHistory');
const Note = require('../models/Note');
const { getPDFChatResponse } = require('../utils/gemini');

// @desc    Ask a question about a PDF / Note
// @route   POST /api/chat/ask
// @access  Private
const askPDFQuestion = async (req, res, next) => {
  try {
    const { noteId, question, chatSessionId } = req.body;

    if (!noteId || !question) {
      return res.status(400).json({ success: false, message: 'Please provide noteId and question' });
    }

    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    let chatSession;

    // Retrieve or create chat session
    if (chatSessionId) {
      chatSession = await ChatHistory.findOne({ _id: chatSessionId, user: req.user._id });
      if (!chatSession) {
        return res.status(404).json({ success: false, message: 'Chat session not found' });
      }
    } else {
      chatSession = await ChatHistory.create({
        note: noteId,
        user: req.user._id,
        title: `Chat about: ${note.title}`,
        messages: [],
      });
    }

    // Call Gemini API to get response based on note text context
    const aiAnswer = await getPDFChatResponse(
      note.extractedText,
      chatSession.messages,
      question
    );

    // Save user message and AI message to history
    chatSession.messages.push({ role: 'user', content: question });
    chatSession.messages.push({ role: 'model', content: aiAnswer });
    await chatSession.save();

    res.status(200).json({
      success: true,
      chatSessionId: chatSession._id,
      answer: aiAnswer,
      messages: chatSession.messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chat sessions for the user
// @route   GET /api/chat/sessions
// @access  Private
const getChatSessions = async (req, res, next) => {
  try {
    const sessions = await ChatHistory.find({ user: req.user._id })
      .populate('note', 'title')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages inside a single chat session
// @route   GET /api/chat/sessions/:id
// @access  Private
const getChatSessionDetails = async (req, res, next) => {
  try {
    const session = await ChatHistory.findOne({ _id: req.params.id, user: req.user._id })
      .populate('note', 'title extractedText');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Chat session not found' });
    }

    res.json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  askPDFQuestion,
  getChatSessions,
  getChatSessionDetails,
};
