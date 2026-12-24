import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Heart, Lock, ArrowRight, ArrowLeft, LayoutGrid, Volume2, VolumeX, X } from 'lucide-react';
import { useImages } from '../lib/images';
import { useFilm, SCENES, heartsFound } from '../store/useFilm';
import { AudioFX } from '../lib/audio';

export function Img({ k, alt = '', className = '', style }) {
  const imgs = useImages();
  const src = imgs[k];
  if (!src) return <div aria-label={alt} style={style} className={`animate-pulse bg-coal ${className}`} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} style={style} className={className} />;
}

/** Hidden collectible heart — one per scene, feeds the secret 13th page. */
export function HeartFind({ scene, className = 'right-4 top-[4.5rem]' }) {
  const found = useFilm((s) => s.hearts[scene]);
  const findHeart = useFilm((s) => s.findHeart);
  return (
    <motion.button
      type="button"
      data-heart
      aria-label={found ? 'Hidden heart found' : 'A hidden heart — tap to collect'}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (!found) { findHeart(scene); AudioFX.sfx('sparkle'); navigator.vibrate?.(18); }
      }}
      whileTap={{ scale: 0.8 }}
      className={`absolute z-40 grid h-12 w-12 place-items-center rounded-full ${className}`}
    >
      <motion.span
        animate={found ? { scale: [1, 1.6, 1], rotate: [0, -12, 0] } : { scale: [1, 1.14, 1], opacity: [0.55, 0.95, 0.55] }}
        transition={{ duration: found ? 0.55 : 2.2, repeat: found ? 0 : Infinity, ease: 'easeInOut' }}
      >
        <Heart
          size={21}
          className={found
            ? 'fill-gold text-gold drop-shadow-[0_0_14px_rgba(200,162,74,.95)]'
            : 'fill-paper/10 text-paper/70 drop-shadow-[0_2px_10px_rgba(0,0,0,.8)]'}
        />
      </motion.span>
    </motion.button>
  );
}

