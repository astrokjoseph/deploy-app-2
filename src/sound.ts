// Lightweight sound engine using the Web Audio API.
// Keeps the bundle small — no audio files required.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

type ToneOpts = {
  freq: number;
  duration?: number;
  type?: OscillatorType;
  volume?: number;
  attack?: number;
  release?: number;
  delay?: number;
};

function tone({
  freq,
  duration = 0.18,
  type = "sine",
  volume = 0.15,
  attack = 0.01,
  release = 0.12,
  delay = 0,
}: ToneOpts) {
  const audio = getCtx();
  if (!audio) return;
  const t0 = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + attack);
  gain.gain.linearRampToValueAtTime(0, t0 + attack + duration + release);
  osc.connect(gain).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + attack + duration + release + 0.02);
}

let muted = false;
export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

export const sfx = {
  placeX() {
    if (muted) return;
    tone({ freq: 520, type: "triangle", duration: 0.08, volume: 0.18 });
    tone({
      freq: 780,
      type: "triangle",
      duration: 0.08,
      volume: 0.12,
      delay: 0.04,
    });
  },
  placeO() {
    if (muted) return;
    tone({ freq: 340, type: "sine", duration: 0.1, volume: 0.2 });
    tone({
      freq: 500,
      type: "sine",
      duration: 0.1,
      volume: 0.12,
      delay: 0.05,
    });
  },
  hover() {
    if (muted) return;
    tone({ freq: 880, type: "sine", duration: 0.04, volume: 0.05 });
  },
  win() {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone({
        freq: f,
        type: "triangle",
        duration: 0.18,
        volume: 0.18,
        delay: i * 0.1,
      });
    });
  },
  draw() {
    if (muted) return;
    tone({ freq: 260, type: "sawtooth", duration: 0.18, volume: 0.12 });
    tone({
      freq: 200,
      type: "sawtooth",
      duration: 0.22,
      volume: 0.12,
      delay: 0.12,
    });
  },
  reset() {
    if (muted) return;
    tone({ freq: 420, type: "square", duration: 0.05, volume: 0.1 });
    tone({
      freq: 640,
      type: "square",
      duration: 0.05,
      volume: 0.1,
      delay: 0.06,
    });
  },
};
