import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Phone, Send, Sparkles, MousePointerClick, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Img, SceneFrame, Hint, Body, HoldButton } from '../components/ui';
import { ART } from '../lib/images';
import { useFilm } from '../store/useFilm';
import { AudioFX } from '../lib/audio';

export function Prologue() {
  const unlock = useFilm((s) => s.unlock);
  const next = useFilm((s) => s.next);
  const [p, setP] = useState(0);
  const year = Math.round(2027 - p * 7);
  return (
    <SceneFrame scene={0} kicker="Prologue · Shantinagar, tonight" title="Before we rewind" hero={ART.bridgeAnime} heroAlt="Aru and Mimi on a bridge at night" heroPos="center 30%" tall>
      <div className="flex items-end justify-between">
        <div>
          <p className="kicker">Five years of us</p>
          <p className="font-display text-5xl font-bold tabular-nums leading-none">{year}</p>
        </div>
        <motion.div
          animate={{ rotate: p * -540, scale: 1 + p * 0.3 }}
          className="grid h-14 w-14 place-items-center rounded-full border border-paper/30 bg-ink/40 backdrop-blur-md"
        >
          <Phone size={24} className="text-paper" />
        </motion.div>
      </div>
      <Body className="mt-4">
        One borrowed sketchbook. One nervous “Hi”. Seven years later, I would still choose the same
        beginning — so hold on, and let us fall backwards through it.
      </Body>
      {p > 0 && p < 1 && (
        <div className="pointer-events-none fixed inset-0 z-30 grid place-items-center">
          {['2026', '2024', '2022', '2020'].map((y, i) => (
            <motion.span
              key={y}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2.8], y: [40, 0, -70] }}
              transition={{ duration: 1.05, delay: i * 0.3, repeat: Infinity }}
              className="absolute font-display text-4xl font-bold text-paper/85"
            >
              {y}
            </motion.span>
          ))}
        </div>
      )}
      <div className="mt-auto pt-6">
        <HoldButton label="Press & hold to rewind time" holdMs={2100} onProgress={setP}
          onDone={() => { unlock(0); AudioFX.sfx('sparkle'); setTimeout(next, 650); }} />
        <Hint>Sound on · headphones recommended</Hint>
      </div>
    </SceneFrame>
  );
}

const CHAT = [
  { from: 'aru', text: 'Hi 🙂' },
  { from: 'mimi', text: 'Hello… do I know you?' },
  { from: 'aru', text: 'Not yet. I found your sketchbook in the library. Page 12 made me stop.' },
  { from: 'mimi', text: 'Page 12?? That one was private!' },
  { from: 'aru', text: 'Then I owe you a coffee. And an apology. In that order.' },
  { from: 'mimi', text: 'Fine. Tomorrow. You are paying, sketchbook thief.' },
];

const BEATS = [
  { img: ART.bookshop, pos: 'center', text: 'For months I only saw her from across the bookshop lane — always with her cousin, never close enough to say a word.' },
  { img: ART.holiAnime, pos: 'center', text: 'At Holi she stood in a sea of colour. I walked the other way. Cowardice, in technicolour.' },
  { img: ART.riverside, pos: 'center 25%', text: 'Once, she waited on the riverside steps for a plan I cancelled. She never told me. I never forgot.' },
  { img: ART.winterFair, pos: 'center 25%', text: 'Then the winter fair. Same stall, same lights — and finally, the same conversation.' },
];

