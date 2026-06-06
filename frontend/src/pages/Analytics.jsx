import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import { analyticsAPI } from '../services/api';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import {
  TrendingUp,
  Award,
  BookOpen,
  Clock,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await analyticsAPI.getSummary();
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <Loader message="Compiling study reports..." />;
  }

  // Data formatters
  const weeklyData = data?.weeklyProgress || [];
  
  const taskData = [
    { name: 'Completed', value: data?.taskStats?.completed || 0 },
    { name: 'Pending', value: (data?.taskStats?.total || 0) - (data?.taskStats?.completed || 0) }
  ];

  const COLORS = ['#10b981', '#3b82f6'];

  const stats = [
    {
      title: 'Total Study Time',
      value: `${data?.totalStudyHours || 0} hours`,
      icon: <Clock className="w-5 h-5 text-amber-400" />,
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    },
    {
      title: 'Quiz Average Score',
      value: `${data?.averageScorePercent || 0}%`,
      icon: <Award className="w-5 h-5 text-purple-400" />,
      color: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    },
    {
      title: 'Notes Cataloged',
      value: `${data?.notesCount || 0} Files`,
      icon: <BookOpen className="w-5 h-5 text-blue-400" />,
      color: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    },
    {
      title: 'Quizzes Cleared',
      value: `${data?.quizzesTaken || 0} Exams`,
      icon: <HelpCircle className="w-5 h-5 text-emerald-400" />,
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Analytics" subtitle="Deep insights into your weekly study trends, tasks completion and quiz metrics" />

      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* Core numbers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex items-center space-x-4">
              <div className={`p-3 rounded-xl border ${stat.color} flex-shrink-0`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{stat.title}</p>
                <p className="text-xl font-bold text-white mt-0.5">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bar Chart: Weekly Study Hours */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
            <div>
              <h3 className="font-bold text-white text-md flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Weekly Study Hours Distribution
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Hours spent logged per day this week</p>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart: Task Completions */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
            <div>
              <h3 className="font-bold text-white text-md flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Task Completion Status
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Current ratio of completed study milestones</p>
            </div>

            <div className="h-72 w-full flex flex-col sm:flex-row items-center justify-around gap-4 pt-4">
              {data?.taskStats?.total === 0 ? (
                <div className="text-center py-20 text-slate-550 text-sm font-medium">
                  No tasks set up in planner to display.
                </div>
              ) : (
                <>
                  <div className="h-full w-1/2 min-w-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={taskData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {taskData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                          labelStyle={{ color: '#fff' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legends details */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <div>
                        <p className="text-xs font-semibold text-white">Completed Tasks</p>
                        <p className="text-[10px] text-slate-500">{data?.taskStats?.completed} Tasks</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <div>
                        <p className="text-xs font-semibold text-white">Pending Tasks</p>
                        <p className="text-[10px] text-slate-500">{(data?.taskStats?.total || 0) - (data?.taskStats?.completed || 0)} Tasks</p>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                      <p className="text-[10px] font-bold text-slate-550 uppercase">Efficiency Rate</p>
                      <p className="text-lg font-extrabold text-emerald-400 mt-0.5">{data?.taskStats?.rate || 0}%</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
