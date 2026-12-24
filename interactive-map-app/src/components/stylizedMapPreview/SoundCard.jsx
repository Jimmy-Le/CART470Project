import { useEffect, useRef, useState } from "react";
import Soundscape from "./soundscape.js";
import { hush } from "../siteSound.js";

// "Sounds of the island" (Dec 18): the island's recordings, as specimen tags
// hanging on strings from a rod, to be heard together like a small symphony
// of the island (soundscape.js).
// - "Écouter l'île", the large plaque, brings the voices in one after the
//   other (each tag swings as its voice joins); pressed again, they fade out.
// - Before that, a tap on a tag lets that voice be heard alone.
// - While listening, a tap silences a voice (its tag goes pale, its string
//   slack) or brings it back, heard at once.
// - Pulling a tag down lengthens its string and makes it louder; pushing it
//   up makes it softer.
// - Each tag sways with its own sound and draws its waveform in ink; a voice
//   heard now and then shows, in a small dial, the wait for its next call.
// Keyboard: Enter or Space acts like a tap, ↑ / ↓ change the volume.
// Earlier on Dec 18: the voices started by themselves when the island
// opened, a tap only silenced a voice, and the only control was a small
// "Tout couper" link.

const MIN_STRING = 10; // px, softest
const MAX_STRING = 62; // px, loudest
const MIN_VOLUME = 0.08;

const stringFor = (volume) =>
  MIN_STRING + ((Math.max(MIN_VOLUME, volume) - MIN_VOLUME) / (1 - MIN_VOLUME)) * (MAX_STRING - MIN_STRING);
