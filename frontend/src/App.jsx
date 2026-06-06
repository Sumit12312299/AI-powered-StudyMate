import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NotesSummarizer from './pages/NotesSummarizer';
import QuizGenerator from './pages/QuizGenerator';
import ChatPDF from './pages/ChatPDF';
import VoiceAssistant from './pages/VoiceAssistant';
import StudyPlanner from './pages/StudyPlanner';
import Analytics from './pages/Analytics';
import AdminPanel from './pages/AdminPanel';

function App() {
  const { user } = useContext(AuthContext);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes (Public) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard and Core App routes (Protected) */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen w-screen bg-[#0B0F19] text-slate-100 overflow-hidden font-sans">
                {/* Responsive Sidebar */}
                <Sidebar />

                {/* Main panel content panel */}
                <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/notes" element={<NotesSummarizer />} />
                    <Route path="/quizzes" element={<QuizGenerator />} />
                    <Route path="/chat" element={<ChatPDF />} />
                    <Route path="/voice" element={<VoiceAssistant />} />
                    <Route path="/planner" element={<StudyPlanner />} />
                    <Route path="/analytics" element={<Analytics />} />
                    
                    {/* Admin Panel (Admin only) */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminPanel />
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback routing */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
