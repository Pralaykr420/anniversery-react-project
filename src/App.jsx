import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Header, Dock, ChapterMenu } from './components/ui';
import { Prologue, FirstMessage, Bench, SeenFromAfar, Jealousy, Confession } from './scenes/ScenesA';
import { CityRide, Fights, SulkCall, Tomorrow, Cameraman, Finale } from './scenes/ScenesB';
import { useFilm } from './store/useFilm';
import { AudioFX } from './lib/audio';
import { loadImages } from './lib/images';

const Stage3D = lazy(() => import('./three/Stage3D'));

const SCENE_COMPONENTS = [
  Prologue, FirstMessage, Bench, SeenFromAfar, Jealousy, Confession,
  CityRide, Fights, SulkCall, Tomorrow, Cameraman, Finale,
];

const variants = {
  enter: (d) => ({ opacity: 0, x: d * 110, scale: 1.04, filter: 'blur(10px)' }),
  center: { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' },
  exit: (d) => ({ opacity: 0, x: d * -90, scale: 0.97, filter: 'blur(10px)' }),
};

export default function App() {
  const scene = useFilm((s) => s.scene);
  const direction = useFilm((s) => s.direction);
  const muted = useFilm((s) => s.muted);
  const [chapters, setChapters] = useState(false);
  const [orb, setOrb] = useState(null);
  const Scene = SCENE_COMPONENTS[scene];

  useEffect(() => { loadImages(); }, []);
  useEffect(() => { AudioFX.setMuted(muted); }, [muted]);
  useEffect(() => { setOrb(null); }, [scene]);
  useEffect(() => {
    const onKey = (e) => {
      const s = useFilm.getState();
      if (e.key === 'ArrowRight' && (s.unlocked[s.scene] || s.finished)) s.next();
      if (e.key === 'ArrowLeft') s.prev();
    };
    const onFirstTouch = () => AudioFX.start();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onFirstTouch, { once: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onFirstTouch);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-ink">
        <Suspense fallback={null}>
          <Stage3D onOpenOrb={(i) => { setOrb(i); AudioFX.sfx('sparkle'); }} />
        </Suspense>
        <Header onChapters={() => setChapters(true)} />
        <main className="relative z-10 min-h-0 flex-1">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={scene}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 170, damping: 26, mass: 0.9 }}
              className="h-full"
            >
              {scene === 11 ? <Finale orb={orb} setOrb={setOrb} /> : <Scene />}
            </motion.div>
          </AnimatePresence>
        </main>
        <Dock />
        <ChapterMenu open={chapters} onClose={() => setChapters(false)} />
      </div>
    </MotionConfig>
  );
}
