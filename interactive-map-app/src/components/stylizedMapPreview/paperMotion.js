/**
 * Synchronizes the paper texture with map movement.
 * Adjusts the texture position during panning and zooming
 * while keeping the paper grain at a consistent visual size.
 *
 * Prevents the paper texture from appearing disconnected
 * from the map during camera movement.
 */

// Track translation at the viewport centre while removing geographic enlargement.
// Midpoint compensation also stays stable for a large zoom step or interrupted focus.
export function paperDisplacement(previous, current, center, referenceScale = 1) {
  const zoomChange = 2 * (current.scale - previous.scale) / (current.scale + previous.scale);
  // Zooming across distant islands can otherwise race through thousands of tiles.
  // Pure pans stay pixel-for-pixel; zoom travel uses the overview scale instead.
  const travel = Math.abs(zoomChange) > 1e-6
    ? 1 / Math.max(1, Math.sqrt(previous.scale * current.scale) / referenceScale)
    : 1;
  return {
    x: (current.x - previous.x + (center.x - (current.x + previous.x) / 2) * zoomChange) * travel,
    y: (current.y - previous.y + (center.y - (current.y + previous.y) / 2) * zoomChange) * travel,
  };
}

export function createPaperMotion(svg, camera, paper) {
  let previous = null;
  let x = 0, y = 0;
  let tile = 384;
  let referenceScale = 1;
  let frame = 0;
  const transitions = new Set();
  const wrap = value => ((value % tile) + tile) % tile;

  function update() {
    const matrix = camera.getScreenCTM();
    if (!matrix) return;
    const bounds = paper.getBoundingClientRect();
    const current = {
      x: matrix.e - bounds.left, y: matrix.f - bounds.top,
      scale: Math.hypot(matrix.a, matrix.b),
    };
    if (!current.scale || !Number.isFinite(current.x + current.y + current.scale)) return;
    if (previous) {
      const delta = paperDisplacement(previous, current, { x: bounds.width / 2, y: bounds.height / 2 }, referenceScale);
      x = wrap(x + delta.x);
      y = wrap(y + delta.y);
      paper.style.backgroundPosition = `${x}px ${y}px`;
    }
    previous = current;
  }

  function tick() {
    frame = 0;
    update();
    if (transitions.size) frame = requestAnimationFrame(tick);
  }
  function transition(event) {
    if ((event.target !== svg && event.target !== camera) || event.propertyName !== 'transform') return;
    if (event.type === 'transitionrun') {
      transitions.add(event.target);
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      transitions.delete(event.target);
      update();
      if (!transitions.size) { cancelAnimationFrame(frame); frame = 0; }
    }
  }
  function resize() {
    // A resized viewBox is a new viewport, not a user pan. Keep the paper phase.
    tile = parseFloat(getComputedStyle(paper).backgroundSize) || 384;
    const matrix = svg.getScreenCTM();
    referenceScale = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
    previous = null;
    update();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(paper);
  for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.addEventListener(type, transition);
  resize();
  return {
    update,
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.removeEventListener(type, transition);
    },
  };
}
