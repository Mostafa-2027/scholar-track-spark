import { useCallback, useEffect, useRef, useState } from 'react';
import { playPhaseEnd, unlockAudio } from '../lib/sound';
import { Play, Pause, RotateCcw, Coffee, Brain, SkipForward } from 'lucide-react';

interface Props {
  onSessionMinutes: (minutes: number) => void;
}

const STUDY = 50 * 60;
const BREAK = 10 * 60;

export default function TimerTab({ onSessionMinutes }: Props) {
  const [phase, setPhase] = useState<'study' | 'break'>('study');
  const [remaining, setRemaining] = useState(STUDY);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const banked = useRef(0); // minutes not yet flushed to stats

  const flush = useCallback(() => {
    if (banked.current > 0) {
      onSessionMinutes(banked.current);
      banked.current = 0;
    }
  }, [onSessionMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          // Phase complete
          playPhaseEnd(phase === 'study' ? 'study' : 'break');
          const nextPhase = phase === 'study' ? 'break' : 'study';
          setPhase(nextPhase);
          if (phase === 'study') {
            setSessions((s) => s + 1);
            banked.current += 50;
            flush();
            return BREAK;
          }
          return STUDY;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, phase, flush]);

  const total = phase === 'study' ? STUDY : BREAK;
  const pct = 1 - remaining / total;
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const reset = () => {
    setRunning(false);
    setPhase('study');
    setRemaining(STUDY);
    flush();
  };

  const skip = () => {
    const nextPhase = phase === 'study' ? 'break' : 'study';
    if (phase === 'study') {
      const elapsed = Math.round((STUDY - remaining) / 60);
      banked.current += elapsed;
      flush();
      setSessions((s) => s + 1);
    }
    setPhase(nextPhase);
    setRemaining(nextPhase === 'study' ? STUDY : BREAK);
  };

  return (
    <div className="animate-fade-up max-w-xl mx-auto">
      <h2 className="text-2xl font-black mb-2">مؤقت بومودورو</h2>
      <p className="text-slate-400 mb-8 text-sm">50 دقيقة تركيز عميق ثم 10 دقائق راحة — مع تنبيه صوتي مختلف لكل فترة، وتُحتسب دقائق مذاكرتك تلقائيًا في «حسابي».</p>

      <div
        className={`card p-10 text-center transition-colors duration-500 ${
          phase === 'study' ? 'border-emerald-500/40' : 'border-sky-500/40 bg-sky-950/20'
        }`}
      >
        <div
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold mb-8 border ${
            phase === 'study'
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-sky-500/10 text-sky-300 border-sky-500/30'
          }`}
        >
          {phase === 'study' ? <Brain className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
          {phase === 'study' ? 'وقت المذاكرة' : 'وقت الراحة'}
        </div>

        <div className="relative w-56 h-56 mx-auto mb-8">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#16233c" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={phase === 'study' ? '#10b981' : '#38bdf8'}
              strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct)}`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black tabular-nums" dir="ltr">{mm}:{ss}</span>
            <span className="text-slate-500 text-xs mt-1">{sessions} جلسة مكتملة</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => {
              unlockAudio();
              setRunning((r) => !r);
            }}
            className="btn-primary !px-8 !py-3 text-lg"
          >
            {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {running ? 'إيقاف مؤقت' : 'ابدأ'}
          </button>
          <button onClick={skip} className="btn-ghost" title="تخطي الفترة">
            <SkipForward className="w-4 h-4" /> تخطي
          </button>
          <button onClick={reset} className="btn-ghost" title="إعادة تعيين">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="card p-5 mt-5 text-sm text-slate-400 leading-relaxed">
        <strong className="text-slate-200 block mb-1">نصيحة</strong>
        أثناء فترة التركيز، ضع هاتفك بعيدًا وافتح English من «موادي». عند انتهاء المدة سيصلك تنبيه صوتي متكرر يخبرك بالانتقال للراحة — ثم ينبهك صوت مختلف للعودة للمذاكرة.
      </div>
    </div>
  );
}
