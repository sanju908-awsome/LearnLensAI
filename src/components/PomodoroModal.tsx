import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  Play, 
  Pause, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  X, 
  Sparkles, 
  CheckCircle2 
} from 'lucide-react';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PomodoroModal: React.FC<PomodoroModalProps> = ({ isOpen, onClose }) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(false);

  // Web Audio synth ref for ambient focus sound
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    let timer: any = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      if (mode === 'work') {
        alert('Pomodoro completed! Time for a 5-minute break.');
        setMode('break');
        setSecondsLeft(5 * 60);
      } else {
        alert('Break finished! Ready for another focused study block?');
        setMode('work');
        setSecondsLeft(25 * 60);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft, mode]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  const toggleAmbientSound = () => {
    if (isAmbientPlaying) {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current = null;
      }
      setIsAmbientPlaying(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Sine drone for deep focus ambient sound (432Hz alpha wave harmonic)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(216, ctx.currentTime); // Gentle soothing sub-harmonic

        gain.gain.setValueAtTime(0.05, ctx.currentTime); // Soft volume

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        oscRef.current = osc;
        setIsAmbientPlaying(true);
      } catch (e) {
        console.error('Web Audio API not supported', e);
      }
    }
  };

  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const totalSeconds = mode === 'work' ? 25 * 60 : 5 * 60;
  const progressPercent = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Focus Mode (Pomodoro)</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => {
              setMode('work');
              setIsRunning(false);
              setSecondsLeft(25 * 60);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'work' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Deep Study (25m)
          </button>
          <button
            onClick={() => {
              setMode('break');
              setIsRunning(false);
              setSecondsLeft(5 * 60);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'break' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rest Break (5m)
          </button>
        </div>

        {/* Timer Display Circle */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={mode === 'work' ? 'text-indigo-600' : 'text-emerald-600'}
                strokeDasharray={`${progressPercent}, 100`}
                strokeWidth="3"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-mono font-bold text-slate-900 tracking-wider">{formattedTime}</span>
              <span className="text-[10px] text-slate-500 font-semibold uppercase mt-1">
                {mode === 'work' ? '🧠 Active Focus' : '☕ Relax'}
              </span>
            </div>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={toggleTimer}
            className={`px-6 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 text-white shadow-xs transition-all ${
              isRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
          </button>

          <button
            onClick={handleReset}
            className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
            title="Reset Timer"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={toggleAmbientSound}
            className={`p-3 rounded-2xl border transition-all ${
              isAmbientPlaying
                ? 'bg-purple-100 border-purple-300 text-purple-700'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title="Toggle Focus Sound (432Hz Drone)"
          >
            {isAmbientPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