/** Staggered word reveal for scene titles — editorial, not bouncy. */
export function RevealTitle({ text, className = '' }) {
  const words = text.split(' ');
  return (
    <h2 className={`font-display font-semibold leading-[0.98] tracking-[-0.01em] ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 2 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ delay: 0.12 + i * 0.07, type: 'spring', stiffness: 120, damping: 20 }}
          >
            {w}{i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

/**
 * Full-bleed scene frame: hero image fills the stage, scrim for legibility,
 * giant outlined chapter numeral, editorial title block bottom-left,
 * interaction zone below. Content scrolls only if the phone is short.
 */
export function SceneFrame({ scene, kicker, title, hero, heroAlt = '', heroPos = 'center', children, heartClass, tall = false }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const imgX = useTransform(sx, [-1, 1], [10, -10]);
  const imgY = useTransform(sy, [-1, 1], [8, -8]);

  return (
    <section
      className="scene-scroll grain vignette relative mx-auto flex h-full w-full max-w-[620px] flex-col"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
    >
      <HeartFind scene={scene} className={heartClass} />
      <div className={`relative shrink-0 overflow-hidden ${tall ? 'h-[47dvh] min-h-[300px]' : 'h-[38dvh] min-h-[240px]'}`}>
        <motion.div className="absolute -inset-4" style={{ x: imgX, y: imgY }}>
          <Img k={hero} alt={heroAlt} className="h-full w-full object-cover" style={{ objectPosition: heroPos }} />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-black/30" />
        <span aria-hidden className="outline-num pointer-events-none absolute right-3 top-14 select-none font-display text-[6rem] font-bold leading-none">
          {String(scene + 1).padStart(2, '0')}
        </span>
        <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-5">
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="kicker !text-paper/75">
            {kicker}
          </motion.p>
          <RevealTitle text={title} className="mt-2 text-[clamp(2.4rem,11vw,3.6rem)] text-paper" />
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32, type: 'spring', stiffness: 110, damping: 20 }}
        className="relative z-10 flex flex-1 flex-col px-6 pb-4 pt-4"
      >
        {children}
      </motion.div>
    </section>
  );
}

export function Hint({ children }) {
  return <p className="mt-3.5 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-paper/45">{children}</p>;
}

export function Body({ children, className = '' }) {
  return <p className={`text-[15.5px] leading-[1.65] text-paper/82 ${className}`}>{children}</p>;
}

/** Press-and-hold with spring progress ring + fill. */
export function HoldButton({ label, holdMs = 1800, onDone, onProgress }) {
  const raf = useRef();
  const start = useRef(0);
  const done = useRef(false);
  const prog = useMotionValue(0);
  const width = useTransform(prog, [0, 1], ['0%', '100%']);
  const begin = () => {
    AudioFX.start();
    start.current = performance.now();
    const step = (t) => {
      const v = Math.min(1, (t - start.current) / holdMs);
      prog.set(v);
      onProgress?.(v);
      if (v >= 1) { if (!done.current) { done.current = true; onDone(); } return; }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const cancel = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    if (!done.current) { prog.set(0); onProgress?.(0); }
  };
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      className="btn-accent relative w-full select-none overflow-hidden"
      onPointerDown={begin}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <motion.span className="absolute inset-y-0 left-0 bg-white/25" style={{ width }} />
      <span className="relative">{label}</span>
    </motion.button>
  );
}

export function Header({ onChapters }) {
  const { scene, hearts, muted, setMuted, finished } = useFilm();
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-50 mx-auto flex w-full max-w-[620px] items-start justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="pointer-events-auto leading-none">
        <p className="font-display text-[17px] font-bold tracking-[0.08em] text-paper drop-shadow-[0_2px_12px_rgba(0,0,0,.8)]">14 FEBRUARY</p>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-mega text-paper/65">Aru × Mimi · a film</p>
      </div>
      <div className="pointer-events-auto flex items-center gap-2">
        <span className="chip" aria-label={`${heartsFound(hearts)} of 12 hidden hearts found`}>
          <Heart size={12} className="fill-gold text-gold" /> {heartsFound(hearts)}/12
        </span>
        {finished && (
          <button type="button" onClick={onChapters} aria-label="Chapters" className="chip !px-2.5 active:scale-90">
            <LayoutGrid size={15} />
          </button>
        )}
        <button
          type="button"
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          onClick={() => { setMuted(!muted); AudioFX.setMuted(!muted); }}
          className="chip !px-2.5 active:scale-90"
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>
      <span className="sr-only">Scene {scene + 1} of 12: {SCENES[scene]}</span>
    </header>
  );
}

export function Dock() {
  const { scene, unlocked, next, prev, finished } = useFilm();
  const canNext = unlocked[scene] || finished;
  return (
    <footer className="relative z-50 mx-auto w-full max-w-[620px] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
      <div className="mb-3 flex items-center gap-1.5" aria-hidden>
        {SCENES.map((name, i) => (
          <span key={name} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-paper/15">
            {i <= scene && (
              <motion.span layoutId={i === scene ? 'rail-fill' : undefined} className="absolute inset-0 rounded-full bg-vermilion" />
            )}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button" onClick={prev} disabled={scene === 0} aria-label="Previous scene"
          className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border border-paper/25 text-paper backdrop-blur-md transition active:scale-90 disabled:opacity-25"
          style={{ background: 'rgba(12,10,9,.35)' }}
        >
          <ArrowLeft size={19} />
        </button>
        <motion.button
          type="button"
          onClick={() => canNext && next()}
          disabled={scene === 11}
          animate={!canNext && scene !== 11 ? { x: [0, -3, 3, 0] } : { x: 0 }}
          transition={{ repeat: !canNext && scene !== 11 ? Infinity : 0, repeatDelay: 2.6, duration: 0.4 }}
          className={`btn-solid flex-1 ${!canNext ? '!bg-paper/15 !text-paper/55 backdrop-blur-md' : ''} disabled:opacity-50`}
        >
          {scene === 11 ? 'The End — For Now' : canNext
            ? <>{SCENES[scene + 1]} <ArrowRight size={16} /></>
            : <><Lock size={14} /> Finish this moment</>}
        </motion.button>
      </div>
    </footer>
  );
}

export function ChapterMenu({ open, onClose }) {
  const { scene, go, hearts } = useFilm();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] grid place-items-end bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[84dvh] w-full max-w-[620px] overflow-y-auto rounded-t-[28px] border-t border-paper/15 bg-coal p-6 pb-9"
          >
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="kicker">Replay</p>
                <h3 className="mt-1 font-display text-3xl font-semibold">Chapters</h3>
              </div>
              <button type="button" onClick={onClose} aria-label="Close chapters" className="chip !px-2.5"><X size={16} /></button>
            </div>
            <div className="divide-y divide-paper/10">
              {SCENES.map((name, i) => (
                <button
                  key={name} type="button"
                  onClick={() => { go(i); onClose(); }}
                  className="flex w-full items-center gap-4 py-3.5 text-left transition active:opacity-60"
                >
                  <span className={`font-mono text-[11px] ${i === scene ? 'text-vermilion' : 'text-paper/40'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`flex-1 font-display text-[19px] ${i === scene ? 'font-semibold text-paper' : 'text-paper/75'}`}>{name}</span>
                  <Heart size={14} className={hearts[i] ? 'fill-gold text-gold' : 'text-paper/25'} />
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
