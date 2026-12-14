import { useEffect, useRef, useState } from 'react';
import { Brain, Coffee, Pause, Play, RotateCcw, BellOff } from 'lucide-react';
import { startAlarm, unlockAudio, validTimerMinutes } from '../lib/sound';
import { Button } from './ui/button';

export default function TimerTab({ onSessionMinutes }: { onSessionMinutes: (minutes: number) => void }) {
  const [study, setStudy] = useState(50);
  const [rest, setRest] = useState(10);
  const [phase, setPhase] = useState<'study' | 'break'>('study');
  const [remaining, setRemaining] = useState(50 * 60);
  const [running, setRunning] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [sessions, setSessions] = useState(0);
  const remainingRef = useRef(remaining);
  const callback = useRef(onSessionMinutes);
  const lastTick = useRef(0);
  useEffect(() => { callback.current = onSessionMinutes; }, [onSessionMinutes]);
  useEffect(() => {
    if (!running) return;
    lastTick.current = Date.now();
    const tick = () => {
      const now = Date.now();
      const elapsed = Math.min(remainingRef.current, Math.max(0, (now - lastTick.current) / 1000));
      lastTick.current = now;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      setRemaining(remainingRef.current);
      if (phase === 'study' && elapsed > 0) callback.current(elapsed / 60);
      if (remainingRef.current <= 0) { setRunning(false); setRinging(true); if (phase === 'study') setSessions((value) => value + 1); }
    };
    const interval = window.setInterval(tick, 250);
    return () => { window.clearInterval(interval); tick(); };
  }, [running, phase]);
  useEffect(() => { if (!ringing) return; return startAlarm(phase); }, [ringing, phase]);
  const setTime = (seconds: number) => { remainingRef.current = seconds; setRemaining(seconds); };
  const reset = () => { setRunning(false); setRinging(false); setPhase('study'); setTime(study * 60); };
  const acknowledge = () => { setRinging(false); const next = phase === 'study' ? 'break' : 'study'; setPhase(next); setTime((next === 'study' ? study : rest) * 60); setRunning(true); };
  const total = (phase === 'study' ? study : rest) * 60;
  const seconds = Math.ceil(remaining);
  return <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
    <h2 className="font-display text-2xl font-bold">مؤقت التركيز</h2>
    <div className="grid grid-cols-2 gap-4">
      <label className="text-sm text-ink-muted">المذاكرة بالدقائق<input aria-label="وقت المذاكرة بالدقائق" type="number" min="1" step="1" value={study} disabled={running || ringing} className="input-field mt-2" onChange={(event) => { const value = Number(event.target.value); if (validTimerMinutes(value)) { setStudy(value); if (phase === 'study') setTime(value * 60); } }} /></label>
      <label className="text-sm text-ink-muted">الراحة بالدقائق<input aria-label="وقت الراحة بالدقائق" type="number" min="1" step="1" value={rest} disabled={running || ringing} className="input-field mt-2" onChange={(event) => { const value = Number(event.target.value); if (validTimerMinutes(value)) { setRest(value); if (phase === 'break') setTime(value * 60); } }} /></label>
    </div>
    <Button variant="outline" className="btn-ghost h-auto" disabled={running || ringing} onClick={() => { setStudy(50); setRest(10); setPhase('study'); setTime(3000); }}>50 / 10</Button>
    <section className="border-y border-night-700 py-8 text-center">
      <h3 className="mb-6 flex justify-center gap-2 font-bold text-brand-300">{phase === 'study' ? <Brain /> : <Coffee />}{phase === 'study' ? 'وقت المذاكرة' : 'وقت الراحة'}</h3>
      <p className="text-6xl font-bold tabular-nums" dir="ltr">{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</p>
      <progress className="mt-6 w-full h-2 accent-brand-400" value={total - remaining} max={total} aria-label="تقدم جلسة التركيز" />
      <p className="mt-3 text-sm text-ink-soft">{sessions} جلسة مكتملة</p>
      {ringing ? <div role="alert" className="mt-6"><p className="font-bold mb-4">{phase === 'study' ? 'عاش يا بطل! خلصت جلسة التركيز 🔔' : 'الراحة خلصت، مستعدين؟ 🔔'}</p><Button onClick={acknowledge} className="btn-primary h-auto whitespace-normal"><BellOff />{phase === 'study' ? 'إيقاف المنبه / بدء الراحة 🔕' : 'إيقاف المنبه / بدء المذاكرة 🔕'}</Button></div> : <div className="mt-6 flex justify-center gap-3">
        <Button className="btn-primary h-auto" onClick={() => { unlockAudio(); setRunning(!running); }}>{running ? <Pause /> : <Play />}{running ? 'إيقاف مؤقت' : 'ابدأ'}</Button>
        <Button variant="outline" className="btn-ghost h-auto" onClick={reset} aria-label="إعادة تعيين"><RotateCcw /></Button>
      </div>}
    </section>
  </div>;
}
