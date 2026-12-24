import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Header, ProgressRail, Dock, ChapterMenu } from './components/ui';
import { Prologue, FirstMessage, Bench, SeenFromAfar, Jealousy, Confession } from './scenes/ScenesA';
import { CityRide, Fights, SulkCall, Tomorrow, Cameraman, Finale } from './scenes/ScenesB';
import { useFilm } from './store/useFilm';
import { AudioFX } from './lib/audio';
import { loadImages } from './lib/images';

const Ambient = lazy(() => import('./three/Ambient'));

const SCENE_COMPONENTS = [
  Prologue, FirstMessage, Bench, SeenFromAfar, Jealousy, Confession,
  CityRide, Fights, SulkCall, Tomorrow, Cameraman, Finale,
];

/**
 * App shell: shader/particle backdrop (Three.js), glass chrome,
 * direction-aware cinematic scene transitions (Framer Motion),
 * keyboard navigation, hash-free persisted progress (Zustand).
 */
export default function App() {
  const scene = useFilm((s) => s.scene);
  const direction = useFilm((s) => s.direction);
  const muted = useFilm((s) => s.muted);
  const [chapters, setChapters] = useState(false);
  const Scene = SCENE_COMPONENTS[scene];

  useEffect(() => { loadImages(); }, []);
  useEffect(() => { AudioFX.setMuted(muted); }, [muted]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useFilm.getState();
      if (e.key === 'ArrowRight' && (s.unlocked[s.scene] || s.finished)) s.next();
      if (e.key === 'ArrowLeft') s.prev();
    };
    const onFirstTouch = () => AudioFX.start();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onFirstTouch, { once: true });
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onFirstTouch); };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-ink-950">
        <Suspense fallback={<div className="fixed inset-0 bg-gradient-to-b from-[#140d24] via-[#2a1245] to-[#0b0714]" />}>
          <Ambient />
        </Suspense>
        <Header onChapters={() => setChapters(true)} />
        <ProgressRail />
        <main className="relative z-10 min-h-0 flex-1">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={scene}
              custom={direction}
              initial={{ opacity: 0, x: direction * 90, scale: 0.97, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: direction * -70, scale: 0.98, filter: 'blur(6px)' }}
              transition={{ type: 'spring', stiffness: 210, damping: 26, mass: 0.9 }}
              className="h-full"
            >
              <Scene />
            </motion.div>
          </AnimatePresence>
        </main>
        <Dock />
        <ChapterMenu open={chapters} onClose={() => setChapters(false)} />
      </div>
    </MotionConfig>
  );
}
