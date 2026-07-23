import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer,
  collection,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { StudyNote, FlashcardDeck, QuizAttempt, ChatMessage, UserAnalytics, DailyStreak, CodingDiagnosticResult } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard test connection to test client online/offline status
export async function testFirebaseConnection() {
  try {
    await getDocFromServer(doc(db, '_connection_test_', 'ping'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase test connection: Client appears offline. Check network configuration.');
    }
  }
}
testFirebaseConnection();

// Structured Error Handling as mandated by firebase-integration skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Authentication Helpers
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // Write public user profile
    if (result.user) {
      const userRef = doc(db, 'users', result.user.uid, 'public', 'profile');
      await setDoc(userRef, {
        uid: result.user.uid,
        displayName: result.user.displayName || 'Learner',
        email: result.user.email || '',
        photoURL: result.user.photoURL || '',
        createdAt: new Date().toISOString()
      }, { merge: true });
    }
    return result.user;
  } catch (error) {
    console.error('Google Sign In Error:', error);
    throw error;
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout Error:', error);
    throw error;
  }
}

// Real-Time Listeners & Firestore Operations

// 1. Notes
export function subscribeUserNotes(userId: string, callback: (notes: StudyNote[]) => void) {
  const path = 'notes';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      const notesList: StudyNote[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        notesList.push({
          id: docSnap.id,
          title: data.title || '',
          content: data.content || '',
          tags: Array.isArray(data.tags) ? data.tags : [],
          updatedAt: data.updatedAt || new Date().toISOString().split('T')[0],
          sourceCourse: data.sourceCourse
        });
      });
      callback(notesList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveNoteToFirestore(userId: string, note: { id?: string; title: string; content: string; tags: string[]; sourceCourse?: string }) {
  const path = 'notes';
  try {
    const noteId = note.id || `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const noteRef = doc(db, path, noteId);
    const payload = {
      userId,
      title: note.title,
      content: note.content,
      tags: note.tags,
      updatedAt: new Date().toISOString().split('T')[0],
      sourceCourse: note.sourceCourse || ''
    };
    await setDoc(noteRef, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNoteFromFirestore(noteId: string) {
  const path = `notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 2. Flashcard Decks
export function subscribeUserDecks(userId: string, callback: (decks: FlashcardDeck[]) => void) {
  const path = 'flashcardDecks';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      const decksList: FlashcardDeck[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        decksList.push({
          id: docSnap.id,
          title: data.title || '',
          description: data.description || '',
          category: data.category || 'General',
          cardCount: Array.isArray(data.cards) ? data.cards.length : 0,
          cards: Array.isArray(data.cards) ? data.cards : []
        });
      });
      callback(decksList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDeckToFirestore(userId: string, deck: FlashcardDeck) {
  const path = 'flashcardDecks';
  try {
    const deckRef = doc(db, path, deck.id);
    await setDoc(deckRef, {
      userId,
      title: deck.title,
      description: deck.description,
      category: deck.category,
      cardCount: deck.cards.length,
      cards: deck.cards
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// 3. Quiz Attempts
export function subscribeUserQuizAttempts(userId: string, callback: (attempts: QuizAttempt[]) => void) {
  const path = 'quizAttempts';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      const attemptsList: QuizAttempt[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        attemptsList.push({
          id: docSnap.id,
          quizId: data.quizId || '',
          quizTitle: data.quizTitle || '',
          score: data.score || 0,
          totalQuestions: data.totalQuestions || 0,
          date: data.date || new Date().toISOString(),
          answers: data.answers || []
        });
      });
      callback(attemptsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveQuizAttemptToFirestore(userId: string, attempt: QuizAttempt) {
  const path = 'quizAttempts';
  try {
    const attemptRef = doc(db, path, attempt.id || `attempt_${Date.now()}`);
    await setDoc(attemptRef, {
      userId,
      quizId: attempt.quizId,
      quizTitle: attempt.quizTitle,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      date: attempt.date,
      answers: attempt.answers || []
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// 4. Tutor Chat Messages
export function subscribeUserChatMessages(userId: string, callback: (messages: ChatMessage[]) => void) {
  const path = 'chatMessages';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        messages.push({
          id: docSnap.id,
          sender: data.sender || 'user',
          text: data.text || '',
          timestamp: data.timestamp || '',
          hasAudio: data.hasAudio,
          suggestedAction: data.suggestedAction
        });
      });
      // Sort chronologically
      messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      callback(messages);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveChatMessageToFirestore(userId: string, msg: ChatMessage) {
  const path = 'chatMessages';
  try {
    const msgRef = doc(db, path, msg.id || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`);
    await setDoc(msgRef, {
      userId,
      sender: msg.sender,
      text: msg.text,
      timestamp: msg.timestamp || new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// 6. Coding Diagnostic Results
export function subscribeUserCodingDiagnostics(userId: string, callback: (results: CodingDiagnosticResult[]) => void) {
  const path = 'codingDiagnostics';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      const resultsList: CodingDiagnosticResult[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        resultsList.push({
          id: docSnap.id,
          assignmentId: data.assignmentId || '',
          assignmentTitle: data.assignmentTitle || '',
          overallScore: data.overallScore || 0,
          timeSpentSeconds: data.timeSpentSeconds || 0,
          attemptsCount: data.attemptsCount || 0,
          hintsUsedCount: data.hintsUsedCount || 0,
          completedAt: data.completedAt || new Date().toISOString(),
          strongAreas: data.strongAreas || [],
          weakAreas: data.weakAreas || [],
          revisionRoadmap: data.revisionRoadmap || [],
          recommendedVideos: data.recommendedVideos || [],
          aiSummary: data.aiSummary || ''
        });
      });
      callback(resultsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCodingDiagnosticToFirestore(userId: string, result: CodingDiagnosticResult) {
  const path = 'codingDiagnostics';
  try {
    const diagRef = doc(db, path, result.id || `diag_${Date.now()}`);
    await setDoc(diagRef, {
      userId,
      ...result
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
export function subscribeUserAnalytics(userId: string, callback: (analytics: UserAnalytics | null) => void) {
  const path = `userAnalytics/${userId}`;
  try {
    return onSnapshot(doc(db, 'userAnalytics', userId), (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as UserAnalytics);
      } else {
        callback(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserAnalyticsToFirestore(userId: string, analytics: UserAnalytics) {
  const path = `userAnalytics/${userId}`;
  try {
    await setDoc(doc(db, 'userAnalytics', userId), {
      ...analytics,
      userId
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeDailyStreak(userId: string, callback: (streak: DailyStreak | null) => void) {
  const path = `dailyStreaks/${userId}`;
  try {
    return onSnapshot(doc(db, 'dailyStreaks', userId), (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as DailyStreak);
      } else {
        callback(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDailyStreakToFirestore(userId: string, streak: DailyStreak) {
  const path = `dailyStreaks/${userId}`;
  try {
    await setDoc(doc(db, 'dailyStreaks', userId), {
      ...streak,
      userId
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
