import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  Clock, 
  Bell, 
  Flame, 
  BookOpen,
  X,
  LogOut,
  User as UserIcon,
  LogIn
} from 'lucide-react';
import { NavigationTab, DailyStreak } from '../types';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  streak: DailyStreak;
  onOpenPomodoro: () => void;
  onGlobalSearch: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  streak,
  onOpenPomodoro,
  onGlobalSearch,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, login, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const getPageTitle = (tab: NavigationTab) => {
    const userName = user?.displayName ? user.displayName.split(' ')[0] : 'Learner';
    switch (tab) {
      case 'dashboard':
        return { title: 'Learning Overview', subtitle: `Welcome back, ${userName}! Here is your daily AI learning plan.` };
      case 'courses':
        return { title: 'Courses & Micro-Modules', subtitle: 'Explore interactive lessons with instant AI summarization.' };
      case 'flashcards':
        return { title: 'Smart Flashcard Decks', subtitle: 'Spaced repetition system powered by active recall.' };
      case 'quizzes':
        return { title: 'AI Quiz Lab', subtitle: 'Test your knowledge with custom AI-generated adaptive assessments.' };
      case 'tutor':
        return { title: 'AI Tutor Assistant', subtitle: 'Interactive 24/7 personal tutor with voice readout and step-by-step guidance.' };
      case 'analytics':
        return { title: 'Analytics & Insights', subtitle: 'Track study velocity, topic mastery, and weak areas.' };
      case 'notes':
        return { title: 'Notes & Knowledge Hub', subtitle: 'Your centralized AI study notes, summaries, and synthesis.' };
      default:
        return { title: 'LearnLens AI', subtitle: 'Personalized Learning Platform' };
    }
  };

  const { title, subtitle } = getPageTitle(activeTab);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onGlobalSearch(searchQuery);
    }
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Title & Subtitle */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          {title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[200px] lg:min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses, lessons, reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(''); onGlobalSearch(''); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Quick AI Ask Trigger */}
        <button
          onClick={() => setActiveTab('tutor')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask AI</span>
        </button>

        {/* Focus Mode Button */}
        <button
          onClick={onOpenPomodoro}
          className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors relative"
          title="Pomodoro Focus Timer"
        >
          <Clock className="w-4 h-4" />
        </button>

        {/* Streak Pill */}
        <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-xl text-xs font-bold">
          <Flame className="w-4 h-4 text-amber-500 fill-amber-500/20" />
          <span>{streak.count}d</span>
        </div>

        {/* Auth / Profile Section */}
        <div className="relative border-l border-slate-200 pl-3 ml-1">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-6 h-6 rounded-lg object-cover" />
                ) : (
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                    {user.displayName ? user.displayName.charAt(0) : 'U'}
                  </div>
                )}
                <span className="text-xs font-semibold text-slate-800 hidden md:inline truncate max-w-[100px]">
                  {user.displayName || 'Learner'}
                </span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.displayName}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setShowProfileMenu(false); logout(); }}
                    className="w-full mt-1 px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 rounded-xl font-medium flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setActiveTab('login')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

