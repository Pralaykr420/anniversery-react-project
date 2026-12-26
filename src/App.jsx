import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ChevronDown, Landmark, Lock, Sparkles } from 'lucide-react';
import { Suspense, lazy, useEffect } from 'react';
import { useImages } from './lib/images';
import { ROOMS } from './rooms-data';
import { Img, RoomSection, SecretRoom } from './rooms';
import { journey, useMuseum } from './store';

const Corridor = lazy(() => import('./three/Corridor'));

function Topbar() {
  const { sparks, setSecretOpen } = useMuseum();
  const unlocked = sparks.length >= 12;
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-4 py-3 sm:px-7"
      style={{ background: 'linear-gradient(to bottom, rgba(10,8,14,.82), transparent)' }}>
      <a href="#entrance" className="flex items-center gap-2.5 text-ivory">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brass/15 ring-1 ring-brass/40"><Landmark size={17} className="text-brass" /></span>
        <span className="leading-none">
          <span className="block font-display text-[15px] font-black tracking-wide">THE MUSEUM OF US</span>
          <span className="mt-0.5 block whitespace-nowrap text-[9px] font-bold tracking-[0.22em] text-ivory/55">ARU × MIMI · EST. WITH A “HI”</span>
        </span>
      </a>
      <button type="button" disabled={!unlocked} onClick={() => setSecretOpen(true)}
        aria-label={unlocked ? 'Open the secret room' : `${sparks.length} of 12 sparks collected`}
        className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-black tracking-wide ring-1 transition ${unlocked ? 'bg-brass text-ink ring-brass spark-pulse' : 'bg-black/45 text-ivory/85 ring-white/15'}`}>
        {unlocked ? <Sparkles size={14} /> : <Lock size={13} className="text-brass" />}
        {unlocked ? 'SECRET ROOM OPEN' : `${sparks.length}/12 SPARKS`}
      </button>
    </header>
  );
}

function JourneyRail() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <nav aria-label="Museum rooms" className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 sm:flex">
      <div className="relative flex flex-col items-center gap-1">
        <div className="absolute bottom-2 top-2 w-px bg-white/15" />
        <motion.div className="absolute bottom-2 top-2 w-px origin-top bg-brass" style={{ scaleY }} />
        {ROOMS.map((room) => (
          <a key={room.id} href={`#room-${room.id}`} title={`${room.no} · ${room.name}`} aria-label={`Go to room ${room.no}, ${room.name}`}
            className="group relative z-10 grid h-6 w-6 place-items-center">
            <span className="h-2 w-2 rounded-full ring-2 ring-ink transition group-hover:scale-150" style={{ background: room.accent }} />
            <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-ivory opacity-0 transition group-hover:opacity-100">
              {room.no} · {room.name}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}

function Entrance({ images }) {
  const reduced = useReducedMotion();
  return (
    <section id="entrance" className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-5 pb-16 pt-24 text-center">
      <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="font-grotesk text-[11px] font-bold tracking-mega text-brass">
        EST. WITH A “HI” · ADMISSION: ONE HEART
      </motion.p>
      <h1 className="mt-4 font-display font-black leading-[0.95] text-ivory">
        {['THE', 'MUSEUM', 'OF US'].map((w, i) => (
          <motion.span key={w} className="block text-[17vw] sm:text-8xl lg:text-9xl"
            initial={reduced ? false : { y: 70, opacity: 0, rotateX: 40 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            transition={{ delay: 0.18 + i * 0.14, type: 'spring', stiffness: 90, damping: 15 }}
            style={i === 1 ? { color: '#c9a227', fontStyle: 'italic' } : undefined}>
            {w}
          </motion.span>
        ))}
      </h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}
        className="mt-6 max-w-xl text-[15px] leading-relaxed text-ivory/85 sm:text-base">
        Twelve rooms. One corridor. A love story hung on the walls of a museum that only opens at night.
        Scroll to walk — the camera travels with you. Find the hidden spark in every room, and a
        thirteenth room, not on any map, will open.
      </motion.p>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 }}
        className="floaty mt-8 w-44 sm:w-52">
        <Img images={images} artKey="winterFair" alt="Aru and Mimi at a winter fair" className="frame-img aspect-[4/5] w-full rounded object-cover" />
      </motion.div>
      <motion.a href="#room-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15 }}
        className="mt-9 inline-flex items-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-extrabold text-ink shadow-xl">
        Enter Room 01 <ChevronDown size={16} className="animate-bounce" />
      </motion.a>
      <p className="mt-4 text-[11px] font-bold tracking-mega text-ivory/50">SCROLL = WALK · TAP = TOUCH THE EXHIBITS</p>
    </section>
  );
}

export default function App() {
  const images = useImages();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => scrollYProgress.on('change', (v) => { journey.progress = v; }), [scrollYProgress]);
  useEffect(() => {
    const onPointer = (e) => {
      journey.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      journey.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  return (
    <main className="relative min-h-screen bg-ink text-ivory">
      <Suspense fallback={<div className="fixed inset-0 z-0 bg-[#0a1622]" aria-hidden />}>
        <Corridor images={images} reduced={!!reduced} />
      </Suspense>
      <div className="vignette pointer-events-none fixed inset-0 z-[5]" aria-hidden />
      <Topbar />
      <JourneyRail />
      <Entrance images={images} />
      {ROOMS.map((room, i) => (
        <RoomSection key={room.id} room={room} index={i} images={images} />
      ))}
      <footer className="relative z-10 px-5 pb-16 pt-4 text-center">
        <p className="font-display text-2xl italic text-ivory/90">You have reached the end of the corridor —<br />the story, thankfully, has not.</p>
        <p className="mx-auto mt-5 max-w-lg text-xs leading-relaxed text-ivory/55">
          THE MUSEUM OF US · A fictional anniversary museum for Aru × Mimi, built with React (JavaScript),
          Vite, Tailwind CSS, Framer Motion and Three.js, with an Express + Mongo-ready guestbook API.
          All artwork is AI-generated; any resemblance to your own love story is entirely your fault for scrolling.
        </p>
        <a href="#entrance" className="mt-6 inline-block rounded-full bg-white/10 px-5 py-2.5 text-xs font-extrabold tracking-wide text-ivory ring-1 ring-white/15">
          ↑ WALK IT AGAIN
        </a>
      </footer>
      <SecretRoom images={images} />
    </main>
  );
}
