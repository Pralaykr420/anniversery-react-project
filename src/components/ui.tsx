import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Lock, ChevronRight, ChevronLeft, LayoutGrid, Volume2, VolumeX, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useImages } from '../lib/images';
import { useFilm, SCENES, heartsFound } from '../store/useFilm';
import { AudioFX } from '../lib/audio';

export function Img({ k, alt, className = '' }: { k: string; alt: string; className?: string }) {
  const imgs = useImages();
  const src = imgs[k];
  if (!src)
    return <div aria-label={alt} className={`animate-pulse bg-gradient-to-br from-rose-500/25 via-violet-500/20 to-amber-400/20 ${className}`} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} className={className} />;
}

/** The hidden collectible heart — one per scene, feeds the secret 13th page. */
export function HeartFind({ scene, className = 'right-4 top-4' }: { scene: number; className?: string }) {
  const found = useFilm((s) => s.hearts[scene]);
  const findHeart = useFilm((s) => s.findHeart);
  return (
    <motion.button
      type="button"
      data-heart
      aria-label={found ? 'Hidden heart found' : 'A hidden heart — tap to collect'}
      onClick={(e) => { e.stopPropagation(); if (!found) { findHeart(scene); AudioFX.sfx('sparkle'); navigator.vibrate?.(18); } }}
      whileTap={{ scale: 0.82 }}
      className={`absolute z-30 grid h-11 w-11 place-items-center rounded-full ${className}`}
    >
      <motion.span animate={found ? { scale: [1, 1.5, 1], rotate: [0, -10, 0] } : { scale: [1, 1.12, 1] }} transition={{ duration: found ? 0.5 : 1.8, repeat: found ? 0 : Infinity }}>
        <Heart size={20} className={found ? 'fill-amber-300 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,.9)]' : 'fill-white/15 text-white/45'} />
      </motion.span>
    </motion.button>
  );
}

export function SceneShell({ scene, kicker, title, children, heartClass }: {
  scene: number; kicker: string; title: ReactNode; children: ReactNode; heartClass?: string;
}) {
  return (
    <section className="scene-scroll grain relative mx-auto flex h-full w-full max-w-[560px] flex-col px-5 pb-4 pt-5">
      <HeartFind scene={scene} className={heartClass} />
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="kicker">{kicker}</motion.p>
      <motion.h2 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, type: 'spring', stiffness: 90, damping: 16 }}
        className="mt-2 pr-10 font-display text-[34px] font-semibold leading-[1.05] tracking-tight">
        {title}
      </motion.h2>
      <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }} className="mt-4 flex flex-1 flex-col">
        {children}
      </motion.div>
    </section>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-center text-[13px] font-medium text-white/60">{children}</p>;
}

export function Header({ onChapters }: { onChapters: () => void }) {
  const { scene, hearts, muted, setMuted, finished } = useFilm();
  return (
    <header className="relative z-40 mx-auto flex w-full max-w-[560px] items-center justify-between px-5 pb-1 pt-4">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-400 shadow-glow">
          <Heart size={17} className="fill-white text-white" />
        </span>
        <div className="leading-none">
          <p className="font-display text-[15px] font-bold tracking-wide">14 FEBRUARY</p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">Aru × Mimi</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="glass-soft flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold" aria-label={`${heartsFound(hearts)} of 12 hidden hearts found`}>
          <Heart size={13} className="fill-amber-300 text-amber-300" /> {heartsFound(hearts)}/12
        </span>
        {finished && (
          <button type="button" onClick={onChapters} aria-label="Chapters" className="glass-soft grid h-9 w-9 place-items-center rounded-full active:scale-90">
            <LayoutGrid size={16} />
          </button>
        )}
        <button type="button" aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          onClick={() => { setMuted(!muted); AudioFX.setMuted(!muted); }}
          className="glass-soft grid h-9 w-9 place-items-center rounded-full active:scale-90">
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
      <span className="sr-only">Scene {scene + 1} of 12: {SCENES[scene]}</span>
    </header>
  );
}

export function ProgressRail() {
  const { scene, finished, go } = useFilm();
  return (
    <nav aria-label="Film progress" className="relative z-40 mx-auto flex w-full max-w-[560px] items-center gap-1.5 px-5 py-2">
      {SCENES.map((name, i) => (
        <button key={name} type="button" disabled={!finished} onClick={() => go(i)} aria-label={name}
          className="group relative h-6 flex-1">
          <motion.span layout className={`absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full ${i <= scene ? 'bg-gradient-to-r from-rose-400 to-amber-300' : 'bg-white/15'}`} />
          {i === scene && <motion.span layoutId="rail-dot" className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-glow" />}
        </button>
      ))}
    </nav>
  );
}

export function Dock() {
  const { scene, unlocked, next, prev, finished } = useFilm();
  const canNext = unlocked[scene] || finished;
  return (
    <footer className="relative z-40 mx-auto flex w-full max-w-[560px] items-center gap-3 px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-1">
      <button type="button" onClick={prev} disabled={scene === 0} aria-label="Previous scene"
        className="glass-soft grid h-12 w-12 shrink-0 place-items-center rounded-full disabled:opacity-30 active:scale-90">
        <ChevronLeft size={20} />
      </button>
      <motion.button type="button" onClick={() => canNext && next()} disabled={scene === 11}
        animate={!canNext && scene !== 11 ? { x: [0, -3, 3, 0] } : { x: 0 }}
        className={`btn-primary flex-1 ${!canNext ? 'opacity-55 saturate-50' : ''} disabled:opacity-40`}>
        {scene === 11 ? 'The End — For Now' : canNext ? <>Next Scene <ChevronRight size={18} /></> : <><Lock size={15} /> Finish this moment first</>}
      </motion.button>
    </footer>
  );
}

export function ChapterMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { scene, go, hearts } = useFilm();
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] grid place-items-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
          <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass max-h-[82dvh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] p-5 pb-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Chapters</h3>
              <button type="button" onClick={onClose} aria-label="Close chapters" className="glass-soft grid h-9 w-9 place-items-center rounded-full"><X size={16} /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SCENES.map((name, i) => (
                <button key={name} type="button" onClick={() => { go(i); onClose(); }}
                  className={`rounded-2xl p-3.5 text-left transition active:scale-95 ${i === scene ? 'bg-gradient-to-br from-rose-500/80 to-amber-500/70' : 'glass-soft'}`}>
                  <span className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                    {String(i + 1).padStart(2, '0')}
                    <Heart size={12} className={hearts[i] ? 'fill-amber-300 text-amber-300' : 'text-white/30'} />
                  </span>
                  <span className="mt-1 block font-display text-[15px] font-semibold leading-tight">{name}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
