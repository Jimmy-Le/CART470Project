// Smooth camera moves (Dec 22).
//
// The map is one large SVG: ~900 engraved lines, 300 coasts, the woods, the
// names, two sheets of paper grain. Changing the camera's transform makes the
// browser draw all of it again, 30 to 70 ms on an ordinary laptop, and it used
// to happen on every frame of a zoom, a drag or a flight to an island.
//
// Now, while the camera moves, the map already drawn is moved and scaled as a
// picture, which the graphics card does in well under a millisecond. The map
// itself is drawn again only when the picture has been scaled or slid too far
// to look right (the limits below), and once at the end, when it is sharp
// again. The camera's transform and the picture's together always give
// exactly the place asked for, so nothing jumps when one takes over.
//
// Zooming out is drawn ahead: the wider view it is going to is drawn first and
// shown enlarged, then shrinks into place. The other way round, the small
// picture would leave empty edges, and need many more redraws to fill them.
//
// show(camera, ahead): put this camera on the screen. camera: { zoom, dx, dy };
// ahead: the wider view to draw when the map must be drawn again, if known.

// How far the picture may be scaled up or down, or an edge of it brought into
// the screen (px; a margin of 200 px is drawn around the screen, see
// stylizedMapPreview.css), before the map is drawn again.
const SCALE_UP = 1.25;
const SCALE_DOWN = 0.8;
const SLIDE = 185;
// A wheel or pinch zoom-out draws this much wider than the screen shows, so that
// several notches of the wheel need one drawing.
export const OUT = 1.5;

// The view one step (a factor of `step`) further out, on the straight way from
// camera to target; null if the target is not farther out.
export function aheadOf(camera, target, step = SCALE_UP) {
  if (!(target.zoom < camera.zoom * 0.98)) return null;
  const zoom = Math.max(target.zoom, camera.zoom / step);
  const e = (camera.zoom - zoom) / (camera.zoom - target.zoom);
  return { zoom, dx: camera.dx + (target.dx - camera.dx) * e, dy: camera.dy + (target.dy - camera.dy) * e };
}

export function createGlide(svgRef, cameraRef, onRedraw) {
  let drawn = null; // the camera the map is drawn with, while moving
  let place = null; // where the map's box lies: { s, x, y, width, height, matrix }
  let limitUp = SCALE_UP;
  let limitDown = SCALE_DOWN;
  let moved = false; // the picture is away from its place

  function redraw(camera) {
    cameraRef.current.style.transform = `translate(${camera.dx}px, ${camera.dy}px) scale(${camera.zoom})`;
    drawn = { zoom: camera.zoom, dx: camera.dx, dy: camera.dy };
    settle();
    onRedraw(camera.zoom);
  }
  function settle() {
    if (!moved) return;
    svgRef.current.style.translate = svgRef.current.style.scale = '';
    moved = false;
  }
  // Move and scale the picture to this camera. Answers false if it would be
  // stretched too far or not fill the screen. out: the camera is zooming out
  // with a wider view known, so the picture need not be shrunk below its size.
  function put(camera, out) {
    const k = camera.zoom / drawn.zoom;
    const tx = place.s * (camera.dx - k * drawn.dx) + place.x * (1 - k);
    const ty = place.s * (camera.dy - k * drawn.dy) + place.y * (1 - k);
    const gap = Math.max(tx, ty, place.width - tx - k * place.width, place.height - ty - k * place.height);
    const up = out ? Math.max(limitUp, OUT) : limitUp;
    if (k > up * 1.001 || k < (out && out.zoom < camera.zoom * 0.98 ? 0.97 : limitDown) || gap > SLIDE * k) return false;
    const style = svgRef.current.style;
    style.translate = `${tx}px ${ty}px`;
    style.scale = String(k);
    moved = true;
    return true;
  }
  let last = null;
  function flush() {
    if (moved && last) redraw(last);
  }
  return {
    flush,
    // The map's place on the screen, as measured when the move began.
    base: () => place?.matrix ?? null,
    // from: the camera the map is drawn with now. step: how much scaling is
    // allowed between two redraws, for a flight.
    begin(from, step) {
      flush();
      const svg = svgRef.current;
      const matrix = svg?.getScreenCTM();
      if (!matrix) return;
      const box = svg.getBoundingClientRect();
      // Map units to pixels inside the svg's own box (the viewBox is fitted
      // into it, so there may be a margin). Only a plain scale is handled;
      // anything else falls back to drawing every frame.
      place = Math.abs(matrix.b) + Math.abs(matrix.c) > 1e-6 || !(matrix.a > 0) ? null
        : { s: matrix.a, x: matrix.e - box.left, y: matrix.f - box.top, width: box.width, height: box.height, matrix };
      limitUp = step ?? SCALE_UP;
      limitDown = step ? 1 / step : SCALE_DOWN;
      drawn = { zoom: from.zoom, dx: from.dx, dy: from.dy };
      last = from;
    },
    show(camera, ahead) {
      last = camera;
      if (!place || !drawn) { redraw(camera); return; }
      if (put(camera, ahead)) return;
      if (ahead && ahead.zoom < camera.zoom * 0.98) {
        redraw(ahead);
        if (put(camera, ahead)) return;
      }
      redraw(camera);
    },
    // The move is over: draw the map where it stopped.
    end() {
      flush();
      drawn = null; place = null; last = null;
    },
  };
}
