import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import Toast from '../components/Toast';
import Loader from '../components/Loader';
import { notesAPI, chatAPI } from '../services/api';
import { Mic, MicOff, Volume2, VolumeX, Globe, Sparkles, GraduationCap } from 'lucide-react';

const VoiceAssistant = () => {
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState('en-US'); // 'en-US' or 'hi-IN'
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [notes, setNotes] = useState([]);
  const [defaultNoteId, setDefaultNoteId] = useState('');
  const [loading, setLoading] = useState(true);

  // Voice synthesis & recognition refs
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const [toast, setToast] = useState(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    // Fetch notes to get a valid context note for query routing
    const loadNotes = async () => {
      try {
        const res = await notesAPI.getAll();
        setNotes(res.data.data);
        if (res.data.data.length > 0) {
          setDefaultNoteId(res.data.data[0]._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadNotes();

    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setListening(true);
        setTranscript('Listening...');
      };

      rec.onerror = (e) => {
        console.error(e);
        setListening(false);
        setToast({ message: 'Voice capture failed or timed out', type: 'error' });
      };

      rec.onend = () => {
        setListening(false);
      };

      rec.onresult = async (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        // Process text query
        await handleVoiceQuery(text);
      };

      recognitionRef.current = rec;
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Set language dynamically
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = lang;
    }
  }, [lang]);

  const handleVoiceQuery = async (queryText) => {
    if (!queryText.trim()) return;

    try {
      setResponse('Processing with Gemini...');
      let reply = '';

      if (notes.length > 0 && defaultNoteId) {
        const res = await chatAPI.ask(defaultNoteId, queryText);
        reply = res.data.answer;
      } else {
        // Fallback mock general knowledge responses in Hindi or English
        const isHi = lang === 'hi-IN';
        if (queryText.toLowerCase().includes('hello') || queryText.toLowerCase().includes('नमस्ते')) {
          reply = isHi 
            ? "नमस्ते! मैं आपका स्टडीमेट वॉइस असिस्टेंट हूँ। कृपया अपनी पढ़ाई से जुड़े सवाल पूछने के लिए पीडीएफ नोट अपलोड करें।" 
            : "Hello! I am your StudyMate Voice Assistant. Please upload a study note PDF so I can help answer questions from it.";
        } else {
          reply = isHi
            ? "मुझे आपके सवाल का जवाब देने के लिए पीडीएफ नोट की आवश्यकता है। कृपया एक दस्तावेज़ अपलोड करें और फिर से प्रयास करें।"
            : "To answer questions accurately, I need a study note PDF context. Please upload a document first!";
        }
      }

      setResponse(reply);
      speak(reply);
    } catch (err) {
      console.error(err);
      setResponse('Error processing voice query');
    }
  };

  const speak = (text) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setSpeaking(false);
    }
  };

  const toggleListen = () => {
    if (!recognitionRef.current) {
      setToast({ message: 'Speech Recognition not supported in this browser', type: 'error' });
      return;
    }

    if (speaking) {
      stopSpeaking();
    }

    if (listening) {
      recognitionRef.current.stop();
    } else {
      setTranscript('');
      setResponse('');
      recognitionRef.current.start();
    }
  };

  if (loading) {
    return <Loader message="Setting up voice interfaces..." />;
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="Voice Assistant"
        subtitle="Interact with your notes and ask queries hands-free using voice inputs and outputs"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-4xl mx-auto space-y-8 flex flex-col items-center">
        {/* Language selector & Mode dashboard */}
        <div className="w-full p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-blue-600/10 rounded-xl flex items-center justify-center text-blue-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Assistant Language</p>
              <p className="text-xs text-slate-500">Choose between Hindi and English</p>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => {
                stopSpeaking();
                setLang('en-US');
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                lang === 'en-US'
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:bg-slate-800/40'
              }`}
            >
              English (US)
            </button>
            <button
              onClick={() => {
                stopSpeaking();
                setLang('hi-IN');
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                lang === 'hi-IN'
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:bg-slate-800/40'
              }`}
            >
              हिन्दी (Hindi)
            </button>
          </div>
        </div>

        {/* Central interactive voice console */}
        <div className="w-full p-8 bg-[#161F30] border border-slate-800 rounded-2xl flex flex-col items-center shadow-2xl relative overflow-hidden min-h-[400px] justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full filter blur-2xl"></div>

          <div className="text-center">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 mx-auto w-max mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini Voice Console
            </span>
            <h2 className="text-lg font-bold text-white">Voice chat mode</h2>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
              Click the microphone button and ask questions about your uploaded study notes.
            </p>
          </div>

          {/* Micro pulse glowing button */}
          <div className="my-8 flex items-center justify-center">
            <button
              onClick={toggleListen}
              className={`w-28 h-28 rounded-full border-4 flex items-center justify-center transition-all duration-300 relative group ${
                listening
                  ? 'bg-rose-600 border-rose-500 text-white shadow-2xl shadow-rose-600/30 scale-105'
                  : 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20 hover:scale-105'
              }`}
            >
              {listening ? (
                <>
                  {/* Wave animations */}
                  <span className="absolute inset-0 rounded-full border border-rose-500 animate-ping opacity-75"></span>
                  <span className="absolute inset-[-10px] rounded-full border border-rose-500/30 animate-pulse"></span>
                  <MicOff className="w-10 h-10" />
                </>
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
          </div>

          {/* Text outputs */}
          <div className="w-full space-y-4 pt-4 border-t border-slate-800">
            {transcript && (
              <div className="text-center">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block mb-1">Your Speech</span>
                <p className="text-sm font-medium text-slate-300 italic">"{transcript}"</p>
              </div>
            )}

            {response && (
              <div className="text-center bg-slate-950/40 p-4 rounded-xl border border-slate-850/80">
                <span className="text-[10px] font-semibold text-blue-500 uppercase block mb-1">AI Response</span>
                <p className="text-sm font-semibold text-white leading-relaxed">{response}</p>
                {speaking && (
                  <button
                    onClick={stopSpeaking}
                    className="mt-3 py-1 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/20 transition-all inline-flex items-center gap-1"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    Stop speaking
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Notes alert info */}
        {notes.length === 0 && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs flex items-center gap-2">
            <GraduationCap className="w-4 h-4 flex-shrink-0" />
            <span>
              <strong>Note:</strong> You have not uploaded any study notes yet. The Voice Assistant will answer using general greetings. Upload a PDF in the **Notes Summarizer** to query study topics!
            </span>
          </div>
        )}
      </main>
    </div>
  );
};

export default VoiceAssistant;
