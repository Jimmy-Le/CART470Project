// Sound for the credits street (Dec 14). Off until the visitor turns it on
// (browsers only allow sound after a click). The river runs all the way;
// gulls call now and then (and when Steven Gull is clicked); a low
// industrial hum rises near the refinery and the port; the wind comes up
// with the snow at the end. The recordings are the opening's own.
import windUrl from '../../assets/audio/Opening/Wind.mp3?url';
import riverUrl from '../../assets/audio/Opening/River.mp3?url';
import seagullUrl from '../../assets/audio/Opening/Seagull.mp3?url';

export default class CreditsSound {
  constructor() {
    this.ctx = null;
    this.ready = null;
    this.on = false;
    this.nextGull = 0;
  }

  async load(url) {
    const data = await (await fetch(url)).arrayBuffer();
    return this.ctx.decodeAudioData(data);
  }

  loop(buffer, gain) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    source.connect(g).connect(this.master);
    source.start();
    return g;
  }

  // A low hum: brown noise through a low-pass, with a slow throb.
  hum() {
    const ctx = this.ctx, length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = true;
    const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 160;
    const g = ctx.createGain(); g.gain.value = 0;
    const throb = ctx.createOscillator(); throb.frequency.value = 0.35;
    const depth = ctx.createGain(); depth.gain.value = 0.02;
    throb.connect(depth).connect(g.gain);
    source.connect(low).connect(g).connect(this.master);
    source.start(); throb.start();
    return g;
  }

  async start() {
    this.on = true;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.ready = Promise.all([this.load(riverUrl), this.load(windUrl), this.load(seagullUrl)]).then(([river, wind, gull]) => {
        this.river = this.loop(river, 0.32);
        this.wind = this.loop(wind, 0);
        this.gullBuffer = gull;
        this.industry = this.hum();
      }).catch((error) => console.warn('Credits: sound', error));
    }
    await this.ctx.resume();
    this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.6);
    await this.ready;
  }

  stop() {
    this.on = false;
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    setTimeout(() => { if (!this.on) this.ctx?.suspend(); }, 1200);
  }

  gull(volume = 0.5) {
    if (!this.on || !this.gullBuffer) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.gullBuffer;
    source.playbackRate.value = 0.9 + Math.random() * 0.25;
    const g = this.ctx.createGain(); g.gain.value = volume;
    const pan = this.ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.2 - 0.6;
    source.connect(g).connect(pan).connect(this.master);
    source.start();
  }

  // Every frame: how near the industry is (0-1), how far into the evening.
  update({ industry = 0, night = 0 }) {
    if (!this.on || !this.river) return;
    const now = this.ctx.currentTime;
    this.industry.gain.setTargetAtTime(industry * 0.5, now, 0.8);
    this.wind.gain.setTargetAtTime(0.05 + night * 0.4, now, 1.2);
    this.river.gain.setTargetAtTime(0.32 - night * 0.1, now, 1.2);
    if (now > this.nextGull) {
      if (this.nextGull) this.gull(0.18 + Math.random() * 0.15);
      this.nextGull = now + 14 + Math.random() * 18;
    }
  }

  dispose() {
    this.on = false;
    this.ctx?.close();
    this.ctx = null;
  }
}
