// Work in the same counter-scaled SVG units as the island names.
// Most islands a "Détail" seal may hold once a group has been opened. The
// overview keeps its few large seals; opening one zooms in, and if it holds
// more than this many islands it is split again into smaller seals (cut in two
// along its longer side, again and again), so every level stays easy to read.
// Change this one number to make the inner groups larger.
export const MAX_GROUP_SIZE = 6;
const MIN_GROUP_SIZE = 3;

function splitCluster(members, maxSize) {
  if (members.length <= maxSize) return [members];
  const xs = members.map(i => i.anchor[0]), ys = members.map(i => i.anchor[1]);
  const axis = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys) ? 0 : 1;
  const sorted = [...members].sort((a, b) => a.anchor[axis] - b.anchor[axis]);
  const half = Math.ceil(sorted.length / 2);
  return [...splitCluster(sorted.slice(0, half), maxSize), ...splitCluster(sorted.slice(half), maxSize)];
}

// The island a seal's leader runs to: the one of its group nearest the star.
export const nearestIsland = (members, x, y) => members.reduce((best, island) =>
  Math.hypot(island.anchor[0] - x, island.anchor[1] - y)
    < Math.hypot(best.anchor[0] - x, best.anchor[1] - y) ? island : best);

// Steps by which a seal can move aside, shortest first (label units).
const ASIDE = Array.from({ length: 13 * 13 }, (_, i) => [(i % 13 - 6) * 6, (Math.floor(i / 13) - 6) * 6])
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

// `isFree(x, y)` (label units) says whether a seal set there stays off every
// island; seals try the right, the left, below and above their group.
// `covers(x, y, to)` says whether one set there covers a village on the
// mainland, or its leader to the point `to` crosses one: such a seal moves
// aside as little as it can (Dec 23). Original: no such test.
export function groupSmallIslands(records, zoom, maxSize = Infinity, isFree = () => true, covers = () => false) {
  const nearby = records.filter(({ anchor, bounds: b }) => anchor &&
    Math.max(b.right - b.left, b.bottom - b.top) * zoom <= 42);
  const remaining = new Set(nearby);
  const groups = [];
  const seals = [];
  for (const seed of remaining) {
    const members = [seed];
    remaining.delete(seed);
    for (const island of members) {
      for (const other of remaining) {
        if (Math.hypot(island.anchor[0] - other.anchor[0], island.anchor[1] - other.anchor[1]) * zoom > 72) continue;
        members.push(other);
        remaining.delete(other);
      }
    }
    // Original: one seal for the whole cluster, however many islands it held.
    for (const part of splitCluster(members, maxSize)) {
      if (part.length < MIN_GROUP_SIZE) continue;
      const x = Math.min(...part.map(i => i.bounds.left));
      const y = Math.min(...part.map(i => i.bounds.top));
      const width = Math.max(...part.map(i => i.bounds.right)) - x;
      const height = Math.max(...part.map(i => i.bounds.bottom)) - y;
      // A seal (star at x, name to its right, about 130 x 20 px) goes beside
      // its group: right, left, below or above, stepping past other seals,
      // and never on an island (so never on Montréal).
      // Original: always to the right, wherever that landed.
      const middle = (y + height * .55) * zoom, centre = (x + width / 2) * zoom;
      const spots = [26, 90].flatMap(reach => [
        ...[0, 40, -40, 80, -80].map(step => [(x + width) * zoom + reach, middle + step]),
        ...[0, 40, -40, 80, -80].map(step => [x * zoom - 130 - reach, middle + step]),
        [centre - 60, (y + height) * zoom + reach], [centre - 60, y * zoom - reach],
      ]);
      const clear = ([sx, sy]) => !seals.some(s => Math.abs(s.x - sx) < 152 && Math.abs(s.y - sy) < 40);
      const spot = spots.find(spot => clear(spot) && isFree(...spot));
      // No free water or mainland nearby (a cluster in a narrow channel): no
      // seal at this zoom; its islands stay clickable and are named once the
      // map is zoomed in enough for them to stand on their own.
      if (!spot) continue;
      const [sx, sy] = spot;
      seals.push({ x: sx, y: sy });
      groups.push({ members: part, x: sx / zoom, y: sy / zoom, bounds: { x, y, width, height } });
    }
  }
  seals.forEach((seal, i) => {
    const group = groups[i];
    const inTheWay = ([x, y]) => covers(x, y, nearestIsland(group.members, x / zoom, y / zoom).anchor.map(v => v * zoom));
    if (!inTheWay([seal.x, seal.y])) return;
    const isOpen = ([x, y]) => !seals.some(s => s !== seal && Math.abs(s.x - x) < 152 && Math.abs(s.y - y) < 28)
      && isFree(x, y - 8) && isFree(x, y + 8);
    const spots = ASIDE.map(([dx, dy]) => [seal.x + dx, seal.y + dy]);
    const spot = spots.find(spot => !inTheWay(spot) && isOpen(spot))
      ?? (covers(seal.x, seal.y) ? spots.find(spot => !covers(...spot) && isOpen(spot)) : null);
    if (!spot) return;
    [seal.x, seal.y] = spot;
    [group.x, group.y] = [seal.x / zoom, seal.y / zoom];
  });
  return groups;
}

