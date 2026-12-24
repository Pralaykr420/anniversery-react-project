import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useFilm, INTERNAL, TITLES } from './store/useFilm';
import { Topbar, Filmstrip, Dock, ChapterMenu } from './components/chrome';
import { Prologue, FirstMessage, ParkBench, SeenFromAfar, Jealousy, Confession } from './scenes/ScenesA';
import { CityRide, Fights, SulkCall, Career, Cameraman, Finale } from './scenes/ScenesB';
import { AudioFX } from './lib/audio';
import { loadImages } from './lib/images';

const Stage3D = lazy(() => import('./three/Stage3D'));
const SCENES = [
  Prologue, FirstMessage, ParkBench, SeenFromAfar, Jealousy, Confession,
  CityRide, Fights, SulkCall, Career, Cameraman, Finale,
];

function restoreFromHash() {
  try {
    const h = new URLSearchParams(window.location.hash.slice(1));
    if (!h.has('s')) return;
    const internal = Number(h.get('s'));
    const pos = INTERNAL.indexOf(internal);
    if (pos < 0) return;
    const bits = (key) => {
      let b = (h.get(key) || '').split('').map((c) => c === '1');
      if (b.length === 11) b.splice(10, 0, false);
      while (b.length < 12) b.push(false);
      return b;
    };
    const uInternal = bits('u');
    const hInternal = bits('h');
    const unlocked = INTERNAL.map((i) => uInternal[i]);
    const hearts = INTERNAL.map((i) => hInternal[i]);
    const finished = h.get('f') === '1' || pos === 11;
    const furthest = Math.max(pos, ...unlocked.map((u, i) => (u ? Math.min(11, i + 1) : 0)));
    useFilm.getState().restore({
      scene: pos, unlocked, hearts, finished,
      progress: unlocked.map((u) => (u ? 1 : 0)),
      maxPos: finished ? 11 : furthest,
    });
  } catch { /* fresh start */ }
}

function saveHash() {
  const s = useFilm.getState();
  const u = INTERNAL.map((_, pos) => (s.unlocked[pos] ? '1' : '0'));
  const uInternal = Array(12).fill('0');
  INTERNAL.forEach((internal, pos) => { uInternal[internal] = u[pos]; });
  const hInternal = Array(12).fill('0');
  INTERNAL.forEach((internal, pos) => { hInternal[internal] = s.hearts[pos] ? '1' : '0'; });
  const hash = `#s=${INTERNAL[s.scene]}&u=${uInternal.join('')}&h=${hInternal.join('')}&v=2${s.finished ? '&f=1' : ''}`;
  window.history.replaceState(null, '', hash);
}

export default function App() {
  const scene = useFilm((s) => s.scene);
  const direction = useFilm((s) => s.direction);
  const finished = useFilm((s) => s.finished);
  const [chapters, setChapters] = useState(false);
  const phoneRef = useRef(null);
  const lastTap = useRef(0);
  const Scene = SCENES[scene];

  useEffect(() => { restoreFromHash(); loadImages(); }, []);
  useEffect(() => {
    let t;
    const unsub = useFilm.subscribe(() => {
      clearTimeout(t);
      t = setTimeout(saveHash, 60);
    });
    return () => { unsub(); clearTimeout(t); };
  }, []);
  useEffect(() => { AudioFX.setScene(INTERNAL[scene]); }, [scene]);
  useEffect(() => {
    document.body.classList.toggle('film-finished', finished);
  }, [finished]);

  const onPointerDown = (e) => {
    AudioFX.start();
    const interactive = e.target.closest(
      '.scene button, .scene input, .scene canvas, .scene [role="button"], .spotlight-stage, .chat-body, .polaroid');
    if (interactive && !e.target.closest('.nav')) {
      document.body.classList.add('ghost-dock');
    }
    // tap particles (throttled)
    const now = performance.now();
    if (now - lastTap.current < 110) return;
    lastTap.current = now;
    const phone = phoneRef.current;
    if (!phone) return;
    const r = phone.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const p = document.createElement('span');
      p.className = 'tap-particle';
      p.textContent = i === 0 ? '♥' : '•';
      p.style.left = `${e.clientX - r.left + (Math.random() * 36 - 18)}px`;
      p.style.top = `${e.clientY - r.top + (Math.random() * 20 - 10)}px`;
      p.style.animationDelay = `${Math.random() * 0.15}s`;
      phone.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  };
  const endGhost = () => setTimeout(() => document.body.classList.remove('ghost-dock'), 90);
  const onPointerMove = (e) => {
    const phone = phoneRef.current;
    if (!phone) return;
    const r = phone.getBoundingClientRect();
    phone.style.setProperty('--px', String(((e.clientX - r.left) / r.width - 0.5) * 2));
    phone.style.setProperty('--py', String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };

  return (
    <>
      <aside className="side-note left" aria-hidden="true">
        <b>14<br />FEBRUARY</b>
        <p>From one borrowed sketchbook<br />on 3 March 2020, 8:17 pm,<br />to five years in 2027.</p>
      </aside>
      <div
        className="phone" id="phone" ref={phoneRef}
        data-dir={direction < 0 ? 'back' : 'fwd'}
        onPointerDown={onPointerDown}
        onPointerUp={endGhost}
        onPointerCancel={endGhost}
        onPointerMove={onPointerMove}
      >
        <h1 className="sr-only">14 FEBRUARY — Aru × Mimi: an interactive animated love story from Shantinagar</h1>
        <Topbar onChapters={() => setChapters(true)} />
        <Filmstrip />
        <main className="scenes" id="scenes">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.section
              key={scene}
              className={`scene s${INTERNAL[scene]} active`}
              data-title={TITLES[scene]}
              custom={direction}
              initial={{ opacity: 0, x: direction * 42, scale: 1.015 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -30, scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 170, damping: 28 }}
            >
              <Scene />
            </motion.section>
          </AnimatePresence>
          <Suspense fallback={null}>
            <Stage3D />
          </Suspense>
        </main>
        <Dock />
        <ChapterMenu open={chapters} onClose={() => setChapters(false)} />
      </div>
      <aside className="side-note right" aria-hidden="true">
        <b>Aru<br />× Mimi</b>
        <p>A Shantinagar story,<br />seen through Arjun’s eyes.</p>
      </aside>
    </>
  );
}
