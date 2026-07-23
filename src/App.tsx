import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { CourseCatalogueView } from './components/CourseCatalogueView';
import { FlashcardsView } from './components/FlashcardsView';
import { QuizView } from './components/QuizView';
import { AITutorView } from './components/AITutorView';
import { AnalyticsView } from './components/AnalyticsView';
import { NotesView } from './components/NotesView';
import { CodingAssignmentView } from './components/CodingAssignmentView';
import { LoginPage } from './components/LoginPage';
import { PomodoroModal } from './components/PomodoroModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loader2 } from 'lucide-react';

import { 
  initialCourses, 
  initialDecks, 
  initialQuizzes, 
  initialNotes, 
  initialAnalytics, 
  initialStreak, 
  initialGoals 
} from './data/mockData';

import { NavigationTab, Course, FlashcardDeck, Quiz, StudyNote, UserAnalytics } from './types';
import { 
  subscribeUserNotes, 
  subscribeUserDecks, 
  subscribeUserAnalytics, 
  subscribeDailyStreak,
  saveNoteToFirestore,
  saveDeckToFirestore,
  saveUserAnalyticsToFirestore,
  saveDailyStreakToFirestore
} from './lib/firebase';

function MainApp() {
  const { user, loading } = useAuth();
  const [isGuest, setIsGuest] = useState(false);
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  const [decks, setDecks] = useState<FlashcardDeck[]>(initialDecks);
  const [quizzes, setQuizzes] = useState<Quiz[]>(initialQuizzes);
  const [notes, setNotes] = useState<StudyNote[]>(initialNotes);
  const [analytics, setAnalytics] = useState<UserAnalytics>(initialAnalytics);
  const [streak, setStreak] = useState(initialStreak);
  const [goals, setGoals] = useState(initialGoals);

  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);

  // Auto transition to dashboard when user logs in, or reset guest mode when user logs out
  useEffect(() => {
    if (user) {
      setActiveTab('dashboard');
    } else {
      setIsGuest(false);
    }
  }, [user]);

  // Firestore Real-time Sync when logged in
  useEffect(() => {
    if (!user) {
      setNotes(initialNotes);
      setDecks(initialDecks);
      setAnalytics(initialAnalytics);
      setStreak(initialStreak);
      return;
    }

    // Subscribe to Firestore notes
    const unsubNotes = subscribeUserNotes(user.uid, (remoteNotes) => {
      if (remoteNotes.length > 0) {
        setNotes(remoteNotes);
      } else {
        // Seed initial notes for new user in Firestore
        initialNotes.forEach((n) => {
          saveNoteToFirestore(user.uid, n);
        });
      }
    });

    // Subscribe to Firestore decks
    const unsubDecks = subscribeUserDecks(user.uid, (remoteDecks) => {
      if (remoteDecks.length > 0) {
        setDecks(remoteDecks);
      } else {
        initialDecks.forEach((d) => {
          saveDeckToFirestore(user.uid, d);
        });
      }
    });

    // Subscribe to Analytics
    const unsubAnalytics = subscribeUserAnalytics(user.uid, (remoteAnalytics) => {
      if (remoteAnalytics) {
        setAnalytics(remoteAnalytics);
      } else {
        saveUserAnalyticsToFirestore(user.uid, initialAnalytics);
      }
    });

    // Subscribe to Streak
    const unsubStreak = subscribeDailyStreak(user.uid, (remoteStreak) => {
      if (remoteStreak) {
        setStreak({
          count: remoteStreak.count,
          lastActiveDate: remoteStreak.lastActiveDate,
          weeklyHistory: initialStreak.weeklyHistory
        });
      } else {
        saveDailyStreakToFirestore(user.uid, initialStreak);
      }
    });

    return () => {
      unsubNotes && unsubNotes();
      unsubDecks && unsubDecks();
      unsubAnalytics && unsubAnalytics();
      unsubStreak && unsubStreak();
    };
  }, [user]);

  // Loading spinner while auth state resolves
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-sans p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-xs font-semibold text-slate-300">Initializing LearnLens AI Workspace...</p>
        </div>
      </div>
    );
  }

  // Show Login Page first when unauthenticated and not explicitly in guest mode
  if (!user && !isGuest && activeTab !== 'login') {
    return (
      <LoginPage
        onSuccess={() => {
          setActiveTab('dashboard');
        }}
        onContinueAsGuest={() => {
          setIsGuest(true);
          setActiveTab('dashboard');
        }}
      />
    );
  }

  const handleGlobalSearch = (query: string) => {
    setActiveTab('courses');
  };

  const handleSaveNote = (newNote: { title: string; content: string; tags: string[]; sourceCourse?: string }) => {
    const createdNote: StudyNote = {
      id: `note_${Date.now()}`,
      title: newNote.title,
      content: newNote.content,
      tags: newNote.tags,
      updatedAt: new Date().toISOString().split('T')[0],
      sourceCourse: newNote.sourceCourse
    };

    if (user) {
      saveNoteToFirestore(user.uid, createdNote);
    } else {
      setNotes((prev) => [createdNote, ...prev]);
    }
  };

  const handleUpdateDecks = (updatedDecks: FlashcardDeck[] | ((prev: FlashcardDeck[]) => FlashcardDeck[])) => {
    if (typeof updatedDecks === 'function') {
      setDecks((prev) => {
        const next = updatedDecks(prev);
        if (user) {
          next.forEach((d) => saveDeckToFirestore(user.uid, d));
        }
        return next;
      });
    } else {
      setDecks(updatedDecks);
      if (user) {
        updatedDecks.forEach((d) => saveDeckToFirestore(user.uid, d));
      }
    }
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            courses={courses}
            decks={decks}
            quizzes={quizzes}
            streak={streak}
            goals={goals}
            setActiveTab={setActiveTab}
            onSelectCourse={(course) => {
              setSelectedCourse(course);
              setActiveTab('courses');
            }}
            onOpenPomodoro={() => setIsPomodoroOpen(true)}
          />
        );
      case 'courses':
        return (
          <CourseCatalogueView
            courses={courses}
            selectedCourse={selectedCourse}
            setSelectedCourse={setSelectedCourse}
            setActiveTab={setActiveTab}
            onSaveNote={handleSaveNote}
          />
        );
      case 'assignments':
        return (
          <CodingAssignmentView
            onNavigateToCourse={() => setActiveTab('courses')}
          />
        );
      case 'flashcards':
        return (
          <FlashcardsView
            decks={decks}
            setDecks={handleUpdateDecks}
          />
        );
      case 'quizzes':
        return (
          <QuizView
            quizzes={quizzes}
            setQuizzes={setQuizzes}
          />
        );
      case 'tutor':
        return (
          <AITutorView
            onSaveNote={handleSaveNote}
          />
        );
      case 'analytics':
        return (
          <AnalyticsView
            analytics={analytics}
          />
        );
      case 'notes':
        return (
          <NotesView
            notes={notes}
            setNotes={(updated) => {
              if (typeof updated === 'function') {
                setNotes((prev) => {
                  const next = updated(prev);
                  return next;
                });
              } else {
                setNotes(updated);
              }
            }}
            setActiveTab={setActiveTab}
          />
        );
      case 'login':
        return (
          <LoginPage
            onSuccess={() => setActiveTab('dashboard')}
            onContinueAsGuest={() => {
              setIsGuest(true);
              setActiveTab('dashboard');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        streak={streak}
        onOpenPomodoro={() => setIsPomodoroOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto custom-scrollbar">
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          streak={streak}
          onOpenPomodoro={() => setIsPomodoroOpen(true)}
          onGlobalSearch={handleGlobalSearch}
        />

        {/* View Stage */}
        <main className="flex-1 pb-12">
          {renderActiveView()}
        </main>
      </div>

      {/* Focus Mode Pomodoro Modal */}
      <PomodoroModal
        isOpen={isPomodoroOpen}
        onClose={() => setIsPomodoroOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

