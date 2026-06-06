import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Toast from '../components/Toast';
import { adminAPI } from '../services/api';
import { Users, FileText, BarChart3, Trash2, Calendar, ShieldAlert } from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [notes, setNotes] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [usersRes, notesRes, statsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getAllNotes(),
        adminAPI.getStats(),
      ]);
      setUsers(usersRes.data.data);
      setNotes(notesRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      console.error(err);
      setToast({ message: 'Failed to retrieve admin details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('WARNING: Deleting this user will permanently remove their notes, summaries, and history. Proceed?')) {
      return;
    }

    try {
      await adminAPI.deleteUser(id);
      setToast({ message: 'User deleted successfully!', type: 'success' });
      fetchAdminData();
    } catch (err) {
      console.error(err);
      setToast({
        message: err.response?.data?.message || 'Failed to delete user',
        type: 'error',
      });
    }
  };

  if (loading) {
    return <Loader message="Accessing admin logs..." />;
  }

  const statCards = [
    { title: 'Total Registered Users', value: stats?.users || 0, icon: <Users className="w-5 h-5 text-blue-400" /> },
    { title: 'Documents Parsed', value: stats?.notes || 0, icon: <FileText className="w-5 h-5 text-purple-400" /> },
    { title: 'Active AI Summaries', value: stats?.summaries || 0, icon: <BarChart3 className="w-5 h-5 text-emerald-400" /> },
    { title: 'Study Schedules Set', value: stats?.studyPlans || 0, icon: <Calendar className="w-5 h-5 text-amber-400" /> },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Admin Control Room" subtitle="System statistics, user registers and documents audit logs" />

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
        {/* System Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, idx) => (
            <div key={idx} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{card.title}</p>
                <p className="text-2xl font-bold text-white mt-1.5">{card.value}</p>
              </div>
              <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                {card.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Double tables view */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User management list */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[400px]">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              Manage Registered Users
            </h2>

            <div className="flex-1 overflow-y-auto border border-slate-850 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-semibold uppercase border-b border-slate-850">
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/50">
                  {users.map((user) => (
                    <tr key={user._id} className="text-slate-300 hover:bg-slate-800/20">
                      <td className="p-3.5 font-semibold text-white">{user.name}</td>
                      <td className="p-3.5">{user.email}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          user.role === 'admin' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System uploaded notes list */}
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[400px]">
            <h2 className="font-bold text-white text-md mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-500" />
              System Documents Audit Log
            </h2>

            <div className="flex-1 overflow-y-auto border border-slate-850 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-semibold uppercase border-b border-slate-850">
                    <th className="p-3.5">Title</th>
                    <th className="p-3.5">Uploader</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/50">
                  {notes.map((note) => (
                    <tr key={note._id} className="text-slate-300 hover:bg-slate-800/20">
                      <td className="p-3.5 font-semibold text-white max-w-[150px] truncate" title={note.title}>
                        {note.title}
                      </td>
                      <td className="p-3.5 truncate max-w-[100px]">{note.user?.name || 'Unknown'}</td>
                      <td className="p-3.5">
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-600/10 text-blue-400 font-bold border border-blue-500/15">
                          {note.fileType.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3.5">{Math.round(note.size / 1024)} KB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;
