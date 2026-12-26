import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  Camera, CloudRain, Heart, Moon, Phone, Send, Share2, Sparkles, Sun, ThumbsUp, X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ART, CAM_SHOTS } from './lib/images';
import { useMuseum } from './store';

/* ---------------------------------- shared --------------------------------- */

export function Img({ images, artKey, className, alt }) {
  const src = images[ART[artKey]];
  if (!src) return <div className={`shimmer ${className || ''}`} aria-label="Loading artwork" />;
  return <img src={src} alt={alt || ''} className={className} loading="lazy" draggable={false} />;
}

function KineticTitle({ text, accent }) {
  const reduced = useReducedMotion();
  return (
    <h2 className="font-display text-[2.35rem] leading-[1.02] font-black text-ivory sm:text-6xl lg:text-7xl">
      {text.split(' ').map((w, i) => (
        <motion.span
          key={i}
          className="inline-block mr-[0.24em]"
          initial={reduced ? false : { y: 44, opacity: 0, rotateX: 55 }}
          whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ delay: i * 0.07, type: 'spring', stiffness: 120, damping: 16 }}
          style={i === text.split(' ').length - 1 ? { color: accent } : undefined}
        >
          {w}
        </motion.span>
      ))}
    </h2>
  );
}

function Spark({ room }) {
  const { sparks, collect } = useMuseum();
  const got = sparks.includes(room.id);
  const spots = [
    'top-24 right-6', 'top-1/3 left-4', 'bottom-28 right-8', 'top-28 left-6',
    'bottom-1/3 left-5', 'top-24 right-10', 'bottom-24 left-8', 'top-1/4 right-5',
    'bottom-32 right-6', 'top-32 left-8', 'bottom-28 left-6', 'top-24 right-6',
  ];
  const idx = parseInt(room.no, 10) - 1;
  return (
    <button
      type="button"
      aria-label={got ? `Spark collected in ${room.name}` : `Collect the hidden spark in ${room.name}`}
      onClick={() => { if (!got) { collect(room.id); confetti({ particleCount: 36, spread: 55, startVelocity: 24, origin: { y: 0.7 }, colors: ['#ffd354', '#c9a227', '#fff3c4'] }); } }}
      className={`absolute ${spots[idx]} z-20 grid h-11 w-11 place-items-center rounded-full transition ${got ? 'opacity-35' : 'spark-pulse'}`}
    >
      <Sparkles size={got ? 18 : 26} className={got ? 'text-brass' : 'text-amber-300 spark-glow'} fill={got ? '#c9a227' : '#ffd354'} />
    </button>
  );
}

/* -------------------------------- interactions ------------------------------ */

