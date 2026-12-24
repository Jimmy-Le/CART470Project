import { GEOGRAPHIC_GROUPS, OVERVIEW_GROUP_ZOOM, CHANNEL_GROUP, isChannelRegion } from './geographicGroups.js';
import { OVERVIEW_GROUP_CALLOUTS, preferredDirections, shorelineAttachment } from './overviewCallouts.js';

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

// `isFree(x, y)` (label units) says whether a seal set there stays off every
// island; seals try the right, the left, below and above their group.
export function groupSmallIslands(records, zoom, maxSize = Infinity, isFree = () => true, isCrowded = () => false) {
  const overview = maxSize === Infinity && zoom <= OVERVIEW_GROUP_ZOOM;
  const nearby = records.filter(({ anchor, bounds: b }) => anchor &&
    Math.max(b.right - b.left, b.bottom - b.top) * zoom <= 42);
  const remaining = new Set(nearby);
  const groups = [];
  const seals = [];
  const assigned = new Set();

  function addGroup(members, config) {
    if (members.length < (config ? 2 : MIN_GROUP_SIZE)) return false;
    const x = Math.min(...members.map(i => i.bounds.left));
    const y = Math.min(...members.map(i => i.bounds.top));
    const width = Math.max(...members.map(i => i.bounds.right)) - x;
    const height = Math.max(...members.map(i => i.bounds.bottom)) - y;
    const bounds = { x, y, width, height };
    const tips = config?.tipIds ? members.filter(i => config.tipIds.includes(i.id)) : members;
    const preferred = config?.direction;
    const candidates = [];
    const callout = overview && OVERVIEW_GROUP_CALLOUTS[config?.id];
    if (callout) {
      const anchors = members.filter(island => callout.ids.includes(island.id));
      for (const [anchorIndex, island] of anchors.entries()) {
        for (const [angleIndex, direction] of preferredDirections(callout.direction).entries()) {
          const origin = callout.anchorX == null ? island.anchor : [
            island.bounds.left + (island.bounds.right - island.bounds.left) * callout.anchorX,
            island.bounds.bottom + 1,
          ];
          const anchor = shorelineAttachment(island, direction, origin);
          for (const offset of [0, 12, -10, 24]) {
            const reach = Math.max(20, callout.reach + offset) + 9;
            const sx = anchor[0] * zoom + direction[0] * reach;
            const sy = anchor[1] * zoom + direction[1] * reach;
            for (const sign of [callout.sign, -callout.sign]) {
              const score = anchorIndex * 8 + angleIndex * 9 + Math.abs(offset) + (sign !== callout.sign ? 18 : 0);
              candidates.push({ sx, sy, sign, center: sx + sign * 62, anchor, score });
            }
          }
        }
      }
    }
    // In the overview, try outward-facing anchors and allow either side of the star.
    for (const island of (tips.length ? tips : members)) {
      for (let angleIndex = 0; angleIndex < 12; angleIndex++) {
        const angle = angleIndex * Math.PI / 6;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const alignment = preferred ? (dx*preferred[0]+dy*preferred[1])/Math.hypot(...preferred) : 0;
        for (const reach of [27, 42, 62, 86, 115, 150]) {
          for (const sign of [dx < 0 ? -1 : 1, dx < 0 ? 1 : -1]) {
            const sx = island.anchor[0]*zoom+dx*reach;
            const sy = island.anchor[1]*zoom+dy*reach;
            const center = sx+sign*62;
            const score = (callout ? 150 : 0) + reach+(1-alignment)*(preferred?60:0)+(sign*dx<0?12:0);
            candidates.push({sx,sy,sign,center,anchor:island.anchor,score});
          }
        }
      }
    }
    candidates.sort((a,b)=>a.score-b.score);
    let spot;
    for (const candidate of candidates) {
      if (spot && candidate.score > spot.score + 36) break;
      if (seals.some(s => Math.abs(s.center-candidate.center)<142 && Math.abs(s.sy-candidate.sy)<28)
          || !isFree(candidate.sx,candidate.sy,candidate.sign,candidate.anchor,members,seals)) continue;
      spot ??= candidate;
      if (!isCrowded(candidate.center, candidate.sy, 72)) { spot = candidate; break; }
    }
    if (!spot) return false;
    seals.push(spot);
    groups.push({ members, x:spot.sx/zoom, y:spot.sy/zoom, bounds,
      labelSign:spot.sign, attachment:spot.anchor, config });
    members.forEach(island => { remaining.delete(island); assigned.add(island.id); });
    return true;
  }

  if (overview) for (const config of GEOGRAPHIC_GROUPS) {
    addGroup(records.filter(island => island.anchor && !assigned.has(island.id) && config.ids.includes(island.id)), config);
  }
  // The channel's long first focus still needs smaller, navigable seals.
  // Split along its mapped extent, even where the usual distance test would
  // leave tiny islands isolated between the two major shores.
  if (maxSize !== Infinity && records.length > MAX_GROUP_SIZE &&
      isChannelRegion(records.map(island => island.id))) {
    for (const part of splitCluster(records, 4)) addGroup(part, { ...CHANNEL_GROUP, tipIds: undefined });
  }
  // Keep the existing zoom-dependent automatic grouping for unassigned islands
  // and nested exploration within a selected region.
  for (const seed of remaining) {
    const members = [seed];
    remaining.delete(seed);
    for (const island of members) {
      for (const other of remaining) {
        if (Math.hypot(island.anchor[0]-other.anchor[0],island.anchor[1]-other.anchor[1])*zoom>72) continue;
        members.push(other);
        remaining.delete(other);
      }
    }
    for (const part of splitCluster(members,maxSize)) addGroup(part);
  }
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
