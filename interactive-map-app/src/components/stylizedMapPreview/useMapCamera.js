//this file is about the camera movement of the map, including zooming and panning. It handles user interactions like mouse wheel, drag, and pinch gestures to update the camera position and zoom level. It also manages the transition between different camera states and ensures smooth animations during navigation.


import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

// React owns settled cameras. During a gesture only this hook writes the camera DOM.
// The final frame is committed to React before normal rendering takes over again.
import { currentExplorationPath } from './islandExploration.js';

export default function useMapCamera({ width, height, hasMap, cacheWheelCoordinates, onSelectionChange, onNavigationStart,
  onOverviewReturn, onClickMoveEnd, onCameraFrame }) {
  const [camera, setCamera] = useState(null);
  const [arrival, setArrival] = useState('quiet');
  const [phase, setPhase] = useState('visible');
  const [focusZoom, setFocusZoom] = useState(1);
  const svgRef = useRef(null);
  const cameraRef = useRef(null);
  const timer = useRef(null);
  const destination = useRef(null);
  const region = useRef(null);
  const cancelGesture = useRef(null);
  const callbacks = useRef(null);
  useLayoutEffect(() => {
    callbacks.current = { onSelectionChange, onNavigationStart, onOverviewReturn, onClickMoveEnd, onCameraFrame };
  });
  const flight = useRef(0);
  useEffect(() => () => {
    clearTimeout(timer.current);
    cancelAnimationFrame(flight.current);
  }, []);

  const commitCamera = useCallback(next => {
    const { id, ...position } = next ?? {};
    if (next?.manual && position.region?.explorationPath) {
      const { zoom, dx, dy } = position;
      const view = [(width / 2 - dx) / zoom, (height / 2 - dy) / zoom, width / 2 / zoom, height / 2 / zoom];
      const path = currentExplorationPath(next, view);
      const active = path.at(-1);
      position.region = active ? { members: active.ids, explorationPath: path } : null;
      region.current = position.region;
      gestureCamera.current.region = position.region;
    }
    setCamera(next ? position : null);
    callbacks.current.onSelectionChange(id ?? null);
  }, [width, height]);
  const gestureCamera = useRef(null);
  const blockClick = useRef(0);
  // Wheel, drag and pinch share the same SVG coordinate conversion.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const touches = new Map();
    let frame = 0;
    let settle;
    let inverse;
    let wheelInverse;
    const invalidateWheelCoordinates = () => { wheelInverse = null; };
    function point(x, y) {
      inverse ??= svg.getScreenCTM().inverse();
      return new DOMPoint(x, y).matrixTransform(inverse);
    }
    let displayed;
    let previousTime;
    let smooth = false;
    let idle = false;
    function commit() {
      if (!gestureCamera.current || frame || !idle) return;
      invalidateWheelCoordinates();
      commitCamera(gestureCamera.current);
      setPhase('visible');
      svg.classList.remove('smp-zooming');
    }
    function draw(time) {
      frame = 0;
      inverse = null;
      const goal = gestureCamera.current;
      if (!goal) return;
      const dt = previousTime == null ? 16 : time - previousTime;
      previousTime = time;
      const weight = smooth ? -Math.expm1(-dt / 42) : 1;
      const moving = weight < 1 && (
        Math.abs(goal.zoom / displayed.zoom - 1) > .0001 ||
        Math.abs(goal.dx - displayed.dx) > .1 || Math.abs(goal.dy - displayed.dy) > .1
      );
      const blend = moving ? weight : 1;
      const zoom = displayed.zoom + (goal.zoom - displayed.zoom) * blend;
      const dx = displayed.dx + (goal.dx - displayed.dx) * blend;
      const dy = displayed.dy + (goal.dy - displayed.dy) * blend;
      cameraRef.current.style.transform = `translate(${dx}px, ${dy}px) scale(${zoom})`;
      callbacks.current.onCameraFrame(zoom, dx, dy, smooth && moving);
      displayed = { zoom, dx, dy };
      if (moving) frame = requestAnimationFrame(draw);
      else commit();
    }
    function zoomAt(from, to, factor, easeWheel = false) {
      clearTimeout(timer.current);
      cancelAnimationFrame(flight.current);
      // A pan or a zoom-in only needs the water just around the view; a zoom-out
      // may reveal much more (see mapCulling.js, expand).
      if (!svg.classList.contains("smp-zooming")) callbacks.current.onNavigationStart(undefined, { nearby: factor >= 1 });
      let prev = gestureCamera.current;
      if (!prev) {
        const matrix = new DOMMatrix(getComputedStyle(cameraRef.current).transform);
        prev = { zoom: matrix.a, dx: matrix.e, dy: matrix.f };
      }
      if (!svg.classList.contains('smp-zooming') || !displayed) {
        displayed = prev;
        previousTime = null;
      }
      idle = false;
      smooth = easeWheel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const zoom = Math.max(1, Math.min(2048, prev.zoom * factor));
      const ratio = zoom / prev.zoom;
      const camera = {
        region: region.current?.explorationPath || zoom > (region.current?.overviewZoom ?? Infinity) * 1.15
          ? region.current : null,
        id: destination.current, manual: true, zoom,
        dx: Math.max(width * (.7 - zoom), Math.min(width * .3, to.x - (from.x - prev.dx) * ratio)),
        dy: Math.max(height * (.7 - zoom), Math.min(height * .3, to.y - (from.y - prev.dy) * ratio)),
      };
      gestureCamera.current = camera;
      svg.classList.add('smp-zooming');
      if (!frame) frame = requestAnimationFrame(draw);
      clearTimeout(settle);
      settle = setTimeout(() => {
        idle = true;
        commit();
      }, 120);
    }
    function wheel(e) {
      if (!frame) inverse = null;
      e.preventDefault();
      // Only the inner map moves. Reuse the root SVG's matrix for this burst.
      if (cacheWheelCoordinates) wheelInverse ??= svg.getScreenCTM().inverse();
      const anchor = wheelInverse
        ? new DOMPoint(e.clientX, e.clientY).matrixTransform(wheelInverse)
        : point(e.clientX, e.clientY);
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? svg.clientHeight : 1);
      zoomAt(anchor, anchor, Math.exp(-pixels * (e.ctrlKey ? .012 : .002)), true);
    }
    function pair() {
      const [a, b] = touches.values();
      return { center: point((a.x + b.x) / 2, (a.y + b.y) / 2), span: Math.hypot(a.x - b.x, a.y - b.y) };
    }
    let dragging = false;
    function down(e) {
      inverse = null;
      if (e.button !== 0 || touches.size >= 2) return;
      if (!touches.size) blockClick.current = 0;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) {
        dragging = true;
        for (const id of touches.keys()) svg.setPointerCapture(id);
        blockClick.current = Infinity;
      }
    }
    function move(e) {
      const previous = touches.get(e.pointerId);
      if (!previous) return;
      const next = { x: e.clientX, y: e.clientY };
      if (!dragging) {
        if (Math.hypot(next.x - previous.x, next.y - previous.y) < 6) return;
        dragging = true;
        svg.setPointerCapture(e.pointerId);
        blockClick.current = Infinity;
      }
      const before = touches.size === 2 && pair();
      touches.set(e.pointerId, next);
      if (before) {
        const after = pair();
        if (before.span && after.span) zoomAt(before.center, after.center, after.span / before.span);
      } else {
        zoomAt(point(previous.x, previous.y), point(next.x, next.y), 1);
      }
    }
    function up(e) {
      if (!touches.delete(e.pointerId)) return;
      if (!touches.size && dragging) {
        dragging = false;
        blockClick.current = performance.now() + 300;
      }
    }
    // A click transition must not compete with an unfinished gesture frame.
    function cancel() {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      frame = 0;
      gestureCamera.current = null;
      invalidateWheelCoordinates();
      svg.classList.remove('smp-zooming');
    }
    cancelGesture.current = cancel;
    svg.addEventListener('wheel', wheel, { passive: false });
    svg.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    let observer;
    const visualViewport = window.visualViewport;
    if (cacheWheelCoordinates) {
      observer = new ResizeObserver(invalidateWheelCoordinates);
      observer.observe(svg);
      window.addEventListener('scroll', invalidateWheelCoordinates, true);
      window.addEventListener('resize', invalidateWheelCoordinates);
      visualViewport?.addEventListener('scroll', invalidateWheelCoordinates);
      visualViewport?.addEventListener('resize', invalidateWheelCoordinates);
    }
    return () => {
      cancel();
      cancelGesture.current = null;
      svg.removeEventListener('wheel', wheel);
      svg.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (observer) {
        observer.disconnect();
        window.removeEventListener('scroll', invalidateWheelCoordinates, true);
        window.removeEventListener('resize', invalidateWheelCoordinates);
        visualViewport?.removeEventListener('scroll', invalidateWheelCoordinates);
        visualViewport?.removeEventListener('resize', invalidateWheelCoordinates);
      }
    };
  }, [hasMap, commitCamera, width, height, cacheWheelCoordinates]);

  // Keep the existing departure and arrival timing for click navigation.
  function moveTo(next) {
    const id = next?.id ?? null;
    if (destination.current === id && !gestureCamera.current && !region.current && !next) return;
    cancelAnimationFrame(flight.current);
    svgRef.current?.classList.remove('smp-flying');
    const current = new DOMMatrix(getComputedStyle(cameraRef.current).transform);
    const target = next ?? { zoom: 1, dx: 0, dy: 0 };
    const ratio = target.zoom / current.a;
    const shiftX = (width / 2 - current.e) * ratio + target.dx - width / 2;
    const shiftY = (height / 2 - current.f) * ratio + target.dy - height / 2;
    const nearby = Math.abs(Math.log2(ratio)) < .22 &&
      Math.hypot(shiftX / width, shiftY / height) < .10;
    const gentleFocus = nearby && id === 'montreal';
    // Leaving a selected island for the overview always animates, even when
    // the two views are close (Montréal's view is almost the overview).
    // Original: such a return counted as "quiet" and jumped straight there.
    const gentleReturn = nearby && !next && Boolean(destination.current);
    const switchingIsland = Boolean(id && destination.current && id !== destination.current);
    const quiet = nearby && !gentleFocus && !gentleReturn && !switchingIsland;
    if (gentleFocus) next = { ...next, gentleFocus: true };
    const nextArrival = switchingIsland ? 'island' : quiet ? 'quiet' : !next || ratio < .8 ? 'overview' : 'island';
    function commitSelection(camera) {
      setFocusZoom(camera?.zoom ?? 1);
      setArrival(nextArrival);
      commitCamera(camera);
    }
    if (gestureCamera.current) {
      setCamera({ zoom: current.a, dx: current.e, dy: current.f, manual: true });
    }
    cancelGesture.current?.();
    svgRef.current?.classList.remove('smp-zooming');
    gestureCamera.current = null;
    // flight: a click navigation (not a wheel/drag gesture), with its target.
    // Original: onNavigationStart(next?.zoom).
    callbacks.current.onNavigationStart(next?.zoom, { flight: true, id });
    region.current = next?.region ?? null;
    destination.current = id;
    clearTimeout(timer.current);
    if (quiet && next) {
      commitSelection({ ...next, zoom: current.a, dx: current.e, dy: current.f });
      setPhase('visible');
      return;
    }
    if (quiet || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      commitSelection(next);
      setPhase('visible');
      return;
    }
    setPhase('sinking');
    timer.current = setTimeout(() => {
      if (!next) callbacks.current.onOverviewReturn();
      setPhase('hidden');
      const element = cameraRef.current;
      const start = new DOMMatrix(getComputedStyle(element).transform);
      const duration = gentleFocus || gentleReturn ? 320 : 850;
      // Faster drawing while flying (see .smp-flying in stylizedMapPreview.css).
      svgRef.current?.classList.add('smp-flying');
      let started;
      function draw(time) {
        started ??= time;
        const t = Math.min(1, (time - started) / duration);
        const eased = t * t * (3 - 2 * t);
        const scale = start.a + (target.zoom - start.a) * eased;
        const x = start.e + (target.dx - start.e) * eased;
        const y = start.f + (target.dy - start.f) * eased;
        element.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
        callbacks.current.onCameraFrame(scale, x, y);
        if (t < 1) {
          flight.current = requestAnimationFrame(draw);
        } else {
          // One frame later: dropping the class restyles the whole map, so it
          // is kept out of the frame that commits the arrival.
          // Original: removed here, in the same frame.
          requestAnimationFrame(() => svgRef.current?.classList.remove('smp-flying'));
          commitSelection(next);
          setPhase('visible');
          if (!next) callbacks.current.onClickMoveEnd();
        }
      }
      flight.current = requestAnimationFrame(draw);
    }, 210);
  }
  function focusBounds(id, bounds, region = null) {
    if (id && id === destination.current) return;
    frameSelection(id, bounds, 0.62, region);
  }

  function frameSelection(id, bounds, fill = 0.62, region = null) {
    const zoom = Math.min(2048, fill * Math.min(width / bounds.width, height / bounds.height));
    moveTo({
      id, region, zoom,
      dx: width / 2 - (bounds.x + bounds.width / 2) * zoom,
      dy: height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });
  }

  const zoom = camera?.zoom ?? 1;
  const dx = camera?.dx ?? 0;
  const dy = camera?.dy ?? 0;
  return {
    camera, svgRef, cameraRef, phase, arrival, focusZoom, focusIsland: focusBounds, frameSelection,
    focusRegion: (members, bounds, explorationPath) => focusBounds(null, bounds, { members, overviewZoom: zoom, explorationPath }),
    resetCamera: () => moveTo(null),
    captureClick(event) {
      if (performance.now() < blockClick.current) event.stopPropagation();
    },
    cameraStyle: {
      transitionProperty: 'none',
      transitionDuration: camera?.gentleFocus ? '320ms' : undefined,
      transform: `translate(${dx}px, ${dy}px) scale(${zoom})`,
    },
  };
}
