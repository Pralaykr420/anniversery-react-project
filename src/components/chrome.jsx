import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useFilm, TITLES, HINTS, heartsFound } from '../store/useFilm';
import { useImages, ART } from '../lib/images';
import { AudioFX } from '../lib/audio';

export function Img({ k, alt = '', className = '', style, eager = false }) {
  const imgs = useImages();
  const src = imgs[k];
  if (!src) return <span aria-label={alt} style={style} className={className} />;
  return (
    <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      draggable={false} style={style} className={className}
      onError={(e) => e.currentTarget.classList.add('img-broken')} />
  );
}

const CHAR_ART = {
  aruPresent: ART.aruPresent, aruShy: ART.aruShy, aruSmirk: ART.aruSmirk,
  aruLaugh: ART.aruLaugh, aruKneel: ART.aruKneel, aruCareer: ART.aruCareer,
  mimiWhite: ART.mimiWhite, mimiShy: ART.mimiShy, mimiPout: ART.mimiPout,
  mimiLaugh: ART.mimiLaugh, mimiSaree: ART.mimiSaree, mimiProposal: ART.mimiProposal,
};
export function charArt(who, expr, outfit) {
  if (who === 'arjun') {
    if (outfit === 'black' && expr === 'serious') return CHAR_ART.aruKneel;
    if (expr === 'laugh') return CHAR_ART.aruLaugh;
    if (expr === 'smirk' || expr === 'glare') return CHAR_ART.aruSmirk;
    if (expr === 'shy') return CHAR_ART.aruShy;
    if (outfit === 'shirt') return CHAR_ART.aruCareer;
    if (expr === 'serious') return CHAR_ART.aruShy;
    return CHAR_ART.aruPresent;
  }
  if (outfit === 'proposal') return CHAR_ART.mimiProposal;
  if (outfit === 'saree') return CHAR_ART.mimiSaree;
  if (expr === 'pout' || expr === 'glare') return CHAR_ART.mimiPout;
  if (expr === 'laugh') return CHAR_ART.mimiLaugh;
  if (expr === 'shy') return CHAR_ART.mimiShy;
  if (outfit === 'white' || expr === 'soft') return CHAR_ART.mimiWhite;
  return CHAR_ART.mimiShy;
}

/** 3D-render character cutout, expression swaps with a soft fade. */
export function Char({ who, expr = 'soft', outfit, className = '', style, onClick, label }) {
  const [shown, setShown] = useState(expr);
  const [swap, setSwap] = useState(false);
  useEffect(() => {
    if (expr === shown) return;
    setSwap(true);
    const t = setTimeout(() => { setShown(expr); setSwap(false); }, 130);
    return () => clearTimeout(t);
  }, [expr, shown]);
  const interactive = !!onClick;
  return (
    <div
      className={`char ${swap ? 'expr-swap' : ''} ${className}`}
      style={style}
      {...(interactive
        ? { role: 'button', tabIndex: 0, 'aria-label': label, onClick,
            onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } }
        : { 'aria-hidden': true })}
    >
      <Img k={charArt(who, shown, outfit)} alt={who === 'arjun' ? 'Arjun (Aru)' : 'Meera (Mimi)'} className="char-img" />
    </div>
  );
}

/** Hidden collectible heart — one per scene, corner-pinned by film.css. */
export function HeartFind({ scene }) {
  const found = useFilm((s) => s.hearts[scene]);
  const findHeart = useFilm((s) => s.findHeart);
  const setHint = useFilm((s) => s.setHint);
  const hearts = useFilm((s) => s.hearts);
  return (
    <button
      type="button"
      className={`heart-find ${found ? 'found' : ''}`}
      aria-label={found ? 'Hidden heart found' : 'A hidden heart — tap to collect'}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (found) return;
        findHeart(scene);
        AudioFX.sfx('chime');
        navigator.vibrate?.(25);
        const n = heartsFound(hearts) + 1;
        setHint(n >= 12 ? 'All hearts found! The secret has opened in the final scene ♥' : `Hidden heart found! ${n} / 12`);
        popHearts(e.currentTarget.closest('.stage') || e.currentTarget.parentElement, 6);
      }}
    >
      ♥
    </button>
  );
}

