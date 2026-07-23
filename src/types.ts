export interface CodingAssignmentTestCase {
  id: string;
  description: string;
  input: string;
  expectedOutput: string;
}

export interface CodingAssignment {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  language: 'python' | 'typescript';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  starterCode: string;
  solutionCode?: string;
  hints: string[];
  conceptsTested: string[];
  testCases: CodingAssignmentTestCase[];
}

export interface CodingDiagnosticResult {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  overallScore: number;
  timeSpentSeconds: number;
  attemptsCount: number;
  hintsUsedCount: number;
  completedAt: string;
  strongAreas: { concept: string; reason: string }[];
  weakAreas: { concept: string; reason: string; severity: 'High' | 'Medium' | 'Low' }[];
  revisionRoadmap: { phase: string; title: string; actionStep: string; estimatedTime: string }[];
  recommendedVideos: { lessonId?: string; courseId?: string; title: string; youtubeId?: string; reason: string }[];
  aiSummary: string;
}

export type NavigationTab = 
  | 'dashboard'
  | 'courses'
  | 'assignments'
  | 'flashcards'
  | 'quizzes'
  | 'tutor'
  | 'analytics'
  | 'notes'
  | 'login';

export interface DailyStreak {
  count: number;
  lastActiveDate: string;
  weeklyHistory: { day: string; active: boolean; minutes: number }[];
}

export interface UserGoal {
  id: string;
  title: string;
  targetMinutesPerDay: number;
  completedMinutesToday: number;
  category: string;
}

export interface LessonChapter {
  title: string;
  time: string;
  timestampSeconds: number;
}

export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  content: string;
  youtubeId?: string;
  videoUrl?: string;
  chapters?: LessonChapter[];
  summary?: string;
  keyTakeaways?: string[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  instructor: string;
  thumbnail: string;
  progressPercent: number;
  totalDurationMinutes: number;
  modules: Module[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  category: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  lastReviewed?: string;
  intervalDays?: number;
  mastered?: boolean;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  description: string;
  category: string;
  cardCount: number;
  cards: Flashcard[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: QuizQuestion[];
  timeLimitMinutes?: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  date: string;
  answers: { questionId: string; selectedIndex: number; isCorrect: boolean }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  hasAudio?: boolean;
  audioBase64?: string;
  suggestedAction?: {
    type: 'create_flashcards' | 'start_quiz' | 'save_note';
    payload: any;
  };
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
  sourceCourse?: string;
}

export interface UserAnalytics {
  totalHoursStudied: number;
  coursesCompleted: number;
  quizzesTaken: number;
  cardsMastered: number;
  averageQuizScorePercent: number;
  subjectMastery: { subject: string; score: number }[];
  weeklyActivity: { day: string; hours: number }[];
  weakTopics: string[];
  recommendedFocus: string[];
}
