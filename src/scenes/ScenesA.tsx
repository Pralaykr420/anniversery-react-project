import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Phone, Send, Sparkles, MousePointerClick } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Img, SceneShell, Hint } from '../components/ui';
import { ART } from '../lib/images';
import { useFilm } from '../store/useFilm';
import { AudioFX } from '../lib/audio';

/** Press-and-hold button with a filling ring — used by rewind / ride / career. */
export function HoldButton({ label, holdMs = 1800, onDone, onProgress }: {
  label: string; holdMs?: number; onDone: () => void; onProgress?: (p: number) => void;
}) {
  const [p, setP] = useState(0);
  const raf = useRef<number | undefined>(undefined);
  const start = useRef(0);
  const done = useRef(false);
  const begin = () => {
    AudioFX.start();
    start.current = performance.now();
    const step = (t: number) => {
      const v = Math.min(1, (t - start.current) / holdMs);
      setP(v); onProgress?.(v);
      if (v >= 1) { if (!done.current) { done.current = true; onDone(); } return; }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const cancel = () => { if (raf.current) cancelAnimationFrame(raf.current); if (!done.current) { setP(0); onProgress?.(0); } };
  return (
    <button type="button" className="btn-primary relative w-full overflow-hidden select-none"
      onPointerDown={begin} onPointerUp={cancel} onPointerLeave={cancel} onContextMenu={(e) => e.preventDefault()}>
      <span className="absolute inset-y-0 left-0 bg-white/25" style={{ width: `${p * 100}%` }} />
      <span className="relative">{label}</span>
    </button>
  );
}

export function Prologue() {
  const unlock = useFilm((s) => s.unlock);
  const next = useFilm((s) => s.next);
  const [p, setP] = useState(0);
  const year = Math.round(2027 - p * 7);
  return (
    <SceneShell scene={0} kicker="Prologue · Shantinagar, tonight" title={<>Before we <span className="text-gradient">rewind</span></>}>
      <div className="glass relative overflow-hidden rounded-[28px]">
        <Img k={ART.bridgeAnime} alt="Aru and Mimi on a bridge at night" className="h-[300px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/70">Five years of us</p>
            <p className="font-display text-5xl font-bold tabular-nums">{year}</p>
          </div>
          <motion.div animate={{ rotate: p * -540, scale: 1 + p * 0.25 }} className="grid h-14 w-14 place-items-center rounded-full bg-white/15 backdrop-blur">
            <Phone size={22} className="text-rose-200" />
          </motion.div>
        </div>
        {p > 0 && p < 1 && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            {['2026', '2024', '2022', '2020'].map((y, i) => (
              <motion.span key={y} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: [0, 1, 0], scale: [0.6, 1.6, 2.6], y: [30, 0, -50] }}
                transition={{ duration: 1.1, delay: i * 0.32, repeat: Infinity }}
                className="absolute font-display text-3xl font-bold text-white/80">{y}</motion.span>
            ))}
          </div>
        )}
      </div>
      <p className="mt-4 text-[15px] leading-relaxed text-white/80">
        One borrowed sketchbook. One nervous “Hi”. Seven years later, I would still choose the same
        beginning — so hold the phone, and let us fall backwards through it.
      </p>
      <div className="mt-auto pt-5">
        <HoldButton label="Press & hold to rewind time" holdMs={2100} onProgress={setP}
          onDone={() => { unlock(0); AudioFX.sfx('sparkle'); setTimeout(next, 650); }} />
        <Hint>Sound on for the full film · headphones recommended</Hint>
      </div>
    </SceneShell>
  );
}

const CHAT: { from: 'aru' | 'mimi'; text: string }[] = [
  { from: 'aru', text: 'Hi 🙂' },
  { from: 'mimi', text: 'Hello… do I know you?' },
  { from: 'aru', text: 'Not yet. I found your sketchbook in the library. Page 12 made me stop.' },
  { from: 'mimi', text: 'Page 12?? That one was private!' },
  { from: 'aru', text: 'Then I owe you a coffee. And an apology. In that order.' },
  { from: 'mimi', text: 'Fine. Tomorrow. You are paying, sketchbook thief.' },
];

