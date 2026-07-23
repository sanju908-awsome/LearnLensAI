import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  Clock, 
  Award, 
  CheckCircle2, 
  XCircle, 
  RotateCw, 
  Loader2, 
  ChevronRight, 
  Plus, 
  HelpCircle,
  BarChart3
} from 'lucide-react';
import { Quiz, QuizQuestion, QuizAttempt } from '../types';
import { useAuth } from '../context/AuthContext';
import { saveQuizAttemptToFirestore } from '../lib/firebase';

interface QuizViewProps {
  quizzes: Quiz[];
  setQuizzes: React.Dispatch<React.SetStateAction<Quiz[]>>;
}

export const QuizView: React.FC<QuizViewProps> = ({
  quizzes,
  setQuizzes,
}) => {
  const { user } = useAuth();
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(quizzes[0] || null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Generator modal state
  const [showGenModal, setShowGenModal] = useState<boolean>(false);
  const [genTopic, setGenTopic] = useState<string>('');
  const [genDifficulty, setGenDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [genCount, setGenCount] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const currentQuiz = activeQuiz || quizzes[0];
  const question: QuizQuestion | undefined = currentQuiz?.questions[currentQuestionIdx];

  const handleSelectOption = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
    setUserAnswers((prev) => ({ ...prev, [currentQuestionIdx]: index }));
  };

  const handleNextQuestion = () => {
    if (currentQuiz && currentQuestionIdx < currentQuiz.questions.length - 1) {
      const nextIdx = currentQuestionIdx + 1;
      setCurrentQuestionIdx(nextIdx);
      setSelectedOption(userAnswers[nextIdx] !== undefined ? userAnswers[nextIdx] : null);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIdx > 0) {
      const prevIdx = currentQuestionIdx - 1;
      setCurrentQuestionIdx(prevIdx);
      setSelectedOption(userAnswers[prevIdx] !== undefined ? userAnswers[prevIdx] : null);
    }
  };

  const handleFinishQuiz = () => {
    setIsSubmitted(true);
    if (user && currentQuiz) {
      const scoreRes = calculateScore();
      const attempt: QuizAttempt = {
        id: `attempt_${Date.now()}`,
        quizId: currentQuiz.id,
        quizTitle: currentQuiz.title,
        score: scoreRes.scorePercent,
        totalQuestions: scoreRes.total,
        date: new Date().toISOString(),
        answers: currentQuiz.questions.map((q, idx) => ({
          questionId: q.id,
          selectedIndex: userAnswers[idx] ?? -1,
          isCorrect: userAnswers[idx] === q.correctIndex
        }))
      };
      saveQuizAttemptToFirestore(user.uid, attempt);
    }
  };

  const calculateScore = () => {
    if (!currentQuiz) return { correct: 0, total: 0, scorePercent: 0 };
    let correct = 0;
    currentQuiz.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        correct++;
      }
    });
    const total = currentQuiz.questions.length;
    const scorePercent = Math.round((correct / total) * 100);
    return { correct, total, scorePercent };
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setUserAnswers({});
    setIsSubmitted(false);
  };

  const handleGenerateQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTopic.trim()) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: genTopic,
          difficulty: genDifficulty,
          questionCount: genCount,
        }),
      });

      const data = await res.json();
      if (data.quiz && data.quiz.questions) {
        const newQuiz: Quiz = {
          id: `quiz_${Date.now()}`,
          title: data.quiz.title || `AI Quiz: ${genTopic}`,
          topic: genTopic,
          difficulty: genDifficulty,
          timeLimitMinutes: genCount * 2,
          questions: data.quiz.questions.map((q: any, i: number) => ({
            id: `q_${Date.now()}_${i}`,
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
          })),
        };

        setQuizzes((prev) => [newQuiz, ...prev]);
        setActiveQuiz(newQuiz);
        setCurrentQuestionIdx(0);
        setSelectedOption(null);
        setUserAnswers({});
        setIsSubmitted(false);
        setShowGenModal(false);
        setGenTopic('');
      }
    } catch (err) {
      console.error('Failed to generate quiz', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const scoreData = calculateScore();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Quiz Header & Generator Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900">AI Adaptive Quiz Lab</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">Instant AI question generation with step-by-step explanatory feedback.</p>
        </div>

        <button
          onClick={() => setShowGenModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-all self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Create AI Quiz</span>
        </button>
      </div>

      {/* Quiz Selector */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
        {quizzes.map((q) => {
          const isSelected = currentQuiz?.id === q.id;
          return (
            <button
              key={q.id}
              onClick={() => {
                setActiveQuiz(q);
                setCurrentQuestionIdx(0);
                setSelectedOption(null);
                setUserAnswers({});
                setIsSubmitted(false);
              }}
              className={`px-4 py-3 rounded-2xl text-left transition-all border shrink-0 min-w-[220px] ${
                isSelected
                  ? 'bg-indigo-50/80 border-indigo-200 text-slate-900 shadow-xs font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider">
                  {q.difficulty}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold">
                  {q.questions.length} Questions
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 mt-1 truncate">{q.title}</h4>
            </button>
          );
        })}
      </div>

      {/* Quiz Player Stage */}
      {currentQuiz && question ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-xs">
          {/* Quiz Status Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-xs text-slate-500 font-medium">
            <span className="text-slate-900 font-bold">
              Question {currentQuestionIdx + 1} of {currentQuiz.questions.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold">
                Topic: {currentQuiz.topic}
              </span>
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-3">
            <h3 className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed">
              {question.question}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="space-y-3">
            {question.options.map((optionText, idx) => {
              const isSelected = userAnswers[currentQuestionIdx] === idx;
              const isCorrect = question.correctIndex === idx;

              let optionStyle = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';

              if (isSubmitted) {
                if (isCorrect) {
                  optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                } else if (isSelected && !isCorrect) {
                  optionStyle = 'bg-red-50 border-red-300 text-red-900 font-medium';
                }
              } else if (isSelected) {
                optionStyle = 'bg-indigo-50 border-indigo-500 text-slate-900 font-semibold ring-1 ring-indigo-500';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-4 rounded-2xl text-left text-xs md:text-sm border transition-all flex items-center justify-between ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0 shadow-2xs">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{optionText}</span>
                  </div>

                  {isSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Answer Explanation Box (Shown if submitted or answered) */}
          {isSubmitted && (
            <div className="bg-indigo-50/60 border border-indigo-200 p-4 rounded-2xl space-y-2 text-xs text-slate-800 animate-in fade-in duration-300">
              <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" /> Explanation Breakdown:
              </span>
              <p className="leading-relaxed">{question.explanation}</p>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              onClick={handlePrevQuestion}
              disabled={currentQuestionIdx === 0}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-40"
            >
              Previous
            </button>

            <div className="flex items-center gap-2">
              {currentQuestionIdx === currentQuiz.questions.length - 1 && !isSubmitted ? (
                <button
                  onClick={handleFinishQuiz}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all"
                >
                  Submit & Score Quiz
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  disabled={currentQuestionIdx === currentQuiz.questions.length - 1}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs disabled:opacity-40"
                >
                  Next Question
                </button>
              )}
            </div>
          </div>

          {/* Score Summary Modal/Card if submitted */}
          {isSubmitted && (
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 text-center space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-indigo-100 text-indigo-600 mb-1">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Quiz Complete!</h3>
              <p className="text-xs text-slate-600">
                You scored <span className="font-bold text-emerald-600 text-base">{scoreData.correct} / {scoreData.total}</span> ({scoreData.scorePercent}%)
              </p>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleRestartQuiz}
                  className="px-4 py-2 rounded-xl bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold border border-slate-200 flex items-center gap-1.5 shadow-2xs"
                >
                  <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Retake Quiz</span>
                </button>
                <button
                  onClick={() => setShowGenModal(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate New Quiz</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* AI Quiz Generator Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>AI Quiz Generator</span>
              </div>
              <button
                onClick={() => setShowGenModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateQuizSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quiz Topic
                </label>
                <input
                  type="text"
                  placeholder="e.g. Distributed Consensus, Transformer Attention"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={genDifficulty}
                    onChange={(e: any) => setGenDifficulty(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Questions Count
                  </label>
                  <select
                    value={genCount}
                    onChange={(e: any) => setGenCount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  >
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                    <option value={8}>8 Questions</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating Quiz...</span>
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="w-4 h-4" />
                      <span>Generate Quiz</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