/** Floating heart pops inside a stage element. */
export function popHearts(container, n = 7) {
  if (!container) return;
  for (let i = 0; i < n; i++) {
    const h = document.createElement('span');
    h.className = 'heart-pop';
    h.textContent = '♥';
    h.style.left = 18 + Math.random() * 64 + '%';
    h.style.bottom = 16 + Math.random() * 22 + '%';
    h.style.animationDelay = Math.random() * 0.5 + 's';
    h.style.fontSize = 16 + Math.random() * 16 + 'px';
    container.appendChild(h);
    setTimeout(() => h.remove(), 2400);
  }
}

export function Thought({ show, children, className = '' }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={`thought flow-thought show ${className}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 140, damping: 20 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Bubble({ who, name, history, children }) {
  return (
    <motion.div
      layout
      className={`bubble ${who} show ${history ? 'history' : ''}`}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
    >
      <small>{name}</small>
      {children}
    </motion.div>
  );
}

export function SceneHead({ kicker, kickerColor, title, titleColor, sub, subColor }) {
  return (
    <>
      <motion.p className="kicker" style={{ color: kickerColor }}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        {kicker}
      </motion.p>
      <motion.h2 style={{ color: titleColor }}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, type: 'spring', stiffness: 130, damping: 20 }}>
        {title}
      </motion.h2>
      {sub && (
        <motion.p className="sub" style={{ color: subColor }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
          {sub}
        </motion.p>
      )}
    </>
  );
}

/**
 * Press-and-hold with partial progress kept on release (HTML holdable).
 * Returns handlers + progress state; onProgress(0..1), onDone once.
 */
export function useHold({ duration = 2000, onProgress, onDone, tapNudge = 0 }) {
  const [p, setP] = useState(0);
  const raf = useRef();
  const start = useRef(0);
  const base = useRef(0);
  const done = useRef(false);
  const downAt = useRef(0);

  const step = (t) => {
    const v = Math.min(1, base.current + (t - start.current) / duration);
    setP(v);
    onProgress?.(v);
    if (v >= 1) {
      if (!done.current) { done.current = true; onDone?.(); }
      return;
    }
    raf.current = requestAnimationFrame(step);
  };
  const begin = (e) => {
    AudioFX.start();
    downAt.current = performance.now();
    start.current = performance.now();
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(step);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const end = () => {
    cancelAnimationFrame(raf.current);
    if (done.current) return;
    let v = Math.min(1, base.current + (performance.now() - start.current) / duration);
    if (tapNudge && performance.now() - downAt.current < 220) v = Math.min(1, v + tapNudge);
    base.current = v;
    setP(v);
    onProgress?.(v);
    if (v >= 1 && !done.current) { done.current = true; onDone?.(); }
  };
  const reset = () => { base.current = 0; done.current = false; setP(0); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return {
    p,
    reset,
    handlers: {
      onPointerDown: begin,
      onPointerUp: end,
      onPointerCancel: end,
      onContextMenu: (e) => e.preventDefault(),
      onKeyDown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) begin(e); },
      onKeyUp: (e) => { if (e.key === ' ' || e.key === 'Enter') end(); },
    },
  };
}

export function Topbar({ onChapters }) {
  const { scene, hearts, muted, setMuted, finished } = useFilm();
  return (
    <div className="topbar">
      <span className="brand">14 FEBRUARY</span>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${((scene + 1) / 12) * 100}%` }} />
      </div>
      <span className="scene-count">{scene + 1} / 12</span>
      <span className="heart-count" aria-label="Hearts found">♥ {heartsFound(hearts)}/12</span>
      {finished && (
        <button type="button" className="chapter-btn" aria-haspopup="dialog" onClick={onChapters}>
          Chapters
        </button>
      )}
      <button
        type="button"
        className={`icon-btn ${muted ? 'muted' : ''}`}
        aria-label="Turn music and sound on or off"
        aria-pressed={!muted}
        onClick={() => { setMuted(!muted); AudioFX.setMuted(!muted); }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
          <path className="waves" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.5 9.5 0 0 1 0 13" />
          <path className="off-line" d="M16 9l6 6M22 9l-6 6" />
        </svg>
      </button>
    </div>
  );
}

