import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { notesAPI, quizzesAPI } from '../services/api';
import {
  HelpCircle,
  FileText,
  Sparkles,
  Check,
  X,
  History,
  ArrowRight,
  RefreshCw,
  Award,
  ChevronRight
} from 'lucide-react';

const QuizGenerator = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [quizHistory, setQuizHistory] = useState([]);

  // Active quiz states
  const [activeQuiz, setActiveQuiz] = useState(null); // structure: { _id, title, questions: [...] }
  const [userAnswers, setUserAnswers] = useState({}); // { questionId: answerText }
  const [submitting, setSubmitting] = useState(false);

  // Result states
  const [quizResult, setQuizResult] = useState(null); // scored result
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Notifications
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [notesRes, historyRes] = await Promise.all([
          notesAPI.getAll(),
          quizzesAPI.getHistory(),
        ]);
        setNotes(notesRes.data.data);
        setQuizHistory(historyRes.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadInitialData();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await quizzesAPI.getHistory();
      setQuizHistory(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedNoteId) {
      setToast({ message: 'Please select a document note to query', type: 'error' });
      return;
    }

    try {
      setGenerating(true);
      setQuizResult(null);
      setUserAnswers({});
      const res = await quizzesAPI.generate(selectedNoteId, numQuestions);
      setActiveQuiz(res.data.data);
      setToast({ message: 'AI Quiz generated successfully!', type: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to generate quiz', type: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  const handleAnswerSelect = (qId, ans) => {
    setUserAnswers({
      ...userAnswers,
      [qId]: ans,
    });
  };

  const handleSubmitQuiz = async () => {
    // Check if user answered everything
    const unanswered = activeQuiz.questions.some(q => !userAnswers[q._id]);
    if (unanswered && !window.confirm('You have unanswered questions. Do you still want to submit?')) {
      return;
    }

    try {
      setSubmitting(true);
      // Format answers for submission: [ { questionId, answer } ]
      const formattedAnswers = Object.keys(userAnswers).map(qId => ({
        questionId: qId,
        answer: userAnswers[qId],
      }));

      // If there are missed answers, add them as empty
      activeQuiz.questions.forEach(q => {
        if (!userAnswers[q._id]) {
          formattedAnswers.push({ questionId: q._id, answer: '' });
        }
      });

      const res = await quizzesAPI.submit(activeQuiz._id, formattedAnswers);
      const submissionResult = res.data.data;

      // Load full details including correct answers
      const detailsRes = await quizzesAPI.getResults(submissionResult.resultId);
      setQuizResult(detailsRes.data.data);
      setActiveQuiz(null); // Close active taking
      fetchHistory(); // Refresh history
      setToast({ message: 'Quiz submitted and graded!', type: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to submit quiz answers', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const loadPastResult = async (resultId) => {
    try {
      setGenerating(true);
      setActiveQuiz(null);
      const res = await quizzesAPI.getResults(resultId);
      setQuizResult(res.data.data);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to load quiz results details', type: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="AI Quiz Generator"
        subtitle="Test your comprehension by generating practice exams from your notes using Gemini AI"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Setup Quiz & Previous attempts */}
        <div className="lg:col-span-1 space-y-6">
          {/* Setup card */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
              Configure Test Paper
            </h2>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Select Study Note</label>
                <select
                  value={selectedNoteId}
                  onChange={(e) => setSelectedNoteId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="">-- Choose note --</option>
                  {notes.map((note) => (
                    <option key={note._id} value={note._id}>
                      {note.title} ({note.fileType.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Number of Questions</label>
                <div className="grid grid-cols-3 gap-2">
                  {[3, 5, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNumQuestions(num)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                        numQuestions === num
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-850'
                      }`}
                    >
                      {num} Qs
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating || !selectedNoteId}
                className="w-full mt-4 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {generating ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <HelpCircle className="w-4 h-4" />
                    Generate AI Quiz
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quiz Attempts History list */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-h-[420px] flex flex-col">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-blue-500" />
              Attempt History
            </h2>

            {loadingHistory ? (
              <div className="py-10"><Loader message="Retrieving scores..." /></div>
            ) : quizHistory.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                No quizzes attempted yet.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {quizHistory.map((historyItem) => {
                  const scorePercent = historyItem.totalQuestions > 0 
                    ? Math.round((historyItem.score / historyItem.totalQuestions) * 100)
                    : 0;

                  return (
                    <div
                      key={historyItem._id}
                      onClick={() => loadPastResult(historyItem._id)}
                      className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl hover:border-slate-700 cursor-pointer flex items-center justify-between group transition-all"
                    >
                      <div className="overflow-hidden mr-2">
                        <p className="text-xs font-semibold text-white truncate">
                          {historyItem.quiz?.title || 'Quiz Attempt'}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {new Date(historyItem.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          scorePercent >= 70
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : scorePercent >= 40
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {historyItem.score}/{historyItem.totalQuestions}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Test Area / Review Area */}
        <div className="lg:col-span-2">
          {/* Active test in progress */}
          {activeQuiz && (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
              <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-white text-lg">{activeQuiz.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">Answer the questions below. Marks will be verified against details.</p>
                </div>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="text-xs text-slate-500 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              {/* Questions Render */}
              <div className="space-y-6">
                {activeQuiz.questions.map((q, idx) => (
                  <div key={q._id} className="p-5 bg-slate-950/45 border border-slate-850 rounded-xl space-y-3">
                    <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">
                      Question {idx + 1} of {activeQuiz.questions.length} • {q.questionType.toUpperCase().replace('_', ' ')}
                    </span>
                    <p className="text-sm font-semibold text-slate-100 leading-relaxed">
                      {q.questionText}
                    </p>

                    {/* MCQ Options */}
                    {q.questionType === 'mcq' && (
                      <div className="grid grid-cols-1 gap-2 pt-2">
                        {q.options.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleAnswerSelect(q._id, option)}
                            className={`p-3 text-left text-xs rounded-xl border transition-all ${
                              userAnswers[q._id] === option
                                ? 'bg-blue-600/10 border-blue-500 text-white font-medium shadow-sm'
                                : 'bg-slate-950/20 border-slate-850 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* True/False Buttons */}
                    {q.questionType === 'true_false' && (
                      <div className="flex gap-3 pt-2">
                        {['True', 'False'].map((tf) => (
                          <button
                            key={tf}
                            type="button"
                            onClick={() => handleAnswerSelect(q._id, tf)}
                            className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl border transition-all ${
                              userAnswers[q._id] === tf
                                ? 'bg-blue-600/10 border-blue-500 text-white shadow-sm'
                                : 'bg-slate-950/20 border-slate-850 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                            }`}
                          >
                            {tf}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Short Answer Input */}
                    {q.questionType === 'short_answer' && (
                      <textarea
                        value={userAnswers[q._id] || ''}
                        onChange={(e) => handleAnswerSelect(q._id, e.target.value)}
                        placeholder="Type your brief answer here..."
                        className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 transition-colors"
                        rows={3}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Action bar */}
              <div className="border-t border-slate-800 pt-4 flex justify-end">
                <button
                  onClick={handleSubmitQuiz}
                  disabled={submitting}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-emerald-600/10 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Submit Answers
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Scorecard Review details */}
          {quizResult && !activeQuiz && (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
              <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/20">
                    Graded Scorecard
                  </span>
                  <h2 className="font-bold text-white text-xl mt-1.5">{quizResult.quiz?.title}</h2>
                  <p className="text-xs text-slate-500">
                    Completed on {new Date(quizResult.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {/* Score badge */}
                <div className="flex items-center space-x-3 bg-slate-950 p-3 rounded-2xl border border-slate-850 flex-shrink-0">
                  <Award className="w-8 h-8 text-amber-500" />
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Final Score</p>
                    <p className="text-xl font-bold text-white">
                      {quizResult.score} <span className="text-slate-500 text-sm">/ {quizResult.totalQuestions}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Feedback description */}
              <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">AI Feedback</h3>
                <p className="text-sm font-semibold text-slate-200">{quizResult.feedback}</p>
              </div>

              {/* Question list evaluation */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Questions Review</h3>

                {quizResult.quiz?.questions.map((q, idx) => {
                  const userAnsObj = quizResult.userAnswers.find(ua => ua.questionId === q._id);
                  const isCorrect = userAnsObj ? userAnsObj.isCorrect : false;
                  const userAnsText = userAnsObj ? userAnsObj.answer : 'No answer';

                  return (
                    <div
                      key={q._id}
                      className={`p-5 rounded-xl border space-y-3 ${
                        isCorrect
                          ? 'bg-emerald-950/15 border-emerald-900/60'
                          : 'bg-rose-950/15 border-rose-900/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Question {idx + 1}
                        </span>
                        <span className={`flex items-center gap-1 text-xs font-bold ${
                          isCorrect ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {isCorrect ? (
                            <><Check className="w-3.5 h-3.5" /> Correct</>
                          ) : (
                            <><X className="w-3.5 h-3.5" /> Incorrect</>
                          )}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-white leading-relaxed">{q.questionText}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1.5">
                        <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-850">
                          <span className="font-semibold text-slate-500 block mb-1">Your Answer:</span>
                          <span className={isCorrect ? 'text-emerald-300 font-medium' : 'text-rose-300 font-medium'}>
                            {userAnsText}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-850">
                          <span className="font-semibold text-slate-500 block mb-1">Correct Answer:</span>
                          <span className="text-slate-200 font-semibold">{q.correctAnswer}</span>
                        </div>
                      </div>

                      {q.explanation && (
                        <div className="pt-2 text-xs text-slate-400 leading-relaxed border-t border-slate-850/30">
                          <span className="font-semibold text-slate-300">Explanation: </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Initial state placeholder */}
          {!activeQuiz && !quizResult && (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl min-h-[500px] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400 mb-4 animate-pulse">
                <HelpCircle className="w-8 h-8" />
              </div>
              <h3 className="text-md font-bold text-white">Interactive Quiz Arena</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                Configure your options on the left-hand panel, select a study note, and click **Generate AI Quiz** to start your exam.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default QuizGenerator;
