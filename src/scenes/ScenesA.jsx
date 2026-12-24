import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useFilm } from '../store/useFilm';
import { Char, HeartFind, Img, SceneHead, Thought, Bubble, popHearts, useHold } from '../components/chrome';
import { AudioFX } from '../lib/audio';
import { CHAT_SEQ } from '../lib/filmData';
import { ART, useImages } from '../lib/images';

/* ── 1 · Prologue ─────────────────────────────────────────────── */
export function Prologue() {
  const { setProgress, unlock, next, scene } = useFilm();
  const [done, setDone] = useState(false);
  const [tt, setTt] = useState(false);
  const stageRef = useRef(null);
  const hold = useHold({
    duration: 2000,
    onProgress: (p) => { setProgress(0, p * 0.95); setTt(p > 0.02 && p < 1); },
    onDone: () => {
      setDone(true); setTt(false);
      AudioFX.sfx('rewind'); navigator.vibrate?.([40, 60, 40]);
      popHearts(stageRef.current, 6);
      unlock(0);
      setTimeout(() => { if (useFilm.getState().scene === 0) next(); }, 1900);
    },
  });
  const year = Math.round(2027 - 7 * hold.p);
  return (
    <>
      <div className="skyline" aria-hidden="true" />
      <div className="sun" aria-hidden="true" />
      <SceneHead
        kicker="The Library Terrace · 14 February 2027" kickerColor="#ffd98a"
        title={<>First, shall we<br />go back a little?</>} titleColor="#fff3da"
        sub="Five years, Mimi. But the story started long before that — on 3 March 2020, at 8:17 pm, with a sketchbook I still had not returned."
        subColor="#ffe9c9"
      />
      <div className="stage" ref={stageRef}>
        <div className="rooftop" aria-hidden="true" />
        <div className="bike-wrap" aria-hidden="true">
          <Img k={ART.bike} alt="" className="bike-img" />
        </div>
        <Char who="arjun" expr="soft" className="bob" style={{ left: '6%', bottom: '13%', width: 118 }} />
        <button
          type="button" className="phone-mock" id="rewindPhone"
          aria-label="Press and hold the phone to rewind time"
          {...hold.handlers}
        >
          <span className="notch" />
          <span className="notif">
            <b>3 March 2020 · 8:17 pm</b>
            <span>An old message<br />is waiting for you…</span>
          </span>
          <span className="year-spin">{year}</span>
          <span className="hold-ring"><i style={{ width: `${hold.p * 100}%` }} /></span>
          <span className="hold-label">Press &amp; hold · REWIND</span>
        </button>
        <HeartFind scene={0} />
      </div>
      <Thought show={done}>
        The girl whose sketchbook I borrowed seven years ago is now the closest person in my life.
      </Thought>
      <AnimatePresence>
        {(tt || done) && (
          <motion.div className="tt-overlay on" aria-hidden="true"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="tt-rings"><i /><i /><i /></div>
            <div className="tt-year">
              <span>REWIND</span><b>{year}</b><small>◂◂ back in time</small>
            </div>
            {done && (
              <div className="tt-land show">
                <b>3 March 2020</b><span>8:17 pm · the first “Hi”</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── 2 · First Message ────────────────────────────────────────── */
function FogCanvas({ cleared, onClear }) {
  const ref = useRef(null);
  const cells = useRef(new Set());
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const paint = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      cv.width = r.width * 2; cv.height = r.height * 2;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, cv.height);
      g.addColorStop(0, 'rgba(232,238,244,.96)');
      g.addColorStop(1, 'rgba(200,212,226,.96)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 90; i++) {
        ctx.beginPath();
        ctx.ellipse(Math.random() * cv.width, Math.random() * cv.height,
          30 + Math.random() * 90, 12 + Math.random() * 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5a6a7a';
      ctx.font = '700 34px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('The bus broke down…', cv.width / 2, cv.height / 2);
    };
    const t = setTimeout(paint, 60);
    return () => clearTimeout(t);
  }, []);
  const wipe = (e) => {
    if (cleared) return;
    const cv = ref.current;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const ctx = cv.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x * cv.width, y * cv.height, 68, 0, Math.PI * 2);
    ctx.fill();
    cells.current.add(`${Math.floor(x * 10)},${Math.floor(y * 7)}`);
    if (cells.current.size >= 30) onClear();
  };
  return (
    <canvas
      ref={ref} className="fog-canvas" aria-label="Drag your finger to clear the fog"
      style={cleared ? { opacity: 0, pointerEvents: 'none', transition: 'opacity .8s' } : undefined}
      onPointerDown={(e) => { e.stopPropagation(); wipe(e); }}
      onPointerMove={(e) => { if (e.buttons) { e.stopPropagation(); wipe(e); } }}
    />
  );
}

export function FirstMessage() {
  const { setProgress, unlock, setHint } = useFilm();
  const [act, setAct] = useState('chat'); // chat | real | cards
  const [msgs, setMsgs] = useState([]);
  const [sent, setSent] = useState(false);
  const [typing, setTyping] = useState(false);
  const [fast, setFast] = useState(false);
  const [typed, setTyped] = useState('Hello?');
  const [card, setCard] = useState(0);
  const [cardsDone, setCardsDone] = useState(false);
  const [holiThrown, setHoliThrown] = useState(false);
  const [holiReal, setHoliReal] = useState(false);
  const [fogCleared, setFogCleared] = useState(false);
  const [fogTaps, setFogTaps] = useState(0);
  const bodyRef = useRef(null);
  const stageRef = useRef(null);
  const timers = useRef([]);
  const fastRef = useRef(false);
  const skipRef = useRef(null);

  const later = (fn, ms) => {
    const t = setTimeout(fn, fastRef.current ? Math.min(ms, 110) : ms);
    timers.current.push(t);
    return t;
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [msgs, typing]);

  const playSeq = (i) => {
    if (i >= CHAT_SEQ.length) {
      setTyped('One sketchbook ♥ and the talking never stopped…');
      later(() => {
        setAct('real'); setProgress(1, 0.45);
        popHearts(stageRef.current, 7); AudioFX.sfx('chime');
        setHint('That first chat, saved all these years');
      }, 1700);
      return;
    }
    const [kind, text] = CHAT_SEQ[i];
    const show = () => {
      setTyping(false);
      setMsgs((m) => [...m, [kind, text]]);
      AudioFX.sfx('pop');
      later(() => playSeq(i + 1), kind === 'pov' ? 1150 : 350);
    };
    if (kind === 'in' && !fastRef.current) {
      setTyping(true);
      const t = setTimeout(show, 620);
      timers.current.push(t);
      skipRef.current = () => { clearTimeout(t); show(); };
    } else {
      const t = setTimeout(show, kind === 'out' ? 430 : 300);
      timers.current.push(t);
      skipRef.current = () => { clearTimeout(t); show(); };
    }
  };

  const send = () => {
    if (sent) return;
    setSent(true);
    setProgress(1, 0.12);
    setMsgs((m) => [...m, ['out', 'Hello?']]);
    setTyped('Message sent…');
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, ['in', 'Arjun — Saturday art class']]);
      later(() => {
        setMsgs((m) => [...m, ['out', 'The sketchbook thief.']]);
        setTyped('8:17 pm, and suddenly we are talking…');
        setProgress(1, 0.3);
        setHint('The first chat is playing — tap ⏩ to hurry, or tap the chat');
        playSeq(0);
      }, 850);
    }, 950);
  };

  const advanceCard = () => {
    const sounds = ['cyclebell', 'dhol', null, 'fairbells'];
    if (sounds[card]) AudioFX.sfx(sounds[card]);
    if (card === 1 && !holiThrown) {
      setHoliThrown(true);
      AudioFX.sfx('whoosh'); navigator.vibrate?.(30);
      setHint('Caught! Running away deserved that colour');
      popHearts(stageRef.current, 5);
      setTimeout(() => setHoliReal(true), 1450);
      return;
    }
    if (card === 2 && !fogCleared) {
      if (fogTaps === 0) { setFogTaps(1); setHint('Drag to clear the fog — or tap once more'); return; }
      clearFog();
      return;
    }
    if (card < 3) {
      setCard(card + 1);
      setProgress(1, 0.55 + (card + 1) * 0.11);
    } else {
      setCardsDone(true);
      popHearts(stageRef.current, 8);
      unlock(1);
    }
  };
  const clearFog = () => {
    if (fogCleared) return;
    setFogCleared(true);
    AudioFX.sfx('chime');
    setHint('She waited; the bus never brought me');
    popHearts(stageRef.current, 4);
  };

  return (
    <>
      <SceneHead
        kicker="3 March 2020 · 8:17 pm · A “Hi” on Meera’s phone" kickerColor="#1f7a72"
        title="The First Message" titleColor="#243b36"
      />
      <div className="stage" ref={stageRef}>
        <HeartFind scene={1} />
        <AnimatePresence mode="wait">
          {act === 'chat' && (
            <motion.div key="chat" className="chat-card"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}>
              <div className="chat-head">
                <span className="avatar">A</span>
                <span><b>Arjun</b><small>Active now</small></span>
                <span className="chat-dots" aria-hidden="true">•••</span>
              </div>
              <div className="chat-body" ref={bodyRef} onClick={() => skipRef.current?.()}>
                <div className="chat-note">Saturday art class, same bus stop, never a proper hello. 8:17 pm — suddenly, his message. Reply?</div>
                <div className="msg incoming">Hi<small>3 MAR 2020 · 20:17</small></div>
                {msgs.map(([kind, text], i) =>
                  kind === 'pov' ? (
                    <motion.div key={i} className="msg pov" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{text}</motion.div>
                  ) : (
                    <motion.div key={i} className={`msg ${kind === 'in' ? 'incoming' : 'outgoing'} ${text === '👍' ? 'thumb' : ''}`}
                      initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}>
                      {text}
                    </motion.div>
                  ))}
                {typing && <div className="msg incoming typing"><i /><i /><i /></div>}
              </div>
              <div className="chat-input">
                <span className="typed">{typed}</span>
                {sent && (
                  <button type="button" className="speed-btn" aria-label="Fast-forward the chat"
                    onClick={() => { fastRef.current = true; setFast(true); skipRef.current?.(); }}>
                    {fast ? '⏩ Playing…' : '⏩ Faster'}
                  </button>
                )}
                <button type="button" className="send-btn" aria-label="Send the message" disabled={sent} onClick={send}>
                  {sent ? 'Sent ✓' : 'Send ➤'}
                </button>
              </div>
            </motion.div>
          )}
          {act === 'real' && (
            <motion.figure key="real" className="real-chat"
              initial={{ opacity: 0, rotate: -2, y: 30 }} animate={{ opacity: 1, rotate: 0, y: 0 }}
              exit={{ opacity: 0, y: -20 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}>
              <Img k="img-dea044c2fcc6db1e.jpg" alt="Screenshot of the first chat: Arjun’s “Hi” on 3 March 2020 at 8:17 pm, Meera’s “Hello?”, and the great sketchbook negotiation" />
              <figcaption>
                3 March 2020, 8:17 pm — everything began with a borrowed <b>sketchbook</b>.
                <span>The screenshot is still saved.</span>
              </figcaption>
              <button type="button" className="btn rose" onClick={() => {
                setAct('cards'); setProgress(1, 0.55); setHint('Tap the cards to revisit those days');
              }}>
                Then what happened? →
              </button>
            </motion.figure>
          )}
          {act === 'cards' && (
            <motion.div key="cards" className="polaroid-zone"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="polaroid-title">
                {cardsDone ? <>From that winter fair, we never really stopped talking.<br /><small>The windmill spun all the way home.</small></>
                  : <>Then… we kept crossing paths, and never quite spoke.<br /><small>Tap the cards to move on</small></>}
              </p>
              <div className="polaroid-stack">
                <AnimatePresence mode="wait">
                  {!cardsDone && (
                    <motion.div
                      key={card} className="polaroid" role="button" tabIndex={0}
                      style={{ '--r': ['-3deg', '2.5deg', '-2deg', '3deg'][card] }}
                      initial={{ opacity: 0, x: 60, rotate: 4 }} animate={{ opacity: 1, x: 0, rotate: 0 }}
                      exit={{ opacity: 0, x: -60, rotate: -4 }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                      onClick={advanceCard}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advanceCard(); } }}
                    >
                      {card === 0 && (<>
                        <span className="pol-art art-scene">
                          <Img k="img-b4078df0e6ab91c5.webp" className="pol-img pan" alt="Animated image: Meera outside the old bookshop, while Arjun cycles past the lane, looking back" />
                        </span>
                        <b>Outside the bookshop</b>
                        <span>I rode past the bookshop twice that day. The second time was not an accident.<br /><em>Tap to continue</em></span>
                      </>)}
                      {card === 1 && (<>
                        <span className="pol-art art-holi2">
                          <Img k="img-932b75f460283942.webp" className="pol-img" alt="Animated image: Meera at the Holi ground holding a colour ball, Arjun retreating" />
                          {holiReal && <Img k="img-91a96b3acb1cc569.jpg" className="pol-img holi-real show" alt="Photo: Meera covered in Holi colours at the college ground" />}
                          <motion.span className="holi-ball" aria-hidden="true"
                            animate={holiThrown ? { left: '74%', top: '42%', scale: [1, 1.3, 2.2], opacity: [1, 1, 0] } : { left: '15%', top: '12%' }}
                            transition={{ duration: 0.74, ease: 'easeIn' }} />
                          {holiReal && <span className="holi-tag show">The Holi photo ♥</span>}
                        </span>
                        <b>At the Holi ground</b>
                        <span>{holiThrown
                          ? <>That never happened that day… but running away deserved a little colour!<br /><em>Tap once more to continue</em></>
                          : <>She had a colour ball and perfect aim. I chose survival…<br /><em>Tap to throw the Holi ball in your hand!</em></>}</span>
                      </>)}
                      {card === 2 && (<>
                        <span className="pol-art art-cancel2">
                          <Img k="img-07446ad3f9154e87.webp" className="pol-img" style={{ objectPosition: '50% 38%' }} alt="Animated image: Meera sitting alone on the riverside steps in the fog, looking at her phone" />
                          {fogCleared && <span className="cancel-msg show"><small>Aru</small>The bus broke down…</span>}
                          <FogCanvas cleared={fogCleared} onClear={clearFog} />
                        </span>
                        <b>The riverside plan</b>
                        <span>{fogCleared
                          ? <>The fog lifts — she waited alone on the steps, my message on her phone: the bus broke down.<br /><em>Tap once more to continue</em></>
                          : <>She waited on the steps; my bus never came. The disappointment settled like fog.<br /><em>Drag your finger to clear the fog!</em></>}</span>
                      </>)}
                      {card === 3 && (<>
                        <span className="pol-art art-scene">
                          <Img k="img-1e79d177e51dc863.webp" className="pol-img" style={{ objectPosition: '50% 20%' }} alt="Animated image: Meera and Arjun under the winter-fair lights, a paper windmill between them" />
                        </span>
                        <b>The winter fair</b>
                        <span>With friends around, we finally talked face to face!<br />He won me a paper windmill. It spun all the way home.</span>
                      </>)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <p className="polaroid-count">{cardsDone ? '♥' : `${card + 1} / 4`}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/* ── 3 · Park Bench ───────────────────────────────────────────── */
const BENCH_LINES = [
  [0.15, 'me', 'Aru', 'You win every argument on chat. In person, nothing?'],
  [0.4, 'her', 'Mimi', 'And you cycled past the bookshop. Twice!'],
  [0.62, 'me', 'Aru', 'The second time was… research. For a drawing.'],
  [0.84, 'her', 'Mimi', 'Research that ran away at Holi. Such a coward!'],
];
export function ParkBench() {
  const { setProgress, unlock } = useFilm();
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const stageRef = useRef(null);
  const lines = BENCH_LINES.filter(([t]) => p > t);
  const expr = done ? 'laugh' : p > 0.55 ? 'smile' : 'shy';
  return (
    <>
      <SceneHead
        kicker="9 January 2022 · 5:10 pm · The lake park, Shantinagar" kickerColor="#2e6b34"
        title="First Time, Just Us" titleColor="#1e3d24"
        sub="Two people, one lake bench, and a sketchbook placed carefully between them."
        subColor="#33543a"
      />
      <div className="stage" id="benchStage" ref={stageRef}
        style={p > 0.6 ? { background: 'linear-gradient(180deg,#f7c98a,#f2d8a8 48%,#c9b078)', transition: 'background 1s' } : { transition: 'background 1s' }}>
        <div className="tree t1" aria-hidden="true" /><div className="tree t2" aria-hidden="true" />
        <Char who="arjun" expr={expr} style={{ left: `${1 + 27 * p}%`, bottom: '7%', width: 104 }} />
        <Char who="meera" expr={expr} style={{ right: `${1 + 27 * p}%`, bottom: '7%', width: 104 }} />
        <div className="bench" aria-hidden="true"><i /><i /><i /></div>
        <HeartFind scene={2} />
      </div>
      <label className="slider-wrap">
        <span>Close the distance · Break the Awkwardness</span>
        <input
          type="range" min="0" max="100" value={Math.round(p * 100)} aria-label="Close the distance"
          onChange={(e) => {
            const v = Number(e.target.value) / 100;
            setP(v); setProgress(2, v);
            if (v >= 0.97 && !done) {
              setDone(true);
              popHearts(stageRef.current, 7); AudioFX.sfx('chime');
              unlock(2);
            }
          }}
        />
      </label>
      <div className="dialogue-stack">
        {lines.map(([, who, name, text], i) => (
          <Bubble key={text} who={who} name={name} history={i < lines.length - 1}>{text}</Bubble>
        ))}
      </div>
      <Thought show={done}>
        The sketchbook moved, the distance shrank, and the awkwardness melted into laughter. Mimi, you were already my favourite detour.
      </Thought>
    </>
  );
}

/* ── 4 · Seen From Afar ───────────────────────────────────────── */
export function SeenFromAfar() {
  const { setProgress, unlock } = useFilm();
  const [found, setFound] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const stageRef = useRef(null);
  const aruRef = useRef(null);

  const find = () => {
    if (found) return;
    setFound(true);
    setProgress(3, 1);
    popHearts(stageRef.current, 8);
    AudioFX.sfx('chime');
    unlock(3);
  };
  const move = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setSpot({ x, y });
    if (!found) setProgress(3, 0.45);
    const aru = aruRef.current?.getBoundingClientRect();
    if (aru) {
      const cx = aru.left + aru.width / 2;
      const cy = aru.top + aru.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 100) find();
    }
  };
  return (
    <>
      <SceneHead
        kicker="A Puja evening · Dhak drums in the crowd" kickerColor="#ffb59d"
        title="Seen From Afar" titleColor="#ffe9c9"
        sub="In a Puja crowd of thousands, my eyes still find only you. Drag your finger to move the light — find me."
        subColor="#f3d9c8"
      />
      <div
        className={`stage spotlight-stage ${found ? 'found' : ''}`} ref={stageRef}
        style={{ '--sx': `${spot.x}%`, '--sy': `${spot.y}%`, touchAction: 'none' }}
        onPointerDown={move}
        onPointerMove={(e) => { if (e.buttons) move(e); }}
      >
        <div className="pandal-glow" aria-hidden="true" />
        <div className="pillar" aria-hidden="true" />
        <Char who="meera" expr={found ? 'laugh' : 'smile'} outfit="saree" style={{ left: '4%', bottom: '5%', width: 104 }} />
        <div ref={aruRef} style={{ position: 'absolute', right: '9%', bottom: '24%', width: 88 }}>
          <Char who="arjun" expr={found ? 'smile' : 'soft'} className={hinting && !found ? 'hinting' : ''}
            style={{ position: 'relative', width: '100%' }}
            label="Find Arjun in the crowd" onClick={find} />
        </div>
        <div className="crowd" aria-hidden="true" />
        <div className="spot-overlay" aria-hidden="true" />
        <HeartFind scene={3} />
      </div>
      {!found && (
        <button type="button" className="text-link light" onClick={() => setHinting(true)}>
          {hinting ? 'By the pillar — look a little higher…' : 'Can’t find him? Here’s a hint'}
        </button>
      )}
      <Thought show={found}>
        “Sometimes love is just watching her laugh in a crowd and feeling lucky.” She knew I was there.
      </Thought>
    </>
  );
}

/* ── 5 · Jealousy ─────────────────────────────────────────────── */
export function Jealousy() {
  const { setProgress, unlock } = useFilm();
  const [choice, setChoice] = useState(null);
  const [done, setDone] = useState(false);
  const stageRef = useRef(null);
  const replies = [
    'Then lend it to her. And do not message me about jhalmuri.',
    'Fine. Borrowers are your type, apparently. …What was her name again?',
  ];
  const choose = (i) => {
    if (choice !== null) return;
    setChoice(i);
    setProgress(4, 0.6);
    AudioFX.sfx('pop');
    setTimeout(() => {
      setDone(true);
      popHearts(stageRef.current, 5);
      unlock(4);
    }, 900);
  };
  return (
    <>
      <div className="rain" aria-hidden="true" />
      <SceneHead
        kicker="18 October 2021 · 11:26 am" kickerColor="#ffd98a"
        title="A Little Test" titleColor="#fff3da"
        sub="I had sketched her a hundred times and said nothing. Afraid to risk the friendship, I invented a girl from art class."
        subColor="#e8e2ff"
      />
      <div className="stage" ref={stageRef}>
        <Char who="arjun" expr={done ? 'soft' : 'smirk'} style={{ left: '5%', bottom: '16%', width: 96 }} />
        <Char who="meera" expr={choice !== null ? 'pout' : 'smile'} className={choice !== null && !done ? 'shake' : ''}
          style={{ right: '5%', bottom: '16%', width: 96 }} />
        <HeartFind scene={4} />
      </div>
      <div className="dialogue-stack">
        <Bubble who="me" name="Aru" history={choice !== null}>
          A girl from art class keeps asking to borrow my sketchbook… I might lend it.
        </Bubble>
        {choice !== null && <Bubble who="her" name="Mimi">{replies[choice]}</Bubble>}
      </div>
      <div className="choice-row">
        <button type="button" className="btn ghost choice" disabled={choice !== null} onClick={() => choose(0)}>
          “Then lend it to her.”
        </button>
        <button type="button" className="btn ghost choice" disabled={choice !== null} onClick={() => choose(1)}>
          “Fine. Borrowers are your type, apparently.”
        </button>
      </div>
      <Thought show={done}>
        That expression said everything. The sketchbook was never really the point.
      </Thought>
    </>
  );
}

/* ── 6 · Confession ───────────────────────────────────────────── */
export function Confession() {
  const { setProgress, unlock, setHint } = useFilm();
  const imgs = useImages();
  const [phase, setPhase] = useState('scratch'); // scratch | revealed | yes | photo | stamp
  const [cov, setCov] = useState(0);
  const [showFallback, setShowFallback] = useState(false);
  const canvasRef = useRef(null);
  const cells = useRef(new Set());
  const lastTap = useRef(0);
  const stageRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const paint = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      cv.width = r.width * 2; cv.height = r.height * 2;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      g.addColorStop(0, '#f7dcc0'); g.addColorStop(0.55, '#eec39a'); g.addColorStop(1, '#e0a878');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      for (let i = 0; i < 70; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * cv.width, Math.random() * cv.height, 2 + Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8a4a3a';
      ctx.font = '800 88px "Baloo 2", sans-serif';
      ctx.fillText('14.02.2022', cv.width / 2, cv.height / 2 - 10);
      ctx.font = '700 40px Nunito, sans-serif';
      ctx.fillText('5:45 pm', cv.width / 2, cv.height / 2 + 52);
      ctx.font = '600 32px Nunito, sans-serif';
      ctx.fillText('Rub to uncover this day ♥', cv.width / 2, cv.height / 2 + 108);
    };
    const t = setTimeout(paint, 80);
    const fb = setTimeout(() => setShowFallback(true), 6000);
    return () => { clearTimeout(t); clearTimeout(fb); };
  }, []);

  const reveal = () => {
    if (phase !== 'scratch') return;
    setPhase('revealed');
    setProgress(5, 0.85);
    AudioFX.sfx('chime'); navigator.vibrate?.(40);
    setHint('Now give him your answer, Mimi');
  };
  const scratch = (e) => {
    if (phase !== 'scratch') return;
    const cv = canvasRef.current;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const ctx = cv.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x * cv.width, y * cv.height, 68, 0, Math.PI * 2);
    ctx.fill();
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      cells.current.add(`${Math.floor(x * 24) + dx},${Math.floor(y * 14) + dy}`);
    }
    const c = Math.min(1, cells.current.size / (24 * 14));
    setCov(c);
    setProgress(5, Math.min(0.5, c * 0.625));
    if (c >= 0.25) setShowFallback(true);
    if (c >= 0.4) reveal();
  };
  const sayYes = () => {
    if (phase !== 'revealed') return;
    setPhase('yes');
    navigator.vibrate?.([60, 80, 60, 80, 140]);
    popHearts(stageRef.current, 12);
    AudioFX.sfx('swell');
    setTimeout(() => {
      setPhase('photo');
      setHint('That evening, exactly as it was');
      popHearts(stageRef.current, 8);
    }, 1150);
    setTimeout(() => setPhase('stamp'), 2350);
    setTimeout(() => unlock(5), 2750);
  };
  const yes = phase === 'yes' || phase === 'photo' || phase === 'stamp';

  return (
    <>
      <SceneHead
        kicker="14 February 2022 · 5:45 pm · By the lake bench" kickerColor="#a63d50"
        title="14 February" titleColor="#5c2434"
        sub="No more borrowed sketchbooks, no more hints. A rose in my hand, my heart thumping. Rub your finger over the date to uncover the moment."
        subColor="#7a3a4a"
      />
      <div className="stage" ref={stageRef}>
        <div className={`scratch-card ${phase === 'photo' || phase === 'stamp' ? 'photo-on' : ''}`}
          style={{ '--proposal-echo': imgs['img-5b499dbb917c2e94.jpg'] ? `url(${imgs['img-5b499dbb917c2e94.jpg']})` : undefined }}>
          <div className="scratch-under"><Img k="img-d99501c9aee018d7.webp" className="proposal-art" alt="Animated scene: Arjun kneeling with a rose by the lake bench, Meera smiling" />
          <Char who="arjun" expr={yes ? 'laugh' : 'serious'} outfit="black"
            style={{ left: yes ? '19%' : '7%', bottom: '4%', width: 152, transition: 'left 1s' }} />
          <Char who="meera" expr={yes ? 'laugh' : 'shy'} outfit="proposal"
            style={{ right: yes ? '19%' : '9%', bottom: '4%', width: 134, transition: 'right 1s' }} />
          </div>
          <figure className="proposal-photo">
            <Img k="img-5b499dbb917c2e94.jpg" alt="Real photo: Arjun down on one knee with a rose, Meera smiling, 14 February 2022" />
          </figure>
          {phase === 'scratch' && (
            <>
              <canvas
                ref={canvasRef} id="scratchCanvas" role="button" tabIndex={0}
                aria-label="Rub to uncover the date, or double-tap"
                style={{ touchAction: 'none' }}
                onPointerDown={(e) => {
                  const now = performance.now();
                  if (now - lastTap.current < 340) { reveal(); return; }
                  lastTap.current = now;
                  scratch(e);
                }}
                onPointerMove={(e) => { if (e.buttons) scratch(e); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } }}
              />
              <div className="scratch-ring" style={{ '--cov': `${Math.round(cov * 100)}%` }}>
                <span>{Math.round(cov * 100)}%</span>
              </div>
            </>
          )}
          {phase === 'stamp' && (
            <motion.div className="stamp on"
              initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: -9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}>
              14.02.2022 · 5:45 PM<br />OFFICIALLY US
            </motion.div>
          )}
        </div>
        <HeartFind scene={5} />
      </div>
      {phase === 'scratch' && showFallback && (
        <button type="button" className="btn rose scratch-reveal" onClick={reveal}>Reveal it ♥</button>
      )}
      {(phase === 'revealed' || yes) && (
        <motion.p className="confession flow-confession show"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          “Meera, I returned your sketchbook two years ago and somehow kept finding reasons to stay. You are not just my friend. Will you stay with me — properly, this time?”
        </motion.p>
      )}
      {phase === 'revealed' && (
        <>
          <p className="yes-prompt">Mimi, now say yes ♥</p>
          <div id="yesRow" className="choice-row">
            <button type="button" className="btn rose yes-btn" onClick={sayYes}>Yes</button>
            <button type="button" className="btn yes-btn" onClick={sayYes}>Of course, yes</button>
          </div>
        </>
      )}
      {(phase === 'photo' || phase === 'stamp') && (
        <p className="photo-caption">
          14 February 2022, 5:45 pm — down on one knee by the lake bench, a rose in my hand. And you burst out smiling.
        </p>
      )}
      <Thought show={phase === 'stamp'}>
        She said yes. The sketchbook borrower had finally been kept — two years of friendship became our story.
      </Thought>
    </>
  );
}
