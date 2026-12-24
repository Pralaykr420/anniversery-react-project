import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Camera, Phone, PhoneOff, Send, RotateCcw, Check, X, Coffee, IceCreamCone, UtensilsCrossed, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import gsap from 'gsap';
import { Img, SceneFrame, Hint, Body, HoldButton } from '../components/ui';
import { ART, ORBS, CAM_SHOTS, useImages } from '../lib/images';
import { useFilm, heartsFound } from '../store/useFilm';
import { AudioFX } from '../lib/audio';

export function CityRide() {
  const unlock = useFilm((s) => s.unlock);
  const [stage, setStage] = useState(0);
  const [ride, setRide] = useState(0);
  const [stops, setStops] = useState([false, false, false]);
  const stopDefs = [
    { icon: Coffee, label: 'Clink the tea', line: 'Roadside tea, two clay cups, one shared silence.' },
    { icon: UtensilsCrossed, label: 'Momos, extra spicy', line: 'She steals the last momo. Every single time.' },
    { icon: IceCreamCone, label: 'One cone, two spoons', line: 'One cone, two spoons, zero regrets.' },
  ];
  return (
    <SceneFrame scene={6} kicker="2022 onwards · the blue motorcycle" title="The city becomes ours" hero={ART.lane} heroPos="center" tall>
      <div className="relative -mt-2 h-[132px]">
        <motion.div
          animate={{ x: `${ride * 52}%`, y: [0, -3, 0] }}
          transition={{ y: { repeat: Infinity, duration: 0.45 }, x: { ease: 'linear', duration: 0.15 } }}
          className="absolute bottom-0 left-0 w-[74%]"
        >
          <Img k={stage < 3 ? ART.bike : ART.ride} alt="The blue motorcycle" className="w-full drop-shadow-[0_22px_30px_rgba(0,0,0,.65)]" />
        </motion.div>
        <span className="chip absolute right-0 top-0">{stage < 3 ? 'Lamp post · 7:40 PM' : `Riding · ${Math.round(ride * 100)}%`}</span>
      </div>

      {stage < 3 ? (
        <div className="mt-2">
          <div className="flex items-start gap-3.5">
            <Img k={stage === 0 ? ART.mimiPout : ART.mimiLaugh} alt="Mimi" className="h-28 w-auto shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,.6)]" />
            <AnimatePresence mode="wait">
              <motion.div
                key={stage}
                initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 14 }}
                className="rounded-[22px] rounded-tl-md border border-paper/14 bg-coal/85 p-4 backdrop-blur-xl"
              >
                <p className="text-[15.5px] leading-relaxed">
                  {stage === 0 && '“Late. Again. The lamp post and I have become close friends waiting for you.”'}
                  {stage === 1 && '“Sorry is not a time machine, Aru.”'}
                  {stage === 2 && '“Fine. One condition — tea, momos, and you never rush the ride home.”'}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <button type="button" className="btn-solid mt-5 w-full" onClick={() => { setStage(stage + 1); AudioFX.sfx('pop'); }}>
            {stage === 0 ? 'Take the scolding' : stage === 1 ? 'Say sorry properly' : 'Accept her condition'}
          </button>
        </div>
      ) : (
        <div className="mt-2">
          <HoldButton label={ride >= 1 ? 'We rode the whole town' : 'Hold on tight — ride'} holdMs={2600} onProgress={setRide}
            onDone={() => AudioFX.sfx('bell')} />
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {stopDefs.map((s, i) => (
              <button
                key={s.label} type="button" disabled={ride < (i + 1) * 0.3}
                onClick={() => { const n = [...stops]; n[i] = true; setStops(n); AudioFX.sfx('pop'); if (n.every(Boolean)) unlock(6); }}
                className={`rounded-[20px] border p-3.5 text-center transition active:scale-95 disabled:opacity-30 ${
                  stops[i] ? 'border-vermilion bg-vermilion text-white' : 'border-paper/18 bg-coal/70 text-paper backdrop-blur-md'
                }`}
              >
                <s.icon size={20} className="mx-auto" />
                <span className="mt-1.5 block text-[11px] font-bold leading-tight">{s.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence>
            {stops.some(Boolean) && (
              <motion.p key={stops.join()} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center font-display text-[17px] italic text-paper/90">
                {stopDefs[stops.lastIndexOf(true)].line}
              </motion.p>
            )}
          </AnimatePresence>
          <Hint>Hold to ride · tap each pit stop as it unlocks</Hint>
        </div>
      )}
    </SceneFrame>
  );
}

export function Fights() {
  const unlock = useFilm((s) => s.unlock);
  const [step, setStep] = useState(0);
  const beats = [
    { img: ART.teasing, pos: 'center 25%', text: 'We fight about everything — late replies, last bites, whose playlist. Ego first, always.' },
    { img: ART.cheek, pos: 'center 18%', text: 'Then he squeezes both my cheeks like this, and the anger just… melts. Annoying. Effective.' },
    { img: ART.forehead, pos: 'center 18%', text: 'A forehead kiss later, we are us again. Walking away was never on the menu.' },
  ];
  const b = beats[step];
  return (
    <SceneFrame scene={7} kicker="The fights that never ended us" title="Storm, then sunshine" hero={b.img} heroPos={b.pos} tall>
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
          className="font-display text-[21px] italic leading-snug text-paper/92"
        >
          {b.text}
        </motion.p>
      </AnimatePresence>
      <div className="mt-5 flex gap-1.5">
        {beats.map((_, i) => (
          <span key={i} className={`h-[3px] flex-1 rounded-full ${i <= step ? 'bg-vermilion' : 'bg-paper/18'}`} />
        ))}
      </div>
      <div className="mt-auto pt-6">
        <button type="button" className="btn-solid w-full"
          onClick={() => { if (step < 2) setStep(step + 1); else { unlock(7); AudioFX.sfx('sparkle'); } }}>
          {step === 0 ? 'Let the sulk melt' : step === 1 ? 'Patch it up' : 'A thousand fights, still us'}
        </button>
      </div>
    </SceneFrame>
  );
}

export function SulkCall() {
  const unlock = useFilm((s) => s.unlock);
  const [phase, setPhase] = useState('idle');
  const [msgs, setMsgs] = useState([]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const push = (m, delay) =>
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
  const answer = (yes) => {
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
    <SceneFrame scene={8} kicker="An evening of sulking · still, she called" title="Angry, yet she called" hero={ART.tongue} heroPos="center 18%">
      <div className="rounded-[28px] border border-paper/14 bg-coal/88 p-5 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <Img k={ART.aruPresent} alt="Aru" className="h-20 w-auto drop-shadow-[0_12px_20px_rgba(0,0,0,.6)]" />
          <div>
            <p className="font-display text-3xl font-semibold">Aru</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/55">
              {phase === 'idle' && 'You are angry. Call anyway?'}
              {phase === 'ringing' && 'Calling…'}
              {phase === 'chat' && 'Connected · 00:07'}
              {phase === 'done' && 'Call ended'}
            </p>
          </div>
          {phase === 'idle' && (
            <motion.button
              type="button" onClick={call}
              animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
              className="ml-auto grid h-16 w-16 shrink-0 place-items-center rounded-full bg-emerald-600 shadow-[0_0_36px_-4px_rgba(16,185,129,.75)] active:scale-90"
              aria-label="Call Aru"
            >
              <Phone size={26} className="fill-white text-white" />
            </motion.button>
          )}
          {phase === 'ringing' && (
            <div className="ml-auto flex gap-1.5" aria-hidden>
              {[0, 1, 2].map((i) => (
                <motion.span key={i} animate={{ opacity: [0.25, 1, 0.25] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }}
                  className="h-2.5 w-2.5 rounded-full bg-vermilion" />
              ))}
            </div>
          )}
        </div>

        {(phase === 'chat' || phase === 'done') && (
          <div className="mt-5 flex min-h-[168px] flex-col justify-end gap-2">
            <AnimatePresence>
              {msgs.map((m, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                  className={`max-w-[85%] rounded-[22px] px-4 py-2.5 text-[14.5px] ${
                    m.from === 'mimi' ? 'self-end rounded-br-md bg-vermilion text-white' : 'self-start rounded-bl-md bg-paper/12'
                  }`}
                >
                  {m.text}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        )}

        {phase === 'chat' && msgs.length === 3 && (
          <div className="mt-4">
            <p className="mb-2.5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-paper/55">What will Aru say?</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" className="btn-accent" onClick={() => answer(true)}>Yes, I ate</button>
              <button type="button" className="btn-line" onClick={() => answer(false)}>Not yet</button>
            </div>
          </div>
        )}
        {phase === 'done' && (
          <>
            <p className="mt-4 text-center font-display text-[17px] italic text-paper/90">
              Angry all evening — yet she could not sleep without knowing he had eaten.
            </p>
            <button type="button" className="btn-line mx-auto mt-4 flex" onClick={() => { setPhase('idle'); setMsgs([]); }}>
              <PhoneOff size={15} /> Call again
            </button>
          </>
        )}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[ART.teasing, ART.tongue, ART.cheek].map((k, i) => (
          <Img key={k} k={k} alt={['Teasing selfie', 'Tongue-out tease', 'Cheek squeeze'][i]}
            className="h-24 w-full rounded-[18px] border border-paper/12 object-cover object-top" />
        ))}
      </div>
    </SceneFrame>
  );
}

export function Tomorrow() {
  const unlock = useFilm((s) => s.unlock);
  const [p, setP] = useState(0);
  const stages = [
    { img: ART.aruCareer, pos: 'center 12%', title: 'Late-night grind', text: 'Same age, same questions from the world: “When will you settle?” First, he had to stand on his own feet.' },
    { img: ART.aruPresent, pos: 'center 12%', title: 'The breakthrough', text: 'Interviews, rejections, one yes that changed the math of every dream.' },
    { img: ART.bridgeAnime, pos: 'center 28%', title: 'Steady mornings', text: 'Not rich in noise. Rich in calm. A partner who shows up — every day, on time, finally.' },
  ];
  const idx = Math.min(2, Math.floor(p * 3));
  const s = stages[idx];
  return (
    <SceneFrame scene={9} kicker="The wait for tomorrow" title="Standing strong" hero={ART.bridgeAnime} heroPos="center 28%" tall>
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
          <h3 className="font-display text-2xl font-semibold">{s.title}</h3>
          <Body className="mt-2">{s.text}</Body>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 h-[3px] overflow-hidden rounded-full bg-paper/15">
        <div className="h-full rounded-full bg-vermilion transition-[width] duration-100" style={{ width: `${p * 100}%` }} />
      </div>
      <div className="mt-auto pt-6">
        <HoldButton label="Hold — move time forward" holdMs={3000} onProgress={setP}
          onDone={() => { unlock(9); AudioFX.sfx('sparkle'); }} />
        <Hint>No villains here · just timing and patience</Hint>
      </div>
    </SceneFrame>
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
    <SceneFrame
      scene={10}
      kicker={`Personal cameraman · shot ${shot + 1} of ${CAM_SHOTS.length}`}
      title="His favourite model"
      hero={revealed ? current.photo : current.shoot}
      heroPos="center 18%"
      tall
    >
      {flash && <div className="pointer-events-none fixed inset-0 z-[60] bg-white" />}
      <span className="chip self-start">{revealed ? 'The shot' : 'Behind the lens'}</span>
      <AnimatePresence mode="wait">
        {revealed ? (
          <motion.p key={`cap-${shot}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 font-display text-[20px] italic leading-snug text-paper/92">
            {current.caption}
          </motion.p>
        ) : (
          <motion.p key={`pre-${shot}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <Body>With a model this beautiful, the photos take themselves. Press the shutter.</Body>
          </motion.p>
        )}
      </AnimatePresence>
      <div className="mt-5 flex gap-1.5">
        {CAM_SHOTS.map((_, i) => (
          <span key={i} className={`h-[3px] flex-1 rounded-full ${i < shot || (i === shot && revealed) ? 'bg-vermilion' : 'bg-paper/18'}`} />
        ))}
      </div>
      <div className="mt-auto pt-6">
        {!revealed ? (
          <motion.button
            type="button" onClick={shoot} whileTap={{ scale: 0.88 }}
            className="mx-auto grid h-[76px] w-[76px] place-items-center rounded-full border-4 border-paper bg-vermilion shadow-[0_18px_44px_-10px_rgba(225,75,50,.8)]"
            aria-label="Press the shutter"
          >
            <Camera size={30} className="text-white" />
          </motion.button>
        ) : (
          <button type="button" className="btn-solid w-full" onClick={advance}>
            {shot < CAM_SHOTS.length - 1 ? 'Next shot' : 'That is the album'}
          </button>
        )}
        <Hint>{revealed ? 'Tap through the album' : 'Press the shutter'}</Hint>
      </div>
    </SceneFrame>
  );
}

function ThirteenthPage({ onClose }) {
  const canvas = useRef(null);
  const drawing = useRef(false);
  const draw = (e) => {
    if (!drawing.current) return;
    const c = canvas.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * c.width;
    const y = ((e.clientY - r.top) / r.height) * c.height;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 28);
    g.addColorStop(0, 'rgba(232,200,122,.95)');
    g.addColorStop(0.4, 'rgba(225,75,50,.5)');
    g.addColorStop(1, 'rgba(225,75,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 28, 0, Math.PI * 2); ctx.fill();
  };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] grid place-items-center bg-ink/92 p-5 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 170, damping: 20 }}
        className="relative w-full max-w-[480px] overflow-hidden rounded-[28px] border border-paper/16 bg-coal p-6 text-center"
      >
        <button type="button" onClick={onClose} aria-label="Close the 13th page" className="chip absolute right-4 top-4 z-10 !px-2.5"><X size={16} /></button>
        <p className="kicker">You found all 12 hearts</p>
        <h3 className="mt-2 font-display text-4xl font-semibold">The 13th Page</h3>
        <p className="mt-2 font-display text-xl tracking-[0.34em] text-gold">A ♥ M</p>
        <canvas
          ref={canvas} width={640} height={420}
          className="mt-5 h-[210px] w-full touch-none rounded-[20px] border border-paper/12 bg-[#100c0a]"
          onPointerDown={(e) => { drawing.current = true; draw(e); }}
          onPointerMove={draw}
          onPointerUp={() => { drawing.current = false; }}
          onPointerLeave={() => { drawing.current = false; }}
        />
        <p className="mt-4 text-[15px] leading-relaxed text-paper/85">
          This page is still blank — because the next story has not been written yet.
          We will write it together. Draw your heart in the stars.
        </p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/45">To be opened again · 14 February 2032</p>
      </motion.div>
    </motion.div>
  );
}

export function Finale({ orb, setOrb }) {
  const { hearts, reset, go } = useFilm();
  const imgs = useImages();
  const [letter, setLetter] = useState(false);
  const [reply, setReply] = useState('');
  const [copied, setCopied] = useState(false);
  const [thirteenth, setThirteenth] = useState(false);
  const found = heartsFound(hearts);
  const days = (from) => Math.floor((Date.now() - new Date(from).getTime()) / 86400000).toLocaleString('en-IN');

  useEffect(() => {
    confetti({ particleCount: 90, spread: 100, origin: { y: 0.3 }, colors: ['#e14b32', '#c8a24a', '#f4ede1'] });
  }, []);
  useEffect(() => {
    if (!letter) return;
    const tween = gsap.fromTo('.letter-line', { opacity: 0, y: 18, rotate: -0.6 },
      { opacity: 1, y: 0, rotate: 0, duration: 0.9, stagger: 0.45, ease: 'power3.out', delay: 0.15 });
    return () => tween.kill();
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
    <SceneFrame scene={11} kicker="Finale · 14 February 2027" title="Happy 5th, Mimi" hero={ART.bridgeAnime} heroPos="center 22%" tall>
      <div className="pointer-events-none relative z-20 -mt-6 text-center">
        <span className="chip">Tap a floating memory · drag to look around</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-[20px] border border-paper/14 bg-coal/80 p-4 backdrop-blur-md">
          <p className="font-display text-3xl font-bold tabular-nums">{days('2020-03-03')}</p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-paper/55">days since “Hi”</p>
        </div>
        <div className="rounded-[20px] border border-paper/14 bg-coal/80 p-4 backdrop-blur-md">
          <p className="font-display text-3xl font-bold tabular-nums">{days('2022-02-14')}</p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-paper/55">days of us</p>
        </div>
      </div>

      {!letter ? (
        <button type="button" className="btn-accent mt-5 w-full" onClick={() => { setLetter(true); AudioFX.sfx('bell'); }}>
          Open the letter
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24, rotate: -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
          className="mt-5 rounded-[24px] bg-[#fdf6ec] p-6 text-[#3d2b1f] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]"
        >
          <p className="letter-line font-hand text-[27px] leading-snug">
            Mimi, from a borrowed sketchbook to this rooftop of stars — every ordinary day
            became a scene because you were in it. My quarrelsome lady, my calm, my home.
          </p>
          <p className="letter-line mt-3 font-hand text-[25px] leading-snug">
            Since that one “Hi”, every single day, I have chosen you again. Happy 5 years.
          </p>
          <p className="letter-line mt-3 text-right font-hand text-[25px]">— your Aru</p>
        </motion.div>
      )}

      {letter && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-[24px] border border-paper/14 bg-coal/85 p-4 backdrop-blur-xl">
          <label htmlFor="reply" className="kicker">Your reply</label>
          <textarea
            id="reply" value={reply} onChange={(e) => setReply(e.target.value)} rows={2}
            placeholder="Aru, I watched our film…"
            className="mt-2.5 w-full resize-none rounded-[18px] border border-paper/12 bg-ink/60 p-3.5 text-[15px] text-paper placeholder:text-paper/35 focus:outline-none focus:ring-2 focus:ring-vermilion/70"
          />
          <button type="button" className="btn-accent mt-3 w-full" onClick={sendReply}>
            {copied ? <><Check size={16} /> Copied — send it to Aru</> : <><Send size={16} /> Send my reply</>}
          </button>
        </motion.div>
      )}

      <button
        type="button" disabled={found < 12} onClick={() => setThirteenth(true)}
        className={`mt-4 w-full rounded-[24px] border p-4 text-left transition active:scale-[0.98] ${
          found >= 12 ? 'border-gold/60 bg-gold/15' : 'border-paper/14 bg-coal/70 opacity-80'
        }`}
      >
        <p className="flex items-center gap-2 font-display text-xl font-semibold">
          <Heart size={17} className={found >= 12 ? 'fill-gold text-gold' : 'text-paper/40'} />
          The 13th Page {found >= 12 ? 'is open' : 'is locked'}
        </p>
        <p className="mt-1 text-[13.5px] text-paper/70">
          {found >= 12 ? 'All 12 hidden hearts found. Tap to open the secret page.' : `Find the hidden hearts to unlock it — ${found}/12 so far.`}
        </p>
      </button>

      <button type="button" className="btn-line mt-4 w-full" onClick={() => { reset(); go(0); }}>
        <RotateCcw size={16} /> Replay the film
      </button>

      <AnimatePresence>
        {orb !== null && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] grid place-items-center bg-black/75 p-5 backdrop-blur-md"
            onClick={() => setOrb(null)}
          >
            <motion.figure
              initial={{ scale: 0.88, y: 34, rotate: -2 }} animate={{ scale: 1, y: 0, rotate: 0 }} exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] rounded-[22px] bg-[#fdfaf4] p-3 pb-5 text-[#33261c] shadow-[0_40px_80px_-24px_rgba(0,0,0,.8)]"
            >
              {imgs[ORBS[orb].img]
                ? <img src={imgs[ORBS[orb].img]} alt={ORBS[orb].title} className="max-h-[52dvh] w-full rounded-[16px] object-cover" />
                : <div className="h-64 animate-pulse rounded-[16px] bg-cream" />}
              <figcaption className="px-2 pt-3 text-center">
                <p className="font-display text-lg font-semibold">{ORBS[orb].title}</p>
                <p className="font-hand text-[22px] leading-snug text-[#6b4a35]">{ORBS[orb].line}</p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
        {thirteenth && <ThirteenthPage onClose={() => setThirteenth(false)} />}
      </AnimatePresence>
    </SceneFrame>
  );
}
