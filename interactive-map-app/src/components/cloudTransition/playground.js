import { cloudDefaults, createCloudTransition } from './CloudTransition.js';
import openingImage from './scenes/opening.webp';
import mapImage from './scenes/map.webp';
import './playground.css';

const fieldDefinitions = [
  ['duration', 'Duration', 'range', 1600, 3200, 50, ' ms'],
  ['speed', 'Drift speed', 'range', 0.8, 1.4, 0.02, '×'],
  ['density', 'Density', 'range', 0.6, 1.4, 0.02, '×'],
  ['warp', 'Cloud deformation', 'range', 0, 1.8, 0.05, '×'],
  ['resolution', 'Render resolution', 'range', 0.3, 1, 0.05, '×'],
  ['warm', 'Ivory light', 'color'],
  ['cool', 'Blue-gray shadow', 'color'],
  ['readyDelay', 'Target readiness delay', 'range', 0, 1800, 50, ' ms'],
];
const defaults = { ...cloudDefaults, readyDelay: 100 };
const scenes = {
  opening: document.querySelector('#opening'),
  map: document.querySelector('#map'),
};
scenes.opening.src = openingImage;
scenes.map.src = mapImage;
const imagesReady = Object.fromEntries(Object.entries(scenes).map(([name, image]) =>
  [name, image.decode().then(() => true, () => false)]));

const settingsPanel = document.querySelector('#settings');
const status = document.querySelector('#status');
const rendererDetail = document.querySelector('#renderer-detail');
const renderer = document.querySelector('#renderer');
const scrubber = document.querySelector('#progress');
const position = document.querySelector('#position');
const forward = document.querySelector('#forward');
const back = document.querySelector('#back');
const reset = document.querySelector('#reset');
let direction = 1;
let scene = 'opening';
let running = false;
let readyDelay = defaults.readyDelay;

const transition = createCloudTransition(document.querySelector('.scene'), {
  onPhaseChange(phase) {
    const labels = {
      idle: 'Ready',
      covering: 'Clouds entering',
      waiting: 'Covered · waiting for target',
      revealing: 'Clouds clearing',
      preview: 'Frame preview',
      error: 'Preview unavailable',
    };
    status.textContent = `${scene === 'map' ? 'Map' : 'Opening'} · ${labels[phase]}`;
  },
  onRendererChange(mode, dimensions) {
    if (mode === 'shader') rendererDetail.textContent = `WebGL · ${dimensions.width} × ${dimensions.height} px`;
    else rendererDetail.textContent = mode === 'reduced' ? 'Reduced motion · opacity only' : 'Lightweight · CSS clouds';
  },
});

const fields = fieldDefinitions.map(([name, label, type, min, max, step, unit = '']) => {
  const row = document.createElement('label');
  const input = document.createElement('input');
  const value = document.createElement('output');
  input.id = name;
  input.type = type;
  if (type === 'range') Object.assign(input, { min, max, step });
  const title = document.createElement('span');
  title.textContent = label;
  row.className = `setting setting--${type}`;
  row.append(title, value, input);
  value.htmlFor = name;
  settingsPanel.append(row);

  function update() {
    const next = type === 'range' ? input.valueAsNumber : input.value;
    value.textContent = `${next}${unit}`;
    if (name === 'readyDelay') readyDelay = next;
    else transition.updateSettings({ [name]: next });
  }

  input.addEventListener('input', update);
  input.value = defaults[name];
  update();
  return { input, name, update };
});

renderer.addEventListener('change', () => transition.updateSettings({ renderer: renderer.value }));
reset.addEventListener('click', () => {
  renderer.value = defaults.renderer;
  transition.updateSettings({ renderer: defaults.renderer });
  for (const field of fields) {
    field.input.value = defaults[field.name];
    field.update();
  }
});

forward.addEventListener('click', () => play(1));
back.addEventListener('click', () => play(-1));
scrubber.addEventListener('input', () => {
  const percent = scrubber.valueAsNumber;
  const before = direction === 1 ? 'opening' : 'map';
  const after = direction === 1 ? 'map' : 'opening';
  showScene(percent < 50 ? before : after);
  position.textContent = `${percent}%`;
  transition.scrub(percent / 100, direction);
});

async function play(nextDirection) {
  if (running) return;
  running = true;
  forward.disabled = back.disabled = scrubber.disabled = true;
  direction = nextDirection;
  const origin = direction === 1 ? 'opening' : 'map';
  const target = direction === 1 ? 'map' : 'opening';
  showScene(origin);
  scrubber.value = 0;
  position.textContent = '0%';
  try {
    await transition.play({
      direction,
      async swap({ signal }) {
        const [decoded] = await Promise.all([imagesReady[target], wait(readyDelay, signal)]);
        signal.throwIfAborted();
        if (!decoded) throw new Error('The target image could not be loaded.');
        showScene(target);
      },
    });
    scrubber.value = 100;
    position.textContent = '100%';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    running = false;
    forward.disabled = back.disabled = scrubber.disabled = false;
  }
}

function showScene(name) {
  scene = name;
  for (const [key, image] of Object.entries(scenes)) image.hidden = key !== name;
}

function wait(ms, signal) {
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

if (import.meta.hot) import.meta.hot.dispose(() => transition.destroy());

