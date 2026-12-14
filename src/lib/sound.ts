// Repeating beep patterns per phase, using Web Audio API (no external files).

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    return ctx;
  } catch {
    return null;
  }
}

function beep(freq: number, start: number, duration: number, type: OscillatorType = 'sine') {
  const ac = getCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// Distinct repeating patterns: study vs break.
export function playPhaseEnd(phase: 'study' | 'break') {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + 0.05;
  if (phase === 'study') {
    // Warm rising triple chime (study done — go rest)
    const notes = [523.25, 659.25, 783.99]; // C5 E5 G5
    for (let r = 0; r < 3; r++) {
      notes.forEach((f, i) => beep(f, t0 + r * 1.2 + i * 0.18, 0.35, 'triangle'));
    }
  } else {
    // Sharp double-buzz (break done — back to work)
    for (let r = 0; r < 4; r++) {
      beep(880, t0 + r * 0.9, 0.15, 'square');
      beep(660, t0 + r * 0.9 + 0.2, 0.15, 'square');
    }
  }
}

export function unlockAudio() {
  const ac = getCtx();
  if (ac && ac.state === 'suspended') ac.resume();
}