export function FirstMessage() {
  const unlock = useFilm((s) => s.unlock);
  const [shown, setShown] = useState(1);
  const [beat, setBeat] = useState(0);
  const beats = [
    { img: ART.bookshop, text: 'For months I only saw her from across the bookshop lane — always with her cousin, never close enough to say a word.' },
    { img: ART.holiAnime, text: 'At Holi she stood in a sea of colour. I walked the other way. Cowardice, in technicolour.' },
    { img: ART.riverside, text: 'Once, she waited on the riverside steps for a plan I cancelled. She never told me. I never forgot.' },
    { img: ART.winterFair, text: 'Then the winter fair. Same stall, same lights — and finally, the same conversation.' },
  ];
  const chatDone = shown >= CHAT.length;
  return (
    <SceneShell scene={1} kicker="3 March 2020 · 8:17 PM" title={<>The first <span className="text-gradient">message</span></>}>
      {!chatDone || beat === 0 ? (
        <>
          <div className="glass rounded-[28px] p-4">
            <div className="mb-3 flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-rose-400 font-display font-bold">M</span>
              <div><p className="text-sm font-bold">Mimi</p><p className="text-[11px] text-emerald-300">active now</p></div>
            </div>
            <div className="flex min-h-[240px] flex-col gap-2">
              <AnimatePresence>
                {CHAT.slice(0, shown).map((m, i) => (
                  <motion.p key={i} initial={{ opacity: 0, y: 14, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className={`max-w-[82%] rounded-3xl px-4 py-2.5 text-[14px] leading-snug ${m.from === 'mimi' ? 'self-end rounded-br-md bg-gradient-to-br from-rose-500 to-amber-500 text-white' : 'self-start rounded-bl-md bg-white/12 text-white/95'}`}>
                    {m.text}
                  </motion.p>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <button type="button" className="btn-primary mt-4 w-full"
            onClick={() => { AudioFX.sfx('pop'); if (!chatDone) setShown((s) => s + 1); else setBeat(1); }}>
            <Send size={16} /> {chatDone ? 'And before that…' : 'Tap to continue the chat'}
          </button>
        </>
      ) : (
        <>
          <AnimatePresence mode="wait">
            <motion.div key={beat} initial={{ opacity: 0, x: 60, rotate: 1.5 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -60, rotate: -1.5 }}
              transition={{ type: 'spring', stiffness: 160, damping: 20 }} className="glass overflow-hidden rounded-[28px]">
              <Img k={beats[beat - 1].img} alt="" className="h-[270px] w-full object-cover" />
              <p className="p-5 text-[15px] leading-relaxed text-white/85">{beats[beat - 1].text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 flex items-center gap-2">
            {beats.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < beat ? 'bg-gradient-to-r from-rose-400 to-amber-300' : 'bg-white/15'}`} />)}
          </div>
          <button type="button" className="btn-primary mt-4 w-full"
            onClick={() => { if (beat < beats.length) setBeat(beat + 1); else { unlock(1); AudioFX.sfx('bell'); } }}>
            {beat < beats.length ? 'Next memory' : 'That was only the beginning'}
          </button>
        </>
      )}
    </SceneShell>
  );
}

export function Bench() {
  const unlock = useFilm((s) => s.unlock);
  const [v, setV] = useState(0);
  const lines = [
    'Opposite ends of the bench. A whole ocean of awkward.',
    '“So… you draw strangers often?”',
    '“Only the ones who return my sketchbook.”',
    'The distance was never really about the bench.',
  ];
  const idx = Math.min(lines.length - 1, Math.floor(v / 28));
  return (
    <SceneShell scene={2} kicker="First meeting · the lake bench" title={<>Break the <span className="text-gradient">awkwardness</span></>}>
      <div className="glass relative overflow-hidden rounded-[28px]">
        <Img k={ART.winterFair} alt="Aru and Mimi at the winter fair" className="h-[250px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-4 left-0 right-0 flex items-end justify-center gap-3 px-6">
          <motion.div animate={{ x: v * 0.9 }} className="glass rounded-2xl px-3 py-2 text-center">
            <Img k={ART.aruShy} alt="Aru, shy" className="h-16 w-14 rounded-xl object-cover" /><p className="mt-1 text-[11px] font-bold">Aru</p>
          </motion.div>
          <motion.div animate={{ x: -v * 0.9 }} className="glass rounded-2xl px-3 py-2 text-center">
            <Img k={ART.mimiShy} alt="Mimi, shy" className="h-16 w-14 rounded-xl object-cover" /><p className="mt-1 text-[11px] font-bold">Mimi</p>
          </motion.div>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          className="mt-5 min-h-[52px] text-center font-display text-[19px] italic leading-snug text-white/90">{lines[idx]}</motion.p>
      </AnimatePresence>
      <div className="mt-auto pt-4">
        <input type="range" min={0} max={100} value={v} aria-label="Drag to close the distance"
          onChange={(e) => { const n = Number(e.target.value); setV(n); if (n > 88) { unlock(2); AudioFX.sfx('sparkle'); } }}
          className="w-full accent-rose-400" />
        <Hint>Drag the slider — close the distance</Hint>
      </div>
    </SceneShell>
  );
}

export function SeenFromAfar() {
  const unlock = useFilm((s) => s.unlock);
  const [pos, setPos] = useState({ x: 30, y: 40 });
  const [found, setFound] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    // The hidden heart lives inside this stage — never steal its tap.
    if ((e.target as HTMLElement).closest('[data-heart]')) return;
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const near = Math.abs(pos.x - 72) < 16 && Math.abs(pos.y - 34) < 20;
  return (
    <SceneShell scene={3} kicker="A crowded evening · drums somewhere" title={<>Seen from <span className="text-gradient">afar</span></>}>
      <p className="text-[15px] leading-relaxed text-white/80">
        In a crowd of thousands, my eyes only ever searched for one light. Drag the light — find me watching.
      </p>
      <div ref={stage} onPointerDown={move} onPointerMove={(e) => e.buttons && move(e)}
        className="glass relative mt-4 touch-none overflow-hidden rounded-[28px]">
        <Img k={ART.bookshop} alt="A crowded festive lane" className="h-[320px] w-full object-cover" />
        <div className="absolute inset-0 transition-[background] duration-100"
          style={{ background: `radial-gradient(circle 120px at ${pos.x}% ${pos.y}%, transparent 0%, rgba(4,2,12,.88) 78%)` }} />
        <motion.button type="button" aria-label="Aru, watching from the crowd"
          animate={found ? { scale: [1, 1.25, 1] } : { scale: near ? 1.12 : 1 }}
          onClick={() => { if (near || found) { setFound(true); unlock(3); AudioFX.sfx('bell'); } }}
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2" style={{ left: '72%', top: '34%' }}>
          <Img k={ART.aruPresent} alt="Aru" className={`h-20 w-16 rounded-2xl object-cover ring-2 ${found ? 'ring-amber-300' : 'ring-white/30'}`} />
        </motion.button>
        {found && <p className="absolute bottom-4 left-0 right-0 text-center font-display text-lg italic text-amber-200">Found. I was always looking.</p>}
      </div>
      <Hint>{found ? 'Sometimes love is watching someone shine, from a distance.' : 'Drag the light across the crowd, then tap who you find'}</Hint>
    </SceneShell>
  );
}

export function Jealousy() {
  const unlock = useFilm((s) => s.unlock);
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <SceneShell scene={4} kicker="The jealousy test · a rainy afternoon" title={<>“She’s just a <span className="text-gradient">friend</span>”</>}>
      <div className="flex items-start gap-3">
        <Img k={ART.aruSmirk} alt="Aru, smirking" className="glass h-24 w-20 shrink-0 rounded-3xl object-cover" />
        <div className="glass rounded-3xl rounded-tl-md p-4 text-[15px] leading-relaxed">
          “Riya from my class keeps texting me. Should I reply?”
          <span className="mt-1 block text-[12px] text-white/50">There was no Riya. I just needed to know.</span>
        </div>
      </div>
      <AnimatePresence mode="wait">
        {choice ? (
          <motion.div key="reaction" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <div className="flex items-start justify-end gap-3">
              <div className="rounded-3xl rounded-tr-md bg-gradient-to-br from-rose-500 to-amber-500 p-4 text-[15px] font-medium">{choice}</div>
              <Img k={ART.mimiPout} alt="Mimi, pouting" className="glass h-24 w-20 shrink-0 rounded-3xl object-cover" />
            </div>
            <p className="mt-5 text-center font-display text-[19px] italic text-white/90">
              That pout told me everything words were too scared to say.
            </p>
          </motion.div>
        ) : (
          <motion.div key="choices" exit={{ opacity: 0 }} className="mt-6 grid gap-3">
            {['“Reply. Why are you asking me?”', '“Block her. Right now.”', '“Do whatever you want.” (lying)'].map((c) => (
              <button key={c} type="button" className="btn-ghost w-full justify-start text-left"
                onClick={() => { setChoice(c); unlock(4); AudioFX.sfx('pop'); }}>{c}</button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-auto"><Hint>You are Mimi here — pick her answer</Hint></div>
    </SceneShell>
  );
}

export function Confession() {
  const unlock = useFilm((s) => s.unlock);
  const [revealed, setRevealed] = useState(0);
  const [yes, setYes] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const erased = useRef(0);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#3b2a5e'); grad.addColorStop(0.55, '#7c2d4e'); grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.font = '700 44px Fraunces, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('14 . 02 . 2022', c.width / 2, c.height / 2 - 8);
    ctx.font = '600 17px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fillText('scratch to reveal the day', c.width / 2, c.height / 2 + 30);
  }, []);

  const scratch = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const c = canvas.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * c.width;
    const y = ((e.clientY - r.top) / r.height) * c.height;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.fill();
    erased.current += 1;
    if (erased.current > 26 && revealed < 1) { setRevealed(1); AudioFX.sfx('sparkle'); }
  };

  return (
    <SceneShell scene={5} kicker="14 February 2022 · 5:45 PM" title={<>One knee, <span className="text-gradient">one rose</span></>}>
      <div className="glass relative overflow-hidden rounded-[28px]">
        <AnimatePresence mode="wait">
          {yes ? (
            <motion.div key="real" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
              <Img k={ART.proposalReal} alt="Arjun kneeling with a rose; Meera smiling" className="h-[340px] w-full object-cover object-top" />
              <p className="absolute bottom-4 left-0 right-0 text-center">
                <span className="glass rounded-full px-4 py-1.5 text-[12px] font-bold tracking-[0.18em]">14.02.2022 — OFFICIALLY US</span>
              </p>
            </motion.div>
          ) : (
            <motion.div key="art" exit={{ opacity: 0 }} className="relative">
              <Img k={ART.proposalArt} alt="Aru kneeling with a rose before Mimi" className="h-[340px] w-full object-cover object-top" />
              <canvas ref={canvas} width={640} height={680}
                className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${revealed ? 'pointer-events-none opacity-0' : ''}`}
                onPointerDown={(e) => { drawing.current = true; scratch(e); }}
                onPointerMove={scratch}
                onPointerUp={() => { drawing.current = false; }}
                onPointerLeave={() => { drawing.current = false; }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {revealed === 1 && !yes && (
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <p className="text-center font-display text-[19px] italic leading-snug">
            “Mimi, I returned your sketchbook. Now return the favour — keep my heart?”
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {['Yes', 'Obviously yes'].map((label) => (
              <button key={label} type="button" className="btn-primary"
                onClick={() => {
                  setYes(true); unlock(5); AudioFX.sfx('sparkle');
                  confetti({ particleCount: 130, spread: 78, origin: { y: 0.65 }, colors: ['#fb7185', '#fbbf24', '#c4b5fd', '#ffffff'] });
                }}>
                <Sparkles size={16} /> {label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
      {!revealed && <Hint><MousePointerClick size={13} className="mr-1 inline" /> Scratch the card with your finger</Hint>}
      {yes && <Hint>She smiled before she spoke. I already knew.</Hint>}
    </SceneShell>
  );
}