export function Filmstrip() {
  const { scene, unlocked, finished, maxPos, go } = useFilm();
  return (
    <div className="filmstrip" aria-label="Chapters">
      {TITLES.map((title, pos) => {
        const open = finished || pos <= maxPos;
        const visited = finished || pos < scene || unlocked[pos];
        return (
          <button
            key={title}
            type="button"
            disabled={!open}
            aria-label={`Chapter ${pos + 1}: ${title}${open ? '' : ' (not opened yet)'}`}
            className={`film-dot ${pos === scene ? 'active' : ''} ${visited && pos !== scene ? 'visited' : ''}`}
            onClick={() => { AudioFX.sfx('pop'); go(pos); }}
          >
            {pos === scene ? title : '•'}
          </button>
        );
      })}
    </div>
  );
}

export function Dock() {
  const { scene, unlocked, progress, finished, hint, ghost, next, prev, setHint } = useFilm();
  const [deny, setDeny] = useState(0);
  const navRef = useRef(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      document.querySelector('.phone')?.style.setProperty('--dock-h', `${nav.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const canNext = unlocked[scene] || finished;
  const pct = Math.round((progress[scene] || 0) * 100);
  const hintText = hint || (scene === 11
    ? (finished ? 'Use the Chapters button to revisit any scene' : HINTS[11])
    : canNext ? 'Done — on to the next scene' : HINTS[scene]);

  return (
    <nav ref={navRef} className="nav" aria-label="Scene navigation">
      <button
        type="button"
        className="btn ghost"
        aria-label="Previous scene"
        disabled={scene === 0}
        style={scene === 0 ? { opacity: 0.35 } : undefined}
        onClick={() => { AudioFX.sfx('pop'); prev(); }}
      >
        ←
      </button>
      <p className={`hint ${deny ? 'flash' : ''}`} key={deny} aria-live="polite">{hintText}</p>
      {scene < 11 && (
        <button
          type="button"
          id="nextBtn" className={`btn ${canNext ? 'ready' : 'locked'} ${deny ? 'deny' : ''}`}
          style={!canNext ? { '--lockp': `${pct}%` } : undefined}
          onClick={() => {
            if (canNext) { AudioFX.sfx('pop'); next(); return; }
            setDeny((d) => d + 1);
            setHint(`Finish this scene first — ${HINTS[scene]}`);
            navigator.vibrate?.(35);
            AudioFX.sfx('pop');
            setTimeout(() => setDeny(0), 500);
          }}
        >
          {canNext ? (scene === 10 ? 'Final scene →' : 'Next scene →') : `🔒 ${pct}% · Next scene`}
        </button>
      )}
    </nav>
  );
}

export function ChapterMenu({ open, onClose }) {
  const { scene, hearts, go } = useFilm();
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="chapter-menu" role="dialog" aria-modal="true" aria-labelledby="chapterTitle"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="chapter-card"
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="chapter-head">
              <h3 id="chapterTitle">Chapters</h3>
              <button type="button" className="chapter-close" aria-label="Close the chapter list" onClick={onClose}>✕</button>
            </div>
            <p className="chapter-sub">Watch again from any scene</p>
            <div className="chapter-list">
              {TITLES.map((title, pos) => (
                <button
                  key={title}
                  type="button"
                  className={`chapter-item ${pos === scene ? 'active' : ''}`}
                  onClick={() => { AudioFX.sfx('pop'); onClose(); go(pos); }}
                >
                  <span className="chapter-num">{pos + 1}</span>
                  <span className="chapter-name">{title}</span>
                  {hearts[pos] && <span className="chapter-heart" aria-label="Hidden heart found">♥</span>}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
