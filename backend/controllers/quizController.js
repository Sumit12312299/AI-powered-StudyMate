const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Note = require('../models/Note');
const { generateQuizFromText } = require('../utils/gemini');

// @desc    Generate a quiz from a note
// @route   POST /api/quizzes/generate
// @access  Private
const generateQuiz = async (req, res, next) => {
  try {
    const { noteId, numQuestions } = req.body;

    if (!noteId) {
      return res.status(400).json({ success: false, message: 'Please provide a noteId' });
    }

    const note = await Note.findOne({ _id: noteId, user: req.user._id });
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Call Gemini to generate questions
    const count = numQuestions ? parseInt(numQuestions) : 5;
    const aiQuestions = await generateQuizFromText(note.extractedText, count);

    // Save Quiz in DB
    const quiz = await Quiz.create({
      note: noteId,
      user: req.user._id,
      title: `Quiz: ${note.title}`,
      questions: aiQuestions.map(q => ({
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options || [],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || '',
      })),
    });

    // Strip answers before sending to client for taking the quiz
    const clientQuiz = {
      _id: quiz._id,
      title: quiz.title,
      note: quiz.note,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options,
      })),
    };

    res.status(201).json({
      success: true,
      message: 'Quiz generated successfully!',
      data: clientQuiz,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answers for a quiz and score them
// @route   POST /api/quizzes/submit
// @access  Private
const submitQuizAnswers = async (req, res, next) => {
  try {
    const { quizId, answers } = req.body; // answers: [ { questionId, answer } ]

    if (!quizId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Please provide quizId and answers array' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    let score = 0;
    const userAnswers = [];

    // Score the quiz
    quiz.questions.forEach((q) => {
      // Find the corresponding answer from user
      const userAnswerObj = answers.find(a => a.questionId === q._id.toString());
      const userAnswer = userAnswerObj ? userAnswerObj.answer.trim() : '';

      let isCorrect = false;

      if (q.questionType === 'mcq' || q.questionType === 'true_false') {
        // Direct case-insensitive match
        isCorrect = q.correctAnswer.toLowerCase() === userAnswer.toLowerCase();
      } else {
        // Short Answer: AI evaluation could be done, but a basic keyword search
        // or semantic overlap works. For simplicity and reliability, we do a substring
        // or similarity match. Let's do a simple check: if user answered anything
        // close to the key words, or mark true if answer is filled (short answers are subjective)
        isCorrect = userAnswer.length > 5 && 
          (q.correctAnswer.toLowerCase().includes(userAnswer.toLowerCase()) || 
           userAnswer.toLowerCase().split(' ').some(word => word.length > 3 && q.correctAnswer.toLowerCase().includes(word)));
      }

      if (isCorrect) {
        score++;
      }

      userAnswers.push({
        questionId: q._id,
        answer: userAnswer,
        isCorrect,
      });
    });

    const feedback = `You scored ${score} out of ${quiz.questions.length}! Keep studying.`;

    // Save result to DB
    const result = await QuizResult.create({
      quiz: quizId,
      user: req.user._id,
      score,
      totalQuestions: quiz.questions.length,
      userAnswers,
      feedback,
    });

    res.status(201).json({
      success: true,
      message: 'Quiz evaluated successfully!',
      data: {
        resultId: result._id,
        score,
        totalQuestions: quiz.questions.length,
        feedback,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's quiz attempt history
// @route   GET /api/quizzes/history
// @access  Private
const getQuizHistory = async (req, res, next) => {
  try {
    const history = await QuizResult.find({ user: req.user._id })
      .populate({
        path: 'quiz',
        select: 'title note',
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get quiz result details (includes correct answers & explanations)
// @route   GET /api/quizzes/results/:id
// @access  Private
const getQuizResultDetails = async (req, res, next) => {
  try {
    const result = await QuizResult.findOne({ _id: req.params.id, user: req.user._id })
      .populate({
        path: 'quiz',
        select: 'title questions note',
      });

    if (!result) {
      return res.status(404).json({ success: false, message: 'Quiz result not found' });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateQuiz,
  submitQuizAnswers,
  getQuizHistory,
  getQuizResultDetails,
};
