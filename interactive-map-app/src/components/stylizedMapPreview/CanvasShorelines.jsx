import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import WatercolorShorelines, { inkAt, loadLines } from './WatercolorShorelines.jsx';

const MAX_BUFFER_PIXELS = 4_000_000;
const PAN_MARGIN = 56; // CSS pixels outside each edge of the visible map.
const MAX_ZOOM_REUSE = 1.05; // Allow up to 5% temporary scaling of the ink.
const MIN_INK_ZOOM = 1.25;
let compiledLines;

// The generated tiles contain absolute M and relative l commands.
function tileBounds(path) {
  if (/[a-km-z]/i.test(path.replaceAll('M', ''))) return [-Infinity, -Infinity, Infinity, Infinity];
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  let x = 0, y = 0;
  for (const [, command, points] of path.matchAll(/([Ml])([^Ml]+)/g)) {
    const numbers = points.match(/[-+]?(?:\d*\.\d+|\d+)/g).map(Number);
    for (let i = 0; i < numbers.length; i += 2) {
      x = command === 'M' ? numbers[i] : x + numbers[i];
      y = command === 'M' ? numbers[i + 1] : y + numbers[i + 1];
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  return [left, top, right, bottom];
}

function drawFrame(context, viewport, lines, zoom, dx, dy) {
  const { scale, left, top, width, height, ratioX, ratioY, pen, ink } = viewport;
  const x = (left - dx) / zoom, y = (top - dy) / zoom;
  const right = x + width / scale / zoom, bottom = y + height / scale / zoom;
  const padding = pen / (scale * zoom);
  context.resetTransform();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.setTransform(scale * zoom * ratioX, 0, 0, scale * zoom * ratioY,
    -x * scale * zoom * ratioX, -y * scale * zoom * ratioY);
  context.strokeStyle = ink;
  context.lineWidth = pen / (scale * zoom);
  context.lineCap = context.lineJoin = 'round';
  for (const line of lines) {
    const { distance, tiles } = line;
    const opacity = inkAt(distance * zoom * scale, zoom);
    if (!opacity) continue;
    const visible = tiles.filter(({ bounds: [l, t, r, b] }) =>
      r >= x - padding && l <= right + padding && b >= y - padding && t <= bottom + padding);
    if (!visible.length) continue;
    // Several consecutive frames usually see the same tiles.
    if (line.visible?.length !== visible.length || visible.some((tile, index) => tile !== line.visible[index])) {
      line.visible = visible;
      line.strokePath = new Path2D();
      for (const tile of visible) line.strokePath.addPath(tile.path);
    }
    context.globalAlpha = opacity;
    context.stroke(line.strokePath);
  }
}

export default function CanvasShorelines({ controllerRef, zoom, dx, dy, preferWebGL = false }) {
  const [renderer, setRenderer] = useState(preferWebGL ? 'webgl2' : 'canvas');
  const [adaptiveZoom] = useState(() =>
    new URLSearchParams(window.location.search).get('shorelineZoom') === 'adaptive');
  const node = useRef(null);
  const canvas = useRef(null);
  const state = useRef({});
  const position = useRef({ zoom, dx, dy });

  const updateZoom = useCallback((z, tx, ty, wheelInMotion = false) => {
    position.current = { zoom: z, dx: tx, dy: ty };
    const { draw, viewport } = state.current;
    if (!draw || !viewport) return;
    const previous = state.current.painted;
    // The camera moves the bitmap. Give the final wheel frame exact ink again.
    if (previous?.viewport === viewport && previous.zoom === z &&
        Math.max(Math.abs(previous.dx - tx), Math.abs(previous.dy - ty)) * viewport.scale <= viewport.margin) return;
    if (adaptiveZoom && wheelInMotion && previous?.viewport === viewport &&
        previous.zoom > MIN_INK_ZOOM && z > MIN_INK_ZOOM &&
        coversZoomedView(previous, z, tx, ty)) return;
    state.current.painted = { viewport, zoom: z, dx: tx, dy: ty };
    node.current.style.display = z <= MIN_INK_ZOOM ? 'none' : '';
    if (z <= MIN_INK_ZOOM) return;
    node.current.setAttribute('transform',
      `translate(${(viewport.left - tx) / z} ${(viewport.top - ty) / z}) scale(${1 / z})`);
    draw(viewport, z, tx, ty);
  }, [adaptiveZoom]);

  useImperativeHandle(renderer === 'svg' ? null : controllerRef, () => ({ updateZoom }), [updateZoom]);
  useLayoutEffect(() => { updateZoom(zoom, dx, dy); }, [updateZoom, zoom, dx, dy]);
  useEffect(() => {
    if (renderer === 'svg') return;
    const svg = node.current.ownerSVGElement;
    const surface = node.current.firstElementChild;
    const canvasElement = canvas.current;
    const context = renderer === 'canvas' ? canvasElement.getContext('2d') : null;
    if (renderer === 'canvas' && (!context || typeof Path2D === 'undefined')) {
      setRenderer('svg');
      return;
    }
    let active = true;
    let gpu;
    const fallBackToCanvas = () => setRenderer('canvas');
    if (renderer === 'webgl2') canvasElement.addEventListener('webglcontextlost', fallBackToCanvas);
    function redraw() {
      const { zoom, dx, dy } = position.current;
      updateZoom(zoom, dx, dy);
    }
    function resize() {
      const matrix = svg.getScreenCTM();
      const bounds = svg.getBoundingClientRect();
      const scale = matrix?.a;
      if (!scale || !bounds.width || !bounds.height) return;
      const resolution = Math.min(devicePixelRatio || 1, 2,
        Math.sqrt(MAX_BUFFER_PIXELS / (bounds.width * bounds.height)));
      // Keep the existing resolution and pixel budget on large displays.
      const pixelHeadroom = Math.sqrt(MAX_BUFFER_PIXELS / (bounds.width * bounds.height)) / resolution - 1;
      const margin = Math.max(0, Math.min(PAN_MARGIN,
        Math.floor(pixelHeadroom * Math.min(bounds.width, bounds.height) / 2)));
      const width = bounds.width + 2 * margin;
      const height = bounds.height + 2 * margin;
      canvasElement.width = Math.max(1, Math.round(width * resolution));
      canvasElement.height = Math.max(1, Math.round(height * resolution));
      surface.setAttribute('width', String(width / scale));
      surface.setAttribute('height', String(height / scale));
      const style = getComputedStyle(svg);
      state.current.viewport = {
        scale, left: (bounds.left - matrix.e - margin) / scale, top: (bounds.top - matrix.f - margin) / scale,
        width, height, margin,
        ratioX: canvasElement.width / width, ratioY: canvasElement.height / height,
        pen: parseFloat(style.getPropertyValue('--smp-engraving-width')) || 1.05,
        ink: style.getPropertyValue('--smp-shore-ink').trim() || '#46676B',
      };
      redraw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(svg);
    const gpuModule = renderer === 'webgl2' ? import('./webglShorelines.js') : null;
    Promise.all([loadLines(), gpuModule]).then(([lines, webgl]) => {
      if (!active) return;
      if (webgl) {
        gpu = webgl.default(canvasElement, lines);
        if (!gpu) {
          fallBackToCanvas();
          return;
        }
        state.current.draw = gpu.draw;
      } else {
        compiledLines ??= lines.map(({ distance, paths }) => ({
          distance, tiles: paths.map(d => ({ path: new Path2D(d), bounds: tileBounds(d) })),
        }));
        state.current.draw = (view, z, x, y) => drawFrame(context, view, compiledLines, z, x, y);
      }
      redraw();
    }).catch(() => { if (active) setRenderer(renderer === 'webgl2' ? 'canvas' : 'svg'); });
    return () => {
      active = false;
      observer.disconnect();
      canvasElement.removeEventListener('webglcontextlost', fallBackToCanvas);
      gpu?.dispose();
      state.current = {};
    };
  }, [renderer, updateZoom]);

  if (renderer === 'svg') return <WatercolorShorelines controllerRef={controllerRef} zoom={zoom} />;
  return <g ref={node} data-shoreline-renderer={renderer} aria-hidden="true" pointerEvents="none">
    <foreignObject>
      <canvas key={renderer} ref={canvas} style={{ display: 'block', width: '100%', height: '100%' }} />
    </foreignObject>
  </g>;
}

function coversZoomedView(previous, zoom, dx, dy) {
  const ratio = zoom / previous.zoom;
  if (ratio < 1 / MAX_ZOOM_REUSE || ratio > MAX_ZOOM_REUSE) return false;

  const { left, top, width, height, scale, margin } = previous.viewport;
  // Project the cached bitmap's bounds into the current viewport.
  const x = ((left - previous.dx) * (ratio - 1) + dx - previous.dx) * scale;
  const y = ((top - previous.dy) * (ratio - 1) + dy - previous.dy) * scale;
  return x <= margin && y <= margin &&
    x + width * ratio >= width - margin && y + height * ratio >= height - margin;
}
