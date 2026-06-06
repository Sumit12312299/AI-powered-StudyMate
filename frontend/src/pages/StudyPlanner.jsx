import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { studyPlanAPI } from '../services/api';
import {
  Calendar,
  Plus,
  Check,
  Clock,
  Trash2,
  ListTodo,
  TrendingUp,
  Award,
  AlertCircle
} from 'lucide-react';

const StudyPlanner = () => {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Plan form
  const [planTitle, setPlanTitle] = useState('');
  const [weeklyGoal, setWeeklyGoal] = useState(10);
  const [creatingPlan, setCreatingPlan] = useState(false);

  // New Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  // Log hours modal/state
  const [logHoursTaskId, setLogHoursTaskId] = useState(null);
  const [hoursToLog, setHoursToLog] = useState('');
  const [loggingHours, setLoggingHours] = useState(false);

  // Alerts
  const [toast, setToast] = useState(null);

  const fetchPlans = async (selectId = null) => {
    try {
      const res = await studyPlanAPI.getAll();
      const plansList = res.data.data;
      setPlans(plansList);

      // Restore selection
      if (selectId) {
        setSelectedPlan(plansList.find(p => p._id === selectId));
      } else if (plansList.length > 0) {
        setSelectedPlan(plansList[0]);
      } else {
        setSelectedPlan(null);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to load study plans', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!planTitle.trim()) return;

    try {
      setCreatingPlan(true);
      const res = await studyPlanAPI.create({
        title: planTitle,
        weeklyGoalHours: weeklyGoal,
      });
      setPlanTitle('');
      setWeeklyGoal(10);
      setToast({ message: 'Study plan created successfully!', type: 'success' });
      await fetchPlans(res.data.data._id);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to create study plan', type: 'error' });
    } finally {
      setCreatingPlan(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedPlan) return;

    try {
      setAddingTask(true);
      const res = await studyPlanAPI.addTask(selectedPlan._id, {
        title: taskTitle,
        dueDate: taskDueDate || null,
      });
      setTaskTitle('');
      setTaskDueDate('');
      setToast({ message: 'Task added successfully!', type: 'success' });
      // Update selected plan locally
      setSelectedPlan(res.data.data);
      // Refresh list
      fetchPlans(selectedPlan._id);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to add task', type: 'error' });
    } finally {
      setAddingTask(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!selectedPlan) return;

    try {
      const res = await studyPlanAPI.toggleTask(selectedPlan._id, taskId);
      setSelectedPlan(res.data.data);
      fetchPlans(selectedPlan._id);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to toggle task', type: 'error' });
    }
  };

  const handleLogHoursSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPlan || !logHoursTaskId || !hoursToLog) return;

    try {
      setLoggingHours(true);
      const res = await studyPlanAPI.logHours(selectedPlan._id, logHoursTaskId, parseFloat(hoursToLog));
      setSelectedPlan(res.data.data);
      setLogHoursTaskId(null);
      setHoursToLog('');
      setToast({ message: 'Study hours logged successfully!', type: 'success' });
      fetchPlans(selectedPlan._id);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to log study hours', type: 'error' });
    } finally {
      setLoggingHours(false);
    }
  };

  const handleDeletePlan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this study plan?')) return;

    try {
      await studyPlanAPI.delete(id);
      setToast({ message: 'Study plan deleted successfully', type: 'success' });
      fetchPlans();
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to delete study plan', type: 'error' });
    }
  };

  if (loading) {
    return <Loader message="Loading study schedules..." />;
  }

  // Calculate statistics for selected plan
  const totalTasks = selectedPlan?.tasks?.length || 0;
  const completedTasks = selectedPlan?.tasks?.filter(t => t.completed).length || 0;
  const completionPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalLoggedHours = selectedPlan?.tasks?.reduce((sum, t) => sum + (t.studyHours || 0), 0) || 0;
  const weeklyGoalHours = selectedPlan?.weeklyGoalHours || 10;
  const weeklyGoalPercent = Math.min(Math.round((totalLoggedHours / weeklyGoalHours) * 100), 100);

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="Study Planner"
        subtitle="Organize your schedules, set target study hours, check off tasks, and analyze goals"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left side: Create plan & Plan Selector list */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create Plan form */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              New Study Schedule
            </h2>

            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Schedule Name</label>
                <input
                  type="text"
                  required
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder="e.g. Midterm Preparation"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Weekly Target (Hours)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={creatingPlan}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                {creatingPlan ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Create Plan
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Plan Selector list */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col max-h-[350px]">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-blue-500" />
              Active Study Plans
            </h2>

            {plans.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">
                No study plans created yet.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {plans.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => setSelectedPlan(p)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all duration-200 group ${
                      selectedPlan?._id === p._id
                        ? 'bg-blue-600/10 border-blue-500 text-white'
                        : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="overflow-hidden mr-2">
                      <p className="text-sm font-semibold truncate text-slate-200">{p.title}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Target: {p.weeklyGoalHours} hrs/week
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePlan(p._id);
                      }}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all flex-shrink-0"
                      title="Delete study plan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side: Detailed Plan details */}
        <div className="lg:col-span-2">
          {selectedPlan ? (
            <div className="space-y-6">
              {/* Plan progress card header */}
              <div className="p-6 bg-[#161F30] border border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-6 shadow-lg">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Plan Progress</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-extrabold text-white">{completionPercent}%</span>
                    <span className="text-xs text-slate-500">completed</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-850">
                    <div
                      className="bg-blue-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Target Hours</span>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-3xl font-extrabold text-white">{totalLoggedHours}</span>
                    <span className="text-xs text-slate-500">/ {weeklyGoalHours} hrs</span>
                  </div>
                  {/* Goal progress bar */}
                  <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-850">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${weeklyGoalPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-center items-center text-center p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                  <Award className="w-7 h-7 text-amber-500 mb-1" />
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Reward Status</p>
                  <p className="text-xs font-bold text-white mt-0.5">
                    {weeklyGoalPercent >= 100 ? 'Goal Achieved!' : `${weeklyGoalHours - totalLoggedHours} hrs left`}
                  </p>
                </div>
              </div>

              {/* Tasks List and Add Form */}
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
                <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                  <h2 className="font-bold text-white text-lg flex items-center gap-2">
                    <ListTodo className="w-5 h-5 text-blue-500" />
                    Tasks & Milestones
                  </h2>
                </div>

                {/* Add new task Form */}
                <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/40 p-4 border border-slate-850 rounded-xl">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Task Title</label>
                    <input
                      type="text"
                      required
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="e.g. Read Chemistry chapter 5"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-550 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Submit</label>
                    <button
                      type="submit"
                      disabled={addingTask}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Task
                    </button>
                  </div>
                </form>

                {/* Tasks breakdown list */}
                {selectedPlan.tasks.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
                    No tasks created. Use the form above to add your first study milestone!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedPlan.tasks.map((task) => (
                      <div
                        key={task._id}
                        className={`p-4 border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 ${
                          task.completed
                            ? 'bg-slate-950/20 border-slate-850/50 opacity-60'
                            : 'bg-slate-950/40 border-slate-850 hover:border-slate-750'
                        }`}
                      >
                        <div className="flex items-center space-x-3.5">
                          <button
                            onClick={() => handleToggleTask(task._id)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                              task.completed
                                ? 'bg-emerald-600 border-emerald-500 text-white'
                                : 'border-slate-700 hover:border-blue-500 text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <div>
                            <p className={`text-sm font-semibold ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                              {task.title}
                            </p>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3" />
                              Logged: {task.studyHours || 0} hrs
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setLogHoursTaskId(task._id)}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-750 text-slate-350 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            Log Hours
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Log hours overlay / modal inline */}
              {logHoursTaskId && (
                <div className="p-4 bg-slate-900 border border-amber-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Log Study Session</p>
                      <p className="text-xs text-slate-500">Add hours spent studying for this task</p>
                    </div>
                  </div>

                  <form onSubmit={handleLogHoursSubmit} className="flex gap-2">
                    <input
                      type="number"
                      required
                      step="0.1"
                      min="0.1"
                      value={hoursToLog}
                      onChange={(e) => setHoursToLog(e.target.value)}
                      placeholder="e.g. 1.5"
                      className="px-3 py-1.5 w-24 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="submit"
                      disabled={loggingHours}
                      className="py-1.5 px-4 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold text-xs"
                    >
                      Log
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogHoursTaskId(null)}
                      className="py-1.5 px-3 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-xs"
                    >
                      Cancel
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl min-h-[500px] flex flex-col items-center justify-center text-center">
              <Calendar className="w-12 h-12 text-slate-755 mb-4 animate-pulse" />
              <h3 className="text-md font-bold text-white">Select a Study Plan</h3>
              <p className="text-sm text-slate-550 mt-1 max-w-sm mx-auto">
                Select an active study plan from the left sidebar or fill out the form to generate a new calendar schedule.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudyPlanner;
