import { motion, AnimatePresence } from 'framer-motion';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Camera, Phone, PhoneOff, Send, RotateCcw, Copy, Check, X, Coffee, IceCreamCone, UtensilsCrossed } from 'lucide-react';
import confetti from 'canvas-confetti';
import gsap from 'gsap';
import { Img, SceneShell, Hint } from '../components/ui';
import { ART, ORBS, CAM_SHOTS, useImages } from '../lib/images';
import { useFilm, heartsFound } from '../store/useFilm';
import { AudioFX } from '../lib/audio';
import { HoldButton } from './ScenesA';

const FinaleCanvas = lazy(() => import('../three/FinaleCanvas'));

export function CityRide() {
  const unlock = useFilm((s) => s.unlock);
  const [stage, setStage] = useState(0); // 0 scold, 1 sorry, 2 condition, 3 ride
  const [ride, setRide] = useState(0);
  const [stops, setStops] = useState<boolean[]>([false, false, false]);
  const stopDefs = [
    { icon: Coffee, label: 'Clink the tea', line: 'Roadside tea, two clay cups, one shared silence.' },
    { icon: UtensilsCrossed, label: 'Momos, extra spicy', line: 'She steals the last momo. Every single time.' },
    { icon: IceCreamCone, label: 'One cone, two spoons', line: 'One cone, two spoons, zero regrets.' },
  ];
  return (
    <SceneShell scene={6} kicker="2022 onwards · the blue motorcycle" title={<>The city becomes <span className="text-gradient">ours</span></>}>
      <div className="glass relative overflow-hidden rounded-[28px]">
        <motion.div animate={{ x: `${-ride * 34}%` }} transition={{ ease: 'linear', duration: 0.2 }} className="w-[150%]">
          <Img k={ART.lane} alt="A small-town lane at dusk with lamp posts" className="h-[240px] w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
        <motion.div animate={{ x: ride * 120, y: [0, -3, 0] }} transition={{ y: { repeat: Infinity, duration: 0.5 } }}
          className="absolute bottom-5 left-5">
          <Img k={stage < 3 ? ART.bike : ART.ride} alt="The blue motorcycle" className="h-24 w-36 rounded-2xl object-cover shadow-glass" />
        </motion.div>
        <p className="absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] backdrop-blur">
          {stage < 3 ? 'Lamp post · 7:40 PM' : `Riding · ${Math.round(ride * 100)}%`}
        </p>
      </div>

      {stage < 3 ? (
        <div className="mt-4">
          <div className="flex items-start gap-3">
            <Img k={stage === 0 ? ART.mimiPout : ART.mimiLaugh} alt="Mimi" className="glass h-20 w-[68px] shrink-0 rounded-3xl object-cover" />
            <div className="glass rounded-3xl rounded-tl-md p-4 text-[15px] leading-relaxed">
              {stage === 0 && '“Late. Again. The lamp post and I have become close friends waiting for you.”'}
              {stage === 1 && '“Sorry is not a time machine, Aru.”'}
              {stage === 2 && '“Fine. One condition — tea, momos, and you never rush the ride home.”'}
            </div>
          </div>
          <button type="button" className="btn-primary mt-4 w-full" onClick={() => { setStage(stage + 1); AudioFX.sfx('pop'); }}>
            {stage === 0 ? 'Take the scolding' : stage === 1 ? 'Say sorry properly' : 'Accept her condition'}
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <HoldButton label={ride >= 1 ? 'We rode the whole town' : 'Hold on tight — ride'} holdMs={2600} onProgress={setRide}
            onDone={() => AudioFX.sfx('bell')} />
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {stopDefs.map((s, i) => (
              <button key={s.label} type="button" disabled={ride < (i + 1) * 0.3}
                onClick={() => { const n = [...stops]; n[i] = true; setStops(n); AudioFX.sfx('pop'); if (n.every(Boolean)) unlock(6); }}
                className={`rounded-3xl p-3 text-center transition active:scale-95 disabled:opacity-35 ${stops[i] ? 'bg-gradient-to-br from-rose-500/85 to-amber-500/75' : 'glass-soft'}`}>
                <s.icon size={20} className="mx-auto" />
                <span className="mt-1.5 block text-[11px] font-bold leading-tight">{s.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence>
            {stops.some(Boolean) && (
              <motion.p key={stops.join()} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-center font-display text-[16px] italic text-white/85">
                {stopDefs[stops.lastIndexOf(true)].line}
              </motion.p>
            )}
          </AnimatePresence>
          <Hint>Hold to ride, then tap each pit stop as it unlocks</Hint>
        </div>
      )}
    </SceneShell>
  );
}

export function Fights() {
  const unlock = useFilm((s) => s.unlock);
  const [step, setStep] = useState(0);
  const beats = [
    { img: ART.teasing, text: 'We fight about everything — late replies, last bites, whose playlist. Ego first, always.' },
    { img: ART.cheek, text: 'Then he squeezes both my cheeks like this, and the anger just… melts. Annoying. Effective.' },
    { img: ART.forehead, text: 'A forehead kiss later, we are us again. Walking away was never on the menu.' },
  ];
  return (
    <SceneShell scene={7} kicker="The fights that never ended us" title={<>Storm, then <span className="text-gradient">sunshine</span></>}>
      <div className="relative">
        <div className={`pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-colors duration-1000 ${step === 0 ? 'bg-slate-500/25' : step === 1 ? 'bg-rose-500/25' : 'bg-amber-400/30'}`} />
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, scale: 0.94, rotate: step === 0 ? -1.4 : 1.2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.04 }} transition={{ type: 'spring', stiffness: 150, damping: 19 }}
            className="glass relative overflow-hidden rounded-[28px]">
            <Img k={beats[step].img} alt="" className="h-[290px] w-full object-cover object-top" />
            <p className="p-5 text-[15px] leading-relaxed text-white/88">{beats[step].text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex gap-2">
        {beats.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-gradient-to-r from-rose-400 to-amber-300' : 'bg-white/15'}`} />)}
      </div>
      <button type="button" className="btn-primary mt-4 w-full"
        onClick={() => { if (step < 2) setStep(step + 1); else { unlock(7); AudioFX.sfx('sparkle'); } }}>
        {step === 0 ? 'Let the sulk melt' : step === 1 ? 'Patch it up' : 'A thousand fights, still us'}
      </button>
    </SceneShell>
  );
}

export function SulkCall() {
  const unlock = useFilm((s) => s.unlock);
  const [phase, setPhase] = useState<'idle' | 'ringing' | 'chat' | 'done'>('idle');
  const [msgs, setMsgs] = useState<{ from: 'aru' | 'mimi'; text: string }[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const push = (m: { from: 'aru' | 'mimi'; text: string }, delay: number) =>
    timers.current.push(window.setTimeout(() => { setMsgs((s) => [...s, m]); AudioFX.sfx('pop'); }, delay));

  const call = () => {
    setPhase('ringing'); setMsgs([]);
    AudioFX.sfx('ring');
    timers.current.push(window.setTimeout(() => {
      setPhase('chat');
      push({ from: 'mimi', text: 'Hello.' }, 350);
      push({ from: 'aru', text: 'Hello…' }, 1050);
      push({ from: 'mimi', text: 'Have you eaten?' }, 1850);
    }, 2300));
  };
  const answer = (yes: boolean) => {
    push({ from: 'aru', text: yes ? 'Yes, I ate.' : 'Not yet…' }, 150);
    if (yes) push({ from: 'mimi', text: 'Good. That is all I called to ask.' }, 950);
    else {
      push({ from: 'mimi', text: 'Then eat. Now.' }, 950);
      push({ from: 'aru', text: 'Okay. I will.' }, 1700);
      push({ from: 'mimi', text: 'That is all I called to say. Eat properly.' }, 2450);
    }
    const base = yes ? 1750 : 3250;
    push({ from: 'aru', text: 'Hmm.' }, base);
    push({ from: 'mimi', text: 'Fine. Hanging up now.' }, base + 800);
    timers.current.push(window.setTimeout(() => { setPhase('done'); unlock(8); }, base + 1500));
  };
  return (
    <SceneShell scene={8} kicker="An evening of sulking · still, she called" title={<>Angry, yet she <span className="text-gradient">called</span></>}>
      <div className="glass mx-auto w-full max-w-[340px] rounded-[36px] p-5">
        <div className="flex flex-col items-center">
          <Img k={ART.aruPresent} alt="Aru" className="h-24 w-24 rounded-full object-cover ring-4 ring-rose-400/50" />
          <p className="mt-3 font-display text-2xl font-semibold">Aru</p>
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-white/55">
            {phase === 'idle' && 'You are angry. Call anyway?'}
            {phase === 'ringing' && 'Calling…'}
            {phase === 'chat' && 'Connected · 00:07'}
            {phase === 'done' && 'Call ended'}
          </p>
        </div>
        {phase === 'idle' && (
          <motion.button type="button" onClick={call} animate={{ scale: [1, 1.07, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
            className="mx-auto mt-6 grid h-16 w-16 place-items-center rounded-full bg-emerald-500 shadow-[0_0_36px_-4px_rgba(16,185,129,.8)] active:scale-90" aria-label="Call Aru">
            <Phone size={26} className="fill-white text-white" />
          </motion.button>
        )}
        {phase === 'ringing' && (
          <div className="mt-6 flex justify-center gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: [0.25, 1, 0.25] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }} className="h-2.5 w-2.5 rounded-full bg-rose-300" />)}
          </div>
        )}
        {(phase === 'chat' || phase === 'done') && (
          <div className="mt-5 flex min-h-[190px] flex-col gap-2">
            <AnimatePresence>
              {msgs.map((m, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-[14px] ${m.from === 'mimi' ? 'self-end rounded-br-md bg-gradient-to-br from-rose-500 to-amber-500' : 'self-start rounded-bl-md bg-white/12'}`}>
                  {m.text}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        )}
        {phase === 'chat' && msgs.length >= 3 && msgs.length < 4 && (
          <div className="mt-4">
            <p className="mb-2 text-center text-[12px] font-semibold text-white/60">What will Aru say?</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" className="btn-primary" onClick={() => answer(true)}>Yes, I ate</button>
              <button type="button" className="btn-ghost" onClick={() => answer(false)}>Not yet</button>
            </div>
          </div>
        )}
        {phase === 'done' && (
          <>
            <p className="mt-4 text-center font-display text-[16px] italic text-white/85">
              Angry all evening — yet she could not sleep without knowing he had eaten.
            </p>
            <button type="button" className="btn-ghost mx-auto mt-4" onClick={() => { setPhase('idle'); setMsgs([]); }}>
              <PhoneOff size={15} /> Call again
            </button>
          </>
        )}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[ART.teasing, ART.tongue, ART.videoCall].map((k, i) => (
          <Img key={k} k={k} alt={['Teasing selfie', 'Tongue-out tease', 'Video-call chaos'][i]} className="glass h-24 w-full rounded-3xl object-cover object-top" />
        ))}
      </div>
    </SceneShell>
  );
}

export function Tomorrow() {
  const unlock = useFilm((s) => s.unlock);
  const [p, setP] = useState(0);
  const stages = [
    { img: ART.aruCareer, title: 'Late-night grind', text: 'Same age, same questions from the world: “When will you settle?” First, he had to stand on his own feet.' },
    { img: ART.aruPresent, title: 'The breakthrough', text: 'Interviews, rejections, one yes that changed the math of every dream.' },
    { img: ART.bridgeAnime, title: 'Steady mornings', text: 'Not rich in noise. Rich in calm. A partner who shows up — every day, on time, finally.' },
  ];
  const idx = Math.min(2, Math.floor(p * 3));
  return (
    <SceneShell scene={9} kicker="The wait for tomorrow" title={<>Standing <span className="text-gradient">strong</span></>}>
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}
          className="glass overflow-hidden rounded-[28px]">
          <Img k={stages[idx].img} alt="" className="h-[260px] w-full object-cover object-top" />
          <div className="p-5">
            <h3 className="font-display text-xl font-semibold">{stages[idx].title}</h3>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/80">{stages[idx].text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/12">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-400 via-rose-400 to-amber-300" style={{ width: `${p * 100}%` }} />
      </div>
      <div className="mt-auto pt-5">
        <HoldButton label="Hold — move time forward" holdMs={3000} onProgress={setP}
          onDone={() => { unlock(9); AudioFX.sfx('sparkle'); }} />
        <Hint>No villains here. Just timing, responsibility, and patience.</Hint>
      </div>
    </SceneShell>
  );
}

export function Cameraman() {
  const unlock = useFilm((s) => s.unlock);
  const [shot, setShot] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [flash, setFlash] = useState(false);
  const current = CAM_SHOTS[shot];
  const shoot = () => {
    AudioFX.sfx('shutter');
    setFlash(true);
    setTimeout(() => { setFlash(false); setRevealed(true); }, 260);
  };
  const advance = () => {
    if (shot < CAM_SHOTS.length - 1) { setShot(shot + 1); setRevealed(false); }
    else { unlock(10); AudioFX.sfx('sparkle'); }
  };
  return (
    <SceneShell scene={10} kicker="Personal cameraman · shot " title={<>His favourite <span className="text-gradient">model</span></>}>
      <p className="-mt-1 text-[13px] font-semibold text-white/55">Shot {shot + 1} of {CAM_SHOTS.length} · with a model this beautiful, the photos take themselves.</p>
      <div className="glass relative mt-3 overflow-hidden rounded-[28px]">
        <AnimatePresence mode="wait">
          <motion.div key={`${shot}-${revealed}`} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            <Img k={revealed ? current.photo : current.shoot} alt={revealed ? 'The photograph' : 'Aru photographing Mimi as she poses'}
              className="h-[330px] w-full object-cover object-top" />
          </motion.div>
        </AnimatePresence>
        {flash && <div className="absolute inset-0 bg-white" />}
        <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] backdrop-blur">
          {revealed ? 'The shot' : 'Behind the lens'}
        </span>
      </div>
      {revealed && <p className="mt-4 text-center font-display text-[17px] italic leading-snug text-white/90">{current.caption}</p>}
      <div className="mt-auto pt-5">
        {!revealed ? (
          <motion.button type="button" onClick={shoot} whileTap={{ scale: 0.9 }}
            className="mx-auto grid h-[72px] w-[72px] place-items-center rounded-full border-4 border-white/80 bg-gradient-to-br from-rose-500 to-amber-400 shadow-glow" aria-label="Press the shutter">
            <Camera size={28} className="text-white" />
          </motion.button>
        ) : (
          <button type="button" className="btn-primary w-full" onClick={advance}>
            {shot < CAM_SHOTS.length - 1 ? 'Next shot' : 'That is the album'}
          </button>
        )}
        <Hint>{revealed ? 'Tap through the album' : 'Press the shutter'}</Hint>
      </div>
    </SceneShell>
  );
}

function ThirteenthPage({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const draw = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const c = canvas.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * c.width;
    const y = ((e.clientY - r.top) / r.height) * c.height;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
    g.addColorStop(0, 'rgba(252,211,77,.95)');
    g.addColorStop(0.4, 'rgba(251,113,133,.55)');
    g.addColorStop(1, 'rgba(251,113,133,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] grid place-items-center bg-[#07040f]/92 p-5 backdrop-blur-md">
      <motion.div initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 20 }}
        className="glass relative w-full max-w-[480px] overflow-hidden rounded-[30px] p-6 text-center">
        <button type="button" onClick={onClose} aria-label="Close the 13th page" className="glass-soft absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full"><X size={16} /></button>
        <p className="kicker">You found all 12 hearts</p>
        <h3 className="mt-2 font-display text-3xl font-semibold">The 13th Page</h3>
        <p className="mt-1 font-display text-xl tracking-[0.3em] text-amber-200">A ♥ M</p>
        <canvas ref={canvas} width={640} height={420}
          className="mt-4 h-[210px] w-full touch-none rounded-3xl bg-gradient-to-b from-indigo-950/80 to-rose-950/50"
          onPointerDown={(e) => { drawing.current = true; draw(e); }}
          onPointerMove={draw} onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }} />
        <p className="mt-4 text-[15px] leading-relaxed text-white/85">
          This page is still blank — because the next story has not been written yet.
          We will write it together. Draw your heart in the stars.
        </p>
        <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/50">To be opened again · 14 February 2032</p>
      </motion.div>
    </motion.div>
  );
}

export function Finale() {
  const { hearts, reset, go } = useFilm();
  const imgs = useImages();
  const [orb, setOrb] = useState<number | null>(null);
  const [letter, setLetter] = useState(false);
  const [reply, setReply] = useState('');
  const [copied, setCopied] = useState(false);
  const [thirteenth, setThirteenth] = useState(false);
  const found = heartsFound(hearts);
  const days = (from: string) => Math.floor((Date.now() - new Date(from).getTime()) / 86400000).toLocaleString('en-IN');

  useEffect(() => {
    confetti({ particleCount: 90, spread: 100, origin: { y: 0.3 }, colors: ['#fb7185', '#fbbf24', '#c4b5fd'] });
  }, []);
  // GSAP: staggered handwriting reveal when the letter opens.
  useEffect(() => {
    if (!letter) return;
    const tween = gsap.fromTo('.letter-line', { opacity: 0, y: 18, rotate: -0.6 },
      { opacity: 1, y: 0, rotate: 0, duration: 0.9, stagger: 0.45, ease: 'power3.out', delay: 0.15 });
    return () => { tween.kill(); };
  }, [letter]);

  const sendReply = async () => {
    const text = reply.trim() || 'Aru, I watched our film…';
    try {
      if (navigator.share) { await navigator.share({ title: '14 FEBRUARY', text }); return; }
      throw new Error('no share');
    } catch {
      try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
    }
  };

  return (
    <SceneShell scene={11} kicker="Finale · 14 February 2027" title={<>Happy 5th, <span className="text-gradient">Mimi</span></>}>
      <div className="glass relative h-[340px] overflow-hidden rounded-[28px]">
        <Suspense fallback={<div className="grid h-full place-items-center text-sm text-white/60">Summoning the constellation…</div>}>
          <FinaleCanvas onOpenOrb={(i) => { setOrb(i); AudioFX.sfx('sparkle'); }} />
        </Suspense>
        <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-white/65">
          Tap a memory orb · drag to look around
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 text-center">
        <div className="glass-soft rounded-3xl p-3.5">
          <p className="font-display text-2xl font-bold tabular-nums">{days('2020-03-03')}</p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">days since “Hi”</p>
        </div>
        <div className="glass-soft rounded-3xl p-3.5">
          <p className="font-display text-2xl font-bold tabular-nums">{days('2022-02-14')}</p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">days of us</p>
        </div>
      </div>

      {!letter ? (
        <button type="button" className="btn-primary mt-4 w-full" onClick={() => { setLetter(true); AudioFX.sfx('bell'); }}>
          Open the letter
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 24, rotate: -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
          className="mt-4 rounded-[26px] bg-[#fdf6ec] p-6 text-[#3d2b1f] shadow-glass">
          <p className="letter-line font-hand text-[26px] leading-snug">
            Mimi, from a borrowed sketchbook to this rooftop of stars — every ordinary day
            became a scene because you were in it. My quarrelsome lady, my calm, my home.
          </p>
          <p className="letter-line mt-3 font-hand text-[24px] leading-snug">
            Since that one “Hi”, every single day, I have chosen you again. Happy 5 years.
          </p>
          <p className="letter-line mt-3 text-right font-hand text-[24px]">— your Aru</p>
        </motion.div>
      )}

      {letter && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass mt-4 rounded-[26px] p-4">
          <label htmlFor="reply" className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/60">Your reply</label>
          <textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={2}
            placeholder="Aru, I watched our film…"
            className="mt-2 w-full resize-none rounded-2xl bg-white/8 p-3.5 text-[15px] text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-rose-400/70" />
          <button type="button" className="btn-primary mt-3 w-full" onClick={sendReply}>
            {copied ? <><Check size={16} /> Copied — send it to Aru</> : <><Send size={16} /> Send my reply</>}
          </button>
        </motion.div>
      )}

      <button type="button" disabled={found < 12} onClick={() => setThirteenth(true)}
        className={`mt-4 w-full rounded-[26px] p-4 text-left transition active:scale-[0.98] ${found >= 12 ? 'bg-gradient-to-br from-amber-400/85 to-rose-500/85 shadow-goldglow' : 'glass-soft opacity-75'}`}>
        <p className="font-display text-lg font-semibold">The 13th Page {found >= 12 ? 'is open' : 'is locked'}</p>
        <p className="text-[13px] text-white/75">
          {found >= 12 ? 'All 12 hidden hearts found. Tap to open the secret page.' : `Find the hidden hearts to unlock it — ${found}/12 so far.`}
        </p>
      </button>

      <button type="button" className="btn-ghost mt-4 w-full" onClick={() => { reset(); go(0); }}>
        <RotateCcw size={16} /> Replay the film
      </button>

      <AnimatePresence>
        {orb !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-5 backdrop-blur-md" onClick={() => setOrb(null)}>
            <motion.figure initial={{ scale: 0.88, y: 34, rotate: -2 }} animate={{ scale: 1, y: 0, rotate: 0 }} exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }} onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] rounded-[26px] bg-[#fdfaf4] p-3 pb-5 text-[#33261c] shadow-glass">
              {imgs[ORBS[orb].img]
                ? <img src={imgs[ORBS[orb].img]} alt={ORBS[orb].title} className="max-h-[52dvh] w-full rounded-[18px] object-cover" />
                : <div className="h-64 animate-pulse rounded-[18px] bg-rose-200/60" />}
              <figcaption className="px-2 pt-3 text-center">
                <p className="font-display text-lg font-semibold">{ORBS[orb].title}</p>
                <p className="font-hand text-[21px] leading-snug text-[#6b4a35]">{ORBS[orb].line}</p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
        {thirteenth && <ThirteenthPage onClose={() => setThirteenth(false)} />}
      </AnimatePresence>
    </SceneShell>
  );
}
