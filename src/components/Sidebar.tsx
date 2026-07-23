import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Layers, 
  BrainCircuit, 
  Bot, 
  BarChart3, 
  FileText, 
  Sparkles, 
  Flame, 
  Clock, 
  ChevronRight,
  GraduationCap,
  Code2
} from 'lucide-react';
import { NavigationTab, DailyStreak } from '../types';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  streak: DailyStreak;
  onOpenPomodoro: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  streak,
  onOpenPomodoro,
}) => {
  const { user, logout } = useAuth();
  const navItems = [
    { id: 'dashboard' as NavigationTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses' as NavigationTab, label: 'Courses & Modules', icon: BookOpen, badge: '4 Active' },
    { id: 'assignments' as NavigationTab, label: 'AI Coding Lab', icon: Code2, badge: 'Monitored', highlight: true },
    { id: 'flashcards' as NavigationTab, label: 'Smart Flashcards', icon: Layers, badge: 'SRS' },
    { id: 'quizzes' as NavigationTab, label: 'AI Quiz Lab', icon: BrainCircuit, badge: 'AI' },
    { id: 'tutor' as NavigationTab, label: 'AI Tutor Assistant', icon: Bot, badge: 'Live' },
    { id: 'analytics' as NavigationTab, label: 'Analytics & Insights', icon: BarChart3 },
    { id: 'notes' as NavigationTab, label: 'Notes & Knowledge', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 text-slate-700 flex flex-col h-screen sticky top-0 z-30 select-none shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 tracking-tight flex items-center gap-1">
              LearnLens <span className="text-xs px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-semibold border border-indigo-100">AI</span>
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">Personalized Learning Platform</p>
          </div>
        </div>
      </div>

      {/* Streak & Focus Banner */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center gap-1.5 text-amber-600 font-bold">
            <Flame className="w-4 h-4 fill-amber-500/20 text-amber-500 animate-bounce" />
            <span>{streak.count} Day Streak</span>
          </div>
          <button 
            onClick={onOpenPomodoro}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md border border-indigo-100 transition-colors font-semibold"
          >
            <Clock className="w-3 h-3" />
            <span>Focus Mode</span>
          </button>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full w-[75%]" />
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Learning Engine
        </div>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                isActive
                  ? 'bg-slate-100 text-indigo-600 font-semibold shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-indigo-600' : item.highlight ? 'text-indigo-500' : 'text-slate-400'
                }`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-indigo-100 text-indigo-700'
                    : item.highlight
                    ? 'bg-purple-50 text-purple-600 border border-purple-100'
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* AI Tutor Assistant Callout Widget */}
      <div className="p-3.5 mx-3 mb-3 rounded-2xl bg-slate-50 border border-slate-200 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-slate-900">AI Learning Companion</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-snug mb-2.5">
          Stuck on a concept? Get real-time step-by-step explanations & audio walkthroughs.
        </p>
        <button
          onClick={() => setActiveTab('tutor')}
          className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
        >
          <Sparkles className="w-3 h-3" />
          <span>Ask Tutor</span>
          <ChevronRight className="w-3 h-3 ml-auto" />
        </button>
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/80">
        {user ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-9 h-9 rounded-full object-cover shadow-xs ring-2 ring-indigo-500/20" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    {user.displayName ? user.displayName.charAt(0) : user.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{user.displayName || 'Scholar'}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('login')}
            className={`w-full py-2 px-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all border ${
              activeTab === 'login'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Create Account</span>
          </button>
        )}
      </div>
    </aside>
  );
};