// Names of an opened group, set as an index in two aligned columns, one on
// each side of the group, like the captions of an old chart. Each leader runs
// from the island to a vertical gutter beside the column, then straight into
// the name. Names keep the top-to-bottom order of their islands, and any two
// neighbouring leaders that still cross swap places, so the lines stay apart.
// Every member keeps its name and stays clickable.
// Original: two columns pushed down from each island's height, with straight
// leaders, which crossed once a group held many islands.
const ROW = 22;      // vertical distance between names, screen px
const GUTTER = 12;   // gap between the group and the leader gutter
const INSET = 6;     // gap between the gutter and the names

function crosses(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

// Spread ideal heights at least ROW apart, keeping each run of names centred
// on the islands it labels (rather than pushing everything downwards).
function spread(ideals) {
  const blocks = [];
  ideals.forEach((ideal, index) => {
    blocks.push({ first: index, count: 1, sum: ideal });
    for (;;) {
      const last = blocks[blocks.length - 1], previous = blocks[blocks.length - 2];
      if (!previous) break;
      const top = b => b.sum / b.count - (b.count - 1) * ROW / 2;
      if (top(previous) + previous.count * ROW <= top(last)) break;
      previous.count += last.count;
      previous.sum += last.sum;
      blocks.pop();
    }
  });
  return blocks.flatMap(b => Array.from({ length: b.count },
    (_, i) => b.sum / b.count - (b.count - 1) * ROW / 2 + i * ROW));
}

export function regionLabels(records, zoom, measure) {
  if (!records.length) return [];
  const sorted = [...records].sort((a, b) => a.anchor[0] - b.anchor[0]);
  const middle = Math.ceil(sorted.length / 2);
  return [sorted.slice(0, middle), sorted.slice(middle)].flatMap((column, index) => {
    const side = index === 0 ? -1 : 1;
    // Each column's gutter hugs its own islands, which keeps leaders short.
    const gutter = side < 0
      ? Math.min(...column.map(i => i.bounds.left)) * zoom - GUTTER
      : Math.max(...column.map(i => i.bounds.right)) * zoom + GUTTER;
    const islands = column.sort((a, b) => a.anchor[1] - b.anchor[1]);
    const heights = spread(islands.map(island => island.anchor[1] * zoom));
    const leader = (island, y) => [[island.anchor[0] * zoom, island.anchor[1] * zoom], [gutter, y], [gutter + side * INSET, y]];
    // Swap neighbours whose leaders cross; a few passes settle any group.
    const slots = islands.map((_, i) => i);
    for (let pass = 0; pass < islands.length; pass++) {
      let swapped = false;
      for (let i = 0; i + 1 < islands.length; i++) {
        const a = leader(islands[slots[i]], heights[i]), b = leader(islands[slots[i + 1]], heights[i + 1]);
        if (crosses(a[0], a[1], b[0], b[1])) {
          [slots[i], slots[i + 1]] = [slots[i + 1], slots[i]];
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    return slots.map((islandIndex, row) => {
      const island = islands[islandIndex];
      const y = heights[row];
      const half = measure(island.name) / 2;
      const ax = island.anchor[0] * zoom, ay = island.anchor[1] * zoom;
      const dx = gutter + side * (INSET + half) - ax;
      const dy = y - ay;
      // Relative to the anchor, in the same units as the label offset.
      const leaderPoints = [[0, 0], [gutter - ax, dy], [gutter + side * INSET - ax, dy]];
      return { ...island, half, dx, dy, leaderPoints };
    });
  });
}
