/**
 * Generative WebAudio score + scene SFX. No audio files, no network:
 * a soft tanpura-like drone, slow chord pads and a sparse plucked
 * melody, through a compressor so phone speakers never clip.
 * Starts on first user gesture; one mute controls everything.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let started = false;
let timer: number | undefined;

const CHORDS = [
  [220.0, 261.63, 329.63], // Am
  [174.61, 220.0, 261.63], // F
  [196.0, 246.94, 293.66], // G
  [164.81, 220.0, 261.63], // Am/E colour
];
const MELODY = [440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440];

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 6;
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(comp).connect(ctx.destination);
  return ctx;
}

function pad(freq: number, t: number, dur: number, gain = 0.045) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 1.4);
  g.gain.linearRampToValueAtTime(0, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.1);
}

function pluck(freq: number, t: number, gain = 0.06) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + 1.7);
}

export const AudioFX = {
  start() {
    if (started) { ctx?.resume().catch(() => {}); return; }
    try {
      ensure();
      ctx?.resume().catch(() => {});
      started = true;
      let step = 0;
      const tick = () => {
        if (!ctx) return;
        const t = ctx.currentTime + 0.05;
        CHORDS[step % CHORDS.length].forEach((f) => pad(f, t, 5.2));
        pad(110, t, 5.2, 0.03); // drone root
        if (step % 2 === 0) pluck(MELODY[(step / 2) % MELODY.length], t + 0.4);
        step += 1;
      };
      tick();
      timer = window.setInterval(tick, 4800);
    } catch { /* audio is decoration, never a blocker */ }
  },
  setMuted(muted: boolean) {
    if (master && ctx) master.gain.linearRampToValueAtTime(muted ? 0 : 0.5, ctx.currentTime + 0.4);
  },
  /** Tiny scene SFX: bell, shutter, ring, sparkle, thump. */
  sfx(kind: 'bell' | 'shutter' | 'ring' | 'sparkle' | 'thump' | 'pop') {
    try {
      ensure();
      if (!ctx || !master) return;
      const t = ctx.currentTime;
      if (kind === 'bell') { pluck(1318.5, t, 0.05); pluck(1975.5, t + 0.02, 0.02); }
      if (kind === 'sparkle') [1567.98, 2093, 2637].forEach((f, i) => pluck(f, t + i * 0.09, 0.035));
      if (kind === 'pop') pluck(659.25, t, 0.07);
      if (kind === 'thump') pad(73.42, t, 0.5, 0.12);
      if (kind === 'ring') { pluck(1046.5, t, 0.04); pluck(1046.5, t + 0.45, 0.04); }
      if (kind === 'shutter') {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const g = ctx.createGain(); g.gain.value = 0.25;
        src.connect(g).connect(master); src.start(t);
      }
    } catch { /* ignore */ }
  },
  stop() { if (timer) window.clearInterval(timer); started = false; },
};