function ChatPlay() {
  const lines = [
    { from: 'him', text: 'hi' },
    { from: 'her', text: 'hlw 🙂' },
    { from: 'him', text: 'how r u' },
    { from: 'her', text: 'fine… and u?' },
    { from: 'him', text: 'better now, somehow' },
  ];
  const [n, setN] = useState(0);
  return (
    <button type="button" onClick={() => setN((v) => (v >= lines.length ? 0 : v + 1))} className="plaque w-full rounded-3xl p-4 text-left" aria-label="Replay the first chat">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-mega text-ivory/60"><Phone size={13} /> 9:42 PM · FIRST CHAT</div>
      <div className="min-h-[168px] space-y-2">
        <AnimatePresence>
          {lines.slice(0, n).map((l, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm font-semibold ${l.from === 'him' ? 'ml-auto bg-sky-400/90 text-slate-950 rounded-br-md' : 'bg-white/12 text-ivory rounded-bl-md'}`}>
              {l.text}
            </motion.div>
          ))}
        </AnimatePresence>
        {n === 0 && <p className="pt-10 text-center text-sm text-ivory/60">Tap to light up the phone…</p>}
        {n >= lines.length && <p className="pt-1 text-center text-xs font-bold text-sky-300">That “hi” is still echoing. Tap to replay.</p>}
      </div>
    </button>
  );
}

function Crossings() {
  const [v, setV] = useState(12);
  const met = v > 88;
  return (
    <div className="plaque rounded-3xl p-5">
      <div className="relative h-28">
        <svg viewBox="0 0 300 110" className="h-full w-full">
          <path d="M10 95 C 110 95, 150 55, 290 18" fill="none" stroke="#f0abfc" strokeWidth="3" strokeDasharray="7 7" opacity="0.8" />
          <path d="M10 18 C 110 18, 150 55, 290 95" fill="none" stroke="#7dd3fc" strokeWidth="3" strokeDasharray="7 7" opacity="0.8" />
          <circle cx={10 + (v / 100) * 140} cy={95 - (v / 100) * 40} r="11" fill="#f0abfc" />
          <circle cx={290 - (v / 100) * 140} cy={95 - (v / 100) * 40} r="11" fill="#7dd3fc" />
          {met && <text x="150" y="34" textAnchor="middle" fontSize="24">💗</text>}
        </svg>
      </div>
      <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} className="w-full accent-fuchsia-300" aria-label="Bring the two paths together" />
      <p className="mt-2 text-center text-sm font-semibold text-ivory/85">{met ? 'Finally — same place, same time. 💗' : 'Two routines, one lane… keep sliding.'}</p>
    </div>
  );
}

function Bench() {
  const [v, setV] = useState(8);
  const gap = 46 - (v / 100) * 40;
  return (
    <div className="plaque rounded-3xl p-5">
      <div className="relative mx-auto h-28 max-w-sm">
        <div className="absolute bottom-6 left-0 right-0 h-3 rounded bg-amber-900/80" />
        <div className="absolute bottom-0 left-6 h-7 w-2 bg-amber-950" /><div className="absolute bottom-0 right-6 h-7 w-2 bg-amber-950" />
        <motion.div className="absolute bottom-9 text-5xl" animate={{ left: `${50 - gap / 2 - 9}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }}>🧑</motion.div>
        <motion.div className="absolute bottom-9 text-5xl" animate={{ left: `${50 + gap / 2 - 9}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }}>👩</motion.div>
        {v > 85 && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute bottom-24 left-1/2 -translate-x-1/2 text-2xl">🌹</motion.div>}
      </div>
      <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} className="w-full accent-emerald-300" aria-label="Slide them closer on the bench" />
      <p className="mt-2 text-center text-sm font-semibold text-ivory/85">{v > 85 ? 'One rose later, the two feet were gone. 🌹' : v > 45 ? 'Closer… the river is watching.' : 'Two feet of bench. An ocean of nerve.'}</p>
    </div>
  );
}

function Spotlight({ images }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 30, y: 40 });
  const found = pos.x > 52 && pos.x < 88 && pos.y > 18 && pos.y < 72;
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX);
    const cy = (e.touches ? e.touches[0].clientY : e.clientY);
    setPos({ x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 });
  };
  return (
    <div className="plaque rounded-3xl p-3">
      <div ref={ref} onPointerMove={move} onTouchMove={move} className="relative h-60 cursor-crosshair touch-none overflow-hidden rounded-2xl">
        <Img images={images} artKey="holiReal" className="h-full w-full object-cover" alt="Festival crowd" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle 95px at ${pos.x}% ${pos.y}%, transparent 0%, rgba(8,5,12,.88) 72%)` }} />
        {found && <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-rose-200">Found her. He always could. 💗</motion.p>}
      </div>
      <p className="py-2 text-center text-xs font-semibold text-ivory/70">Sweep the light across the crowd</p>
    </div>
  );
}

function Tease() {
  const [n, setN] = useState(0);
  const faces = ['😐', '🤨', '😤', '🥺', '😍'];
  const lines = ['“So… my friend said—”', '“Which friend?”', '“Just a friend.”', '“Hmm. Fine. Whatever.”', '“…okay I was jealous. Happy?”'];
  return (
    <button type="button" onClick={() => setN((v) => Math.min(v + 1, 4))} className="plaque w-full rounded-3xl p-5 text-center" aria-label="Tease him">
      <motion.div key={n} initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }} className="text-6xl">{faces[n]}</motion.div>
      <p className="mt-3 font-display text-xl italic text-ivory">{lines[n]}</p>
      <div className="mx-auto mt-4 h-2.5 max-w-xs overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-rose-500" animate={{ width: `${n * 25}%` }} />
      </div>
      <p className="mt-2 text-[11px] font-bold tracking-mega text-amber-200/80">JEALOUSY METER · {n * 25}%{n < 4 ? ' — TAP TO TEASE' : ' — SHE WINS AGAIN'}</p>
    </button>
  );
}

