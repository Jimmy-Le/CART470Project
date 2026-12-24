import { createCloudShader } from './cloudShader.js';
import './cloudTransition.css';

export const cloudDefaults = Object.freeze({
  duration: 2250,
  coverFraction: 0.45,
  readyTimeout: 5000,
  speed: 1,
  density: 1,
  warp: 1,
  resolution: 0.65,
  maxPixels: 650_000,
  warm: '#f5eddf',
  cool: '#a1b4bd',
  renderer: 'auto',
});

// Attach to a preview frame, or to a persistent app shell with viewport: true.
export function createCloudTransition(host, options = {}) {
  const { onPhaseChange = () => {}, onRendererChange = () => {}, viewport = false } = options;
  let settings = { ...cloudDefaults, ...options.settings };
  const overlay = document.createElement('div');
  overlay.className = viewport ? 'cloud-transition cloud-transition--viewport' : 'cloud-transition';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = '<div class="cloud-transition__wash"></div><div class="cloud-transition__banks"><i></i><i></i><i></i></div><canvas></canvas>';
  host.append(overlay);
  const canvas = overlay.querySelector('canvas');
  const banks = [...overlay.querySelectorAll('i')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let shader;
  let mode;
  let frame = null;
  let run = null;
  let current = null;
  let clock = 0;

  const paint = () => {
    const { progress, direction } = current;
    if (mode === 'shader') {
      shader.draw(progress, direction, clock, settings.speed);
      return;
    }

    const cover = smoothstep(0.421, 0.5, progress) * (1 - smoothstep(0.5, 0.579, progress));
    overlay.style.setProperty('--cloud-cover', mode === 'reduced' ? 1 - Math.abs(2 * progress - 1) : cover);
    if (mode === 'reduced') return;

    const ends = smoothstep(0, 0.08, progress) * (1 - smoothstep(0.92, 1, progress));
    banks.forEach((bank, index) => {
      const offset = progress - 0.5;
      const drift = offset * (1 + (settings.speed - 1) * (1 - 2 * Math.abs(offset)));
      const x = ((index - 1) * 15 + drift * (224 + index * 27)) * direction;
      const y = -drift * (14 + index * 19) + Math.sin(clock * 1.35 + index) * 2;
      const scale = settings.density * 0.16 + 0.84;
      bank.style.transform = `translate(${x}%, ${y}%) scale(${scale})`;
      bank.style.opacity = ends * (0.72 + index * 0.11);
    });
  };

  function resize() {
    if (mode !== 'shader') return;
    const width = (viewport ? document.documentElement.clientWidth : host.clientWidth) || 1;
    const height = (viewport ? document.documentElement.clientHeight : host.clientHeight) || 1;
    const scale = Math.min(settings.resolution, Math.sqrt(settings.maxPixels / (width * height)));
    const pixelWidth = Math.max(1, Math.round(width * scale));
    const pixelHeight = Math.max(1, Math.round(height * scale));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) shader.resize(pixelWidth, pixelHeight);
    onRendererChange(mode, { width: pixelWidth, height: pixelHeight });
    if (current) paint();
  }

  function configure() {
    overlay.style.setProperty('--cloud-warm', settings.warm);
    overlay.style.setProperty('--cloud-cool', settings.cool);
    mode = motion.matches ? 'reduced' : 'light';
    if (!motion.matches && settings.renderer !== 'light') {
      if (shader === undefined) {
        try { shader = createCloudShader(canvas); } catch { shader = null; }
      }
      if (shader) mode = 'shader';
    }
    overlay.dataset.renderer = mode;
    if (mode === 'shader') {
      shader.configure(settings);
      // Initialize the viewport and size uniform even if the default canvas size fits.
      if (canvas.width === 300 && canvas.height === 150) shader.resize(1, 1);
      resize();
    } else {
      onRendererChange(mode);
      if (current) paint();
    }
  }

  function contextLost(event) {
    event.preventDefault();
    shader = null;
    configure();
  }

  function contextRestored() {
    shader = undefined;
    configure();
  }

  function phase(name) {
    overlay.dataset.phase = name;
    onPhaseChange(name);
  }

  function show(progress, direction) {
    overlay.hidden = false;
    current = { progress, direction };
    paint();
  }

  function clear() {
    current = null;
    overlay.hidden = true;
    delete overlay.dataset.active;
  }

  async function play({ direction = 1, swap }) {
    if (run) return false;
    const controller = new AbortController();
    const { signal } = controller;
    const { duration, coverFraction, readyTimeout } = settings;
    const reduced = mode === 'reduced';
    run = controller;
    overlay.dataset.active = '';
    clock = 0;
    try {
      phase('covering');
      show(0, direction);
      await animate(0, 0.5, reduced ? 150 : duration * coverFraction);
      phase('waiting');
      // Give the fully opaque frame a paint opportunity before asking for a swap.
      await animate(0.5, 0.5, 0);
      await waitForScene(swap, controller, readyTimeout);
      phase('revealing');
      await animate(0.5, 1, reduced ? 200 : duration * (1 - coverFraction));
      phase('idle');
      return true;
    } catch (error) {
      if (signal.aborted && run !== controller) return false;
      phase('error');
      throw error;
    } finally {
      if (run === controller) {
        run = null;
        clear();
      }
    }

    function animate(from, to, ms) {
      return new Promise((resolve, reject) => {
        if (signal.aborted) {
          reject(signal.reason);
          return;
        }
        const abort = () => {
          cancelAnimationFrame(frame);
          frame = null;
          reject(signal.reason);
        };
        signal.addEventListener('abort', abort, { once: true });
        const start = performance.now();
        const initialClock = clock;
        frame = requestAnimationFrame(tick);

        function tick(now) {
          const elapsed = Math.max(0, now - start);
          const fraction = ms ? Math.min(1, elapsed / ms) : 1;
          clock = initialClock + elapsed / 1000;
          show(from + (to - from) * fraction, direction);
          if (fraction < 1) frame = requestAnimationFrame(tick);
          else {
            frame = null;
            signal.removeEventListener('abort', abort);
            resolve();
          }
        }
      });
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(viewport ? document.documentElement : host);
  motion.addEventListener('change', configure);
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  configure();
  clear();
  phase('idle');

  return {
    play,
    updateSettings(next) {
      settings = { ...settings, ...next };
      configure();
    },
    scrub(progress, direction) {
      if (run) return;
      clock = progress * settings.duration / 1000;
      if (progress === 0 || progress === 1) clear();
      else show(progress, direction);
      phase('preview');
    },
    destroy() {
      const active = run;
      run = null;
      active?.abort();
      observer.disconnect();
      motion.removeEventListener('change', configure);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      shader?.destroy();
      overlay.remove();
    },
  };
}

async function waitForScene(swap, controller, timeoutMs) {
  const { signal } = controller;
  let timer;
  let onAbort;
  try {
    const cancel = new Promise((_, reject) => {
      onAbort = () => reject(signal.reason);
      signal.addEventListener('abort', onAbort, { once: true });
      timer = setTimeout(() => controller.abort(new Error('Target scene did not become ready in time.')), timeoutMs);
    });
    await Promise.race([Promise.resolve().then(() => swap({ signal })), cancel]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

function smoothstep(start, end, value) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

