import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFilm, heartsFound } from '../store/useFilm';
import { Char, HeartFind, Img, SceneHead, Thought, Bubble, popHearts } from '../components/chrome';
import { AudioFX } from '../lib/audio';
import { ART } from '../lib/images';
import { ORBS, CAM_SHOTS } from '../lib/filmData';

/* ── 7 · City Ride ────────────────────────────────────────────── */
const STOPS = [
  { at: 30, label: 'Lemonade', title: 'Stop 1 · Lemonade Stall', text: '“Two lemonades, please.” — “Extra mint in mine?” — “Already ordered it.” — “You remember everything.”', action: 'Clink the glasses', need: 1, doneText: 'Clink! That familiar lemonade-glass sound.', sfx: 'clink' },
  { at: 60, label: 'Jhalmuri', title: 'Stop 2 · Jhalmuri Cart', text: '“One more packet?” — “You still owe me from 2020.” Tap five times to finish the jhalmuri.', action: 'Eat the jhalmuri', need: 5, doneText: 'Five done! “Still as fiery as you.”', sfx: 'crunch' },
  { at: 90, label: 'Kulfi', title: 'Stop 3 · Kulfi', text: 'One kulfi, two spoons. The last bite is fought over every time — and she wins every time.', action: 'Take a bite', need: 2, doneText: 'The last bite is hers. As it should be.', sfx: 'chime' },
];
const PICKUP = [
  { btn: 'Scold him', bubble: ['her', 'Mimi', 'Twenty minutes, Aru. The bus-stop sign knows me by name now!'], hint: 'Scolded! Now hear his sorry', prog: 0.05 },
  { btn: 'Hear his sorry', bubble: ['me', 'Aru', 'Sorry, sorry! No excuses — hop on, jhalmuri is on me.'], hint: 'Jhalmuri has been offered…', prog: 0.09 },
  { btn: 'Name your price', bubble: ['her', 'Mimi', 'Jhalmuri plus kulfi. Or I am taking the bus.'], hint: 'Jhalmuri plus kulfi — deal sealed!', prog: 0.12 },
  { btn: 'Hop on the bike ♥' },
];