function Confession() {
  const [yes, setYes] = useState(false);
  const [dodges, setDodges] = useState(0);
  const noPos = [{ x: 0, y: 0 }, { x: 90, y: -34 }, { x: -80, y: 26 }, { x: 70, y: 40 }, { x: -60, y: -40 }][dodges % 5];
  if (yes) return (
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="plaque rounded-3xl p-6 text-center">
      <div className="text-6xl">💍</div>
      <p className="mt-2 font-display text-2xl font-bold text-rose-200">She said yes.</p>
      <p className="mt-1 text-sm text-ivory/75">The corridor has been lit ever since. Keep walking →</p>
    </motion.div>
  );
  return (
    <div className="plaque relative rounded-3xl p-6 text-center">
      <p className="font-display text-2xl italic text-ivory">“Will you be mine?”</p>
      <div className="mt-5 flex items-center justify-center gap-4">
        <motion.button type="button" whileTap={{ scale: 0.94 }} animate={{ scale: 1 + dodges * 0.09 }}
          onClick={() => { setYes(true); confetti({ particleCount: 130, spread: 85, origin: { y: 0.65 }, colors: ['#fb7185', '#ffd354', '#f3ecdd'] }); }}
          className="rounded-full bg-rose-500 px-7 py-3 font-extrabold text-white shadow-lg shadow-rose-900/50">Yes 💗</motion.button>
        <motion.button type="button" animate={noPos} transition={{ type: 'spring', stiffness: 300, damping: 17 }}
          onPointerEnter={() => setDodges((d) => d + 1)} onClick={() => setDodges((d) => d + 1)}
          className="rounded-full bg-white/10 px-6 py-3 font-bold text-ivory/80">No</motion.button>
      </div>
      <p className="mt-4 text-xs text-ivory/55">{dodges === 0 ? 'One of these buttons is decorative.' : `The “no” has dodged ${dodges} time${dodges > 1 ? 's' : ''}. It knows.`}</p>
    </div>
  );
}

function Ride() {
  const [speed, setSpeed] = useState(0);
  const timer = useRef(null);
  const start = () => { clearInterval(timer.current); timer.current = setInterval(() => setSpeed((s) => Math.min(100, s + 4)), 50); };
  const stop = () => { clearInterval(timer.current); timer.current = setInterval(() => setSpeed((s) => { if (s <= 0) { clearInterval(timer.current); return 0; } return s - 3; }), 50); };
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <div className="plaque rounded-3xl p-5 text-center">
      <div className="relative h-24 overflow-hidden rounded-2xl bg-gradient-to-b from-cyan-950 to-slate-900">
        <motion.div className="absolute bottom-3 text-5xl" animate={{ x: [0, 8, 0] }} transition={{ repeat: Infinity, duration: speed > 5 ? 0.35 : 2 }} style={{ left: `${8 + speed * 0.62}%` }}>🏍️</motion.div>
        {[...Array(6)].map((_, i) => (
          <motion.div key={i} className="absolute h-1 rounded bg-cyan-200/70" style={{ top: `${14 + i * 13}%`, width: 34 + speed }}
            animate={{ x: ['110%', '-160%'] }} transition={{ repeat: Infinity, duration: Math.max(0.35, 2.4 - speed / 45), delay: i * 0.22, ease: 'linear' }} />
        ))}
      </div>
      <button type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onContextMenu={(e) => e.preventDefault()}
        className="mt-4 select-none rounded-full bg-cyan-400 px-7 py-3 font-extrabold text-slate-950 active:bg-cyan-300" style={{ touchAction: 'none' }}>
        HOLD TO RIDE · {Math.round(speed * 0.9)} km/h
      </button>
      <p className="mt-2 text-xs text-ivory/60">{speed > 80 ? 'River road, dusk, her laughing behind him. Perfect.' : 'Press and hold — the evening is waiting.'}</p>
    </div>
  );
}

