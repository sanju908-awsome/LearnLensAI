import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  Sparkles, 
  Clock, 
  ListVideo, 
  Maximize2, 
  CheckCircle2, 
  FileText,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { LessonChapter } from '../types';

interface VideoPlayerProps {
  youtubeId?: string;
  videoUrl?: string;
  title: string;
  durationMinutes: number;
  chapters?: LessonChapter[];
  summary?: string;
  keyTakeaways?: string[];
  content?: string;
  onSaveNote?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  youtubeId,
  videoUrl,
  title,
  durationMinutes,
  chapters = [],
  summary,
  keyTakeaways = [],
  content,
  onSaveNote,
}) => {
  const [activeChapter, setActiveChapter] = useState<LessonChapter | null>(chapters[0] || null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  const embedUrl = youtubeId 
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1${activeChapter ? `&start=${activeChapter.timestampSeconds}` : ''}`
    : videoUrl;

  const handleAudioWalkthrough = async () => {
    if (isPlayingAudio) {
      setIsPlayingAudio(false);
      return;
    }
    setIsLoadingAudio(true);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `Video lesson summary for ${title}: ${summary || content || 'Key concepts covered in this video.'}`,
          voice: 'Kore',
        }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        setIsPlayingAudio(true);
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.play();
        audio.onended = () => setIsPlayingAudio(false);
      }
    } catch (err) {
      console.error('Audio error', err);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl text-white">
      {/* Video Viewport Container */}
      <div className="relative aspect-video w-full bg-black group">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-950">
            <Play className="w-16 h-16 text-indigo-500 mb-2 animate-pulse" />
            <p className="text-sm font-semibold text-slate-300">Interactive Video Stream Loading...</p>
          </div>
        )}
      </div>

      {/* Control Bar & Chapter Navigation */}
      <div className="p-5 space-y-4 bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Playable Video Lesson
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {durationMinutes} mins
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">{title}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAudioWalkthrough}
              disabled={isLoadingAudio}
              className="px-3 py-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              {isLoadingAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              )}
              <span>{isPlayingAudio ? 'Pause Voice' : 'AI Voice Walkthrough'}</span>
            </button>

            {onSaveNote && (
              <button
                onClick={onSaveNote}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                <span>Save Video Notes</span>
              </button>
            )}
          </div>
        </div>

        {/* Video Chapters Selector */}
        {chapters.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <ListVideo className="w-4 h-4 text-indigo-400" />
              <span>Video Chapter Index</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {chapters.map((chap, idx) => {
                const isSelected = activeChapter?.time === chap.time;
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveChapter(chap)}
                    className={`p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between border ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/60'
                    }`}
                  >
                    <span className="font-medium truncate pr-2">{chap.title}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-900 text-slate-400'}`}>
                      {chap.time}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Key Takeaways & Summary */}
        {keyTakeaways.length > 0 && (
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Video Key Insights</span>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
              {keyTakeaways.map((takeaway, i) => (
                <li key={i} className="flex items-start gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
