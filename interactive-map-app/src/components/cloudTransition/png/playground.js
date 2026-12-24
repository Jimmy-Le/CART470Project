import { cloudDefaults } from './cloudConfig.js';
import { createPngCloudTransition } from './PngCloudTransition.js';
import attractImage from './assets/opening-attract.webp';
import openingImage from './assets/opening-base.webp';
import mapImage from '../scenes/map.webp';
import '../playground.css';
import './pngPlayground.css';

const scenes = {
  attract: document.querySelector('#attract'),
  opening: document.querySelector('#opening'),
  map: document.querySelector('#map'),
};
scenes.attract.src = attractImage;
scenes.opening.src = openingImage;
scenes.map.src = mapImage;
const scenesReady = Object.fromEntries(Object.entries(scenes).map(([name, image]) =>
  [name, image.decode().then(() => true, () => false)]));

const fieldDefinitions = [
  ['speed', 'Drift speed', .75, 1.5, .05, '×'],
  ['size', 'Cloud size', .65, 1.5, .05, '×'],
  ['horizontal', 'Horizontal position', -20, 20, 1, '%'],
  ['vertical', 'Vertical position', -30, 30, 1, '%'],
  ['opacity', 'Cloud opacity', .25, 1, .05, '×'],
  ['enterMs', 'Enter', 600, 2000, 50, ' ms'],
  ['holdMs', 'Hold', 0, 2000, 50, ' ms'],
  ['exitMs', 'Exit', 600, 2000, 50, ' ms'],
];
const phaseLabels = {
  idle: 'Ready',
  enter: 'Enter · Clouds drifting in',
  hold: 'Hold · View covered',
  exit: 'Exit · Clouds drifting away',
  preview: 'Frame preview',
};
const settingsPanel = document.querySelector('#settings');
const status = document.querySelector('#status');
const scrubber = document.querySelector('#progress');
const frameLabel = document.querySelector('#position');
const forward = document.querySelector('#forward');
const begin = document.querySelector('#begin');
const openingCard = document.querySelector('#opening-card');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const back = document.querySelector('#back');
let scene = 'attract';
let direction = 1;
let running = false;
updatePlaybackControls();

const transition = createPngCloudTransition(document.querySelector('.scene'), {
  onPhaseChange(phase) {
    status.textContent = `${scene === 'map' ? 'Map' : 'Opening'} · ${phaseLabels[phase]}`;
  },
});

const fields = fieldDefinitions.map(([name, title, min, max, step, unit]) => {
  const row = document.createElement('label');
  const text = document.createElement('span');
  const input = document.createElement('input');
  const value = document.createElement('output');
  row.className = 'setting setting--range';
  text.textContent = title;
  Object.assign(input, { id: name, type: 'range', min, max, step });
  value.htmlFor = name;
  row.append(text, value, input);
  settingsPanel.append(row);

  function update() {
    const next = input.valueAsNumber;
    value.textContent = `${next}${unit}`;
    transition.updateSettings({ [name]: next });
    if (!running && scrubber.valueAsNumber > 0 && scrubber.valueAsNumber < 100) previewFrame();
  }

  function reset() {
    input.value = cloudDefaults[name];
    update();
  }

  input.addEventListener('input', update);
  reset();
  return { reset };
});

document.querySelector('#reset').addEventListener('click', () => fields.forEach(field => field.reset()));
begin.addEventListener('click', async () => {
  begin.disabled = true;
  if (await scenesReady.opening) {
    showScene('opening');
    status.textContent = 'Opening · Ready';
  } else {
    status.textContent = 'The opening map could not be loaded.';
  }
  updatePlaybackControls();
});
forward.addEventListener('click', () => play(1));
back.addEventListener('click', () => play(-1));
scrubber.addEventListener('input', previewFrame);

function previewFrame() {
  const percent = scrubber.valueAsNumber;
  if (direction === -1) showScene(percent < 50 ? 'map' : 'attract');
  else if (percent === 0) showScene('attract');
  else showScene(percent >= 50 ? 'map' : 'opening', false);
  frameLabel.textContent = `${percent}%`;
  transition.scrub(percent / 100, direction);
}

async function play(nextDirection) {
  const origin = nextDirection === 1 ? 'opening' : 'map';
  if (running || scene !== origin) return;
  running = true;
  updatePlaybackControls();
  direction = nextDirection;
  const target = direction === 1 ? 'map' : 'attract';
  setPreviewPercent(0);
  try {
    if (direction === 1) {
      if (!await scenesReady.opening) throw new Error('The opening map could not be loaded.');
      setOpeningCard(false);
      status.textContent = 'Opening · Modern map';
      const lead = reduceMotion.matches ? 160 : cloudDefaults.openingLeadMs;
      await new Promise(resolve => setTimeout(resolve, lead));
    }
    await transition.play({
      direction,
      async swap({ signal }) {
        const ready = await scenesReady[target];
        signal.throwIfAborted();
        if (!ready) throw new Error('The target image could not be loaded.');
        showScene(target);
      },
    });
    if (target === 'attract') direction = 1;
    setPreviewPercent(target === 'attract' ? 0 : 100);
  } catch (error) {
    setOpeningCard(scene === 'opening');
    status.textContent = error.message;
  } finally {
    running = false;
    updatePlaybackControls();
  }
}

function setPreviewPercent(percent) {
  scrubber.value = percent;
  frameLabel.textContent = percent + '%';
}

function setOpeningCard(visible) {
  openingCard.toggleAttribute('data-cleared', !visible);
  openingCard.inert = !visible;
}

function showScene(name, showIntroduction = name === 'opening') {
  scene = name;
  begin.hidden = name !== 'attract';
  setOpeningCard(showIntroduction);
  for (const [key, image] of Object.entries(scenes)) image.hidden = key !== name;
  updatePlaybackControls();
}

function updatePlaybackControls() {
  begin.disabled = running || scene !== 'attract';
  forward.disabled = running || scene !== 'opening';
  back.disabled = running || scene !== 'map';
  scrubber.disabled = running;
}

if (import.meta.hot) import.meta.hot.dispose(() => transition.destroy());