function Storms() {
  const [cleared, setCleared] = useState([]);
  const clouds = ['“You never listen!”', '“I was busy!”', '“Fine, don’t talk.”', '“…sorry.”'];
  const done = cleared.length === clouds.length;
  return (
    <div className="plaque rounded-3xl p-5 text-center">
      <div className="flex flex-wrap justify-center gap-3">
        {clouds.map((c, i) => (
          <AnimatePresence key={c}>
            {!cleared.includes(i) && (
              <motion.button type="button" exit={{ opacity: 0, y: -26, scale: 0.7 }} whileTap={{ scale: 0.92 }}
                onClick={() => setCleared((s) => [...s, i])}
                className="rounded-2xl bg-indigo-400/15 px-4 py-3 text-sm font-bold text-indigo-100 ring-1 ring-indigo-300/30">
                <CloudRain size={18} className="mx-auto mb-1" />{c}
              </motion.button>
            )}
          </AnimatePresence>
        ))}
      </div>
      {done
        ? <motion.p initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="py-3 font-display text-xl italic text-ivory"><Sun className="mr-2 inline text-amber-300" />…and then somebody laughed first. As always.</motion.p>
        : <p className="mt-3 text-xs text-ivory/60">Tap each storm to let it pass ({cleared.length}/4)</p>}
    </div>
  );
}