const volumeFor = (string) =>
  MIN_VOLUME + ((string - MIN_STRING) / (MAX_STRING - MIN_STRING)) * (1 - MIN_VOLUME);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function SoundCard({ sounds, labels, closing }) {
  const [state, setState] = useState(() =>
    Object.fromEntries(
      sounds.map((sound, index) => [
        sound.key,
        { on: true, string: stringFor(sound.volume), tilt: [-3, 2.5, -1.5, 3.5, -2.5, 1.5][index % 6] },
      ]),
    ),
  );
  const [mode, setMode] = useState("idle"); // idle | playing | audition
  const [solo, setSolo] = useState(null);
  const [heard, setHeard] = useState(false); // listened at least once
  const [statuses, setStatuses] = useState({}); // key -> loading | ready | failed
  const engineRef = useRef(null);
  // The map's own waves rest while the island is heard (Dec 22).
  useEffect(() => {
    if (mode === "idle") return undefined;
    hush("island", true);
    return () => hush("island", false);
  }, [mode]);
  const hangRefs = useRef(new Map());
  const tagRefs = useRef(new Map());
  const waveRefs = useRef(new Map());
  const motion = useRef(new Map()); // key -> { angle, speed }
  const timers = useRef(new Set());
  const drag = useRef(null);

  // The voices load as soon as the island opens, so they are ready to play.
  useEffect(() => {
    const engine = new Soundscape(sounds.map((sound) => ({ ...sound })));
    engine.onChange = () => {
      // An audition ended by itself.
      if (engine.mode === "idle") {
        setMode((current) => (current === "audition" ? "idle" : current));
        setSolo(null);
      }
      setStatuses(Object.fromEntries(sounds.map((sound) => [sound.key, engine.status(sound.key)])));
    };
    engineRef.current = engine;
    const pending = timers.current;
    return () => {
      for (const timer of pending) clearTimeout(timer);
      engine.close();
    };
    // Built once per island (the card is keyed by island).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The folio is closing: fade out with it.
  useEffect(() => {
    if (closing) engineRef.current?.close();
  }, [closing]);

  // Every frame: each tag sways with its sound, draws its waveform, and an
  // occasional voice shows the wait for its next call.
  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let frame;
    const begin = performance.now();
    function draw(now) {
      const engine = engineRef.current;
      const t = (now - begin) / 1000;
      sounds.forEach((sound, index) => {
        const level = engine && mode !== "idle" ? engine.level(sound.key) : 0;
        const tag = state[sound.key];
        const hang = hangRefs.current.get(sound.key);
        if (hang && !still) {
          const m = motion.current.get(sound.key) ?? { angle: 0, speed: 0 };
          const pull = level * 7 * Math.sin(t * 2.3 + index * 1.7);
          m.speed += (pull - m.angle) * 0.05 - m.speed * 0.07;
          m.angle += m.speed;
          motion.current.set(sound.key, m);
          hang.style.transform = `rotate(${(tag?.tilt ?? 0) + m.angle}deg)`;
        }
        const element = tagRefs.current.get(sound.key);
        if (element) {
          const wait = engine?.waiting(sound.key);
          element.style.setProperty("--wait", wait == null ? "0" : wait.toFixed(3));
          element.toggleAttribute("data-sounding", level > 0.02);
        }
        const canvas = waveRefs.current.get(sound.key);
        if (canvas) drawWave(canvas, level > 0.002 ? engine.waveform(sound.key) : null);
      });
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [sounds, state, mode]);

  function later(ms, run) {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      run();
    }, ms);
    timers.current.add(timer);
  }
  function update(key, patch) {
    setState((all) => ({ ...all, [key]: { ...all[key], ...patch } }));
  }
  function nudge(key, speed) {
    const m = motion.current.get(key) ?? { angle: 0, speed: 0 };
    m.speed += speed;
    motion.current.set(key, m);
  }

  // The plaque: all the voices, joining one by one; or they all rest.
  async function playAll() {
    const engine = engineRef.current;
    if (!engine) return;
    if (mode === "playing") {
      engine.stop();
      setMode("idle");
      return;
    }
    const entries = await engine.play();
    if (!entries) return;
    setMode("playing");
    setSolo(null);
    setHeard(true);
    for (const [key, delay] of Object.entries(entries)) {
      later(delay * 1000, () => nudge(key, 3.2));
    }
  }

  // A tap on a tag.
  async function tap(key) {
    const engine = engineRef.current;
    if (!engine) return;
    if (mode === "playing") {
      const on = !state[key].on;
      update(key, { on });
      engine.setOn(key, on);
      nudge(key, on ? 2.6 : -1.6);
      return;
    }
    // Not listening yet: hear this voice alone (a second tap stops it).
    if (mode === "audition" && solo === key) {
      engine.stop();
      setMode("idle");
      setSolo(null);
      return;
    }
    if (statuses[key] !== "ready") return;
    const length = await engine.audition(key);
    if (!length) return;
    setMode("audition");
    setSolo(key);
    nudge(key, 2.6);
  }

  function setString(key, string) {
    update(key, { string });
    engineRef.current?.setVolume(key, volumeFor(string));
  }

  function onPointerDown(event, key) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { key, y: event.clientY, x: event.clientX, string: state[key].string, moved: false };
  }
  function onPointerMove(event, key) {
    const d = drag.current;
    if (!d || d.key !== key) return;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.abs(dy) < 5) return;
    d.moved = true;
    setString(key, clamp(d.string + dy, MIN_STRING, MAX_STRING));
    // A pulled tag leans the way the hand goes.
    const m = motion.current.get(key) ?? { angle: 0, speed: 0 };
    m.angle = clamp((event.clientX - d.x) / 6, -12, 12);
    m.speed = 0;
    motion.current.set(key, m);
  }
  function onPointerUp(event, key) {
    const d = drag.current;
    drag.current = null;
    if (!d || d.key !== key) return;
    if (!d.moved) tap(key);
  }
  function onKeyDown(event, key) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 6 : -6;
      setString(key, clamp(state[key].string + step, MIN_STRING, MAX_STRING));
      nudge(key, step > 0 ? 1 : -1);
    }
  }

  const voices = sounds.filter((sound) => state[sound.key].on).length;
  const hint =
    mode === "playing" ? labels.soundsHintPlaying : mode === "audition" ? labels.soundsHintSolo : labels.soundsHint;

  return (
    <section className="smp-sounds" aria-labelledby="smp-sounds-title" data-mode={mode}>
      <h3 id="smp-sounds-title" className="smp-sounds-title">{labels.sounds}</h3>

      <button
        type="button"
        className="smp-sounds-play"
        aria-pressed={mode === "playing"}
        data-invite={(!heard && mode !== "playing") || undefined}
        onClick={playAll}
      >
        <span className="smp-sounds-play-mark" aria-hidden="true">
          {mode === "playing" ? (
            <span className="smp-sounds-bars">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <svg viewBox="0 0 24 24">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          )}
        </span>
        <span className="smp-sounds-play-text">
          <b>{mode === "playing" ? labels.listening : labels.listen}</b>
          <small>
            {mode === "playing"
              ? labels.stop
              : `${sounds.length} ${sounds.length > 1 ? labels.voices : labels.voice}`}
          </small>
        </span>
      </button>

      <p className="smp-sounds-hint" aria-live="polite">{hint}</p>

      <ul className="smp-sounds-rail">
        {sounds.map((sound) => {
          const tag = state[sound.key];
          const percent = Math.round(volumeFor(tag.string) * 100);
          const status = statuses[sound.key] ?? "loading";
          const isSolo = mode === "audition" && solo === sound.key;
          const action =
            mode === "playing" ? (tag.on ? labels.tapSilence : labels.tapBack) : isSolo ? labels.stop : labels.tapSolo;
          return (
            <li
              key={sound.key}
              className="smp-sound"
              data-on={tag.on || undefined}
              data-kind={sound.kind}
              data-status={status}
              data-solo={isSolo || undefined}
              data-dim={(mode === "audition" && !isSolo) || undefined}
            >
              <span className="smp-sound-pin" aria-hidden="true" />
              <div
                className="smp-sound-hang"
                ref={(element) => {
                  if (element) hangRefs.current.set(sound.key, element);
                  else hangRefs.current.delete(sound.key);
                }}
              >
                <span className="smp-sound-string" style={{ height: `${tag.string}px` }} aria-hidden="true" />
                <button
                  type="button"
                  className="smp-sound-tag"
                  ref={(element) => {
                    if (element) tagRefs.current.set(sound.key, element);
                    else tagRefs.current.delete(sound.key);
                  }}
                  aria-pressed={mode === "playing" ? tag.on : isSolo}
                  aria-label={`${sound.name}. ${action}. ${labels.volume} ${percent}%`}
                  title={action}
                  onPointerDown={(event) => onPointerDown(event, sound.key)}
                  onPointerMove={(event) => onPointerMove(event, sound.key)}
                  onPointerUp={(event) => onPointerUp(event, sound.key)}
                  onPointerCancel={() => (drag.current = null)}
                  onClick={(event) => {
                    // Taps are handled on pointer up; this is Enter or Space.
                    if (event.detail === 0) tap(sound.key);
                  }}
                  onKeyDown={(event) => onKeyDown(event, sound.key)}
                >
                  <span className="smp-sound-eyelet" aria-hidden="true" />
                  <span className="smp-sound-name">{sound.name}</span>
                  <span className="smp-sound-kind">
                    {status === "loading"
                      ? labels.loadingSound
                      : status === "failed"
                        ? labels.failedSound
                        : sound.kind === "occasional"
                          ? labels.occasional
                          : labels.ambient}
                    {sound.kind === "occasional" && status === "ready" && (
                      <span className="smp-sound-clock" aria-hidden="true" />
                    )}
                  </span>
                  <canvas
                    className="smp-sound-wave"
                    width="200"
                    height="44"
                    aria-hidden="true"
                    ref={(element) => {
                      if (element) waveRefs.current.set(sound.key, element);
                      else waveRefs.current.delete(sound.key);
                    }}
                  />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {mode === "playing" && voices === 0 && <p className="smp-sounds-hint">{labels.allSilenced}</p>}
    </section>
  );
}

// The waveform in ink; a quiet dotted line when the voice is silent.
function drawWave(canvas, samples) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  context.strokeStyle = "rgba(74, 55, 40, .78)";
  context.lineWidth = 2;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  if (!samples) {
    context.setLineDash([2, 6]);
    context.moveTo(4, height / 2);
    context.lineTo(width - 4, height / 2);
    context.stroke();
    context.setLineDash([]);
    return;
  }
  const step = samples.length / width;
  for (let x = 0; x < width; x += 2) {
    const sample = samples[Math.floor(x * step)] ?? 0;
    // Quiet at both ends, like a line drawn by hand between two points.
    const taper = Math.sin((Math.PI * x) / width);
    const y = height / 2 + clamp(sample * 3.2, -1, 1) * (height / 2 - 3) * taper;
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
}
