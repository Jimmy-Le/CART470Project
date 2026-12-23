//this file is about the camera movement of the map, including zooming and panning. It handles user interactions like mouse wheel, drag, and pinch gestures to update the camera position and zoom level. It also manages the transition between different camera states and ensures smooth animations during navigation.


import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { aheadOf, createGlide, OUT } from './cameraGlide.js';

// React owns settled cameras. During a gesture only this hook writes the camera DOM.
// The final frame is committed to React before normal rendering takes over again.
export default function useMapCamera({ width, height, hasMap, onSelectionChange, onNavigationStart,
  onOverviewReturn, onClickMoveEnd, onCameraFrame }) {
  const [camera, setCamera] = useState(null);
  const [arrival, setArrival] = useState('quiet');
  const [phase, setPhase] = useState('visible');
  const [focusZoom, setFocusZoom] = useState(1);
  const svgRef = useRef(null);
  const cameraRef = useRef(null);
  // Moves the drawn map as a picture between redraws (cameraGlide.js, Dec 22).
  const glide = useRef(null);
  glide.current ??= createGlide(svgRef, cameraRef, (zoom) => callbacks.current.onCameraFrame(zoom));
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
    setCamera(next ? position : null);
    callbacks.current.onSelectionChange(id ?? null);
  }, []);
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
    function point(x, y) {
      if (!inverse) {
        // Measured with the map drawn in place: while it glides, its own box
        // is moved and scaled. Known already during a gesture.
        inverse = glide.current.base()?.inverse() ?? svg.getScreenCTM().inverse();
      }
      return new DOMPoint(x, y).matrixTransform(inverse);
    }
    let displayed;
    let outward = null; // zooming out: the point of the screen it is centred on
    let previousTime;
    let smooth = false;
    let idle = false;
    function commit() {
      if (!gestureCamera.current || frame || !idle) return;
      commitCamera(gestureCamera.current);
      setPhase('visible');
      svg.classList.remove('smp-zooming');
      outward = null;
      glide.current.end();
    }
    // Where a zoom-out will be if it goes on: the view to draw ahead.
    function wider(now, goal) {
      const zoom = Math.max(1, now / OUT);
      if (zoom > goal.zoom) return aheadOf(displayed, goal, OUT);
      return { zoom, ...held(zoom, outward, outward, goal) };
    }
    // The camera's shift at this zoom that keeps `from` (seen with prev) at `to`.
    function held(zoom, from, to, prev) {
      const ratio = zoom / prev.zoom;
      return {
        dx: Math.max(width * (.7 - zoom), Math.min(width * .3, to.x - (from.x - prev.dx) * ratio)),
        dy: Math.max(height * (.7 - zoom), Math.min(height * .3, to.y - (from.y - prev.dy) * ratio)),
      };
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
      // Original (before Dec 22): the camera's transform was written here on
      // every frame, so the browser drew the whole map again each time.
      glide.current.show({ zoom, dx, dy }, outward && wider(zoom, goal));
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
        glide.current.flush();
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
      outward = factor < 1 ? to : factor > 1 ? null : outward;
      const camera = {
        region: zoom > (region.current?.overviewZoom ?? Infinity) * 1.15 ? region.current : null,
        id: destination.current, manual: true, zoom,
        ...held(zoom, from, to, prev),
      };
      gestureCamera.current = camera;
      if (!svg.classList.contains('smp-zooming')) glide.current.begin(prev);
      svg.classList.add('smp-zooming');
      if (!frame) frame = requestAnimationFrame(draw);
      // While a finger or the button is still down the move is not over: one slow
      // frame must not end it and draw the whole map again between two moves.
      // Original: 120 ms always.
      rest(touches.size ? 400 : 120);
    }
    function rest(delay) {
      clearTimeout(settle);
      settle = setTimeout(() => {
        idle = true;
        commit();
      }, delay);
    }
    function wheel(e) {
      if (!frame) inverse = null;
      e.preventDefault();
      const anchor = point(e.clientX, e.clientY);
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
        if (gestureCamera.current) rest(120);
        blockClick.current = performance.now() + 300;
      }
    }
    // A click transition must not compete with an unfinished gesture frame.
    function cancel() {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      frame = 0;
      gestureCamera.current = null;
      outward = null;
      svg.classList.remove('smp-zooming');
      glide.current.end();
    }
    cancelGesture.current = cancel;
    svg.addEventListener('wheel', wheel, { passive: false });
    svg.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      cancel();
      cancelGesture.current = null;
      svg.removeEventListener('wheel', wheel);
      svg.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [hasMap, commitCamera, width, height]);

  // Keep the existing departure and arrival timing for click navigation.
  function moveTo(next) {
    const id = next?.id ?? null;
    if (destination.current === id && !gestureCamera.current && !region.current && !next) return;
    cancelAnimationFrame(flight.current);
    svgRef.current?.classList.remove('smp-flying');
    // The camera's own transform holds the place shown again (a click may stop
    // a gesture or a flight half way).
    glide.current.end();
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
      // A long flight (the overview to a tiny island is 800 times) is redrawn
      // in about five steps, a short one in one or two; the names are hidden.
      const steps = Math.max(1, Math.min(5, Math.ceil(Math.abs(Math.log(target.zoom / start.a)) / Math.log(2.2))));
      const step = Math.max(2.2, Math.max(target.zoom / start.a, start.a / target.zoom) ** (1 / steps));
      glide.current.begin({ zoom: start.a, dx: start.e, dy: start.f }, step);
      let started;
      function draw(time) {
        started ??= time;
        const t = Math.min(1, (time - started) / duration);
        const eased = t * t * (3 - 2 * t);
        const scale = start.a + (target.zoom - start.a) * eased;
        const x = start.e + (target.dx - start.e) * eased;
        const y = start.f + (target.dy - start.f) * eased;
        // Flying out: the view to draw ahead, one step further along the way.
        const now = { zoom: scale, dx: x, dy: y };
        glide.current.show(now, aheadOf(now, target, step));
        if (t < 1) {
          flight.current = requestAnimationFrame(draw);
        } else {
          // One frame later: dropping the class restyles the whole map, so it
          // is kept out of the frame that commits the arrival.
          // Original: removed here, in the same frame.
          requestAnimationFrame(() => svgRef.current?.classList.remove('smp-flying'));
          glide.current.end();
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
    const zoom = Math.min(2048, 0.62 * Math.min(width / bounds.width, height / bounds.height));
    moveTo({
      id, region, zoom,
      dx: width / 2 - (bounds.x + bounds.width / 2) * zoom,
      dy: height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });
  }

  // Frame a region while keeping the island selected, e.g. an island with
  // all its linked islands. Unlike focusIsland, it also moves when the island
  // is already selected. fill: share of the screen the region may take.
  function frameSelection(id, bounds, fill = 0.62) {
    const zoom = Math.min(2048, fill * Math.min(width / bounds.width, height / bounds.height));
    moveTo({
      id, zoom,
      dx: width / 2 - (bounds.x + bounds.width / 2) * zoom,
      dy: height / 2 - (bounds.y + bounds.height / 2) * zoom,
    });
  }

  const zoom = camera?.zoom ?? 1;
  const dx = camera?.dx ?? 0;
  const dy = camera?.dy ?? 0;
  return {
    camera, svgRef, cameraRef, phase, arrival, focusZoom, focusIsland: focusBounds, frameSelection,
    focusRegion: (members, bounds) => focusBounds(null, bounds, { members, overviewZoom: zoom }),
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
