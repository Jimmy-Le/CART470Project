// The sound of the map and the credits (Dec 22): short sounds for what moves
// (the dial is a machine: teeth, catches, locks), a soft wave now and then on
// the map, and a quiet river along the credits street. The opening keeps its own (introAudio.js), and
// so do the recordings of the islands (soundscape.js): while those play, the
// bed here falls silent (hush).
//
// Browsers allow sound only after the visitor has clicked, tapped or pressed
// a key, so it starts then; coming from the opening, it starts at once.
// Where each file comes from: src/assets/audio/Map/SOURCES.md.
import riverUrl from '../assets/audio/Map/RiverBroad.mp3?url';
import windUrl from '../assets/audio/Map/WindSoft.mp3?url';
import gullUrl from '../assets/audio/Opening/Seagull.mp3?url';
// Dial.mp3, Dial2.mp3, Dial3.mp3...: the same thing heard in several ways, so
// a repeated movement never sounds like one recording played again.
const FILES = import.meta.glob([
  '../assets/audio/Map/{Dial,DialEra,Notch,Latch}{,2,3}.mp3',
  '../assets/audio/Map/{Tooth,Key}{,2,3,4}.mp3',
  '../assets/audio/Map/Lap{,2,3,4,5}.mp3',
  '../assets/audio/Map/{Open,Close,KeyReturn,Page,PaperSlide,PaperTouch,Fold,Card,Splash,Drip}.mp3',
], { eager: true, query: '?url', import: 'default' });
const takes = (file) => ['', 2, 3, 4, 5, 6].map((n) => FILES[`../assets/audio/Map/${file}${n}.mp3`]).filter(Boolean);

// ---- Loudness: change these to taste (1 = the file as it is).
const MASTER = 1;
// The map has no running water or wind (Tianshun, Dec 22: a steady hiss is
// tiring while reading): only, now and then, one soft wave (LAPS).
const BEDS = {
  map: { river: 0, wind: 0 },
  credits: { river: 0.24, wind: 0.04 },
};
const LAPS = { map: [16, 36] }; // s between two waves, from-to
const LEVELS = {
  dial: 0.62, era: 0.66, notch: 0.5, tooth: 0.17, latch: 0.5, key: 0.42, return: 0.5, open: 0.5, close: 0.45, lap: 0.3,
  page: 0.5, slide: 0.4, touch: 0.4, fold: 0.5, card: 0.4, splash: 0.6, drip: 0.35, gull: 0.6,
};

const LOOPS = { river: riverUrl, wind: windUrl };
const SHOTS = {
  dial: takes('Dial'), era: takes('DialEra'), notch: takes('Notch'), tooth: takes('Tooth'), latch: takes('Latch'), key: takes('Key'),
  return: takes('KeyReturn'), open: takes('Open'), close: takes('Close'), lap: takes('Lap'), page: takes('Page'), slide: takes('PaperSlide'),
  touch: takes('PaperTouch'), fold: takes('Fold'), card: takes('Card'), splash: takes('Splash'), drip: takes('Drip'), gull: [gullUrl],
};
const TAKES = Object.entries(SHOTS).flatMap(([name, urls]) => urls.map((url, i) => [name + i, url]));
const JOIN = 4; // s, the end of a loop melting into its start
const TRIM = 0.1; // s left out at both ends of the file (mp3 padding)
const REST = 5000; // ms without a page before the audio device is let go

let ctx = null;
let master = null; // everything
let bed = null; // the water and the wind, hushed for the islands
const files = new Map(); // name -> Promise<ArrayBuffer>
const buffers = new Map(); // name -> AudioBuffer
const loops = {}; // name -> GainNode
const quiet = new Set(); // who asked for silence
const lastPlayed = {};
const lastTake = {};
let lapTimer = 0;
let scene = null; // { name, levels }
let leaving = 0;
let listening = false;

const glide = (param, to, seconds) => param.setTargetAtTime(to, ctx.currentTime, seconds / 3);