export function CityRide() {
  const { setProgress, unlock, setHint } = useFilm();
  const [arrived, setArrived] = useState(false);
  const [step, setStep] = useState(0);
  const [riding, setRiding] = useState(false);
  const [ride, setRide] = useState(0);
  const [stopIdx, setStopIdx] = useState(null);
  const [stopCount, setStopCount] = useState(0);
  const [doneStops, setDoneStops] = useState([]);
  const [finishedRide, setFinishedRide] = useState(false);
  const [holding, setHolding] = useState(false);
  const stageRef = useRef(null);
  const rideRef = useRef(0);
  const holdTimer = useRef(null);
  const downAt = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => { setArrived(true); AudioFX.sfx('thump'); }, 380);
    const t2 = setTimeout(() => navigator.vibrate?.(30), 1550);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []);
  useEffect(() => () => { clearInterval(holdTimer.current); AudioFX.engine(false); }, []);

  const setRideBoth = (v) => {
    rideRef.current = v;
    setRide(v);
    setProgress(6, 0.12 + (v / 100) * 0.88);
  };
  const advance = () => {
    const cur = PICKUP[step];
    if (step < 3) {
      setStep(step + 1);
      setProgress(6, cur.prog);
      setHint(cur.hint);
      AudioFX.sfx('pop');
    } else {
      setRiding(true);
      setHint('Press and hold to ride through town');
      popHearts(stageRef.current, 7);
      AudioFX.sfx('chime');
    }
  };
  const tickRide = () => {
    let v = rideRef.current + 1.15;
    const stop = STOPS.find((s, i) => !doneStops.includes(i) && rideRef.current < s.at && v >= s.at);
    if (stop) {
      v = stop.at;
      setRideBoth(v);
      setStopIdx(STOPS.indexOf(stop));
      setStopCount(0);
      AudioFX.sfx(stop.sfx);
      stopHold();
      return;
    }
    if (v >= 100) {
      v = 100;
      setRideBoth(v);
      stopHold();
      if (!finishedRide) {
        setFinishedRide(true);
        popHearts(stageRef.current, 9);
        AudioFX.sfx('chime');
        unlock(6);
      }
      return;
    }
    setRideBoth(v);
  };
  const startHold = () => {
    if (!riding || stopIdx !== null || finishedRide) return;
    downAt.current = performance.now();
    setHolding(true);
    AudioFX.engine(true);
    clearInterval(holdTimer.current);
    holdTimer.current = setInterval(tickRide, 55);
  };
  const stopHold = () => {
    clearInterval(holdTimer.current);
    setHolding(false);
    AudioFX.engine(false);
    if (riding && stopIdx === null && !finishedRide && performance.now() - downAt.current < 220) {
      setRideBoth(Math.min(100, rideRef.current + 3));
    }
  };
  const stopAction = () => {
    const stop = STOPS[stopIdx];
    AudioFX.sfx('pop');
    if (stopCount + 1 >= stop.need) {
      setStopCount(stop.need);
      popHearts(stageRef.current, 5);
    } else setStopCount(stopCount + 1);
  };
  const rideOn = () => {
    setDoneStops([...doneStops, stopIdx]);
    setStopIdx(null);
    setHint('Press and hold to ride through town');
  };
  const bubbles = PICKUP.slice(0, step).map((s) => s.bubble).filter(Boolean);

  return (
    <>
      <SceneHead
        kicker="From 2022 · Shantinagar evenings" kickerColor="#ffd98a"
        title="Every Lane Became Ours" titleColor="#fff3da"
        sub={riding
          ? 'A blue motorcycle, evening air, and nowhere in particular to be. Hold on behind him — Shantinagar will rush past.'
          : 'College More, 6 pm; she is waiting by the bus-stop sign. And me? Running late, as usual…'}
        subColor="#cfd2ff"
      />
      <div className={`stage ride-stage ${arrived ? 'arrived' : ''} ${riding ? 'riding-on' : ''}`} ref={stageRef}>
        <Img k="img-e77c332be0afecdb.webp" className="ride-bg" alt="" />
        <div className="ride-far" aria-hidden="true" style={{ transform: `translateX(${-ride * 0.22 * 4}px)` }} />
        <div className="lamps" aria-hidden="true" style={{ transform: `translateX(${-ride * 0.85 * 4}px)` }} />
        <div className="road" aria-hidden="true"><i style={{ transform: `translateX(${-ride * 2.2 * 4}px)` }} /></div>
        {!riding && (
          <>
            <Char who="meera" expr={step >= 3 ? 'laugh' : 'pout'} className="pickup-meera" />
            <div className={`pickup-bike ${arrived ? 'arrived' : ''}`} aria-hidden="true">
              <Img k={ART.bike} className="bike-img" alt="Arjun’s blue motorcycle" />
              <Char who="arjun" expr="shy" className="pickup-aru" />
            </div>
          </>
        )}
        {riding && (
          <motion.div className={`ride-bike ${holding ? 'riding' : ''}`} aria-hidden="true"
            initial={{ x: -140, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 70, damping: 16 }}>
            <Img k={ART.bikeRide} className="bike-img" alt="Arjun and Meera riding the blue motorcycle" />
          </motion.div>
        )}
        {STOPS.map((s, i) => (
          <span key={s.label} className={`stop-marker ${ride >= s.at ? 'hit' : ''}`}
            style={{ left: `${26 + i * 29}%` }}>{s.label}</span>
        ))}
        <div className="ride-progress"><i style={{ width: `${ride}%` }} /></div>
        <HeartFind scene={6} />
      </div>

      {!riding && (
        <>
          <div className="dialogue-stack">
            {bubbles.map(([who, name, text], i) => (
              <Bubble key={text} who={who} name={name} history={i < bubbles.length - 1}>{text}</Bubble>
            ))}
          </div>
          <button type="button" className="btn rose pickup-btn" onClick={advance}>
            {PICKUP[step].btn}
          </button>
        </>
      )}

      {riding && stopIdx === null && (
        <button
          type="button" className="throttle" disabled={finishedRide}
          aria-label="Press and hold to ride"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); startHold(); }}
          onPointerUp={stopHold} onPointerCancel={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold(); }}
          onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stopHold(); }}
        >
          <span className="throttle-ring"><i style={{ width: `${ride}%` }} /></span>
          <span>{finishedRide ? 'We made it ♥' : 'Press & hold · RIDE'}</span>
        </button>
      )}

      <AnimatePresence>
        {stopIdx !== null && (
          <motion.div className="stop-card"
            initial={{ opacity: 0, y: 26, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }} transition={{ type: 'spring', stiffness: 200, damping: 24 }}>
            <b>{STOPS[stopIdx].title}</b>
            <p>{stopCount >= STOPS[stopIdx].need ? STOPS[stopIdx].doneText : STOPS[stopIdx].text}</p>
            {STOPS[stopIdx].need > 1 && <span className="stop-count">{stopCount} / {STOPS[stopIdx].need}</span>}
            {stopCount >= STOPS[stopIdx].need ? (
              <button type="button" className="btn" onClick={rideOn}>Ride on →</button>
            ) : (
              <button type="button" className="btn rose" onClick={stopAction}>{STOPS[stopIdx].action}</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <Thought show={finishedRide}>
        We rarely had a destination. With her behind me, every lane in Shantinagar felt like one.
      </Thought>
    </>
  );
}

/* ── 8 · Fights ───────────────────────────────────────────────── */
export function Fights() {
  const { setProgress, unlock, setHint } = useFilm();
  const [taps, setTaps] = useState(0);
  const [cheek, setCheek] = useState(false);
  const [done, setDone] = useState(false);
  const stageRef = useRef(null);
  const lines = [
    ['her', 'Mimi', 'Don’t talk to me. Talk to your sketchbook.'],
    ['me', 'Aru', 'Okay, sorry… I should have called. Will you soften a little?'],
    ['her', 'Mimi', 'Steamed momos. Then I might think about it.'],
  ];
  const tap = () => {
    if (taps >= 3) return;
    const n = taps + 1;
    setTaps(n);
    setProgress(7, [0, 0.33, 0.67, 0.92][n]);
    AudioFX.sfx('pop');
    if (n === 3) {
      popHearts(stageRef.current, 10);
      AudioFX.sfx('swell');
      setHint('Now watch my anger-melting technique');
    }
  };
  return (
    <>
      <div className={`split-bg ${taps >= 3 ? 'merged' : ''}`} aria-hidden="true" />
      <SceneHead
        kicker="Sulking · Ego · Momos · Making up" kickerColor="#5c2434"
        title={<>We Fought,<br />We Never Left</>} titleColor="#3d2b33"
      />
      <div className="stage" ref={stageRef}>
        <Char who="arjun" expr={taps >= 3 ? 'laugh' : taps >= 2 ? 'shy' : 'serious'}
          style={{ left: taps >= 3 ? '20%' : '8%', bottom: '14%', width: 96, transition: 'left 1s' }} />
        <Char who="meera" expr={taps >= 3 ? 'laugh' : 'pout'} className={taps === 1 ? 'shake' : ''}
          style={{ right: taps >= 3 ? '20%' : '8%', bottom: '14%', width: 96, transition: 'right 1s' }} />
        <HeartFind scene={7} />
      </div>
      <button type="button" className="btn rose patch-btn" disabled={taps >= 3} onClick={tap}>
        {taps >= 3 ? 'Made up ♥' : `Let him make up · ${taps} / 3`}
      </button>
      <div className="dialogue-stack">
        {lines.slice(0, taps).map(([who, name, text], i) => (
          <Bubble key={text} who={who} name={name} history={i < taps - 1}>{text}</Bubble>
        ))}
      </div>
      {taps >= 3 && (
        <div className="beat-zone fight-beats">
          <motion.button type="button" className="beat-card wide"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              if (cheek) return;
              setCheek(true);
              setProgress(7, 0.96);
              AudioFX.sfx('pop'); navigator.vibrate?.(25);
              popHearts(stageRef.current, 6);
              setTimeout(() => {
                setDone(true);
                AudioFX.sfx('chime');
                popHearts(stageRef.current, 10);
                unlock(7);
              }, 750);
            }}>
            <Img k="img-f2e80d07692d62f9.webp" alt="Arjun squeezing Meera’s cheeks, both laughing" />
            <b>My anger-melting technique</b>
            <span className="beat-line">
              {cheek ? '“Aru! …Fine. The anger is gone.”'
                : <>The moment Aru squeezes those cheeks, the anger melts. <em>Tap to melt the anger!</em></>}
            </span>
          </motion.button>
          {done && (
            <motion.div className="beat-card wide forehead-card"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
              <Img k="img-39f06d2aab6091f0.webp" alt="Arjun kissing Meera’s forehead" />
              <span className="forehead-line">After a thousand small storms, we will still choose each other.</span>
            </motion.div>
          )}
        </div>
      )}
      <Thought show={done}>
        Our friends used to laugh — “Your fights just mean momos again tomorrow.” They were right. And Mimi? The moment the anger melts, that smile is back.
      </Thought>
    </>
  );
}

