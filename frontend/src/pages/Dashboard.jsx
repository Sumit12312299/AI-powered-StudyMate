import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Loader from '../components/Loader';
import { analyticsAPI, notesAPI } from '../services/api';
import {
  FileText,
  HelpCircle,
  Clock,
  CheckCircle,
  Plus,
  BookOpen,
  ArrowRight,
  Sparkles,
  MessageSquare
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, notesRes] = await Promise.all([
          analyticsAPI.getSummary(),
          notesAPI.getAll(),
        ]);
        setStats(statsRes.data.data);
        setRecentNotes(notesRes.data.data.slice(0, 3)); // show top 3
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader message="Analyzing your study desk..." />;
  }

  const statCards = [
    {
      title: 'Uploaded Notes',
      value: stats?.notesCount || 0,
      icon: <FileText className="w-6 h-6 text-blue-400" />,
      bg: 'from-blue-600/10 to-cyan-600/5 border-blue-500/20',
      description: 'PDF, DOCX and TXT files',
    },
    {
      title: 'Quizzes Taken',
      value: stats?.quizzesTaken || 0,
      icon: <HelpCircle className="w-6 h-6 text-purple-400" />,
      bg: 'from-purple-600/10 to-pink-600/5 border-purple-500/20',
      description: `Avg. Score: ${stats?.averageScorePercent || 0}%`,
    },
    {
      title: 'Study Hours Logged',
      value: `${stats?.totalStudyHours || 0} hrs`,
      icon: <Clock className="w-6 h-6 text-amber-400" />,
      bg: 'from-amber-600/10 to-orange-600/5 border-amber-500/20',
      description: 'Weekly goals progress',
    },
    {
      title: 'Tasks Completion',
      value: `${stats?.taskStats?.rate || 0}%`,
      icon: <CheckCircle className="w-6 h-6 text-emerald-400" />,
      bg: 'from-emerald-600/10 to-teal-600/5 border-emerald-500/20',
      description: `${stats?.taskStats?.completed || 0}/${stats?.taskStats?.total || 0} tasks completed`,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Dashboard" subtitle="Track your learning progress and AI activities" />

      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Quick shortcut buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/notes')}
            className="flex items-center justify-between p-6 bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl group transition-all duration-300"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600/15 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">Upload Notes</h3>
                <p className="text-xs text-slate-400 mt-0.5">Summarize PDF/Word docs</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
          </button>

          <button
            onClick={() => navigate('/chat')}
            className="flex items-center justify-between p-6 bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-2xl group transition-all duration-300"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-600/15 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">Chat with PDF</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ask questions directly</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
          </button>

          <button
            onClick={() => navigate('/quizzes')}
            className="flex items-center justify-between p-6 bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl group transition-all duration-300"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-amber-600/15 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-white">AI Quiz Room</h3>
                <p className="text-xs text-slate-400 mt-0.5">Test your comprehension</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card) => (
            <div
              key={card.title}
              className={`p-6 rounded-2xl border bg-gradient-to-br ${card.bg} transition-all duration-300 hover:translate-y-[-2px]`}
            >
              <div className="flex justify-between items-start">
                <span className="text-2xl font-bold text-white tracking-tight">{card.value}</span>
                <div className="p-2.5 rounded-xl bg-slate-950/40 border border-white/5">
                  {card.icon}
                </div>
              </div>
              <h3 className="text-sm font-semibold text-white mt-4">{card.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{card.description}</p>
            </div>
          ))}
        </div>

        {/* Bottom Split panel (Recent Notes & Daily Goal check) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Notes List */}
          <div className="lg:col-span-2 p-6 bg-slate-900 border border-slate-800 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-white text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Recent Uploaded Notes
              </h2>
              <button
                onClick={() => navigate('/notes')}
                className="text-xs text-blue-500 hover:underline font-semibold"
              >
                View all
              </button>
            </div>

            {recentNotes.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
                <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">No notes uploaded yet</p>
                <button
                  onClick={() => navigate('/notes')}
                  className="mt-4 px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 text-xs font-semibold rounded-lg border border-blue-500/20 transition-all"
                >
                  Upload your first note
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {recentNotes.map((note) => (
                  <div
                    key={note._id}
                    className="flex items-center justify-between p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="w-10 h-10 bg-blue-600/10 border border-blue-500/10 rounded-lg flex items-center justify-center text-blue-400 flex-shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-white truncate">{note.title}</p>
                        <p className="text-xs text-slate-500">
                          {note.fileType.toUpperCase()} • {Math.round(note.size / 1024)} KB
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/notes?id=${note._id}`)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        Summarize
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Tip of the day */}
          <div className="p-6 bg-gradient-to-tr from-slate-900 to-indigo-950 border border-indigo-900/40 rounded-2xl relative overflow-hidden flex flex-col justify-between">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full filter blur-2xl"></div>

            <div>
              <div className="w-10 h-10 bg-indigo-500/20 border border-indigo-400/20 rounded-xl flex items-center justify-center text-indigo-400 mb-6">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-white text-lg mb-2">Study Tip of the Day</h2>
              <p className="text-sm text-indigo-200/80 leading-relaxed">
                "Active recall is 2x more effective than highlighting. Use the **AI Quiz Generator** on your uploaded notes to create custom mock question sets and test your memory retrieval!"
              </p>
            </div>

            <div className="border-t border-indigo-950 pt-4 mt-6">
              <button
                onClick={() => navigate('/planner')}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1"
              >
                Go to Study Planner
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
