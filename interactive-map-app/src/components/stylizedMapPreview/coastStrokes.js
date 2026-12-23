// Coastlines cut into short pieces (Dec 15, performance).
//
// The browser draws the map in tiles of a few hundred pixels, and each tile
// that touches an island re-traced that island's whole coastline stroke: the
// coasts were ~40% of the drawing time of every zoom and drag frame. Cut into
// short open pieces with round caps, each tile only traces the pieces that
// cross it (about a third less work per frame in tests).
//
// The outline is the same shape: a stroke with round joins is every point
// within half the pen width of the line, and so is a set of round-capped
// pieces of that line that meet end to end. Only for opaque pens: with a
// see-through pen the overlapping caps would show darker dots, so the quieter
// "inert" islands (stroke-opacity) keep their single path.

const POINTS_PER_PIECE = 64;
// Paths are written as absolute M / L / Z commands (mapGeometry.js,
// baseMapCoastlines.js). Anything else is drawn as one piece, as before.
const SIMPLE_PATH = /^[MLZ0-9.,eE\s-]*$/;

const cache = new WeakMap();

// Pieces of an island record's coastline, as path data strings.
export function coastPieces(record) {
  if (cache.has(record)) return cache.get(record);
  const d = record.path ?? '';
  let pieces;
  if (!SIMPLE_PATH.test(d)) {
    pieces = [d];
  } else {
    pieces = [];
    for (const ring of d.split('M')) {
      if (!ring.trim()) continue;
      const closed = ring.includes('Z');
      const points = ring.replace(/Z/g, '').split('L').map(point => point.trim()).filter(Boolean);
      if (closed && points.length > 1) points.push(points[0]);
      if (points.length < 2) {
        pieces.push('M' + ring);
        continue;
      }
      for (let i = 0; i < points.length - 1; i += POINTS_PER_PIECE) {
        pieces.push('M' + points.slice(i, i + POINTS_PER_PIECE + 1).join('L'));
      }
    }
  }
  cache.set(record, pieces);
  return pieces;
}
