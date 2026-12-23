// Shared by the map's drawings (MapOrnamentLayer, IslandDecorLayer): how they
// appear when the camera reaches them.
//
// - The change waits for the next frame, so the frame that shows the camera's
//   arrival (names, title, coastline detail) is drawn first and the drawings
//   do not add to it.
// - Appearing drawings get a start delay from their distance to the centre of
//   the view: the ink spreads outwards from where you are looking, over about
//   WAVE_MS, instead of everything appearing at once. This also spreads the
//   work over many frames.
// - Disappearing drawings fade at once (no delay).

import { noteHidden, parkHiddenLater, unpark } from './parking.js';

export const WAVE_MS = 650;

// view: [x, y, halfWidth, halfHeight] of the visible map, in map units (the
// real visible area: on a wide screen it reaches past the 1400 x 900 chart).
// Whether a point is on screen (with a small margin).
// Original: halfHeight assumed to be halfWidth * 900 / 1400.
export function onScreen([x, y], [cx, cy, halfWidth, halfHeight = halfWidth * 900 / 1400]) {
  const margin = 1.15;
  return Math.abs(x - cx) < halfWidth * margin && Math.abs(y - cy) < halfHeight * margin;
}

// Off-screen drawings appear without animating: nobody sees them, and their
// transitions used to cost as much as the visible ones.
export function revealStyle(element, at, view, seed, delayProperty) {
  if (onScreen(at, view)) {
    element.style.transition = '';
    element.style.setProperty(delayProperty, waveDelay(at, view, seed) + 'ms');
  } else {
    element.style.transition = 'none';
  }
}

export function waveDelay([x, y], [cx, cy, halfWidth], seed = 0) {
  const distance = Math.min(1, Math.hypot(x - cx, y - cy) / (halfWidth || 1));
  return Math.round(distance * WAVE_MS + (seed * 137) % 90);
}

// Applies visibility[i] to every [data-reveal="i"] element of the layer on the
// next frame. onAppear(element, index) sets the delays for appearing ones.
// Returns a cancel function for effect clean-up.
// onHide(element, index), if given, runs for disappearing ones.
// Faded-out elements are then taken out of the render tree (parking.js).
export function scheduleReveal(layer, visibility, onAppear, onHide) {
  const frame = requestAnimationFrame(() => {
    const changes = [];
    for (const element of layer?.querySelectorAll('[data-reveal]') ?? []) {
      const value = visibility[element.dataset.reveal];
      if (element.getAttribute('data-visible') !== value) changes.push([element, value]);
    }
    unpark(changes.filter(([, value]) => value === 'true').map(([element]) => element));
    for (const [element, value] of changes) {
      const index = element.dataset.reveal;
      if (value === 'true') onAppear(element, index);
      else {
        onHide?.(element, index);
        noteHidden(element);
      }
      element.setAttribute('data-visible', value);
    }
    parkHiddenLater(layer);
  });
  return () => cancelAnimationFrame(frame);
}
