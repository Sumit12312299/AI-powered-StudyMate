import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Sparkles, Award } from 'lucide-react';

const Header = ({ title = 'Dashboard', subtitle = 'Welcome back to your study desk' }) => {
  const { user } = useContext(AuthContext);

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between py-6 px-4 md:px-8 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md sticky top-0 z-30">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          {title}
          {title === 'Dashboard' && <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />}
        </h1>
        <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
      </div>

      <div className="flex items-center space-x-4 mt-4 sm:mt-0">
        {user?.role === 'admin' && (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Award className="w-3.5 h-3.5" />
            Admin Mode
          </span>
        )}
        <div className="hidden md:flex flex-col text-right">
          <span className="text-sm font-semibold text-white">Hello, {user?.name || 'Student'}</span>
          <span className="text-xs text-slate-500">Ready to learn today?</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
