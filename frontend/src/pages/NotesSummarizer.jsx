import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { notesAPI, summariesAPI } from '../services/api';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  BookOpen,
  Sparkles,
  Clipboard,
  CheckCircle,
  Tag
} from 'lucide-react';

const NotesSummarizer = () => {
  const [searchParams] = useSearchParams();
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [summary, setSummary] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(true);

  // Alerts
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch all notes
  const fetchNotes = async (selectId = null) => {
    try {
      setLoadingNotes(true);
      const res = await notesAPI.getAll();
      const notesList = res.data.data;
      setNotes(notesList);

      // Handle selection
      const noteToSelect = selectId 
        ? notesList.find(n => n._id === selectId)
        : notesList[0];

      if (noteToSelect) {
        handleNoteSelect(noteToSelect);
      } else {
        setSelectedNote(null);
        setSummary(null);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to load notes', type: 'error' });
    } finally {
      setLoadingNotes(false);
    }
  };

  useEffect(() => {
    const urlNoteId = searchParams.get('id');
    fetchNotes(urlNoteId);
  }, [searchParams]);

  // Load summary for selected note
  const handleNoteSelect = async (note) => {
    setSelectedNote(note);
    setSummary(null);
    try {
      const summaryRes = await summariesAPI.getByNote(note._id);
      setSummary(summaryRes.data.data);
    } catch (err) {
      // Summary not found, which is fine (user can generate it)
      setSummary(null);
    }
  };

  // Upload handler
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !file) {
      setToast({ message: 'Please provide both title and file', type: 'error' });
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await notesAPI.upload(formData);
      setToast({ message: 'File uploaded and parsed successfully!', type: 'success' });
      setTitle('');
      setFile(null);
      // Reset file input element
      document.getElementById('file-input').value = '';
      
      // Reload notes list and select new note
      await fetchNotes(res.data.data._id);
    } catch (err) {
      console.error(err);
      setToast({
        message: err.response?.data?.message || 'Failed to upload document',
        type: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  // Generate summary handler
  const handleGenerateSummary = async () => {
    if (!selectedNote) return;

    try {
      setGenerating(true);
      const res = await summariesAPI.generate(selectedNote._id);
      setSummary(res.data.data);
      setToast({ message: 'AI Summary generated successfully!', type: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to generate summary', type: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  // Delete note handler
  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await notesAPI.delete(id);
      setToast({ message: 'Document deleted successfully', type: 'success' });
      fetchNotes();
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to delete note', type: 'error' });
    }
  };

  // Copy details handler
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setToast({ message: 'Summary copied to clipboard!', type: 'success' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="AI Notes Summarizer"
        subtitle="Upload your notes (PDF, DOCX, TXT) and let AI generate structure and key insights"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left side: Upload & Document Selector */}
        <div className="lg:col-span-1 space-y-6">
          {/* Upload card */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-500" />
              Upload New Document
            </h2>

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Document Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Physics Chapter 3 Notes"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Choose File (PDF, DOCX, TXT)</label>
                <input
                  id="file-input"
                  type="file"
                  required
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-400 file:mr-4 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-600/10 file:text-blue-400 hover:file:bg-blue-600/20 file:cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Upload & Parse
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Documents selection list */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col max-h-[400px]">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              Your Study Documents
            </h2>

            {loadingNotes ? (
              <div className="py-10"><Loader message="Loading documents..." /></div>
            ) : notes.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">
                No documents uploaded yet.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {notes.map((note) => (
                  <div
                    key={note._id}
                    onClick={() => handleNoteSelect(note)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all duration-200 group ${
                      selectedNote?._id === note._id
                        ? 'bg-blue-600/10 border-blue-500 text-white'
                        : 'bg-slate-950/40 border-slate-850 text-slate-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 overflow-hidden mr-2">
                      <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold truncate">{note.title}</p>
                        <p className="text-[10px] text-slate-500">
                          {note.fileType.toUpperCase()} • {Math.round(note.size / 1024)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note._id);
                      }}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side: Summary view panel */}
        <div className="lg:col-span-2">
          {selectedNote ? (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl min-h-[500px] flex flex-col">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4 mb-6">
                <div>
                  <h2 className="font-bold text-white text-xl">{selectedNote.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Uploaded on {new Date(selectedNote.createdAt).toLocaleDateString()} • Original: {selectedNote.originalName}
                  </p>
                </div>
                {summary && (
                  <button
                    onClick={() => copyToClipboard(`${summary.conciseSummary}\n\n${summary.detailedSummary}`)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-750 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                    title="Copy Summary text"
                  >
                    {copied ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Clipboard className="w-4 h-4" />}
                    Copy
                  </button>
                )}
              </div>

              {generating ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20">
                  <Loader message="Gemini AI is reading and drafting summaries..." />
                </div>
              ) : summary ? (
                <div className="flex-1 space-y-6">
                  {/* Concise Summary */}
                  <div className="p-4 bg-blue-600/5 border border-blue-500/20 rounded-xl">
                    <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Concise Overview
                    </h3>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">
                      {summary.conciseSummary}
                    </p>
                  </div>

                  {/* Keywords tags */}
                  {summary.keywords && summary.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="text-xs text-slate-500 font-semibold flex items-center gap-1 mr-1">
                        <Tag className="w-3.5 h-3.5" />
                        Keywords:
                      </span>
                      {summary.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Detailed Summary */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider">
                      Detailed Summary & Insights
                    </h3>
                    {/* Render raw markdown notes details */}
                    <div className="prose prose-invert max-w-none text-sm text-slate-300 leading-relaxed space-y-4">
                      {summary.detailedSummary.split('\n').map((line, idx) => {
                        if (line.startsWith('###')) {
                          return (
                            <h4 key={idx} className="text-md font-bold text-white mt-4 border-b border-slate-850 pb-1">
                              {line.replace('###', '').trim()}
                            </h4>
                          );
                        } else if (line.startsWith('-')) {
                          return (
                            <li key={idx} className="list-disc ml-5 pl-1 text-slate-300">
                              {line.replace(/^- \*\*(.*?)\*\*:/g, '$1:').replace(/^- /g, '')}
                            </li>
                          );
                        } else if (line.trim() === '') {
                          return null;
                        }
                        return <p key={idx}>{line}</p>;
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                  <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400 mb-4 animate-bounce">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-md font-bold text-white">No Summary Generated</h3>
                  <p className="text-sm text-slate-400 mt-1.5 max-w-sm mx-auto">
                    Let Gemini 1.5 Flash read your document and generate complete summaries & key insights.
                  </p>
                  <button
                    onClick={handleGenerateSummary}
                    className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-500/15"
                  >
                    Generate AI Summary
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl min-h-[500px] flex flex-col items-center justify-center text-center">
              <FileText className="w-12 h-12 text-slate-700 mb-4 animate-pulse" />
              <h3 className="text-md font-bold text-white">Select a Study Note</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                Choose a document from the left-hand panel, or upload a new notes file to begin!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default NotesSummarizer;
