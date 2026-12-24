/**
 * Generative WebAudio score + scene SFX. No audio files, no network:
 * a soft tanpura-like drone, slow chord pads and a sparse plucked
 * melody, through a compressor so phone speakers never clip.
 * Starts on first user gesture; one mute controls everything.
 */
let ctx = null;
let master = null;
let started = false;
let timer;
let intensity=1;
let ducked=false;
let engineNodes=null;

const CHORDS = [
  [220.0, 261.63, 329.63], // Am
  [174.61, 220.0, 261.63], // F
  [196.0, 246.94, 293.66], // G
  [164.81, 220.0, 261.63], // Am/E colour
];
const MELODY = [440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440];

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 6;
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(comp).connect(ctx.destination);
  return ctx;
}

function pad(freq, t, dur, gain = 0.045) {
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

function pluck(freq, t, gain = 0.06) {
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
        CHORDS[step % CHORDS.length].forEach((f) => pad(f, t, 5.2, 0.045*intensity*(ducked?0.55:1)));
        pad(110, t, 5.2, 0.03); // drone root
        if (step % 2 === 0) pluck(MELODY[(step / 2) % MELODY.length], t + 0.4);
        step += 1;
      };
      tick();
      timer = window.setInterval(tick, 4800);
    } catch { /* audio is decoration, never a blocker */ }
  },
  setMuted(muted) {
    if (master && ctx) master.gain.linearRampToValueAtTime(muted ? 0 : 0.5, ctx.currentTime + 0.4);
  },
  /** Tiny scene SFX: bell, shutter, ring, sparkle, thump. */
  sfx(kind) {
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
      if (kind === 'chime') [523.25,659.25,783.99,1046.5].forEach((f,i)=>pluck(f,t+i*0.09,0.045));
      if (kind === 'swell') [293.66,369.99,440,587.33].forEach((f)=>pad(f,t,2.4,0.05));
      if (kind === 'ringback') { [400,450].forEach((f)=>pluck(f,t,0.03)); [400,450].forEach((f)=>pluck(f,t+0.9,0.03)); }
      if (kind === 'connect') { pluck(880,t,0.04); pluck(1174.7,t+0.12,0.04); }
      if (kind === 'endcall') { pluck(659.25,t,0.04); pluck(440,t+0.14,0.04); }
      if (kind === 'cyclebell') { pluck(2093,t,0.05); pluck(2093,t+0.16,0.04); }
      if (kind === 'fairbells') [1318.5,1568,2093].forEach((f,i)=>pluck(f,t+i*0.11,0.035));
      if (kind === 'dhol') { pad(98,t,0.35,0.14); pad(73.4,t+0.18,0.4,0.12); }
      if (kind === 'clink') { pluck(2637,t,0.035); pluck(3136,t+0.05,0.025); }
      if (kind === 'crunch') pluck(180,t,0.05);
      if (kind === 'rewind') { const o=ctx.createOscillator(); const g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(1200,t); o.frequency.exponentialRampToValueAtTime(220,t+1.6); g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.0001,t+1.7); o.connect(g).connect(master); o.start(t); o.stop(t+1.8); }
      if (kind === 'whoosh') pluck(340,t,0.03);
    } catch { /* ignore */ }
  },

  setScene(internal){ intensity = internal===5?1.3:internal===11?1.55:internal===7?0.75:1; },
  duck(on){ ducked=on; },
  engine(on){
    try{
      ensure(); if(!ctx||!master) return;
      if(on && !engineNodes){
        const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=92;
        const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=340;
        const g=ctx.createGain(); g.gain.value=0.035;
        o.connect(f).connect(g).connect(master); o.start();
        engineNodes={o,g};
      } else if(!on && engineNodes){
        engineNodes.g.gain.linearRampToValueAtTime(0, ctx.currentTime+0.25);
        const n=engineNodes; setTimeout(()=>{try{n.o.stop()}catch{}},300);
        engineNodes=null;
      }
    }catch{}
  },
  stop() { if (timer) window.clearInterval(timer); started = false; },
};
