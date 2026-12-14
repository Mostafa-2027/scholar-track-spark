// Client-only Web Audio alarm; all scheduled notes are stopped on acknowledgment.
let ctx: AudioContext | null = null;
const active = new Set<OscillatorNode>();
function getCtx(): AudioContext | null {
  try { ctx ||= new window.AudioContext(); return ctx; } catch { return null; }
}
function beep(frequency: number, start: number, duration: number) {
  const ac = getCtx();
  if (!ac) return;
  const oscillator = ac.createOscillator();
  const gain = ac.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = 'triangle';
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain); gain.connect(ac.destination);
  active.add(oscillator);
  oscillator.onended = () => { active.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  oscillator.start(start); oscillator.stop(start + duration + 0.05);
}
export function playPhaseEnd(phase: 'study' | 'break') {
  const ac = getCtx();
  if (!ac) return;
  const notes = phase === 'study' ? [523, 659, 784] : [880, 660];
  notes.forEach((frequency, index) => beep(frequency, ac.currentTime + 0.05 + index * 0.25, 0.3));
}
export function startAlarm(phase: 'study' | 'break'): () => void {
  unlockAudio(); playPhaseEnd(phase);
  const interval = window.setInterval(() => playPhaseEnd(phase), 1500);
  return () => { window.clearInterval(interval); for (const oscillator of active) { try { oscillator.stop(); } catch { /* already stopped */ } } active.clear(); };
}
export function unlockAudio() {
  const ac = getCtx();
  if (ac?.state === 'suspended') void ac.resume();
}
export function validTimerMinutes(value: number): boolean { return Number.isInteger(value) && value > 0; }