function fetchFile(name, url) {
  if (!files.has(name)) {
    files.set(name, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return r.arrayBuffer();
    }).catch((error) => { files.delete(name); throw error; }));
  }
  return files.get(name);
}
async function decode(name, url) {
  if (buffers.has(name)) return buffers.get(name);
  // decodeAudioData empties the array it is given, so it gets a copy.
  const buffer = await ctx.decodeAudioData((await fetchFile(name, url)).slice(0));
  files.delete(name);
  buffers.set(name, buffer);
  return buffer;
}

// Play a long recording round and round without a seam: its last seconds are
// faded into its first ones, and it starts again just after those.
function startLoop(name, buffer) {
  if (loops[name]) return;
  const rate = buffer.sampleRate, join = Math.round(JOIN * rate), trim = Math.round(TRIM * rate);
  const end = buffer.length - trim;
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const d = buffer.getChannelData(c);
    for (let i = 0; i < join; i++) {
      const k = (i / join) * Math.PI / 2;
      d[end - join + i] = d[end - join + i] * Math.cos(k) + d[trim + i] * Math.sin(k);
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = (trim + join) / rate;
  source.loopEnd = end / rate;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(gain).connect(bed);
  source.start(0, source.loopStart);
  loops[name] = gain;
  if (scene) glide(gain.gain, scene.levels[name], 3);
}

function build() {
  if (ctx) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = scene ? MASTER : 0;
  master.connect(ctx.destination);
  bed = ctx.createGain();
  bed.gain.value = quiet.size ? 0 : 1;
  bed.connect(master);
  for (const [name, url] of TAKES) decode(name, url).catch((e) => console.warn('Sound:', e));
  runLoops();
}
// Only the loops this page is heard with (the map has none).
function runLoops() {
  if (!ctx || !scene) return;
  for (const [name, url] of Object.entries(LOOPS)) {
    if (scene.levels[name] > 0 && !loops[name]) decode(name, url).then((b) => startLoop(name, b)).catch((e) => console.warn('Sound:', e));
  }
}
// One wave, then a long quiet, then another somewhere else.
function lapping(first) {
  clearTimeout(lapTimer);
  const range = LAPS[scene?.name];
  if (!range) return;
  lapTimer = setTimeout(() => {
    play('lap', { gain: 0.7 + Math.random() * 0.5, pan: Math.random() * 1.4 - 0.7, vary: 0.1 });
    lapping();
  }, 1000 * (first ?? range[0] + Math.random() * (range[1] - range[0])));
}

const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
function wake() {
  if (!scene || document.hidden) return;
  if (!ctx && !navigator.userActivation?.hasBeenActive && navigator.userActivation) return;
  try {
    build();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch (error) { console.warn('Sound:', error); }
}
function onGesture() {
  if (ctx?.state !== 'running') wake();
}
function onVisibility() {
  // Another tab or the phone locked: silent, and back again on return.
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else if (scene) ctx.resume().catch(() => {});
}
function listen(on) {
  if (on === listening) return;
  listening = on;
  const change = on ? addEventListener : removeEventListener;
  for (const type of GESTURES) change(type, onGesture, { capture: true, passive: true });
  if (on) document.addEventListener('visibilitychange', onVisibility);
  else document.removeEventListener('visibilitychange', onVisibility);
}

// A page with sound is shown ('map' or 'credits'). Answers what to call when
// it goes; if the other page follows at once, the water simply carries on.
export function enterScene(name) {
  const mine = { name, levels: { ...BEDS[name] } };
  scene = mine;
  clearTimeout(leaving);
  listen(true);
  for (const [key, url] of TAKES) {
    if (!buffers.has(key)) fetchFile(key, url).catch((e) => console.warn('Sound:', e));
  }
  if (ctx) {
    glide(master.gain, MASTER, 1.2);
    for (const key in loops) glide(loops[key].gain, mine.levels[key], 2.5);
  }
  runLoops();
  lapping(5);
  wake();
  return () => {
    if (scene !== mine) return;
    scene = null;
    clearTimeout(lapTimer);
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      if (scene) return;
      listen(false);
      if (!ctx) return;
      glide(master.gain, 0, 1);
      leaving = setTimeout(() => { if (!scene) ctx.suspend().catch(() => {}); }, REST);
    }, 250);
  };
}

