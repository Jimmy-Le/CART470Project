import { cloudDefaults, cloudLayers } from './cloudConfig.js';
import './pngCloudTransition.css';

// Attach to a positioned preview frame or to a persistent app shell.
export function createPngCloudTransition(host, { viewport = false, onPhaseChange = () => {} } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'png-cloud-overlay';
  overlay.classList.toggle('png-cloud-overlay--viewport', viewport);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  const veil = document.createElement('div');
  veil.className = 'png-cloud-overlay__veil';
  overlay.append(veil);
  const assetsReady = Promise.all(cloudLayers.map(layer => {
    const image = new Image();
    image.className = 'png-cloud-overlay__layer';
    image.alt = '';
    image.draggable = false;
    image.src = layer.image;
    const properties = {
      '--layer-width': `${layer.width}cqw`,
      '--layer-y': `${layer.y}cqh`,
      '--layer-x': `${layer.x}cqw`,
      '--layer-lift': `${layer.lift}cqh`,
      '--layer-travel': layer.travel,
      '--layer-opacity': layer.opacity,
      '--enter-ease': layer.enter,
      '--exit-ease': layer.exit,
    };
    for (const [name, value] of Object.entries(properties)) image.style.setProperty(name, value);
    overlay.append(image);
    return image.decode();
  })).then(() => true, () => false);
  host.append(overlay);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let settings = { ...cloudDefaults };
  let active = null;
  let disposed = false;

  function updateSettings(next) {
    settings = { ...settings, ...next };
    overlay.style.setProperty('--cloud-size', settings.size);
    overlay.style.setProperty('--cloud-speed', settings.speed);
    overlay.style.setProperty('--cloud-horizontal', `${settings.horizontal}cqw`);
    overlay.style.setProperty('--cloud-vertical', `${settings.vertical}cqh`);
    overlay.style.setProperty('--cloud-opacity', settings.opacity);
    if (!active) setDurations();
  }

  function setDurations() {
    overlay.style.setProperty('--enter-ms', `${motion.matches || overlay.hasAttribute('data-fade-only') ? 150 : settings.enterMs}ms`);
    overlay.style.setProperty('--exit-ms', `${motion.matches || overlay.hasAttribute('data-fade-only') ? 180 : settings.exitMs}ms`);
  }

  function phase(name) {
    overlay.dataset.phase = name;
    onPhaseChange(name);
  }

  function show(direction) {
    overlay.style.setProperty('--direction', direction);
    overlay.hidden = false;
  }

  function clear() {
    overlay.hidden = true;
    delete overlay.dataset.active;
    delete overlay.dataset.scrub;
    delete overlay.dataset.phase;
  }

  async function play({ direction = 1, swap }) {
    if (active || disposed) return false;
    const controller = new AbortController();
    const { signal } = controller;
    active = controller;
    clear();
    try {
      const imagesAvailable = !motion.matches && await waitForAssets(signal);
      overlay.toggleAttribute('data-fade-only', !imagesAvailable);
      signal.throwIfAborted();
      setDurations();
      show(direction);
      overlay.dataset.active = '';
      await animate('enter', signal);
      phase('hold');
      const { holdMs, readyTimeoutMs } = settings;

      // Keep the cover opaque until both the minimum hold and the target readiness resolve.
      const stopWaiting = setTimeout(() => controller.abort(new Error('The target did not become ready.')), readyTimeoutMs + holdMs);
      try {
        await withAbort(signal, () => Promise.all([delay(holdMs, signal), swap({ signal })]));
      } finally {
        clearTimeout(stopWaiting);
      }

      setDurations();
      await animate('exit', signal);
      return true;
    } finally {
      if (active === controller) {
        active = null;
        controller.abort();
        clear();
        onPhaseChange('idle');
      }
    }
  }

  async function waitForAssets(signal) {
    let timer;
    try {
      return await withAbort(signal, () => Promise.race([
        assetsReady,
        new Promise(resolve => { timer = setTimeout(() => resolve(false), 700); }),
      ]));
    } finally {
      clearTimeout(timer);
    }
  }

  async function animate(name, signal) {
    phase(name);
    const animations = overlay.getAnimations({ subtree: true });
    for (const animation of animations) {
      animation.currentTime = 0;
      animation.play();
    }
    await withAbort(signal, () => Promise.all(animations.map(animation => animation.finished)));
  }

  function scrub(progress, direction) {
    if (active || disposed) return;
    if (progress <= 0 || progress >= 1) {
      clear();
      onPhaseChange('idle');
      return;
    }
    const name = progress < .5 ? 'enter' : 'exit';
    const fraction = progress < .5 ? progress * 2 : (progress - .5) * 2;
    setDurations();
    show(direction);
    overlay.dataset.scrub = '';
    overlay.dataset.phase = name;
    for (const animation of overlay.getAnimations({ subtree: true })) {
      animation.currentTime = animation.effect.getTiming().duration * fraction;
    }
    onPhaseChange('preview');
  }

  updateSettings({});
  return {
    play,
    scrub,
    updateSettings,
    cancel() { active?.abort(); },
    destroy() {
      disposed = true;
      const controller = active;
      active = null;
      controller?.abort();
      overlay.remove();
    },
  };
}

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, { once: true });
  });
}

async function withAbort(signal, work) {
  signal.throwIfAborted();
  let onAbort;
  const cancelled = new Promise((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
  });
  try {
    return await Promise.race([cancelled, work()]);
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
}

