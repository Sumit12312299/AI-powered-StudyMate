import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { notesAPI, chatAPI } from '../services/api';
import {
  MessageSquare,
  Send,
  Plus,
  Bot,
  User,
  Volume2,
  VolumeX,
  History,
  FileText,
  Search,
  Mic
} from 'lucide-react';

const ChatPDF = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null); // Full ChatHistory details
  
  // Input controls
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState(null);

  // Loading indicator states
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);

  // Alerts
  const [toast, setToast] = useState(null);
  
  // Refs
  const chatBottomRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    const initData = async () => {
      try {
        const [notesRes, sessionsRes] = await Promise.all([
          notesAPI.getAll(),
          chatAPI.getSessions(),
        ]);
        setNotes(notesRes.data.data);
        setSessions(sessionsRes.data.data);
        if (notesRes.data.data.length > 0) {
          setSelectedNoteId(notesRes.data.data[0]._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingNotes(false);
        setLoadingSessions(false);
      }
    };
    initData();

    // Clean up voice synthesis on unmount
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeSession?.messages, sending]);

  const fetchSessions = async () => {
    try {
      const res = await chatAPI.getSessions();
      setSessions(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSession = async () => {
    if (!selectedNoteId) {
      setToast({ message: 'Please select a study document note', type: 'error' });
      return;
    }

    try {
      setLoadingChat(true);
      const res = await chatAPI.ask(selectedNoteId, "Hello! Can you summarize the document for me?");
      setActiveSession(res.data);
      setSelectedNoteId(res.data.data?.note || selectedNoteId);
      await fetchSessions();
      // Load details
      handleLoadSession(res.data.chatSessionId);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to create chat session', type: 'error' });
    } finally {
      setLoadingChat(false);
    }
  };

  const handleLoadSession = async (id) => {
    try {
      setLoadingChat(true);
      if (synthRef.current) {
        synthRef.current.cancel();
        setSpeakingMsgId(null);
      }
      const res = await chatAPI.getSessionDetails(id);
      setActiveSession(res.data.data);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to load chat details', type: 'error' });
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const currentQuestion = question;
    setQuestion('');
    setSending(true);

    const noteId = activeSession?.note?._id || selectedNoteId;
    const sessionId = activeSession?._id || null;

    // Proactively append user message locally for fast render
    const mockUserMsg = { _id: Date.now().toString(), role: 'user', content: currentQuestion, timestamp: new Date() };
    if (activeSession) {
      setActiveSession(prev => ({
        ...prev,
        messages: [...prev.messages, mockUserMsg]
      }));
    }

    try {
      const res = await chatAPI.ask(noteId, currentQuestion, sessionId);
      
      // Update session with actual server response messages
      if (activeSession) {
        // Load details fully
        const updatedDetails = await chatAPI.getSessionDetails(res.data.chatSessionId);
        setActiveSession(updatedDetails.data.data);
      } else {
        handleLoadSession(res.data.chatSessionId);
      }
      fetchSessions();
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to get AI answer', type: 'error' });
    } finally {
      setSending(false);
    }
  };

  // Text-To-Speech reader
  const handleSpeak = (text, msgId) => {
    if (!synthRef.current) return;

    if (speakingMsgId === msgId) {
      synthRef.current.cancel();
      setSpeakingMsgId(null);
      return;
    }

    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt English/Hindi settings based on content
    const isHindi = /[\u0900-\u097F]/.test(text);
    utterance.lang = isHindi ? 'hi-IN' : 'en-US';

    utterance.onend = () => {
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(msgId);
    synthRef.current.speak(utterance);
  };

  // Speech input trigger (STT)
  const handleListen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setToast({ message: 'Speech Recognition not supported in this browser', type: 'error' });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setToast({ message: 'Listening... Speak now.', type: 'info' });
    };

    recognition.onerror = (e) => {
      console.error(e);
      setToast({ message: 'Voice capture failed', type: 'error' });
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
    };

    recognition.start();
  };

  const filteredSessions = sessions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.note?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="Chat with PDF"
        subtitle="Ask questions, query facts, and extract information directly from your documents"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-120px)] min-h-[500px]">
        {/* Left side: Notes picker & Chat history logs list */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-full space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Select PDF / Note</label>
            <select
              value={selectedNoteId}
              onChange={(e) => setSelectedNoteId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              {notes.map((note) => (
                <option key={note._id} value={note._id}>
                  {note.title}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreateSession}
              disabled={loadingNotes || notes.length === 0}
              className="w-full mt-2.5 py-2 px-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              New Chat Room
            </button>
          </div>

          <div className="border-t border-slate-800/80 pt-4 flex-1 flex flex-col min-h-0">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <History className="w-4 h-4" />
              Recent Dialogues
            </h3>

            {/* Search bar */}
            <div className="relative mb-3.5">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-white placeholder-slate-550 focus:outline-none focus:border-blue-500"
              />
            </div>

            {loadingSessions ? (
              <Loader message="Loading logs..." />
            ) : filteredSessions.length === 0 ? (
              <div className="text-center py-6 text-slate-600 text-xs">
                No conversations found.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredSessions.map((s) => (
                  <div
                    key={s._id}
                    onClick={() => handleLoadSession(s._id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                      activeSession?._id === s._id
                        ? 'bg-blue-600/10 border-blue-500 text-white'
                        : 'bg-slate-950/45 border-slate-850 text-slate-400 hover:bg-slate-800/40'
                    }`}
                  >
                    <p className="text-xs font-semibold truncate text-slate-200">{s.title}</p>
                    <span className="text-[10px] text-slate-500 block mt-1 flex items-center gap-1 truncate">
                      <FileText className="w-3 h-3 flex-shrink-0" />
                      {s.note?.title || 'Document'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side: Active chat dialog board */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full overflow-hidden">
          {activeSession ? (
            <>
              {/* Chat Header */}
              <div className="bg-slate-950/40 border-b border-slate-800 p-4 flex justify-between items-center">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="w-9 h-9 bg-blue-600/10 border border-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 flex-shrink-0">
                    <Bot className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold text-white truncate">{activeSession.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">PDF Context: {activeSession.note?.title}</p>
                  </div>
                </div>
              </div>

              {/* Chat Message Lists scroll */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeSession.messages.map((msg, index) => {
                  const isBot = msg.role === 'model';
                  return (
                    <div
                      key={msg._id || index}
                      className={`flex ${isBot ? 'justify-start' : 'justify-end'} items-start space-x-2`}
                    >
                      {/* Avatar */}
                      {isBot && (
                        <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div className={`max-w-[80%] p-3.5 rounded-2xl border ${
                        isBot
                          ? 'bg-slate-950/60 border-slate-850 text-slate-200'
                          : 'bg-blue-600 border-blue-500 text-white'
                      }`}>
                        {/* Audio reader button for bot messages */}
                        {isBot && (
                          <div className="flex justify-end mb-1">
                            <button
                              onClick={() => handleSpeak(msg.content, msg._id || index)}
                              className="p-1 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                              title="Read response aloud"
                            >
                              {speakingMsgId === (msg._id || index) ? (
                                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </div>

                      {!isBot && (
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          U
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Submitting typing status */}
                {sending && (
                  <div className="flex justify-start items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '0ms' }} />
                      <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '150ms' }} />
                      <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input panel */}
              <form onSubmit={handleSend} className="p-4 bg-slate-950/30 border-t border-slate-800 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleListen}
                  className="p-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl hover:border-slate-700 transition-colors"
                  title="Speak your question (STT)"
                >
                  <Mic className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question from document context..."
                  className="flex-1 px-4 py-3 bg-slate-900 border border-slate-850 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />

                <button
                  type="submit"
                  disabled={sending || !question.trim()}
                  className="p-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl transition-all shadow-md"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="w-16 h-16 text-slate-750 mb-4" />
              <h3 className="text-md font-bold text-white">Chat Room Panel</h3>
              <p className="text-sm text-slate-550 mt-1 max-w-sm mx-auto">
                Pick a document from the options box on the left, then click **New Chat Room** to initiate an AI QA session.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ChatPDF;