// Change the water and the wind of the page shown, e.g. as night falls.
export function setBed(levels, seconds = 2) {
  if (!scene) return;
  for (const key in levels) {
    if (Math.abs(scene.levels[key] - levels[key]) < 0.004) continue;
    scene.levels[key] = levels[key];
    if (loops[key]) glide(loops[key].gain, levels[key], seconds);
  }
}
export const bedOf = (name) => BEDS[name];

// Silence the water and the wind while someone else plays (who: any key).
export function hush(who, on) {
  if (on) quiet.add(who); else quiet.delete(who);
  if (ctx) glide(bed.gain, quiet.size ? 0 : 1, quiet.size ? 0.6 : 2.5);
}

// One short sound. gain: on top of its level; pan: -1 left to 1 right;
// vary: how much its pitch may differ, so repeats do not sound the same.
export function play(name, { gain = 1, pan = 0, vary = 0.04, rate = 1, gap = 45, until = performance.now() + 350 } = {}) {
  if (!scene || !ctx || document.hidden) return;
  const now = performance.now(), count = SHOTS[name].length;
  // Any take but the one heard last.
  let take = Math.floor(Math.random() * count);
  if (count > 1 && take === lastTake[name]) take = (take + 1) % count;
  const buffer = buffers.get(name + take);
  if (!buffer || ctx.state !== 'running') {
    // The visitor's very first click both starts the sound and makes one:
    // it is heard as soon as it is ready, unless that takes too long.
    if (now < until) setTimeout(() => play(name, { gain, pan, vary, rate, gap, until }), 25);
    return;
  }
  if (now - (lastPlayed[name] ?? -1e9) < gap) return;
  lastPlayed[name] = now;
  lastTake[name] = take;
  const source = ctx.createBufferSource(), level = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary);
  level.gain.value = LEVELS[name] * gain;
  source.connect(level);
  let out = level;
  if (pan && ctx.createStereoPanner) {
    out = ctx.createStereoPanner();
    out.pan.value = Math.max(-1, Math.min(1, pan));
    level.connect(out);
  }
  out.connect(name === 'lap' ? bed : master); // the waves hush with the water
  source.onended = () => { source.disconnect(); level.disconnect(); out.disconnect(); };
  source.start();
  if (import.meta.env.DEV) (window.__sound.played ??= []).push([name + take, Math.round(now)]);
}

// For checking in the browser.
if (import.meta.env.DEV) {
  window.__sound = {
    get state() { return { context: ctx?.state, scene: scene?.name, quiet: [...quiet], bed: bed?.gain.value, master: master?.gain.value,
      loops: Object.fromEntries(Object.entries(loops).map(([k, g]) => [k, +g.gain.value.toFixed(3)])), ready: buffers.size }; },
    // The loudest sample and the mean level (dB) over the next `seconds`.
    async meter(seconds = 1) {
      const tap = ctx.createAnalyser(); tap.fftSize = 32768; master.connect(tap);
      const d = new Float32Array(tap.fftSize); let peak = 0, sum = 0, n = 0;
      const end = performance.now() + seconds * 1000;
      while (performance.now() < end) {
        await new Promise((r) => setTimeout(r, 600));
        tap.getFloatTimeDomainData(d);
        for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; n += 1; }
      }
      master.disconnect(tap);
      return { peak: +(20 * Math.log10(peak)).toFixed(1), rms: +(10 * Math.log10(sum / n)).toFixed(1) };
    },
  };
}
