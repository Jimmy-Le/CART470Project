// The island's recordings mixed live (Dec 18), for SoundCard.jsx: a small
// "symphony" of the island that sounds a little different each time.
// - "ambient" recordings loop, each from a random point, slightly to the left
//   or right;
// - "occasional" ones are heard now and then (every 8 to 20 s), each time a
//   little louder or softer and from a different side.
// play() brings the voices in one after the other, like players joining;
// stop() lets them fade together. audition() lets one voice be heard alone.
// Every voice has its own level (the tag's string), can be silenced, and can
// be measured (its tag sways and draws its waveform with it).
// Uses the Web Audio API; nothing is shared between two islands.
// Before the afternoon of Dec 18 the mix started by itself when the island
// opened, all voices at once.

const ENTRY_GAP = 0.9; // seconds between two voices joining
const ENTRY_FADE = 1.4; // seconds a voice takes to come in
const STOP_FADE = 0.9; // seconds, everything fading out
const SWITCH = 0.3; // seconds, one voice silenced or brought back
const AUDITION = 6; // seconds an ambient voice is heard alone
const OCCASIONAL_GAP = [8, 20]; // seconds between two calls

const random = (min, max) => min + Math.random() * (max - min);

export default class Soundscape {
  constructor(sounds) {
    const Context = window.AudioContext || window.webkitAudioContext;
    this.context = new Context();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);
    this.closed = false;
    this.mode = "idle"; // idle | playing | audition
    this.timers = new Set();
    this.tracks = new Map();
    this.onChange = null;

