// Procedural Web Audio API sound effects (ticking clock timer & Champions victory anthem)

let sharedCtx: AudioContext | null = null;
let anthemStopTimeout: number | null = null;
const activeAnthemNodes: { stop?: (when?: number) => void; disconnect?: () => void }[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay resume errors before first user gesture
    });
  }
  return sharedCtx;
}

export function playClockTick(secondsLeft: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const urgent = secondsLeft <= 2;

    // Crisp mechanical clock escapement tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = urgent ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(urgent ? 1320 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 620 : 420, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(urgent ? 0.24 : 0.16, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);

    // Subtle secondary double-tick when <= 2 seconds remaining
    if (urgent) {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1580, now + 0.14);
      osc2.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      gain2.gain.setValueAtTime(0.0001, now + 0.14);
      gain2.gain.linearRampToValueAtTime(0.14, now + 0.145);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.195);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.14);
      osc2.stop(now + 0.2);
    }
  } catch {
    // Ignore audio errors
  }
}

export function playTimeUpBuzzer(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 392.0].forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch {
    // Ignore audio errors
  }
}

export function playAnswerChime(isCorrect: boolean): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isCorrect ? [523.25, 659.25, 783.99] : [311.13, 246.94];

    notes.forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isCorrect ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch {
    // Ignore audio errors
  }
}

export function stopChampionAnthem(): void {
  if (anthemStopTimeout !== null) {
    window.clearTimeout(anthemStopTimeout);
    anthemStopTimeout = null;
  }
  while (activeAnthemNodes.length > 0) {
    const node = activeAnthemNodes.pop();
    try {
      node?.stop?.();
      node?.disconnect?.();
    } catch {
      // Ignore already-stopped nodes
    }
  }
}

/**
 * Synthesizes an uplifting stadium championship anthem (Lagu Juara) using
 * warm polyphonic brass chords, choral pads, bass timpani, and celebratory chimes.
 */
export function startChampionAnthem(onEnded?: () => void): boolean {
  try {
    stopChampionAnthem();
    const ctx = getAudioContext();
    if (!ctx) return false;
    const now = ctx.currentTime + 0.04;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.32, now);
    masterGain.connect(ctx.destination);
    activeAnthemNodes.push(masterGain);

    const scheduleVoice = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType,
      peakGain: number,
      cutoffHz = 2200
    ) => {
      const t0 = now + startOffset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.08);
      gain.gain.setValueAtTime(peakGain * 0.85, t0 + Math.max(0.1, duration - 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
      activeAnthemNodes.push(osc);
    };

    const scheduleTimpani = (freq: number, startOffset: number) => {
      const t0 = now + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 1.4, t0);
      osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.09);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.35, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.6);
      activeAnthemNodes.push(osc);
    };

    // Grand Stadium Chord Progression in D Major (stately anthem cadence ~9.2s)
    const chords: { at: number; dur: number; bass: number; voices: number[]; lead: number[] }[] = [
      { at: 0.0, dur: 1.85, bass: 146.83, voices: [293.66, 369.99, 440.0], lead: [587.33, 659.25] }, // D major
      { at: 1.9, dur: 1.85, bass: 196.0, voices: [293.66, 392.0, 493.88], lead: [783.99, 739.99] },   // G major
      { at: 3.8, dur: 1.85, bass: 220.0, voices: [329.63, 440.0, 554.37], lead: [880.0, 987.77] },    // A major
      { at: 5.7, dur: 1.4, bass: 185.0, voices: [293.66, 369.99, 440.0], lead: [1174.66] },            // D/F# triumphant peak
      { at: 7.15, dur: 2.35, bass: 146.83, voices: [293.66, 440.0, 587.33, 739.99], lead: [1174.66] }, // D major finale
    ];

    chords.forEach((ch) => {
      scheduleTimpani(ch.bass * 0.5, ch.at);
      scheduleVoice(ch.bass, ch.at, ch.dur, 'triangle', 0.22, 900);
      ch.voices.forEach((v) => {
        scheduleVoice(v, ch.at, ch.dur, 'sawtooth', 0.075, 1650);
      });
      const step = ch.dur / ch.lead.length;
      ch.lead.forEach((mel, idx) => {
        scheduleVoice(mel, ch.at + idx * step, step * 0.95, 'triangle', 0.14, 3400);
      });
    });

    // Shimmering championship bell arpeggio on finale chord
    [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((bell, idx) => {
      scheduleVoice(bell, 7.2 + idx * 0.12, 1.5, 'sine', 0.09, 5000);
    });

    anthemStopTimeout = window.setTimeout(() => {
      stopChampionAnthem();
      onEnded?.();
    }, 9700);

    return true;
  } catch {
    return false;
  }
}
