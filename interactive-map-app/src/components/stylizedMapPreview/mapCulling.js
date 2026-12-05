/**
 * Manages viewport culling for water geometries.
 * Hides water features outside the visible map area
 * to reduce unnecessary rendering.
 *
 * Keeps interactive islands available for user interaction.
 */

import { polygons } from './mapGeometry.js';

export const CULLING_PADDING_PX = 160;
// Below this camera zoom most of the map is on screen anyway, so culling saves
// little. Worse, the water paths sit inside a <clipPath>: changing them makes
// the browser rebuild the whole clip, which froze the page for seconds after
// zooming to a large island (Île Jésus focuses at about 1.7). Small islands
// focus at 4.7 or more, so they are still culled as before.
export const CULLING_MIN_ZOOM = 3;

export function projectedBounds(geometry, project) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const polygon of polygons(geometry)) {
    for (const ring of polygon) {
      for (const coordinate of ring) {
        const [x, y] = project(coordinate);
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
    }
  }
  // Path serialization rounds coordinates to two decimal places.
  return Number.isFinite(minX + minY + maxX + maxY)
    ? { minX: minX - .005, minY: minY - .005, maxX: maxX + .005, maxY: maxY + .005 }
    : null;
}

export function intersects(a, b) {
  return !a || !b || (a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY);
}

export function visibleWorldRect(svg, camera, padding = CULLING_PADDING_PX) {
  const viewport = svg.getBoundingClientRect();
  const frame = svg.parentElement.getBoundingClientRect();
  const left = Math.max(0, viewport.left, frame.left);
  const top = Math.max(0, viewport.top, frame.top);
  const right = Math.min(window.innerWidth, viewport.right, frame.right);
  const bottom = Math.min(window.innerHeight, viewport.bottom, frame.bottom);
  if (right <= left || bottom <= top) return null;
  try {
    // This includes viewBox fitting, the live camera, and the folio's SVG shift.
    const inverse = camera.getScreenCTM()?.inverse();
    if (!inverse) return null;
    const points = [[left - padding, top - padding], [right + padding, top - padding],
    [left - padding, bottom + padding], [right + padding, bottom + padding]]
      .map(([x, y]) => [inverse.a * x + inverse.c * y + inverse.e,
      inverse.b * x + inverse.d * y + inverse.f]);
    if (!points.flat().every(Number.isFinite)) return null;
    return {
      minX: Math.min(...points.map(p => p[0])), minY: Math.min(...points.map(p => p[1])),
      maxX: Math.max(...points.map(p => p[0])), maxY: Math.max(...points.map(p => p[1])),
    };
  } catch {
    return null;
  }
}

export function createWaterCulling(svg, camera, bounds) {
  const paths = [...camera.querySelector('.smp-water').children];
  const hidden = new Set();
  let paused = false;
  function showAll() {
    for (const path of hidden) path.style.display = '';
    hidden.clear();
  }
  function update() {
    if (svg.classList.contains('smp-zooming')) return;
    // Transform transitions are tracked from their events (see transition
    // below). getAnimations() made the browser recompute every style of the
    // map, about 18 ms at the end of each wheel or drag gesture.
    // Original: const moving = [svg, camera].some(element => element.getAnimations()
    //   .some(animation => animation.transitionProperty === 'transform' &&
    //   (animation.pending || animation.playState === 'running')));
    const moving = transitioning.size > 0;
    // During a wheel, drag or pinch gesture keep the set chosen when it began
    // (expand for a pan or zoom-in, everything for a zoom-out); it is culled
    // again when the gesture settles.
    // Original: showAll() here too, which undid expand and stuttered drags.
    // (The smp-zooming check now sits at the top of update.)
    if (paused || moving) {
      showAll();
      return;
    }
    // Original: culling ran at every zoom level.
    const svgScale = svg.getScreenCTM()?.a;
    const cameraScale = camera.getScreenCTM()?.a;
    if (svgScale > 0 && cameraScale > 0 && cameraScale / svgScale < CULLING_MIN_ZOOM) {
      showAll();
      return;
    }
    const rectangle = visibleWorldRect(svg, camera);
    paths.forEach((path, index) => {
      const visible = intersects(bounds[index], rectangle);
      if (visible === !hidden.has(path)) return;
      path.style.display = visible ? '' : 'none';
      if (visible) hidden.delete(path);
      else hidden.add(path);
    });
  }
  const transitioning = new Set();
  let pending = 0;
  function transition(event) {
    if ((event.target !== svg && event.target !== camera) || event.propertyName !== 'transform') return;
    if (event.type === 'transitionrun') {
      transitioning.add(event.target);
      showAll();
    } else {
      transitioning.delete(event.target);
      update();
    }
  }
  const observer = new ResizeObserver(update);
  observer.observe(svg);
  observer.observe(svg.parentElement);
  for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.addEventListener(type, transition);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, true);
  // For a pan or zoom-in: show the water within one screen of the view instead
  // of all of it. Putting every water path back into the clip forces the
  // browser to rebuild the whole clip, which made dragging stutter when zoomed
  // in; this smaller set is far cheaper and still covers the drag.
  function expand() {
    const svgScale = svg.getScreenCTM()?.a;
    const cameraScale = camera.getScreenCTM()?.a;
    if (!(svgScale > 0 && cameraScale > 0) || cameraScale / svgScale < CULLING_MIN_ZOOM) {
      showAll();
      return;
    }
    const box = svg.getBoundingClientRect();
    const rectangle = visibleWorldRect(svg, camera, Math.max(box.width, box.height));
    paths.forEach((path, index) => {
      if (!hidden.has(path) || !intersects(bounds[index], rectangle)) return;
      path.style.display = '';
      hidden.delete(path);
    });
  }
  return {
    showAll,
    expand,
    // Culling again after the camera stops waits two frames, so the frame
    // that shows the arrival (new labels, drawings starting) is not also made
    // to measure the whole map (about 30 ms of layout). Pausing stays
    // immediate so all the water is there before the camera moves.
    // Original: setPaused(value) { paused = value; update(); }
    setPaused(value) {
      paused = value;
      cancelAnimationFrame(pending);
      pending = 0;
      if (value) {
        update();
        return;
      }
      pending = requestAnimationFrame(() => {
        pending = requestAnimationFrame(() => {
          pending = 0;
          update();
        });
      });
    },
    destroy() {
      cancelAnimationFrame(pending);
      observer.disconnect();
      for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.removeEventListener(type, transition);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      showAll();
    },
  };
}