function SulkCall() {
  const [choice, setChoice] = useState(null);
  const options = [
    { label: 'Explain logically why she is wrong', reply: '📵 Call ended. The museum does not recommend this exhibit.' },
    { label: '“Sorry. Tea? I am outside.”', reply: '🥹 “…come up.” Storm over in four minutes. Record time.' },
    { label: 'Send 40 memes', reply: '😂 She laughed at meme 37. Partial victory.' },
  ];
  return (
    <div className="plaque rounded-3xl p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-violet-400/20 text-violet-200"><Phone size={19} /></span>
        <div><p className="font-bold text-ivory">Her · on call</p><p className="text-xs text-ivory/60">“Fine.” — silence, 0:47 and counting</p></div>
        <span className="ml-auto text-2xl">🥺</span>
      </div>
      <div className="mt-4 space-y-2">
        {options.map((o, i) => (
          <button key={o.label} type="button" onClick={() => setChoice(i)}
            className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-bold ring-1 transition ${choice === i ? 'bg-violet-400/25 text-ivory ring-violet-300/60' : 'bg-white/5 text-ivory/85 ring-white/10 hover:bg-white/10'}`}>
            {o.label}
          </button>
        ))}
      </div>
      <AnimatePresence>{choice !== null && (
        <motion.p key={choice} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl bg-black/35 px-4 py-3 text-sm font-semibold text-violet-100">{options[choice].reply}</motion.p>
      )}</AnimatePresence>
    </div>
  );
}

function Skyline() {
  const [lit, setLit] = useState([2, 7]);
  const toggle = (i) => setLit((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  const heights = [70, 110, 88, 132, 96, 118, 76, 140, 92, 108, 82, 124];
  return (
    <div className="plaque rounded-3xl p-5">
      <div className="flex h-40 items-end justify-center gap-1.5">
        {heights.map((h, i) => (
          <button key={i} type="button" aria-label={`Light window ${i + 1}`} onClick={() => toggle(i)}
            className="relative w-6 rounded-t-md bg-slate-800/90 ring-1 ring-white/10 transition hover:bg-slate-700" style={{ height: h }}>
            <span className={`absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-[3px] transition ${lit.includes(i) ? 'bg-amber-300 shadow-[0_0_12px_4px_rgba(252,211,77,.55)]' : 'bg-white/15'}`} />
            <span className={`absolute left-1/2 top-7 h-2.5 w-2.5 -translate-x-1/2 rounded-[3px] transition ${lit.includes(i) ? 'bg-amber-200/90' : 'bg-white/10'}`} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-ivory/85">
        {lit.length >= 10 ? 'A whole skyline, lit. That is the plan. 🌆' : `${lit.length} windows lit — keep building their tomorrow.`}
      </p>
    </div>
  );
}

function Cameraman({ images }) {
  const [shots, setShots] = useState(0);
  const [flash, setFlash] = useState(false);
  const shoot = () => {
    if (shots >= 3) return;
    setFlash(true);
    setTimeout(() => setFlash(false), 180);
    setShots((s) => s + 1);
  };
  return (
    <div className="plaque relative overflow-hidden rounded-3xl p-4">
      <AnimatePresence>{flash && <motion.div initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 z-10 bg-white" />}</AnimatePresence>
      <div className="grid grid-cols-3 gap-2.5">
        {CAM_SHOTS.map((c, i) => (
          <div key={c.photo} className="relative aspect-[3/4] overflow-hidden rounded-xl bg-black/40 ring-1 ring-white/10">
            {i < shots
              ? <motion.img initial={{ scale: 1.25, filter: 'brightness(2)' }} animate={{ scale: 1, filter: 'brightness(1)' }} src={images[c.photo]} alt={`Cameraman shot ${i + 1}`} className="h-full w-full object-cover" />
              : <div className="grid h-full place-items-center text-ivory/35"><Camera size={22} /></div>}
            <span className="absolute bottom-1 left-1.5 text-[10px] font-black tracking-widest text-white/85">0{i + 1}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 min-h-[40px] text-center text-sm italic text-ivory/85">
        {shots === 0 ? 'Three empty frames. She is already posing.' : CAM_SHOTS[shots - 1].caption}
      </p>
      <div className="text-center">
        <button type="button" onClick={shoot} disabled={shots >= 3}
          className="rounded-full bg-pink-400 px-7 py-3 font-extrabold text-slate-950 disabled:opacity-45">
          <Camera size={17} className="mr-2 inline" />{shots >= 3 ? 'ALL 3 FRAMES TAKEN' : `SHUTTER · ${shots}/3`}
        </button>
        {shots >= 3 && <button type="button" onClick={() => setShots(0)} className="ml-3 text-xs font-bold text-pink-200 underline">retake</button>}
      </div>
    </div>
  );
}

/* --------------------------------- guestbook -------------------------------- */

const LS_KEY = 'museum-of-us-wishes';

export function Guestbook() {
  const [wishes, setWishes] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('loading'); // loading | live | offline | sending | error
  const [note, setNote] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch('/api/guestbook?limit=30');
        if (!r.ok) throw new Error('api');
        const data = await r.json();
        if (!alive) return;
        setWishes(data.wishes || []);
        setStatus('live');
      } catch {
        if (!alive) return;
        try { setWishes(JSON.parse(localStorage.getItem(LS_KEY) || '[]')); } catch { setWishes([]); }
        setStatus('offline');
      }
    })();
    return () => { alive = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const n = name.trim(); const m = message.trim();
    if (!n || !m) { setNote('Add your name and a wish first.'); return; }
    setStatus('sending'); setNote('');
    try {
      const r = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: n, message: m }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Could not post that wish.');
      setWishes((w) => [data.wish, ...w]);
      setMessage(''); setStatus('live');
      setNote('Your wish is on the wall. 💗');
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.75 }, colors: ['#e86a92', '#ffd354', '#f3ecdd'] });
    } catch (err) {
      if (err.message && err.message !== 'Failed to fetch' && !/fetch/i.test(err.message)) {
        setStatus('live'); setNote(err.message); return;
      }
      const wish = { id: `local-${Date.now()}`, name: n, message: m, createdAt: new Date().toISOString() };
      const next = [wish, ...wishes];
      setWishes(next);
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      setMessage(''); setStatus('offline');
      setNote('Saved on this device — the museum wall is unreachable right now.');
    }
  };

  const share = async () => {
    const data = { title: 'THE MUSEUM OF US', text: 'Walk twelve rooms of a love story — collect the sparks, find the secret room.', url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setNote('Link copied — send it to someone you like.'); }
    } catch { /* user dismissed */ }
  };

  return (
    <div className="plaque rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-bold text-ivory">The Guestbook</h3>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black tracking-widest ${status === 'live' || status === 'sending' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-300'}`}>
          {status === 'loading' ? 'OPENING…' : status === 'offline' ? 'ON THIS DEVICE' : 'LIVE WALL'}
        </span>
      </div>
      <form onSubmit={submit} className="mt-4 space-y-2.5">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Your name"
          className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm font-semibold text-ivory placeholder:text-ivory/40" aria-label="Your name" />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={280} rows={3}
          placeholder="Leave a wish for Aru & Mimi…" aria-label="Your wish"
          className="w-full resize-none rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm font-semibold text-ivory placeholder:text-ivory/40" />
        <div className="flex gap-2.5">
          <button type="submit" disabled={status === 'sending'}
            className="flex-1 rounded-full bg-rose px-5 py-3 font-extrabold text-white disabled:opacity-50">
            <Send size={16} className="mr-2 inline" />{status === 'sending' ? 'PINNING…' : 'PIN TO THE WALL'}
          </button>
          <button type="button" onClick={share} className="rounded-full bg-white/10 px-5 py-3 font-extrabold text-ivory" aria-label="Share this museum">
            <Share2 size={16} className="mr-1.5 inline" />Share
          </button>
        </div>
        {note && <p className="text-center text-xs font-bold text-rose-200" role="status">{note}</p>}
      </form>
      <ul className="mt-5 max-h-72 space-y-2.5 overflow-y-auto pr-1">
        {status === 'loading' && <li className="shimmer h-16 rounded-2xl" />}
        {status !== 'loading' && wishes.length === 0 && <li className="py-4 text-center text-sm text-ivory/55">The wall is empty — yours could be the first wish.</li>}
        {wishes.map((w) => (
          <motion.li key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white/[.06] px-4 py-3 ring-1 ring-white/10">
            <p className="text-sm font-semibold leading-relaxed text-ivory/92">“{w.message}”</p>
            <p className="mt-1 text-[11px] font-black tracking-widest text-brass">— {String(w.name).toUpperCase()}</p>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------- room shell ------------------------------- */

const INTERACTIONS = {
  message: ChatPlay, crossings: Crossings, bench: Bench, jealousy: Tease,
  confession: Confession, rides: Ride, fights: Storms, sulk: SulkCall, future: Skyline,
};

export function RoomSection({ room, index, images }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [46, -46]);
  const imgRotate = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [index % 2 ? 2.4 : -2.4, index % 2 ? -1.2 : 1.2]);
  const Interaction = INTERACTIONS[room.id];
  const flip = index % 2 === 1;

  return (
    <section id={`room-${room.id}`} ref={ref} data-room={room.id}
      className="relative z-10 flex min-h-[100svh] items-center px-5 py-20 sm:px-10 lg:py-24 lg:px-20">
      <Spark room={room} />
      <div className={`mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-14 ${flip ? '' : ''}`}>
        <div className={flip ? 'lg:order-2' : ''}>
          <motion.p initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ amount: 0.6 }}
            className="font-grotesk text-[11px] font-bold tracking-mega" style={{ color: room.accent }}>
            ROOM {room.no} · {room.name.toUpperCase()}
          </motion.p>
          <div className="mt-3"><KineticTitle text={room.title} accent={room.accent} /></div>
          <motion.p initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.5 }} transition={{ delay: 0.15 }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/85 sm:text-base">
            {room.body}
          </motion.p>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ amount: 0.6 }} transition={{ delay: 0.3 }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-ivory/80 ring-1 ring-white/12">
            <ThumbsUp size={12} style={{ color: room.accent }} /> {room.hint}
          </motion.p>
          <div className="mt-6 max-w-xl">
            {room.id === 'afar' && <Spotlight images={images} />}
            {room.id === 'cameraman' && <Cameraman images={images} />}
            {room.id === 'finale' && <Guestbook />}
            {Interaction && <Interaction />}
          </div>
        </div>
        <div className={`relative ${flip ? 'lg:order-1' : ''}`}>
          <motion.figure style={{ y: imgY, rotate: imgRotate }} className="mx-auto max-w-[310px] sm:max-w-[380px] lg:max-w-[420px]">
            <Img images={images} artKey={room.art} alt={`${room.name} artwork`}
              className="frame-img aspect-[4/5] w-full rounded-[4px] object-cover" />
            <figcaption className="plaque mx-auto -mt-7 w-fit max-w-[92%] rounded-full px-4 py-2 text-center text-[11px] font-bold tracking-wide text-ivory/90">
              {room.exhibit}
            </figcaption>
          </motion.figure>
          <div aria-hidden className="pointer-events-none absolute -inset-8 -z-10 rounded-full opacity-35 blur-3xl" style={{ background: `radial-gradient(circle, ${room.accent}55, transparent 65%)` }} />
        </div>
      </div>
    </section>
  );
}

export function SecretRoom({ images }) {
  const { secretOpen, setSecretOpen, sparks } = useMuseum();
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSecretOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSecretOpen]);
  return (
    <AnimatePresence>
      {secretOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(10,7,16,0.97)] px-5 py-14 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="The secret room">
          <button type="button" onClick={() => setSecretOpen(false)} aria-label="Close secret room"
            className="fixed right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-ivory"><X size={20} /></button>
          <div className="mx-auto max-w-2xl text-center">
            <Moon className="mx-auto text-brass" size={30} />
            <p className="mt-3 font-grotesk text-[11px] font-bold tracking-mega text-brass">ROOM 13 · NOT ON THE MAP</p>
            <h2 className="mt-3 font-display text-5xl font-black text-ivory">The Secret Room</h2>
            <p className="mx-auto mt-5 max-w-xl leading-relaxed text-ivory/85">
              You collected all {sparks.length} sparks — one from every room. Most visitors rush the corridor;
              you looked at the corners. So here is the exhibit that is never labelled: the two of them,
              years from now, still finding reasons to laugh in the same frame. No plaque. No glass.
              Just a promise the museum keeps for whoever bothers to look closely.
            </p>
            <motion.figure initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="mx-auto mt-8 max-w-sm">
              <Img images={images} artKey="forehead" alt="A quiet moment between Aru and Mimi" className="frame-img aspect-[4/5] w-full rounded object-cover" />
              <figcaption className="mt-4 font-display text-lg italic text-ivory/90">“Same time next year. And every year after.”</figcaption>
            </motion.figure>
            <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-brass/15 px-4 py-2 text-xs font-black tracking-widest text-brass">
              <Heart size={13} fill="#c9a227" /> ARU × MIMI · EST. WITH A “HI”
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