    sounds.forEach((sound, index) => {
      const gain = this.context.createGain();
      gain.gain.value = 0;
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      gain.connect(analyser);
      analyser.connect(this.master);
      const track = {
        ...sound,
        index,
        on: true,
        gain,
        analyser,
        samples: new Float32Array(analyser.fftSize),
        buffer: null,
        source: null,
        callTimer: null,
        nextCall: 0, // performance.now() of the next call (occasional)
        waitFrom: 0,
        pan: random(-0.35, 0.35),
      };
      this.tracks.set(sound.key, track);
      this.load(track);
    });
  }

  later(seconds, run) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (!this.closed) run();
    }, seconds * 1000);
    this.timers.add(timer);
    return timer;
  }

  async load(track) {
    try {
      const response = await fetch(track.src);
      if (!response.ok) throw new Error(`${response.status}`);
      const data = await response.arrayBuffer();
      if (this.closed) return;
      track.buffer = await this.context.decodeAudioData(data);
      if (this.closed) return;
      if (track.kind !== "occasional") this.loop(track);
      // Arrived while the voices were playing: it joins now.
      if (this.mode === "playing" && track.on) this.enter(track, 0);
      this.onChange?.();
    } catch (error) {
      console.warn("Could not load the recording", track.src, error);
      track.failed = true;
      this.onChange?.();
    }
  }

  // Ambient voices loop from the start, silent until they are let in.
  loop(track) {
    const source = this.context.createBufferSource();
    source.buffer = track.buffer;
    source.loop = true;
    source.connect(this.panner(track.pan)).connect(track.gain);
    source.start(0, random(0, track.buffer.duration));
    track.source = source;
  }

  panner(value) {
    if (this.context.createStereoPanner) {
      const panner = this.context.createStereoPanner();
      panner.pan.value = value;
      return panner;
    }
    return this.context.createGain();
  }

  async wake() {
    try {
      await this.context.resume();
    } catch {
      // Stays suspended.
    }
    return this.context.state === "running";
  }

  // All the voices, joining one after the other. Answers the delay (s) at
  // which each one comes in, by key.
  async play() {
    if (!(await this.wake())) return null;
    this.clearAudition();
    this.mode = "playing";
    this.ramp(this.master.gain, 1, 0.2);
    const entries = {};
    let order = 0;
    for (const track of this.tracks.values()) {
      if (!track.on) continue;
      const delay = order * ENTRY_GAP;
      entries[track.key] = delay;
      this.enter(track, delay);
      order += 1;
    }
    return entries;
  }

  enter(track, delay) {
    const at = this.context.currentTime + delay;
    track.gain.gain.cancelScheduledValues(at);
    track.gain.gain.setValueAtTime(track.gain.gain.value, this.context.currentTime);
    if (track.kind === "occasional") {
      // Heard as it joins, then now and then.
      track.gain.gain.setValueAtTime(track.volume, at);
      this.scheduleCall(track, delay + 0.2);
    } else {
      track.gain.gain.setValueAtTime(0, at);
      track.gain.gain.linearRampToValueAtTime(track.volume, at + ENTRY_FADE);
    }
  }

  stop() {
    this.mode = "idle";
    this.clearAudition();
    for (const track of this.tracks.values()) this.cancelCall(track);
    this.ramp(this.master.gain, 0, STOP_FADE);
    this.later(STOP_FADE, () => {
      if (this.mode !== "idle") return;
      for (const track of this.tracks.values()) {
        track.gain.gain.cancelScheduledValues(this.context.currentTime);
        track.gain.gain.setValueAtTime(0, this.context.currentTime);
      }
    });
  }

  // One voice alone, while the others rest: an ambient one for a few
  // seconds, an occasional one once. Answers how long it lasts (s).
  async audition(key) {
    const track = this.tracks.get(key);
    if (!track?.buffer || !(await this.wake())) return 0;
    this.clearAudition();
    this.mode = "audition";
    this.auditionKey = key;
    for (const other of this.tracks.values()) {
      this.cancelCall(other);
      this.ramp(other.gain.gain, other === track && other.kind !== "occasional" ? other.volume : 0, 0.3);
    }
    this.ramp(this.master.gain, 1, 0.2);
    let length = AUDITION;
    if (track.kind === "occasional") {
      track.gain.gain.cancelScheduledValues(this.context.currentTime);
      track.gain.gain.setValueAtTime(track.volume, this.context.currentTime);
      this.call(track, 0);
      length = Math.min(track.buffer.duration + 0.4, 12);
    }
    this.auditionTimer = this.later(length, () => {
      if (this.mode === "audition" && this.auditionKey === key) {
        this.mode = "idle";
        this.auditionKey = null;
        this.ramp(this.master.gain, 0, 0.8);
        this.onChange?.();
      }
    });
    return length;
  }

  clearAudition() {
    if (this.auditionTimer) {
      clearTimeout(this.auditionTimer);
      this.timers.delete(this.auditionTimer);
    }
    this.auditionTimer = null;
    this.auditionKey = null;
  }

  scheduleCall(track, seconds) {
    this.cancelCall(track);
    track.waitFrom = performance.now();
    track.nextCall = track.waitFrom + seconds * 1000;
    track.callTimer = this.later(seconds, () => {
      if (this.mode !== "playing" || !track.on) return;
      if (track.buffer) this.call(track, random(-0.7, 0.7));
      this.scheduleCall(track, random(...OCCASIONAL_GAP));
    });
  }

  cancelCall(track) {
    if (track.callTimer) {
      clearTimeout(track.callTimer);
      this.timers.delete(track.callTimer);
    }
    track.callTimer = null;
    track.nextCall = 0;
  }

  // One occasional recording, heard once.
  call(track, pan) {
    const source = this.context.createBufferSource();
    source.buffer = track.buffer;
    const loudness = this.context.createGain();
    loudness.gain.value = random(0.7, 1);
    source.connect(loudness).connect(this.panner(pan)).connect(track.gain);
    source.start();
  }

  // Silences a voice, or brings it back: heard at once, so the tap is
  // answered by its sound.
  setOn(key, on) {
    const track = this.tracks.get(key);
    if (!track) return;
    track.on = on;
    if (this.mode !== "playing") return;
    if (!on) {
      this.cancelCall(track);
      this.ramp(track.gain.gain, 0, SWITCH);
      return;
    }
    this.ramp(track.gain.gain, track.volume, SWITCH);
    if (track.kind === "occasional") {
      if (track.buffer) this.call(track, random(-0.5, 0.5));
      this.scheduleCall(track, random(...OCCASIONAL_GAP));
    }
  }

  setVolume(key, volume) {
    const track = this.tracks.get(key);
    if (!track) return;
    track.volume = volume;
    const audible =
      (this.mode === "playing" && track.on) ||
      (this.mode === "audition" && this.auditionKey === key && track.kind !== "occasional");
    if (audible) this.ramp(track.gain.gain, volume, 0.08);
  }

  ramp(param, value, seconds) {
    const now = this.context.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + seconds);
  }

  // How loud a voice is right now (0 to about 1), and its waveform.
  level(key) {
    const track = this.tracks.get(key);
    if (!track) return 0;
    track.analyser.getFloatTimeDomainData(track.samples);
    let sum = 0;
    for (const sample of track.samples) sum += sample * sample;
    return Math.min(1, Math.sqrt(sum / track.samples.length) * 4);
  }

  waveform(key) {
    return this.tracks.get(key)?.samples ?? null;
  }

  // For an occasional voice that is playing: how far along the wait for its
  // next call is (0 to 1), or null.
  waiting(key) {
    const track = this.tracks.get(key);
    if (!track?.nextCall || this.mode !== "playing" || !track.on) return null;
    const span = track.nextCall - track.waitFrom;
    return span > 0 ? Math.min(1, Math.max(0, (performance.now() - track.waitFrom) / span)) : null;
  }

  status(key) {
    const track = this.tracks.get(key);
    if (!track) return "missing";
    if (track.failed) return "failed";
    return track.buffer ? "ready" : "loading";
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    for (const timer of this.timers) clearTimeout(timer);
    this.ramp(this.master.gain, 0, 0.5);
    setTimeout(() => this.context.close().catch(() => {}), 600);
  }
}
