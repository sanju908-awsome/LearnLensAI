import React, { useState } from 'react';
import { 
  Sparkles, 
  Flame, 
  Clock, 
  Award, 
  BookOpen, 
  Play, 
  ChevronRight, 
  Layers, 
  BrainCircuit, 
  TrendingUp, 
  Target, 
  CheckCircle2, 
  Zap,
  ArrowUpRight,
  Video
} from 'lucide-react';
import { Course, FlashcardDeck, Quiz, DailyStreak, UserGoal, NavigationTab } from '../types';
import { useAuth } from '../context/AuthContext';
import { VideoPlayer } from './VideoPlayer';

interface DashboardViewProps {
  courses: Course[];
  decks: FlashcardDeck[];
  quizzes: Quiz[];
  streak: DailyStreak;
  goals: UserGoal[];
  setActiveTab: (tab: NavigationTab) => void;
  onSelectCourse: (course: Course) => void;
  onOpenPomodoro: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  courses,
  decks,
  quizzes,
  streak,
  goals,
  setActiveTab,
  onSelectCourse,
  onOpenPomodoro,
}) => {
  const { user } = useAuth();
  const [showVideoHero, setShowVideoHero] = useState<boolean>(true);
  const activeCourse = courses[0];
  const featuredLesson = activeCourse?.modules[0]?.lessons[0];

  const totalMasteredCards = decks.reduce(
    (acc, deck) => acc + deck.cards.filter(c => c.mastered).length, 0
  );

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Learner';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome & AI Daily Insight Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1e1b4b] via-[#282561] to-[#312e81] border border-indigo-900 p-6 md:p-8 shadow-md">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 border border-white/20 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>AI Learning Intelligence Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Welcome back, {displayName}! 👋
            </h1>
            <p className="text-slate-200 text-sm leading-relaxed">
              Your cognitive retention is at <span className="text-emerald-400 font-bold">88%</span>. Your AI coach suggests watching the featured lesson video on <span className="text-indigo-200 font-semibold">Self-Attention & Transformers</span> to boost recall.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowVideoHero(!showVideoHero)}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md transition-all"
              >
                <Video className="w-4 h-4 text-white" />
                <span>{showVideoHero ? 'Hide Home Video Player' : 'Play Featured Lesson Video'}</span>
              </button>
              <button
                onClick={() => setActiveTab('tutor')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 flex items-center gap-2 transition-all"
              >
                <Sparkles className="w-4 h-4 text-purple-300" />
                <span>Ask AI Tutor</span>
              </button>
            </div>
          </div>

          {/* Daily Goal Mini Wheel */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col items-center justify-center text-center min-w-[200px] shadow-sm">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white/20"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-indigo-400"
                  strokeDasharray="75, 100"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-base font-bold text-white">45m</span>
                <span className="text-[10px] text-slate-300">/ 60m</span>
              </div>
            </div>
            <p className="text-xs font-semibold text-white mt-2">Daily Study Goal</p>
            <p className="text-[11px] text-emerald-400 font-bold">75% Completed</p>
          </div>
        </div>
      </div>

      {/* Featured Video Player Banner on Home Page */}
      {showVideoHero && featuredLesson && featuredLesson.youtubeId && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-600" />
              <span>Featured Video Lesson: {featuredLesson.title}</span>
            </h2>
            <button
              onClick={() => onSelectCourse(activeCourse)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>View Course Curriculum</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <VideoPlayer
            youtubeId={featuredLesson.youtubeId}
            title={featuredLesson.title}
            durationMinutes={featuredLesson.durationMinutes}
            chapters={featuredLesson.chapters}
            summary={featuredLesson.summary}
            keyTakeaways={featuredLesson.keyTakeaways}
            content={featuredLesson.content}
          />
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Streak Count</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Flame className="w-5 h-5 fill-amber-500/20" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{streak.count} Days</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +1 today
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Consistency rank: Top 5%</p>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Study Time Today</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">45 mins</span>
            <span className="text-xs font-semibold text-slate-500">/ 60m</span>
          </div>
          <button 
            onClick={onOpenPomodoro}
            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold mt-1 inline-flex items-center gap-1"
          >
            Start Focus Timer →
          </button>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Mastered Flashcards</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalMasteredCards} Cards</span>
            <span className="text-xs font-semibold text-purple-600">SRS Active</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">5 cards due for review</p>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Avg Quiz Score</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">88%</span>
            <span className="text-xs font-semibold text-emerald-600">High Mastery</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Based on 8 quizzes taken</p>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Resume Course & AI Recommendations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Course Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">In-Progress Course</h3>
              </div>
              <button
                onClick={() => setActiveTab('courses')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <span>View All Courses</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-start md:items-center">
              <img
                src={activeCourse.thumbnail}
                alt={activeCourse.title}
                className="w-full md:w-36 h-28 object-cover rounded-lg border border-slate-200"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                    {activeCourse.category}
                  </span>
                  <span className="text-xs text-slate-500">• {activeCourse.level}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">{activeCourse.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{activeCourse.description}</p>
                
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-xs text-slate-600 font-medium">
                    <span>Overall Progress</span>
                    <span className="text-indigo-600 font-bold">{activeCourse.progressPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${activeCourse.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSelectCourse(activeCourse)}
                className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Continue</span>
              </button>
            </div>
          </div>

          {/* AI Recommended Quick Practice Grid */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-base">AI Personalized Recommendations</h3>
              </div>
              <span className="text-xs text-slate-500">Updated 5m ago</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div 
                onClick={() => setActiveTab('flashcards')}
                className="bg-slate-50 border border-slate-200 hover:border-indigo-300 p-4 rounded-xl cursor-pointer transition-all group hover:bg-indigo-50/30"
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
                    <Layers className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    5 Cards Due
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-3 group-hover:text-indigo-600 transition-colors">
                  Flashcard Review: RoPE & Attention
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  Spaced repetition algorithm scheduled this review based on your previous score.
                </p>
                <div className="mt-3 flex items-center text-xs font-semibold text-indigo-600 gap-1">
                  <span>Start Review Session</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div 
                onClick={() => setActiveTab('quizzes')}
                className="bg-slate-50 border border-slate-200 hover:border-purple-300 p-4 rounded-xl cursor-pointer transition-all group hover:bg-purple-50/30"
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                    <BrainCircuit className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                    10 Min Quiz
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mt-3 group-hover:text-purple-600 transition-colors">
                  Adaptive AI Quiz: Scaled Dot-Product
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  Test your understanding of matrix scaling factors and query/key projections.
                </p>
                <div className="mt-3 flex items-center text-xs font-semibold text-purple-600 gap-1">
                  <span>Launch Quiz</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Weekly Target & Weak Area Radar */}
        <div className="space-y-6">
          {/* Daily Goals Widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">Active Daily Goals</h3>
              </div>
            </div>

            <div className="space-y-3">
              {goals.map((goal) => {
                const percent = Math.min(100, Math.round((goal.completedMinutesToday / goal.targetMinutesPerDay) * 100));
                return (
                  <div key={goal.id} className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        {percent >= 100 ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-indigo-600" />
                        )}
                        {goal.title}
                      </span>
                      <span className="text-slate-500 font-medium">{goal.completedMinutesToday}/{goal.targetMinutesPerDay}m</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          percent >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Focus & Weak Area Recommendations */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-indigo-600">
              <Sparkles className="w-4 h-4" />
              <h3 className="font-bold text-slate-900 text-sm">Focus Areas (AI Insight)</h3>
            </div>
            <p className="text-xs text-slate-500">
              Topics requiring additional practice based on your recent quiz responses:
            </p>
            <ul className="space-y-2">
              <li className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-xs text-amber-900 font-semibold flex items-center justify-between">
                <span>Rotary Positional Embeddings (RoPE)</span>
                <button onClick={() => setActiveTab('tutor')} className="text-[10px] text-amber-700 underline hover:text-amber-900">
                  Ask Tutor
                </button>
              </li>
              <li className="bg-indigo-50 border border-indigo-200 p-2.5 rounded-xl text-xs text-indigo-900 font-semibold flex items-center justify-between">
                <span>KV Cache Memory Management</span>
                <button onClick={() => setActiveTab('tutor')} className="text-[10px] text-indigo-700 underline hover:text-indigo-900">
                  Ask Tutor
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