/* ── 9 · Sulk Call ────────────────────────────────────────────── */
export function SulkCall() {
  const { setProgress, unlock, setHint } = useFilm();
  const [state, setState] = useState('idle'); // idle|dialing|talking|ended
  const [status, setStatus] = useState('You’re angry, and yet…');
  const [rag, setRag] = useState(88);
  const [log, setLog] = useState([]);
  const [choices, setChoices] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [beats, setBeats] = useState({ teasing: false, tongue: false, vcall: false });
  const [vline, setVline] = useState(0);
  const stageRef = useRef(null);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => { timers.current.forEach(clearTimeout); AudioFX.duck(false); }, []);
  useEffect(() => {
    if (state !== 'talking') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const add = (who, text) => setLog((l) => [...l, [who, text]]);
  const dial = () => {
    timers.current.forEach(clearTimeout);
    setLog([]); setChoices(false); setSeconds(0); setRag(88);
    setState('dialing');
    setStatus('Calling… ringing');
    setHint('Ringing… let Aru pick up');
    setProgress(8, 0.12);
    AudioFX.sfx('ringback');
    later(() => AudioFX.sfx('ringback'), 2200);
    later(() => {
      setState('talking');
      setStatus('Aru picked up · on the call');
      AudioFX.sfx('connect');
      AudioFX.duck(true);
      navigator.vibrate?.(35);
      setProgress(8, 0.25);
      later(() => add('her', 'Hello.'), 700);
      later(() => add('me', 'Hello…'), 1750);
      later(() => {
        add('her', 'So. Dinner. Done or not?');
        setChoices(true);
        setHint('What will Aru say — yes, or no?');
      }, 2850);
    }, 4350);
  };
  const answer = (yes) => {
    if (!choices) return;
    setChoices(false);
    add('me', yes ? 'Yes' : 'No');
    setProgress(8, 0.5);
    let t = 1100;
    if (yes) {
      later(() => { add('her', 'Good. That is all I called to check.'); setRag(44); }, t);
    } else {
      later(() => { add('her', 'Then eat first.'); setRag(66); }, t); t += 1150;
      later(() => add('me', 'Mm. I will.'), t); t += 1150;
      later(() => { add('her', 'I mean it — eat, then sulk.'); setRag(40); }, t);
    }
    t += 1200;
    later(() => add('me', 'Hmm.'), t); t += 1200;
    later(() => { add('her', 'Fine. Hanging up now.'); setRag(22); }, t); t += 1250;
    later(() => {
      setState('ended');
      setStatus('Call ended');
      AudioFX.sfx('endcall');
      AudioFX.duck(false);
      popHearts(stageRef.current, 7);
      setProgress(8, 0.93);
      setHint('Call over — now the teasing album');
    }, t);
  };
  const beat = (key) => {
    if (beats[key]) return;
    const next = { ...beats, [key]: true };
    setBeats(next);
    popHearts(stageRef.current, 4);
    const done = Object.values(next).filter(Boolean).length;
    setProgress(8, 0.93 + done * 0.02);
    if (done === 3) {
      popHearts(stageRef.current, 8);
      AudioFX.sfx('chime');
      unlock(8);
    } else setHint(`${3 - done} more in the teasing album`);
  };
  const vlines = [
    'Video-call mischief — the filter turned us both into chipmunks!',
    'Shake all you like — the filter stays, and so does the laugh.',
    '“Shake your head to return to normal” — normal was never the plan!',
    'Chipmunk cheeks, and still the best call of the day.',
  ];
  const mm = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <>
      <SceneHead
        kicker="An evening of sulking · You are angry" kickerColor="#ffd98a"
        title="Angry — Yet You Called" titleColor="#fff3da"
        sub="Two days of silence over a missed bus-stop hello. And still, that evening, you picked up the phone — to call Aru."
        subColor="#f3d9c8"
      />
      <div className="stage rag-stage" ref={stageRef}>
        <div className={`call-card ${state === 'ended' ? 'ended' : ''}`}>
          <div className="call-head">
            <Char who="arjun" expr={state === 'ended' ? 'laugh' : state === 'talking' ? 'soft' : 'shy'}
              className="call-char" style={{ width: 64 }} />
            <span className="call-who"><b>Aru</b><small>{status}</small></span>
            {state === 'talking' && <span className="call-timer">{mm}</span>}
          </div>
          <div className="rage-meter" aria-label="Anger melting into care">
            <span>Anger</span>
            <div className="rage-track">
              <i style={{ width: `${rag}%` }} />
              <b style={{ left: `${rag}%` }}>♥</b>
            </div>
            <span>Care</span>
          </div>
          <div className="call-log">
            {log.map(([who, text], i) => (
              <Bubble key={i} who={who} name={who === 'her' ? 'Mimi' : 'Aru'}
                history={i < log.length - 1}>
                {text}
              </Bubble>
            ))}
          </div>
          {state === 'idle' && (
            <button type="button" className="btn teal call-dial" onClick={dial}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" /></svg>
              Call Aru
            </button>
          )}
          {choices && (
            <div className="call-choices">
              <button type="button" className="btn teal" onClick={() => answer(true)}>Yes</button>
              <button type="button" className="btn rose" onClick={() => answer(false)}>No</button>
            </div>
          )}
          {state === 'ended' && (
            <button type="button" className="text-link light call-replay" onClick={dial}>↺ Call again</button>
          )}
        </div>
        <HeartFind scene={8} />
      </div>
      <Thought show={state === 'ended'}>
        There was anger, and no talking — but dinner was dinner, and you had to know.
      </Thought>
      {state === 'ended' && (
        <div className="beat-zone">
          <p className="beat-title">The Teasing Album<br /><small>Tap the cards, then watch the video call</small></p>
          <div className="beat-row">
            <button type="button" className={`beat-card ${beats.teasing ? 'seen' : ''}`} onClick={() => beat('teasing')}>
              <Img k="img-070c63f0724a8aeb.webp" alt="Teasing pout selfie of Arjun and Meera" />
              <b>Teasing</b>
              {beats.teasing && <span className="beat-line">“Aru, stop copying my pout.” “It looks better on me.” “It does not.”</span>}
            </button>
            <button type="button" className={`beat-card ${beats.tongue ? 'seen' : ''}`} onClick={() => beat('tongue')}>
              <Img k="img-a23c98f179332a9d.webp" alt="Meera tongue-out under pandal lights, Arjun beside her" />
              <b>Champion Teaser</b>
              {beats.tongue && <span className="beat-line">That tongue-out grin — staying mad at Mimi should be illegal.</span>}
            </button>
          </div>
          <div className="vcall-card">
            <div className="vcall-head">
              <span className="vcall-dot" /> Video call · Mimi <span className="vcall-time">10:58 PM</span>
            </div>
            <motion.div animate={vline ? { rotate: [0, -3, 3, -2, 0] } : {}} key={vline} transition={{ duration: 0.5 }}>
              <Img k="img-af8c44a5677a9992.webp" alt="Video call with a fat-cheek filter, both laughing" />
            </motion.div>
            <p className="vcall-line">{vlines[vline]}</p>
            <button type="button" className="btn teal" onClick={() => {
              setVline(Math.min(3, vline + 1));
              AudioFX.sfx('pop'); navigator.vibrate?.(30);
              beat('vcall');
            }}>
              Shake your head
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ── 10 · Building a Life ─────────────────────────────────────── */
const MILESTONES = [
  [0, 'Night classes and freelance sketches', 'When the hostel slept, my desk lamp stayed on. And one message from her — “Draw your way home.”'],
  [38, 'The first big break', 'An interview, a long wait, a thumping heart. She heard the news before anyone else.'],
  [75, 'A desk of my own', 'A steady design job, my own earnings, a train ticket home every month. The waiting started to pay off.'],
  [100, 'Steady, ready, together', '“Now?” — “Now.” Years of bus rides and late calls had turned into confidence.'],
];
export function Career() {
  const { setProgress, unlock } = useFilm();
  const [v, setV] = useState(0);
  const [done, setDone] = useState(false);
  const stageRef = useRef(null);
  const timer = useRef(null);
  const vRef = useRef(0);
  const downAt = useRef(0);
  const milestone = [...MILESTONES].reverse().find(([t]) => v >= t);
  const setBoth = (nv) => {
    vRef.current = nv; setV(nv); setProgress(9, nv / 100);
    if (nv >= 100 && !done) {
      setDone(true);
      popHearts(stageRef.current, 9);
      AudioFX.sfx('chime');
      unlock(9);
    }
  };
  const start = () => {
    if (done) return;
    downAt.current = performance.now();
    clearInterval(timer.current);
    timer.current = setInterval(() => setBoth(Math.min(100, vRef.current + 1.5)), 55);
  };
  const stop = () => {
    clearInterval(timer.current);
    if (!done && performance.now() - downAt.current < 220) setBoth(Math.min(100, vRef.current + 6));
  };
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <>
      <SceneHead
        kicker="Time · Distance · Waiting" kickerColor="#ffd98a"
        title={<>Building a Life<br />Worth Coming Home To</>} titleColor="#fff3da"
        sub="A design course in the city, a long bus ride between us, and a promise to make the waiting worth it."
        subColor="#e8e2ff"
      />
      <div className={`stage career-stage ${v >= 75 ? 'morning' : ''}`} ref={stageRef}>
        <div className="career-window" aria-hidden="true">
          <span className="moon" /><span className="sunrise" />
        </div>
        <div className="desk" aria-hidden="true"><span className="laptop" /><span className="mug" /></div>
        <Char who="arjun" expr={done ? 'smile' : 'serious'} outfit="shirt"
          style={{ left: '12%', bottom: '10%', width: 92 }} />
        <Char who="meera" expr={done ? 'laugh' : 'soft'}
          style={{ right: '10%', bottom: '10%', width: 92, opacity: v >= 60 ? 1 : 0, transition: 'opacity 1s' }} />
        <div className="career-progress"><i style={{ width: `${v}%` }} /></div>
        <HeartFind scene={9} />
      </div>
      <button
        type="button" className="throttle career-btn" disabled={done}
        aria-label="Press and hold to move time forward"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); start(); }}
        onPointerUp={stop} onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(); }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(); }}
      >
        <span className="throttle-ring"><i style={{ width: `${v}%` }} /></span>
        <span>{done ? 'We made it ♥' : 'Press & hold · Move time forward'}</span>
      </button>
      <AnimatePresence mode="wait">
        <motion.div key={milestone[1]} className="milestone flow-card"
          initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }} transition={{ type: 'spring', stiffness: 220, damping: 26 }}>
          <b>{milestone[1]}</b>
          <p>{milestone[2]}</p>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

