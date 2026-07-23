import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  CheckCircle2, 
  Clock, 
  Play, 
  Sparkles, 
  Volume2, 
  FileText, 
  BrainCircuit, 
  ChevronRight, 
  ChevronDown, 
  X,
  Loader2,
  Check,
  Share2,
  Code2
} from 'lucide-react';
import { Course, Lesson, Module, NavigationTab } from '../types';
import { VideoPlayer } from './VideoPlayer';

interface CourseCatalogueViewProps {
  courses: Course[];
  selectedCourse: Course | null;
  setSelectedCourse: (course: Course | null) => void;
  setActiveTab: (tab: NavigationTab) => void;
  onSaveNote: (note: { title: string; content: string; tags: string[] }) => void;
}

export const CourseCatalogueView: React.FC<CourseCatalogueViewProps> = ({
  courses,
  selectedCourse,
  setSelectedCourse,
  setActiveTab,
  onSaveNote,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Lesson reader modal state
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({ m1: true });
  
  // AI Explanation modal state inside lesson reader
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [aiExplanation, setAiExplanation] = useState<any | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);

  const categories = ['All', 'Artificial Intelligence', 'Computer Science', 'Cognitive Science'];

  const filteredCourses = courses.filter((course) => {
    const matchesCategory = activeCategory === 'All' || course.category === activeCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const handleExplainLesson = async (style: string = 'intuitive') => {
    if (!activeLesson) return;
    setIsExplaining(true);
    setAiExplanation(null);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conceptTitle: activeLesson.title,
          content: activeLesson.content,
          style: style,
        }),
      });
      const data = await res.json();
      setAiExplanation(data);
    } catch (err) {
      console.error('Failed to get AI explanation', err);
    } finally {
      setIsExplaining(false);
    }
  };

  const handlePlayTTS = async (textToSpeak: string) => {
    if (isPlayingAudio) {
      setIsPlayingAudio(false);
      return;
    }
    setIsLoadingAudio(true);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSpeak, voice: 'Kore' }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        setAudioBase64(data.audioBase64);
        setIsPlayingAudio(true);
        
        // Play audio via HTML5 Audio
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.play();
        audio.onended = () => setIsPlayingAudio(false);
      }
    } catch (err) {
      console.error('Failed to stream audio', err);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const handleSaveLessonAsNote = () => {
    if (!activeLesson) return;
    onSaveNote({
      title: `Notes: ${activeLesson.title}`,
      content: `# ${activeLesson.title}\n\n${activeLesson.content}\n\n## Summary\n${activeLesson.summary || ''}\n\n## Key Takeaways\n${(activeLesson.keyTakeaways || []).map(k => `- ${k}`).join('\n')}`,
      tags: ['Course Notes', selectedCourse?.category || 'General'],
    });
    alert('Lesson saved to Notes & Knowledge Hub!');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Search & Category Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
          />
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col group"
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/90 text-indigo-700 border border-slate-200 backdrop-blur-md">
                  {course.category}
                </span>
              </div>
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-xs text-white font-semibold">
                <span className="flex items-center gap-1 bg-slate-900/80 px-2 py-0.5 rounded border border-white/20 backdrop-blur-xs">
                  <Clock className="w-3 h-3 text-indigo-300" /> {course.totalDurationMinutes} mins
                </span>
                <span className="bg-slate-900/80 px-2 py-0.5 rounded border border-white/20 backdrop-blur-xs">
                  {course.level}
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">
                  Instructor: {course.instructor}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Progress</span>
                  <span className="font-bold text-indigo-600">{course.progressPercent}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full"
                    style={{ width: `${course.progressPercent}%` }}
                  />
                </div>

                <button
                  onClick={() => {
                    setSelectedCourse(course);
                    if (course.modules[0]?.lessons[0]) {
                      setActiveLesson(course.modules[0].lessons[0]);
                    }
                  }}
                  className="w-full mt-3 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Course Curriculum</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Course Curriculum & Lesson Reader Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center border border-indigo-200">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{selectedCourse.title}</h3>
                  <p className="text-xs text-slate-500">{selectedCourse.category} • {selectedCourse.modules.length} Modules</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedCourse(null);
                  setActiveLesson(null);
                  setAiExplanation(null);
                }}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Split 2 columns */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* Left Column: Modules & Lessons Accordion */}
              <div className="md:col-span-5 border-r border-slate-200 bg-slate-50 p-4 space-y-3 overflow-y-auto custom-scrollbar">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Course Modules</h4>
                {selectedCourse.modules.map((mod) => (
                  <div key={mod.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                    <button
                      onClick={() => toggleModule(mod.id)}
                      className="w-full p-3 flex items-center justify-between text-left text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
                    >
                      <span className="pr-2">{mod.title}</span>
                      {expandedModules[mod.id] ? (
                        <ChevronDown className="w-4 h-4 text-indigo-600 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {expandedModules[mod.id] && (
                      <div className="border-t border-slate-100 p-2 space-y-1 bg-slate-50/50">
                        {mod.lessons.map((lesson) => {
                          const isSelected = activeLesson?.id === lesson.id;
                          return (
                            <button
                              key={lesson.id}
                              onClick={() => {
                                setActiveLesson(lesson);
                                setAiExplanation(null);
                              }}
                              className={`w-full p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between ${
                                isSelected
                                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                                  : 'text-slate-700 hover:bg-slate-200/60'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0 pr-2">
                                {lesson.completed ? (
                                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                                ) : (
                                  <div className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-white' : 'bg-slate-400'}`} />
                                )}
                                <span className="truncate">{lesson.title}</span>
                              </div>
                              <span className={`text-[10px] shrink-0 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>{lesson.durationMinutes}m</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Right Column: Active Lesson Reader & AI Intelligence Tools */}
              <div className="md:col-span-7 p-6 overflow-y-auto space-y-5 custom-scrollbar bg-white">
                {activeLesson ? (
                  <>
                    <div className="space-y-2 border-b border-slate-100 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                          Lesson Overview
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePlayTTS(activeLesson.content)}
                            disabled={isLoadingAudio}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition-colors"
                          >
                            {isLoadingAudio ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                            )}
                            <span>{isPlayingAudio ? 'Stop Audio' : 'Listen Walkthrough'}</span>
                          </button>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{activeLesson.title}</h3>
                    </div>

                    {/* Lesson Video Player if available */}
                    {activeLesson.youtubeId || activeLesson.videoUrl ? (
                      <div className="mb-4">
                        <VideoPlayer
                          youtubeId={activeLesson.youtubeId}
                          videoUrl={activeLesson.videoUrl}
                          title={activeLesson.title}
                          durationMinutes={activeLesson.durationMinutes}
                          chapters={activeLesson.chapters}
                          summary={activeLesson.summary}
                          keyTakeaways={activeLesson.keyTakeaways}
                          content={activeLesson.content}
                          onSaveNote={handleSaveLessonAsNote}
                        />
                      </div>
                    ) : null}

                    {/* Lesson Content Box */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-700 text-xs leading-relaxed space-y-3">
                      <p className="text-sm font-medium text-slate-800 leading-normal">{activeLesson.content}</p>

                      {activeLesson.keyTakeaways && activeLesson.keyTakeaways.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
                          <h5 className="font-bold text-indigo-700 text-xs flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Key takeaways:
                          </h5>
                          <ul className="space-y-1.5 pl-2">
                            {activeLesson.keyTakeaways.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                                <span className="text-indigo-600 font-bold">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* AI Action Tool Toolbar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                      <button
                        onClick={() => handleExplainLesson('intuitive')}
                        disabled={isExplaining}
                        className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        {isExplaining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                        <span>AI Deep Explain</span>
                      </button>

                      <button
                        onClick={handleSaveLessonAsNote}
                        className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 border border-slate-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-600" />
                        <span>Save to Notes</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedCourse(null);
                          setActiveTab('assignments');
                        }}
                        className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Coding Lab</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('quizzes')}
                        className="py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <BrainCircuit className="w-3.5 h-3.5 text-purple-600" />
                        <span>Quiz Me</span>
                      </button>
                    </div>

                    {/* AI Generated Detailed Explanation Panel */}
                    {aiExplanation && (
                      <div className="bg-indigo-50/60 border border-indigo-200 p-5 rounded-2xl space-y-3 mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                          <Sparkles className="w-4 h-4 text-indigo-600" />
                          <span>AI Coach Deep Explanation</span>
                        </div>
                        <p className="text-xs text-slate-800 font-medium leading-relaxed">
                          {aiExplanation.summary}
                        </p>

                        <div className="bg-white p-3 rounded-xl border border-indigo-100 text-xs text-slate-700 shadow-xs">
                          <span className="font-bold text-purple-700 block mb-1">💡 Intuitive Analogy:</span>
                          {aiExplanation.analogy}
                        </div>

                        {aiExplanation.keyTakeaways && (
                          <div className="space-y-1 text-xs text-slate-700">
                            <span className="font-bold text-indigo-900">Core Insights:</span>
                            <ul className="list-disc pl-4 space-y-1">
                              {aiExplanation.keyTakeaways.map((point: string, i: number) => (
                                <li key={i}>{point}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                    <BookOpen className="w-12 h-12 mb-3 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-500">Select a lesson from the curriculum on the left to begin reading.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