export function FirstMessage() {
  const unlock = useFilm((s) => s.unlock);
  const [shown, setShown] = useState(1);
  const [beat, setBeat] = useState(0);
  const chatDone = shown >= CHAT.length;
  if (beat > 0) {
    const b = BEATS[beat - 1];
    return (
      <SceneFrame scene={1} kicker={`Before that · memory ${beat} of ${BEATS.length}`} title="Missed crossings" hero={b.img} heroPos={b.pos} tall>
        <AnimatePresence mode="wait">
          <motion.p
            key={beat}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="font-display text-[21px] italic leading-snug text-paper/92"
          >
            {b.text}
          </motion.p>
        </AnimatePresence>
        <div className="mt-5 flex gap-1.5">
          {BEATS.map((_, i) => (
            <span key={i} className={`h-[3px] flex-1 rounded-full ${i < beat ? 'bg-vermilion' : 'bg-paper/18'}`} />
          ))}
        </div>
        <div className="mt-auto pt-6">
          <button type="button" className="btn-solid w-full"
            onClick={() => { if (beat < BEATS.length) setBeat(beat + 1); else { unlock(1); AudioFX.sfx('bell'); } }}>
            {beat < BEATS.length ? 'Next memory' : 'That was only the beginning'}
          </button>
        </div>
      </SceneFrame>
    );
  }
  return (
    <SceneFrame scene={1} kicker="3 March 2020 · 8:17 PM" title="The first message" hero={ART.winterFair} heroPos="center 20%">
      <div className="rounded-[26px] border border-paper/14 bg-coal/85 p-4 backdrop-blur-xl">
        <div className="mb-3 flex items-center gap-3 border-b border-paper/10 pb-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-vermilion font-display text-lg font-bold text-white">M</span>
          <div>
            <p className="text-sm font-bold">Mimi</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300">active now</p>
          </div>
          <span className="ml-auto font-mono text-[10px] text-paper/40">8:17 PM</span>
        </div>
        <div className="flex min-h-[150px] flex-col justify-end gap-2">
          <AnimatePresence>
            {CHAT.slice(0, shown).map((m, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                className={`max-w-[84%] rounded-[22px] px-4 py-2.5 text-[14.5px] leading-snug ${
                  m.from === 'mimi'
                    ? 'self-end rounded-br-md bg-vermilion text-white'
                    : 'self-start rounded-bl-md bg-paper/12 text-paper'
                }`}
              >
                {m.text}
              </motion.p>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-auto pt-5">
        <button type="button" className="btn-solid w-full"
          onClick={() => { AudioFX.sfx('pop'); if (!chatDone) setShown((s) => s + 1); else setBeat(1); }}>
          <Send size={15} /> {chatDone ? 'And before that…' : 'Tap to continue the chat'}
        </button>
      </div>
    </SceneFrame>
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
    <SceneFrame scene={2} kicker="First meeting · the lake bench" title="Break the awkwardness" hero={ART.riverside} heroPos="center 30%" tall>
      <div className="relative mx-auto flex w-full max-w-[420px] items-end justify-center">
        <motion.div animate={{ x: v * 1.05 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} className="z-10 text-center">
          <Img k={ART.aruShy} alt="Aru, shy" className="h-56 w-auto drop-shadow-[0_18px_28px_rgba(0,0,0,.6)]" />
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/60">Aru</p>
        </motion.div>
        <motion.div animate={{ x: -v * 1.05 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} className="z-10 text-center">
          <Img k={ART.mimiShy} alt="Mimi, shy" className="h-56 w-auto drop-shadow-[0_18px_28px_rgba(0,0,0,.6)]" />
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/60">Mimi</p>
        </motion.div>
        <motion.span
          animate={{ scale: 0.6 + v / 90, opacity: v / 100 }}
          className="absolute -top-2 left-1/2 -translate-x-1/2"
        >
          <Heart size={26} className="fill-vermilion text-vermilion drop-shadow-[0_0_16px_rgba(225,75,50,.8)]" />
        </motion.span>
      </div>
      <div className="mx-auto mt-2 h-[3px] w-full max-w-[420px] rounded-full bg-paper/20" />
      <AnimatePresence mode="wait">
        <motion.p
          key={idx}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          className="mt-5 min-h-[56px] text-center font-display text-[21px] italic leading-snug text-paper/92"
        >
          {lines[idx]}
        </motion.p>
      </AnimatePresence>
      <div className="mt-auto pt-4">
        <input
          type="range" min={0} max={100} value={v} aria-label="Drag to close the distance"
          style={{ '--fill': `${v}%` }}
          onChange={(e) => { const n = Number(e.target.value); setV(n); if (n > 88) { unlock(2); AudioFX.sfx('sparkle'); } }}
          className="film-range w-full"
        />
        <Hint>Drag — close the distance</Hint>
      </div>
    </SceneFrame>
  );
}

export function SeenFromAfar() {
  const unlock = useFilm((s) => s.unlock);
  const [pos, setPos] = useState({ x: 28, y: 42 });
  const [found, setFound] = useState(false);
  const stage = useRef(null);
  const move = (e) => {
    if (e.target.closest('[data-heart]')) return;
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const near = Math.abs(pos.x - 72) < 17 && Math.abs(pos.y - 36) < 22;
  return (
    <SceneFrame scene={3} kicker="A crowded evening · drums somewhere" title="Seen from afar" hero={ART.holiAnime} heroPos="center">
      <Body>
        In a crowd of thousands, my eyes only ever searched for one light. Drag the light — find me watching.
      </Body>
      <div
        ref={stage}
        onPointerDown={move}
        onPointerMove={(e) => e.buttons && move(e)}
        className="relative mt-4 h-[264px] shrink-0 touch-none overflow-hidden rounded-[24px] border border-paper/14"
      >
        <Img k={ART.bookshop} alt="A crowded festive lane" className="h-full w-full object-cover" />
        <div
          className="absolute inset-0 transition-[background] duration-100"
          style={{ background: `radial-gradient(circle 130px at ${pos.x}% ${pos.y}%, transparent 0%, rgba(5,3,2,.9) 78%)` }}
        />
        <motion.button
          type="button"
          aria-label="Aru, watching from the crowd"
          animate={found ? { scale: [1, 1.18, 1] } : { scale: near ? 1.1 : 1 }}
          onClick={() => { if (near || found) { setFound(true); unlock(3); AudioFX.sfx('bell'); } }}
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: '72%', top: '36%' }}
        >
          <Img k={ART.aruPresent} alt="Aru" className={`h-28 w-auto drop-shadow-[0_14px_24px_rgba(0,0,0,.7)] ${found ? 'brightness-125' : ''}`} />
        </motion.button>
        {found && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-3 left-0 right-0 text-center font-display text-lg italic text-gold">
            Found. I was always looking.
          </motion.p>
        )}
      </div>
      <Hint>{found ? 'Sometimes love is watching someone shine, from a distance' : 'Drag the light, then tap who you find'}</Hint>
    </SceneFrame>
  );
}

export function Jealousy() {
  const unlock = useFilm((s) => s.unlock);
  const [choice, setChoice] = useState(null);
  return (
    <SceneFrame scene={4} kicker="The jealousy test · a rainy afternoon" title="“She’s just a friend”" hero={ART.teasing} heroPos="center 25%" tall>
      <div className="flex items-start gap-3.5">
        <Img k={ART.aruSmirk} alt="Aru, smirking" className="h-28 w-auto shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,.6)]" />
        <motion.div
          initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
          className="rounded-[22px] rounded-tl-md border border-paper/14 bg-coal/85 p-4 backdrop-blur-xl"
        >
          <p className="text-[15.5px] leading-relaxed">“Riya from my class keeps texting me. Should I reply?”</p>
          <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">There was no Riya. I just needed to know.</span>
        </motion.div>
      </div>
      <AnimatePresence mode="wait">
        {choice ? (
          <motion.div key="reaction" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <div className="flex items-start justify-end gap-3.5">
              <div className="rounded-[22px] rounded-tr-md bg-vermilion p-4 text-[15.5px] font-medium text-white">{choice}</div>
              <Img k={ART.mimiPout} alt="Mimi, pouting" className="h-28 w-auto shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,.6)]" />
            </div>
            <p className="mt-5 text-center font-display text-[20px] italic text-paper/92">
              That pout told me everything words were too scared to say.
            </p>
          </motion.div>
        ) : (
          <motion.div key="choices" exit={{ opacity: 0, y: -10 }} className="mt-6 grid gap-2.5">
            {['“Reply. Why are you asking me?”', '“Block her. Right now.”', '“Do whatever you want.” (lying)'].map((c, i) => (
              <motion.button
                key={c} type="button"
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 + i * 0.1 }}
                whileTap={{ scale: 0.98 }}
                className="btn-line w-full justify-start text-left normal-case tracking-normal !text-[15px]"
                onClick={() => { setChoice(c); unlock(4); AudioFX.sfx('pop'); }}
              >
                {c}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-auto"><Hint>You are Mimi here — pick her answer</Hint></div>
    </SceneFrame>
  );
}

export function Confession() {
  const unlock = useFilm((s) => s.unlock);
  const [revealed, setRevealed] = useState(0);
  const [yes, setYes] = useState(false);
  const canvas = useRef(null);
  const drawing = useRef(false);
  const erased = useRef(0);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#241a16'); grad.addColorStop(0.55, '#5c2418'); grad.addColorStop(1, '#8a5a1d');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = 'rgba(244,237,225,.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, c.width - 52, c.height - 52);
    ctx.fillStyle = 'rgba(244,237,225,.95)';
    ctx.font = '600 52px Fraunces, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('14 . 02 . 2022', c.width / 2, c.height / 2 - 10);
    ctx.font = '500 17px Inter, sans-serif';
    ctx.fillStyle = 'rgba(244,237,225,.7)';
    ctx.fillText('S C R A T C H   T O   R E V E A L   T H E   D A Y', c.width / 2, c.height / 2 + 34);
  }, []);

  const scratch = (e) => {
    if (!drawing.current) return;
    const c = canvas.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * c.width;
    const y = ((e.clientY - r.top) / r.height) * c.height;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
    erased.current += 1;
    if (erased.current > 24 && revealed < 1) { setRevealed(1); AudioFX.sfx('sparkle'); }
  };

  return (
    <SceneFrame scene={5} kicker="14 February 2022 · 5:45 PM" title="One knee, one rose" hero={yes ? ART.proposalReal : ART.proposalArt} heroPos={yes ? 'center 18%' : 'center'} tall>
      {!yes && (
        <div className="relative -mt-[calc(58dvh-0px)] hidden" aria-hidden />
      )}
      <div className="relative">
        {!yes && (
          <canvas
            ref={canvas} width={720} height={460}
            className={`h-[230px] w-full touch-none rounded-[24px] border border-paper/20 transition-opacity duration-700 ${revealed ? 'pointer-events-none opacity-0' : ''}`}
            onPointerDown={(e) => { drawing.current = true; scratch(e); }}
            onPointerMove={scratch}
            onPointerUp={() => { drawing.current = false; }}
            onPointerLeave={() => { drawing.current = false; }}
          />
        )}
        {yes && (
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <span className="chip !border-gold/50 !text-gold">14.02.2022 — Officially us</span>
          </motion.p>
        )}
      </div>
      {revealed === 1 && !yes && (
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
          <p className="text-center font-display text-[21px] italic leading-snug">
            “Mimi, I returned your sketchbook. Now return the favour — keep my heart?”
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {['Yes', 'Obviously yes'].map((label) => (
              <button
                key={label} type="button" className="btn-accent"
                onClick={() => {
                  setYes(true); unlock(5); AudioFX.sfx('sparkle');
                  confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ['#e14b32', '#c8a24a', '#f4ede1', '#ffffff'] });
                }}
              >
                <Sparkles size={15} /> {label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
      <div className="mt-auto">
        {!revealed && <Hint><MousePointerClick size={12} className="mr-1 inline" /> Scratch the card with your finger</Hint>}
        {yes && <Hint>She smiled before she spoke. I already knew</Hint>}
      </div>
    </SceneFrame>
  );
}