/* ── 11 · Personal Cameraman ──────────────────────────────────── */
export function Cameraman() {
  const { setProgress, unlock, setHint } = useFilm();
  const [shot, setShot] = useState(0);
  const [taken, setTaken] = useState(false);
  const [flash, setFlash] = useState(0);
  const [done, setDone] = useState(false);
  const stageRef = useRef(null);
  const cur = CAM_SHOTS[shot];
  const shoot = () => {
    if (taken) return;
    setFlash((f) => f + 1);
    AudioFX.sfx('shutter'); navigator.vibrate?.(25);
    setTimeout(() => {
      setTaken(true);
      setProgress(10, ((shot + 1) / 3) * 0.92);
      popHearts(stageRef.current, 5);
      if (shot < 2) setHint('How did that frame turn out? Next shot');
      else setTimeout(() => {
        setDone(true);
        popHearts(stageRef.current, 10);
        AudioFX.sfx('chime');
        unlock(10);
      }, 650);
    }, 240);
  };
  const nextShot = () => { setShot(shot + 1); setTaken(false); AudioFX.sfx('pop'); };
  return (
    <>
      <SceneHead
        kicker="Me behind the camera, you in the frame" kickerColor="#ffd98a"
        title="Personal Cameraman" titleColor="#fff3da"
        sub="Three favourite frames of Mimi, shot by her personal cameraman. Try the shutter."
        subColor="#f3d9c8"
      />
      <div className="stage cam-stage" ref={stageRef}>
        <AnimatePresence mode="wait">
          <motion.div key={`${shot}-${taken}`} className="cam-frame"
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            <Img
              k={taken ? cur.photo : cur.shoot}
              className={taken ? 'cam-photo' : 'cam-shoot'}
              style={taken && cur.photoPos ? { objectPosition: cur.photoPos } : undefined}
              alt={taken ? cur.photoAlt : cur.shootAlt}
            />
          </motion.div>
        </AnimatePresence>
        <div className={`viewfinder ${taken ? 'off' : ''}`} aria-hidden="true">
          <span className="vf-corner tl" /><span className="vf-corner tr" />
          <span className="vf-corner bl" /><span className="vf-corner br" />
          <span className="vf-focus" />
          <span className="vf-rec">● SHOOT</span>
          <span className="vf-count">Shot {shot + 1} / 3</span>
        </div>
        {flash > 0 && <motion.div key={flash} className="cam-flash"
          initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />}
        {taken && shot < 2 && (
          <button type="button" aria-label="Next shot" onClick={nextShot}
            style={{ position: 'absolute', inset: 0, background: 'transparent', border: 'none', zIndex: 5 }} />
        )}
        <HeartFind scene={10} />
      </div>
      <p className="cam-caption">{taken ? cur.post : cur.pre}</p>
      <div className="cam-controls">
        {!taken && (
          <button type="button" className="shutter-btn" aria-label="Press the shutter" onClick={shoot} />
        )}
        {taken && shot < 2 && (
          <button type="button" className="btn cam-next" onClick={nextShot}>Next shot →</button>
        )}
      </div>
      <Thought show={done}>
        Whosever hands hold the camera, Mimi is always in the frame.
      </Thought>
    </>
  );
}

