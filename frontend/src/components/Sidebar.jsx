import React, { useContext, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  MessageSquare,
  Mic,
  Calendar,
  BarChart3,
  ShieldAlert,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  GraduationCap
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Notes Summarizer', path: '/notes', icon: BookOpen },
    { name: 'AI Quiz Generator', path: '/quizzes', icon: HelpCircle },
    { name: 'Chat with PDF', path: '/chat', icon: MessageSquare },
    { name: 'Voice Assistant', path: '/voice', icon: Mic },
    { name: 'Study Planner', path: '/planner', icon: Calendar },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  // If user is admin, append Admin Panel option
  if (user && user.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: ShieldAlert });
  }

  const activeStyle = 'bg-blue-600/20 text-blue-400 border-r-4 border-blue-500';
  const inactiveStyle = 'text-slate-400 hover:bg-slate-800/50 hover:text-white';

  return (
    <>
      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-slate-900 border border-slate-800 text-white shadow-lg"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#0f172a] border-r border-slate-800 transition-all duration-300
          ${collapsed ? 'w-20' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* App Logo/Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-800">
          <div className="flex items-center space-x-3 overflow-hidden">
            <GraduationCap className="w-8 h-8 text-blue-500 flex-shrink-0" />
            {!collapsed && (
              <span className="font-bold text-lg text-white whitespace-nowrap">
                Study<span className="text-blue-500">Mate</span>
              </span>
            )}
          </div>
          {/* Collapse toggle (desktop only) */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center py-3 px-4 rounded-xl font-medium transition-all group ${
                  isActive ? activeStyle : inactiveStyle
                }`
              }
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${collapsed ? 'mr-0' : 'mr-4'}`} />
              {!collapsed && <span>{item.name}</span>}
              {collapsed && (
                <div className="absolute left-24 scale-0 group-hover:scale-100 bg-slate-950 text-white text-xs px-2.5 py-1.5 rounded-md border border-slate-800 pointer-events-none transition-all duration-200">
                  {item.name}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Panel (Theme Toggle + User details + Logout) */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center w-full py-2.5 px-4 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-colors"
          >
            {darkMode ? (
              <>
                <Sun className={`w-5 h-5 ${collapsed ? 'mr-0' : 'mr-4'} text-amber-400`} />
                {!collapsed && <span>Light Mode</span>}
              </>
            ) : (
              <>
                <Moon className={`w-5 h-5 ${collapsed ? 'mr-0' : 'mr-4'} text-blue-400`} />
                {!collapsed && <span>Dark Mode</span>}
              </>
            )}
          </button>

          {/* User profile brief & Logout */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800/50">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 text-white font-semibold flex-shrink-0">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.role?.toUpperCase()}</p>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;