/* ── 12 · Finale ──────────────────────────────────────────────── */
function useCountUp(target, run) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1500);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return v;
}

function StarPage() {
  const canvasRef = useRef(null);
  const trail = useRef([]);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(300, r.width * 2);
    cv.height = Math.max(200, r.height * 2);
    const ctx = cv.getContext('2d');
    const W = cv.width; const H = cv.height;
    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const stars = Array.from({ length: 80 }, () => [rnd() * W, rnd() * H, 1 + rnd() * 2.4]);
    const letter = (pts) => pts.map(([x, y]) => [x * W, y * H]);
    const A = letter([[0.08, 0.78], [0.17, 0.22], [0.26, 0.78], [0.125, 0.55], [0.215, 0.55]]);
    const M = letter([[0.74, 0.78], [0.74, 0.22], [0.83, 0.52], [0.92, 0.22], [0.92, 0.78]]);
    const heart = [];
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      heart.push([W * 0.5 + x * W * 0.011, H * 0.52 - y * H * 0.02]);
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf; const t0 = performance.now();
    const drawPath = (pts, upto, color) => {
      if (upto <= 0) return;
      ctx.strokeStyle = color; ctx.lineWidth = 3;
      ctx.shadowColor = color; ctx.shadowBlur = 14;
      ctx.beginPath();
      const n = Math.max(2, Math.floor(pts.length * upto));
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      ctx.fillStyle = '#fff8ec';
      pts.forEach(([x, y], i) => {
        if (i < n) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
      });
      ctx.shadowBlur = 0;
    };
    const frame = (now) => {
      const p = reduced ? 1 : Math.min(1, (now - t0) / 2600);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,248,236,.85)';
      stars.forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); });
      drawPath(A, Math.min(1, p / 0.36), '#ffd98a');
      drawPath(heart, Math.max(0, Math.min(1, (p - 0.3) / 0.42)), '#ff8fab');
      drawPath(M, Math.max(0, Math.min(1, (p - 0.66) / 0.34)), '#ffd98a');
      const nowMs = performance.now();
      trail.current = trail.current.filter((pt) => nowMs - pt.t < 1700);
      trail.current.forEach((pt) => {
        ctx.fillStyle = `rgba(255,143,171,${1 - (nowMs - pt.t) / 1700})`;
        ctx.font = '26px sans-serif';
        ctx.fillText('♥', pt.x, pt.y);
      });
      if (p < 1 || trail.current.length) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [replay]);
  return (
    <div className="thirteenth">
      <p className="thirteenth-kicker">Secret prize · 12/12 hearts</p>
      <h3>The 13th Page</h3>
      <canvas
        ref={canvasRef} className="star-canvas" style={{ touchAction: 'none' }}
        aria-label="A and M joined by a heart of stars. Drag to draw a heart of light."
        onPointerMove={(e) => {
          if (!e.buttons) return;
          const r = e.currentTarget.getBoundingClientRect();
          trail.current.push({
            x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
            y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
            t: performance.now(),
          });
          if (trail.current.length > 140) trail.current.shift();
          setReplay((v) => v); // keep canvas animating via rAF loop restart below
        }}
      />
      <p className="thirteenth-text">
        This page is still blank. Because the next story has not been written yet — we will write it together.
      </p>
      <p className="thirteenth-hint">Drag your finger to draw a heart of light across the stars</p>
      <button type="button" className="btn ghost thirteenth-replay"
        onClick={() => { AudioFX.sfx('chime'); setReplay(replay + 1); }}>
        Join the stars again
      </button>
      <p className="thirteenth-seal">✦ We will open this page again on 14 February 2032. ✦</p>
    </div>
  );
}

export function Finale() {
  const hearts = useFilm((s) => s.hearts);
  const [orb, setOrb] = useState(null);
  const [opened, setOpened] = useState([]);
  const [letter, setLetter] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [reply, setReply] = useState('Aru, I watched the film…');
  const [status, setStatus] = useState('');
  const stageRef = useRef(null);
  const found = heartsFound(hearts);
  const daysHi = useMemo(() => Math.floor((Date.now() - new Date('2020-03-03T20:17:00')) / 86400000), []);
  const daysYes = useMemo(() => Math.floor((Date.now() - new Date('2022-02-14T17:45:00')) / 86400000), []);
  const cHi = useCountUp(daysHi, true);
  const cYes = useCountUp(daysYes, true);
  const bokeh = useMemo(
    () => Array.from({ length: 20 }, (_, i) => ({
      left: `${(i * 47) % 96}%`, top: `${(i * 31) % 88}%`,
      size: 14 + ((i * 13) % 46), delay: `${(i % 7) * 0.7}s`,
    })), []);

  const copyReply = async () => {
    if (!reply.trim()) { setStatus('Write something first.'); return; }
    try {
      await navigator.clipboard.writeText(reply);
      setStatus('Copied — now send it to Aru');
    } catch { setStatus('Select the text, copy it, and send it to Aru.'); }
  };
  const sendReply = async () => {
    if (!reply.trim()) { setStatus('Write something first.'); return; }
    if (navigator.share) {
      try {
        await navigator.share({ text: reply });
        setStatus('Sent ♥ Now wait for Aru’s reply.');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') {
          setStatus('Not sent — try again whenever you like, or copy it instead.');
          return;
        }
      }
    }
    copyReply();
  };

  return (
    <>
      <div className="stars" aria-hidden="true" />
      <div className="bokeh" aria-hidden="true">
        {bokeh.map((b, i) => (
          <i key={i} style={{ left: b.left, top: b.top, width: b.size, height: b.size, animationDelay: b.delay }} />
        ))}
      </div>
      <SceneHead
        kicker="14 February 2027 · The Library Terrace" kickerColor="#ffd98a"
        title={<>Happy 5th Anniversary,<br />Mimi</>} titleColor="#fff3da"
      />
      <div className="stage finale-stage" ref={stageRef}>
        <Img k="img-bec051aae2fb1fc5.jpg" className="anime-poster" alt="Arjun and Meera on the night bridge" />
        <div className="rooftop finale-roof" aria-hidden="true" />
        <Char who="arjun" expr="smile" className="bob" style={{ left: '16%', bottom: '6%', width: 88 }} />
        <Char who="meera" expr="laugh" className="bob" style={{ right: '16%', bottom: '6%', width: 88, animationDelay: '.6s' }} />
        <div className="orbs">
          {ORBS.map((o, i) => (
            <motion.button
              key={o.label} type="button"
              className={`orb ${opened.includes(i) ? 'opened' : ''}`}
              style={{ left: `${o.xy[0]}%`, top: `${o.xy[1]}%`, animationDelay: `${i * 0.45}s` }}
              aria-label={`Memory: ${o.label}`}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setOrb(o);
                if (!opened.includes(i)) setOpened([...opened, i]);
                AudioFX.sfx('sparkle');
              }}
            >
              <Img k={o.img} alt="" style={o.pos ? { objectPosition: o.pos } : undefined} />
              <span>{o.label}</span>
            </motion.button>
          ))}
        </div>
        <HeartFind scene={11} />
      </div>

      <div className="day-counters">
        <div className="day-card">
          <b>{cHi.toLocaleString('en-IN')}</b>
          <span>days since that first Hi<br />3 March 2020</span>
        </div>
        <div className="day-card">
          <b>{cYes.toLocaleString('en-IN')}</b>
          <span>days since that “yes”<br />14 February 2022</span>
        </div>
      </div>
      <p className="hearts-found">
        {found >= 12
          ? '♥ 12/12 — every heart found, Mimi! The secret page is open ↓'
          : `Find the hidden hearts to unlock a secret (${found}/12)`}
      </p>

      {!letter && (
        <button type="button" className="btn letter-open" onClick={() => {
          setLetter(true);
          AudioFX.sfx('chime'); AudioFX.sfx('swell');
          setTimeout(() => popHearts(stageRef.current, 12), 2100);
        }}>
          Open the letter
        </button>
      )}
      {letter && (
        <motion.div className="letter show" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}>
          {[
            'Dear Mimi,',
            'It began on 3 March 2020, at 8:17 pm, with a sketchbook I had borrowed for one day and kept for a month. Then the bookshop lane, the Holi ground, a foggy riverside wait, a paper windmill — and on 14 February 2022, down on one knee by the lake bench, a rose in my hand — your smiling “yes”.',
            'Today, five years. Every lane in Shantinagar, every bus-stop wait, every shared jhalmuri knows our story. I will not promise there will be no sulks — melting yours is my job, and honestly my favourite one. I promise this: I will always come back, call first, and make up, every single time.',
            'I have known you for seven years and loved you for five, Mimi. The rest of the sketchbook… is ours to fill.',
          ].map((p, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.35 }}>{p}</motion.p>
          ))}
          <motion.p className="closing-line" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + 4 * 0.35 }}>
            Mimi, from a borrowed sketchbook to this terrace — every day, I would borrow my way back to you. Happy 5 years. — Your Aru
          </motion.p>
        </motion.div>
      )}

      {found >= 12 && <StarPage />}

      {letter && (
        <>
          <div className="reply-zone">
            <button type="button" className="btn rose reply-open" aria-expanded={replyOpen}
              onClick={() => setReplyOpen(!replyOpen)}>
              My reply
            </button>
            {replyOpen && (
              <motion.div className="reply-box show" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <label htmlFor="replyText">Want to say something to Aru?</label>
                <textarea id="replyText" rows={4} maxLength={1000} value={reply}
                  onChange={(e) => setReply(e.target.value)} />
                <p className="reply-note">
                  When you send it, your phone’s share options will open — choose from there and send it to Aru yourself.
                </p>
                <div className="reply-actions">
                  <button type="button" className="btn" onClick={sendReply}>Send</button>
                  <button type="button" className="btn ghost" onClick={copyReply}>Copy</button>
                </div>
                <p className="reply-status" aria-live="polite">{status}</p>
              </motion.div>
            )}
          </div>
          <button type="button" className="btn ghost replay" onClick={() => window.location.reload()}>
            ↺ Watch again from the start
          </button>
        </>
      )}

      <AnimatePresence>
        {orb && (
          <motion.div className="modal show" role="dialog" aria-modal="true" aria-label={orb.title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOrb(null)}>
            <motion.div className="modal-card"
              initial={{ y: 50, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 26 }}
              onClick={(e) => e.stopPropagation()}>
              <Img k={orb.img} className="modal-art" alt={orb.title}
                style={orb.pos ? { objectPosition: orb.pos } : undefined} />
              <h3>{orb.title}</h3>
              <p>{orb.text}</p>
              <button type="button" className="btn" onClick={() => setOrb(null)}>Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
