/**
 * Displays island names on the map.
 * Manages label positioning, sizing, visibility, and animations.
 *
 * Adjusts labels according to the map zoom level
 * and reduces overlapping labels to improve readability.
 */

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { groupSmallIslands, MAX_GROUP_SIZE, nearestIsland } from './islandGroups.js';
import { villageBoxes } from './LandOrnamentLayer.jsx';

function titleScale(zoom, baseline) {
  return Math.max(.32, Math.min(1.8, (zoom / baseline) ** .45));
}

// The rendered coast paths contain straight M/L/Z segments. Cache their bounds
// so label placement also accounts for the edge of a neighbouring large island.
// Edges are bucketed in a coarse world-space grid so a label test only checks
// nearby coast segments instead of every segment of every island.
const coastCache = new WeakMap();
const GRID_CELL = 4;
const GRID_OFFSET = 4096;
const cellKey = (cx, cy) => (cx + GRID_OFFSET) * 8192 + (cy + GRID_OFFSET);
function shoresFor(records) {
  if (coastCache.has(records)) return coastCache.get(records);
  const edges = [];
  const grid = new Map();
  for (const island of records) {
    let start, previous;
    for (const match of island.path.matchAll(/([ML])(-?[\d.]+),(-?[\d.]+)|(Z)/g)) {
      const point = match[4] ? start : [Number(match[2]), Number(match[3])];
      if (match[1] === 'M') start = point;
      else if (previous && point) {
        const edge = [Math.min(previous[0], point[0]), Math.min(previous[1], point[1]),
          Math.max(previous[0], point[0]), Math.max(previous[1], point[1])];
        edges.push(edge);
        for (let cx = Math.floor(edge[0] / GRID_CELL); cx <= Math.floor(edge[2] / GRID_CELL); cx++) {
          for (let cy = Math.floor(edge[1] / GRID_CELL); cy <= Math.floor(edge[3] / GRID_CELL); cy++) {
            const key = cellKey(cx, cy);
            const bucket = grid.get(key);
            if (bucket) bucket.push(edge); else grid.set(key, [edge]);
          }
        }
      }
      previous = point;
    }
  }
  const shores = { edges, grid };
  coastCache.set(records, shores);
  return shores;
}

// Build the coast index ahead of time (called while the browser is idle).
export function warmLabelShores(records) {
  shoresFor(records);
  landFor(records);
}

// Each island's outline as rings, so a label can tell whether it would sit on
// another island. Rings are thinned to at most ~400 points: plenty for a test
// that only decides which island (if any) a label's centre falls on.
const landCache = new WeakMap();
function landFor(records) {
  if (landCache.has(records)) return landCache.get(records);
  const land = records.map(island => {
    const rings = island.path.split('Z').map(part => [...part.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)]
      .map(match => [Number(match[1]), Number(match[2])])).filter(ring => ring.length > 2)
      .map(ring => {
        const step = Math.max(1, Math.floor(ring.length / 400));
        return step === 1 ? ring : ring.filter((_, i) => i % step === 0);
      });
    return { id: island.id, bounds: island.bounds, rings };
  });
  landCache.set(records, land);
  return land;
}

// Size tiers for the compass's outer ring, by island area. Levels I to IV each
// show one band of islands only (I the largest, IV the smallest, crowded ones
// gathered into "Détail" seals); level V shows every island. The numbers are
// where each band ends, counting islands from the largest.
// Original: cumulative levels ending at 6, 14, 26, 45 and all islands.
export const DETAIL_TIERS = 5;
const TIER_COUNTS = [6, 18, 38, Infinity];
// Kept at every level as landmarks, lighter when outside the chosen band.
export const LANDMARKS = ['montreal', 'jesus', 'perrot', 'bizard'];
const tierCache = new WeakMap();
function tiersFor(records) {
  if (tierCache.has(records)) return tierCache.get(records);
  const area = ({ rings }) => Math.abs(rings.reduce((sum, ring) => sum + ring.reduce((s, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return s + x * ny - nx * y;
  }, 0), 0)) / 2;
  const ranked = landFor(records).map(entry => [entry.id, area(entry)]).sort((a, b) => b[1] - a[1]);
  const tiers = new Map(ranked.map(([id], rank) => [id, TIER_COUNTS.findIndex(count => rank < count) + 1]));
  tierCache.set(records, tiers);
  return tiers;
}

// Even-odd test, the same rule the island paths are filled with.
function islandAt(land, x, y) {
  for (const { id, bounds: b, rings } of land) {
    if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
    let inside = false;
    for (const ring of rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
    }
    if (inside) return id;
  }
  return null;
}

// Does the segment a-b cross the outline of an island not listed in `skip`?
function leaderCrossesIsland(land, skip, a, b) {
  const left = Math.min(a[0], b[0]), right = Math.max(a[0], b[0]);
  const top = Math.min(a[1], b[1]), bottom = Math.max(a[1], b[1]);
  const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  for (const { id, bounds: box, rings } of land) {
    if (skip.has(id) || box.right < left || box.left > right || box.bottom < top || box.top > bottom) continue;
    // Ending inside another island also counts (the label is then on it).
    if (islandAt([{ id, bounds: box, rings }], b[0], b[1])) return true;
    for (const ring of rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const c = ring[j], d = ring[i];
        if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
      }
    }
  }
  return false;
}

let measureContext = null;

// obstacles: map-unit boxes [x0, y0, x1, y1] of the landmark drawings and
// names showing now (MapOrnamentLayer's ornamentObstacles). Names never move
// for them; a name that covers one is drawn with a wider halo (halo: true).
// Original: no obstacles.
// viewRect: the visible map [x0, y0, x1, y1] in map units. An island partly
// in view whose name's anchor is out of view is named from the point of its
// visible part nearest the anchor instead (tracked: true), so its name stays
// on screen and follows the view. Original: names always at their anchor.
// villages: boxes (label units) of the villages on the mainland, their names
// and marks. An island's name that would cover one takes the nearest spot to
// its island that does not (Dec 23). Original: no such boxes.
function visibleLabels(records, zoom, selectedId, fontReady, groups, region, priorSlots, focusZoom, shown = () => true, obstacles = [], viewRect = null, villages = []) {
  const { grid } = shoresFor(records);
  const land = landFor(records);
  // Same test as before, but only against edges in the grid cells under the label box.
  const crossesCoast = (x, y, half) => {
    const pad = 1e-6;
    const minX = Math.floor(((x - half - 3) / zoom - pad) / GRID_CELL);
    const maxX = Math.floor(((x + half + 3) / zoom + pad) / GRID_CELL);
    const minY = Math.floor(((y - 10) / zoom - pad) / GRID_CELL);
    const maxY = Math.floor(((y + 10) / zoom + pad) / GRID_CELL);
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cy = minY; cy <= maxY; cy++) {
        const bucket = grid.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (const [left, top, right, bottom] of bucket) {
          if (left * zoom < x + half + 3 && right * zoom > x - half - 3 &&
            top * zoom < y + 10 && bottom * zoom > y - 10) return true;
        }
      }
    }
    return false;
  };
  // Does a name box (label units, centred at x, y) cover an obstacle?
  const blocked = (x, y, half, hh) => obstacles.some(([x0, y0, x1, y1]) =>
    x0 * zoom < x + half + 2 && x1 * zoom > x - half - 2 && y0 * zoom < y + hh && y1 * zoom > y - hh);
  // And a village? (room: how far clear of it the name should be.)
  const onVillage = (x, y, half, room = 0) => villages.some(b =>
    Math.abs(b.x - x) < half + b.half + 1 + room && Math.abs(b.y - y) < b.hh + 6 + room);
  const priority = ['montreal', 'jesus', 'bizard', 'sainte-helene'];
  const rank = id => priority.includes(id) ? priority.indexOf(id) : priority.length;
  measureContext ??= document.createElement('canvas').getContext('2d');
  const context = measureContext;
  const family = fontReady ? '"IM Fell English", Palatino, Georgia, serif' : 'Palatino, Georgia, serif';
  context.font = `400 15px ${family}`;
  const memberIds = new Set(groups.flatMap(g => g.members.map(i => i.id)));
  const expanded = new Set(region?.members);
  // Inside an opened group, names are placed by the same rules as everywhere
  // else (next to their island, no crossings), with the group's islands served
  // first; crowded parts are gathered into inner seals instead. The column
  // index (regionLabels) is no longer used here.
  // Original: regionLabels(records.filter(i => expanded.has(i.id)), ...).
  const regionNames = [];
  const reserved = [
    ...groups.map(g => ({ x: g.x * zoom + 36, y: g.y * zoom, half: 76 })),
    ...regionNames.map(i => ({ x: i.anchor[0] * zoom + i.dx, y: i.anchor[1] * zoom + i.dy, half: i.half })),
  ];
  // The island with its anchor moved into view, if its anchor is out of view
  // (see viewRect above). The selected island is framed by the camera.
  const intoView = island => {
    if (!viewRect || island.id === selectedId) return island;
    const [ax, ay] = island.anchor;
    const half = context.measureText(island.name).width / 2 * (island.inert ? MINOR_SCALE : 1);
    // Room for the name itself between the anchor and the edge of the view.
    const mx = (half + 10) / zoom, my = 18 / zoom;
    const x0 = viewRect[0] + mx, y0 = viewRect[1] + my, x1 = viewRect[2] - mx, y1 = viewRect[3] - my;
    if (ax >= x0 && ax <= x1 && ay >= y0 && ay <= y1) return island;
    const { left, right, top, bottom } = island.bounds;
    const l = Math.max(left, x0), r = Math.min(right, x1), t = Math.max(top, y0), b = Math.min(bottom, y1);
    if (l >= r || t >= b) return island;
    const own = land.filter(entry => entry.id === island.id);
    // The anchor pulled into the view is usually on the island (a large
    // island such as Montréal): then no search is needed. Otherwise the
    // visible part is searched on a 14 x 14 grid (was 24 x 24, Dec 7: this
    // ran at every layout and slowed switching islands).
    const cx = Math.min(r, Math.max(l, ax)), cy = Math.min(b, Math.max(t, ay));
    if (islandAt(own, cx, cy) === island.id) return { ...island, anchor: [cx, cy], tracked: true };
    const step = Math.max(r - l, b - t) / 14;
    let best = null;
    for (let x = l + step / 2; x < r; x += step) for (let y = t + step / 2; y < b; y += step) {
      if (islandAt(own, x, y) !== island.id) continue;
      const d = Math.hypot(x - ax, y - ay);
      if (!best || d < best.d) best = { x, y, d };
    }
    return best ? { ...island, anchor: [best.x, best.y], tracked: true } : island;
  };
  const candidates = records.filter(island => island.anchor && !memberIds.has(island.id) && shown(island.id)).map(intoView)
    // Clickable islands claim their spots before the name-only (inert) ones.
    .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId)
      || Number(expanded.has(b.id)) - Number(expanded.has(a.id))
      || Number(!!a.inert) - Number(!!b.inert) || rank(a.id) - rank(b.id));
  const centered = [];
  const small = [];
  for (const island of candidates) {
    const [x, y] = island.anchor;
    const { left, right, top, bottom } = island.bounds;
    // Names of islands without content are set smaller (smp-overview-name--minor).
    // The selected island's title is set much larger (38px, scaled by
    // titleScale, see .smp-island-title.selected) with arched letters, so it
    // claims its real size and other names keep clear of it.
    // Original: the title took the space of an ordinary 15px name.
    // TITLE_ROOM covers the arched, tilted letters, which spread wider than
    // the same word set straight.
    const title = island.id === selectedId ? TITLE_SIZE / 15 * titleScale(zoom, focusZoom ?? zoom) * TITLE_ROOM : 1;
    const half = context.measureText(island.name).width / 2 * (island.inert ? MINOR_SCALE : 1) * title;
    const hh = title > 1 ? TITLE_SIZE * titleScale(zoom, focusZoom ?? zoom) * .75 : 10;
    const fits = island.id === selectedId || !crossesCoast(x * zoom, y * zoom, half) && Math.min(x - left, right - x) * zoom >= half + 2
      && Math.min(y - top, bottom - y) * zoom >= 9;
    // The selected island's title always shows, even beside a seal.
    if (fits && island.id !== selectedId && reserved.some(b => Math.abs(b.x - x * zoom) < b.half + half + 6 && Math.abs(b.y - y * zoom) < 25)) continue;
    if (fits && centered.some(b => Math.abs(b.anchor[0] - x) * zoom < b.half + half + 6
      && Math.abs(b.anchor[1] - y) * zoom < b.hh + hh + 1)) continue;
    // The title's letters are about 0.75 of its box; a name's about 9 px.
    (fits ? centered : small).push({ ...island, half, hh, halo: fits && blocked(x * zoom, y * zoom, half, title > 1 ? hh : 9) });
  }
  // Arrange in the same units as the counter-scaled SVG text.
  const boxes = centered.map(({ anchor: [x, y], half, hh }) => ({ x: x * zoom, y: y * zoom, half, hh }));
  // Leaders already drawn, as screen-unit segments, so later ones never cross
  // them. The opened group's index leaders are drawn first.
  const placedLeaders = [];
  for (const name of regionNames) {
    const points = name.leaderPoints.map(([px, py]) => [name.anchor[0] * zoom + px, name.anchor[1] * zoom + py]);
    for (let i = 1; i < points.length; i++) placedLeaders.push([points[i - 1], points[i]]);
  }
  boxes.push(...reserved);
  const smallBounds = records.map(({ bounds: b }) => ({
    x: (b.left + b.right) * zoom / 2, y: (b.top + b.bottom) * zoom / 2,
    w: (b.right - b.left) * zoom / 2, h: (b.bottom - b.top) * zoom / 2,
  })).filter(b => b.w < 75 && b.h < 75);
  for (const island of small) {
    const [ax, ay] = island.anchor;
    const { left, right, top, bottom } = island.bounds;
    const { half } = island;
    const below = Math.max(0, bottom - ay) * zoom + 17;
    const above = Math.min(0, top - ay) * zoom - 17;
    const after = Math.max(0, right - ax) * zoom + half + 10;
    const before = Math.min(0, left - ax) * zoom - half - 10;
    // Would a name there lie within the view?
    const inView = (x, y) => !viewRect || (x - half >= viewRect[0] * zoom + 4 && x + half <= viewRect[2] * zoom - 4
      && y - 10 >= viewRect[1] * zoom + 4 && y + 10 <= viewRect[3] * zoom - 4);
    const lean = (LEAN[island.id] ?? 0) * half;
    // Try short callouts first, then diagonal placements in crowded channels.
    const slots = [[inView(ax * zoom + lean, ay * zoom + below) ? lean : 0, below], [after, 0], [before, 0], [0, above],
      [after, below], [before, below], [after, above], [before, above], [before, above - 18], [after, below + 18], [before, below + 18], [after, above - 18],
      // Farther out, so a name can cross a narrow channel to the shore beyond.
      [after + 40, 0], [before - 40, 0], [after + 80, 0], [before - 80, 0],
      [after + 40, below], [before - 40, below], [after + 40, above], [before - 40, above],
      [0, below + 36], [0, above - 36],
      // Diagonals that let a leader go round a neighbouring island.
      [after + 40, above - 36], [after + 80, above - 36], [before - 40, above - 36], [before - 80, above - 36],
      [after + 40, below + 36], [after + 80, below + 36], [before - 40, below + 36], [before - 80, below + 36]];
    const preferred = priorSlots.get(island.id);
    const order = slots.map((_, index) => index);
    if (preferred != null) order.unshift(...order.splice(preferred, 1));
    // A name sitting on another island reads as that island's (agreed with Liz),
    // and so does a leader line drawn across another island. In order:
    // 0. water or mainland, leader clear of other islands;
    // 1. Montréal, the accepted compromise (e.g. Île Lapierre), leader clear;
    // 2. water, mainland or Montréal, even if the leader crosses an island;
    // 3. the original rule, so a name never disappears.
    // Original: a single pass over the slots, without the land or leader tests.
    // Islands without content only take a spot right next to them with a
    // straight leader; if none is free their name is left out.
    const ownLand = land.filter(entry => entry.id === island.id);
    // Names sit only on water or mainland, never on another island (Montréal
    // included), with leaders clear of other islands; a name with no such spot
    // is left out and its island stays clickable.
    // Original: further passes allowed Montréal and leaders over islands.
    const passes = island.inert ? [
      { land: new Set(), clearLeader: true, far: false, straightOnly: true },
    ] : [
      { land: new Set(), clearLeader: true, far: true },
      // Fallback: leaders up to twice as long, so a name never vanishes at
      // the zooms where its island is too big for a short leader but still
      // too small to hold the name (Île Sainte-Hélène, between Montréal and
      // Île Notre-Dame). Same rules otherwise: never on another island.
      // Original: the first pass only; with no spot the name was left out.
      { land: new Set(), clearLeader: true, far: true, reach: 2 },
    ];
    let placed = false;
    // The leader to a name at (dx, dy), or nothing when the name cannot be
    // set there. aside: name and leader off the villages, and a little more
    // clear of the other names.
    const routeTo = (dx, dy, pass, keepInView, aside = false) => {
      const x = ax * zoom + dx, y = ay * zoom + dy;
      if (keepInView && !inView(x, y)) return undefined;
      if (aside && onVillage(x, y, half, 5)) return undefined;
      if (boxes.some(b => Math.abs(b.x - x) < half + b.half + (aside ? 10 : 6) && Math.abs(b.y - y) < (b.hh ?? 10) + 11)) return undefined;
      if (smallBounds.some(b => Math.abs(b.x - x) < half + b.w + 2 && Math.abs(b.y - y) < b.h + 9)) return undefined;
      if (crossesCoast(x, y, half)) return undefined;
      if (pass.land) {
        // The box crosses no coast, so its centre tells which land it is on.
        const onIsland = islandAt(land, x / zoom, y / zoom);
        if (onIsland && onIsland !== island.id && !pass.land.has(onIsland)) return undefined;
      }
      // Every pass keeps leaders off other names and other leaders, and keeps
      // the name off earlier leaders. Only the later passes relax the rule
      // about crossing islands. If nothing fits, the name is left out (the
      // island stays clickable): with many islands that reads better than
      // crossing lines. Original: the later passes skipped these checks.
      const box = { x, y, half };
      // Is a point (label units, relative to the anchor) on the island itself?
      const onOwnIsland = ([px, py]) => islandAt(ownLand, ax + px / zoom, ay + py / zoom) === island.id;
      if (placedLeaders.some(([c, d]) => segmentHitsBox(c, d, box))) return undefined;
      // The island itself and the land the name may sit on are not obstacles.
      const skip = new Set([island.id, ...(pass.land ?? [])]);
      const at = ([px, py]) => [ax + px / zoom, ay + py / zoom];
      return leaderRoutes(dx, dy, half).find(({ kind, points }) => {
        // Without the island check, only a straight leader is used.
        if (kind !== 'straight' && (!pass.clearLeader || pass.straightOnly)) return false;
        // Not up or down to the very end of a name.
        if (aside && kind !== 'horizontal' && Math.abs(Math.abs(dx) - half) < 8) return false;
        const parts = points.slice(1).map((point, i) => [points[i], point]);
        return parts.every(([p, q]) => {
          const a = screen(p), b = screen(q);
          return !boxes.some(other => segmentHitsBox(a, b, aside ? { ...other, half: other.half + 5 } : other))
            && !(aside && villages.some(other => segmentHitsBox(a, b, grown(other, 5))))
            && !placedLeaders.some(([c, d]) => segmentsCross(a, b, c, d));
        })
          // An elbow is only worth it when short: a long one that wanders
          // round the island reads worse than another spot.
          && leaderLength(points, onOwnIsland) <= (kind === 'straight' ? MAX_STRAIGHT_LENGTH : MAX_ELBOW_LENGTH) * (pass.reach ?? 1)
          && (!pass.clearLeader || parts.every(([p, q]) => !leaderCrossesIsland(land, skip, at(p), at(q))));
      });
    };
    const screen = ([px, py]) => [ax * zoom + px, ay * zoom + py];
    // First only spots whose name lies within the view, then any spot, as
    // before. Original: the passes alone (a name could land off screen).
    for (const keepInView of viewRect ? [true, false] : [false]) {
    if (placed) break;
    for (const pass of passes) {
      if (placed) break;
      for (const slot of order) {
        // Far slots only help reach open water or mainland; on Montréal or in
        // the fallback, keep the short leaders of the original 12 slots.
        if (!pass.far && slot >= 12) continue;
        let [dx, dy] = slots[slot];
        let route = routeTo(dx, dy, pass, keepInView);
        if (!route) continue;
        // On a village: the nearest spot that is not, if any. A straight
        // leader is worth going farther for (70).
        if (onVillage(ax * zoom + dx, ay * zoom + dy, half)) {
          let best = Infinity;
          for (const [nx, ny, away] of nearbySpots(half)) {
            if (away >= best) break;
            const other = routeTo(nx, ny, passes[passes.length - 1], keepInView, true);
            const cost = other?.kind === 'straight' ? away : away + 70;
            if (other && cost < best) [dx, dy, route, best] = [nx, ny, other, cost];
          }
        }
        const x = ax * zoom + dx, y = ay * zoom + dy;
        const leader = route.kind;
        const routePoints = route.points.map(screen);
        for (let i = 1; i < routePoints.length; i++) placedLeaders.push([routePoints[i - 1], routePoints[i]]);
        boxes.push({ x, y, half });
        centered.push({ ...island, half, dx, dy, slot, leader, halo: blocked(x, y, half, 9) });
        placed = true;
        break;
      }
    }
    }
  }
  return [...centered, ...regionNames];
}

// Names set a little to one side under their island (in half widths), so that
// the island beside it has room for its own: Île Dixie, right of Île Dorval.
const LEAN = { dorval: -.55 };

// Places around an island for a name that has to make way: from the island's
// anchor to the middle of the name (label units), nearest first.
const spotsByHalf = new Map();
function nearbySpots(width) {
  const half = Math.round(width);
  if (spotsByHalf.has(half)) return spotsByHalf.get(half);
  const spots = [];
  for (let dy = -72; dy <= 72; dy += 6) {
    for (let dx = -6 * Math.ceil((half + 110) / 6); dx <= half + 110; dx += 6) {
      spots.push([dx, dy, Math.hypot(Math.max(0, Math.abs(dx) - half), Math.max(0, Math.abs(dy) - 9))
        + (Math.abs(dx) + Math.abs(dy)) / 10]);
    }
  }
  spots.sort((a, b) => a[2] - b[2]);
  spotsByHalf.set(half, spots);
  return spots;
}

// Geometry helpers for keeping leaders off other names and other leaders.
function segmentsCross(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}
const grown = (box, by) => ({ ...box, half: box.half + by, hh: (box.hh ?? 10) + by });
// Name boxes are about 16 px tall around their middle line.
function segmentHitsBox(a, b, box) {
  const tall = box.hh ? box.hh - 2 : 8;
  const edges = [box.x - box.half, box.x + box.half, box.y - tall, box.y + tall];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, a[0] - edges[0]], [dx, edges[1] - a[0]], [-dy, a[1] - edges[2]], [dy, edges[3] - a[1]]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const u = q / p;
    if (p < 0) { if (u > t1) return false; if (u > t0) t0 = u; }
    else { if (u < t0) return false; if (u < t1) t1 = u; }
  }
  return t0 < t1;
}

// Leader shapes, in counter-scaled screen units from the island's anchor to
// the name at (dx, dy). Always three points, so CSS can animate between them.
function leaderRoutes(dx, dy, half) {
  // A name over or under its island gets a plumb line (nearbySpots; the
  // ordinary spots are centred there, dx = 0).
  const plumb = Math.abs(dx) < half;
  const ex = plumb ? 0 : dx - Math.sign(dx) * (half + 3);
  const ey = dy - Math.sign(dy) * 9;
  const routes = [{ kind: 'straight', points: [[0, 0], [ex / 2, ey / 2], [ex, ey]] }];
  // Up or down first, then along the name's middle line to its side.
  if (!plumb && Math.abs(dy) >= 12) routes.push({ kind: 'vertical', points: [[0, 0], [0, dy], [ex, dy]] });
  // Sideways first, then up or down to the name's top or bottom.
  if (dy && Math.abs(dx) >= 12) routes.push({ kind: 'horizontal', points: [[0, 0], [dx, 0], [dx, ey]] });
  return routes;
}

function leaderPath(island) {
  // Names of an opened group carry their own index-column leader.
  if (island.leaderPoints) return island.leaderPoints.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const dx = island.dx ?? 0, dy = island.dy ?? 0;
  const route = leaderRoutes(dx, dy, island.half ?? 0).find(({ kind }) => kind === (island.leader ?? 'straight'))
    ?? leaderRoutes(dx, dy, island.half ?? 0)[0];
  return route.points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
}

// Longest part of a leader allowed outside its island, in label units
// (Île Sainte-Hélène's elbow reaches out ~45). A small island with no spot
// this close keeps its name for a closer zoom instead of sending it far away.
// Original: elbows up to 70 in total, straight leaders unlimited.
const MAX_ELBOW_LENGTH = 60;
const MAX_STRAIGHT_LENGTH = 60;
// Length of the part of a leader that lies outside its own island: on a large
// island much of the line runs over the island itself, so only what reaches
// out over the water or into the chart should count. `inside(point)` tests a
// point (label units, relative to the anchor) against the island's outline;
// each segment is sampled, which is plenty at this scale.
function leaderLength(points, inside) {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const full = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!inside || !full) { length += full; continue; }
    const samples = 16;
    let outside = 0;
    for (let k = 0; k < samples; k++) {
      const t = (k + .5) / samples;
      if (!inside([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])) outside++;
    }
    length += full * outside / samples;
  }
  return length;
}

// Beyond this many label units a name's move is a jump, not a glide.
const JUMP_DISTANCE = 40;
// Count each name's jumps against where it was last drawn (`placed`, kept
// between layouts) so the layer can redraw a name that moves far instead of
// letting it slide across the map.
function markJumps(labels, placed) {
  const next = new Map();
  const marked = labels.map(label => {
    const dx = label.dx ?? 0, dy = label.dy ?? 0;
    const before = placed.get(label.id);
    const jump = before && Math.hypot(dx - before.dx, dy - before.dy) > JUMP_DISTANCE ? before.jump + 1 : before?.jump ?? 0;
    next.set(label.id, { dx, dy, jump });
    return { ...label, jump };
  });
  placed.clear();
  for (const [id, value] of next) placed.set(id, value);
  return marked;
}

// Font size of the selected island's title (.smp-island-title.selected).
const TITLE_SIZE = 38;
const TITLE_ROOM = 1.18;

// Size of a name-only island's label relative to the 15px names (see CSS).
const MINOR_SCALE = 12.5 / 15;

function letterStyle(index, length) {
  const position = index / Math.max(1, length - 1);
  return {
    '--delay': index === 0 ? '0ms' : Math.round(240 * Math.abs(Math.sin(index * 17.91 + length))) + 'ms',
    '--arch': (-0.35 * Math.sin(position * Math.PI) + 0.06 * Math.sin(index * 1.73)) + 'em',
    '--tilt': (-6 * Math.cos(position * Math.PI) + 3 * Math.sin(index * 3.46)) + 'deg',
  };
}

export default function IslandLabelLayer({ ref, records, zoom, selectedId, focusZoom, phase, arrival, showLabels, region, onRegion, onSelect, detailTier = DETAIL_TIERS, alwaysShow = "", onlyShow = "", lang = "FR", obstacles = [], era = 'today', view = null, villages = false }) {
  const layerRef = useRef(null);
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let active = true;
    document.fonts.load('15px "IM Fell English"').then(() => {
      if (active) setFontReady(true);
    }).catch(() => { });
    return () => { active = false; };
  }, []);
  // Level of detail chosen on the compass's outer ring: an island's name shows
  // when its size tier is within it. The selected island always shows, and an
  // opened "Détail" group shows every island, whatever the level.
  const tiers = tiersFor(records);
  // alwaysShow: map IDs joined by "|" (a string, so it stays equal between
  // renders), e.g. the islands linked to the selected one in the Liens view.
  // Original: no such list.
  // onlyShow: map IDs joined by "|"; when given, no other island is named
  // (the Liens view names only the island and its linked islands).
  const shown = useMemo(() => {
    const only = new Set(onlyShow.split("|").filter(Boolean));
    if (only.size) return id => only.has(id);
    const extra = new Set(alwaysShow.split("|").filter(Boolean));
    return id => !!region || id === selectedId || detailTier >= DETAIL_TIERS
      || LANDMARKS.includes(id) || tiers.get(id) === detailTier || extra.has(id);
  }, [tiers, region, selectedId, detailTier, alwaysShow, onlyShow]);
  // Landmarks keep the normal style at every level (four islands only).
  // Original: a lighter ink outside their own band.
  const quiet = () => false;
  // Only clickable islands are gathered into "Détail" seals; name-only islands
  // never hide a clickable neighbour's name behind a seal. The overview keeps
  // its large seals; inside an opened group, crowded parts get smaller seals
  // (at most MAX_GROUP_SIZE islands each) that open one level further.
  // Original: groupSmallIslands(records, zoom), and no seals inside a group.
  // villages: whether the villages on the mainland show (StylizedMapPreview).
  const villageSpots = useMemo(() => (villages ? villageBoxes(zoom) : []), [villages, zoom]);
  const groups = useMemo(() => {
    // Seals stay while an island is selected (it is left out of them), so the
    // islands around it do not all spell out their names at once.
    // Original: no seals at all while an island was selected.
    if (!showLabels) return [];
    const clickable = records.filter(i => !i.inert && i.id !== selectedId && shown(i.id));
    const land = landFor(records);
    // A seal's name runs about 130 px right of its star.
    const isFree = (sx, sy) => [-8, 30, 65, 100, 125].every(dx => !islandAt(land, (sx + dx) / zoom, sy / zoom));
    const covers = (sx, sy, to) => villageSpots.some(b =>
      (Math.abs(b.y - sy) < b.hh + 7 && b.x + b.half > sx - 6 && b.x - b.half < sx + 122)
      || (to && segmentHitsBox([sx, sy], to, grown(b, 5))));
    return region
      ? groupSmallIslands(clickable.filter(i => region.members.includes(i.id)), zoom, MAX_GROUP_SIZE, isFree, covers)
      : groupSmallIslands(clickable, zoom, Infinity, isFree, covers);
  }, [records, zoom, selectedId, showLabels, region, shown, villageSpots]);
  const priorSlots = useRef(new Map());
  // Where each name was last drawn, for markJumps.
  const placed = useRef(new Map());
  // obstacles: every landmark drawing and name (StylizedMapPreview); only
  // those showing now count, by the rule MapOrnamentLayer shows them with.
  // view: [x, y, halfWidth, halfHeight] of the visible map (StylizedMapPreview),
  // as numbers so the memo only reruns when it really changes.
  const [vx, vy, vw, vh] = view ?? [];
  const labels = useMemo(() => {
    if (!showLabels) return [];
    const viewRect = Number.isFinite(vx) ? [vx - vw, vy - vh, vx + vw, vy + vh] : null;
    const focus = records.find(island => island.id === selectedId)?.bounds;
    const showing = obstacles.filter(({ at: [x, y], reveal, focus: byFocus, eras }) => (!eras || eras.includes(era))
      && (zoom >= reveal || (byFocus !== false && focus && x >= focus.left && x <= focus.right && y >= focus.top - 4 && y <= focus.bottom + 4)))
      .map(obstacle => obstacle.box);
    return markJumps(visibleLabels(records, zoom, selectedId, fontReady, groups, region, priorSlots.current, focusZoom, shown, showing, viewRect, villageSpots), placed.current);
  }, [records, zoom, selectedId, showLabels, fontReady, groups, region, focusZoom, shown, obstacles, era, vx, vy, vw, vh, villageSpots]);

  useLayoutEffect(() => {
    priorSlots.current = new Map(labels.filter(i => i.slot != null).map(i => [i.id, i.slot]));
  }, [labels]);

  // The camera calls this during gestures. React takes over again when movement settles.
  useImperativeHandle(ref, () => ({
    updateCameraScale(currentZoom, baseline) {
      for (const label of layerRef.current?.querySelectorAll('[data-label-scale]') ?? []) {
        const size = label.dataset.selected ? titleScale(currentZoom, baseline) : 1;
        // Only write when it changes: a pan keeps the zoom, and rewriting ~90
        // transforms every frame made the browser redo their layout.
        const value = `scale(${size / currentZoom})`;
        if (label.getAttribute('transform') !== value) label.setAttribute('transform', value);
      }
    },
  }), []);
  // Light up (or clear) the islands of a "Détail" group, straight on the island
  // paths, so hovering a seal does not re-render the whole map.
  function showGroup(ids) {
    const svg = layerRef.current?.ownerSVGElement;
    if (!svg) return;
    for (const path of svg.querySelectorAll('.smp-land--group-hint')) path.classList.remove('smp-land--group-hint');
    for (const id of ids ?? []) {
      svg.querySelector(`.smp-islands [data-island-id="${CSS.escape(id)}"]`)?.classList.add('smp-land--group-hint');
    }
  }
  useEffect(() => () => showGroup(null), []);
  function activateWithKeyboard(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  }
  if (!showLabels) return null;
  return (
    <g ref={layerRef} className={`smp-labels smp-labels--${phase === 'sinking' ? 'visible smp-departing' : phase} smp-arrival-${arrival}`} >
      {groups.map(group => {
        // The seal's leader runs from the star to the nearest island of its
        // group, like any other name's leader; hovering or focusing the seal
        // lights up every island of the group (showGroup), so it is clear
        // which islands it opens.
        // Original: a fixed short rule beside the star, pointing nowhere in particular.
        const nearest = nearestIsland(group.members, group.x, group.y);
        const edge = [(nearest.anchor[0] - group.x) * zoom, (nearest.anchor[1] - group.y) * zoom];
        const reach = Math.hypot(edge[0], edge[1]);
        const start = reach > 9 ? [edge[0] / reach * 9, edge[1] / reach * 9] : edge;
        const ids = group.members.map(i => i.id);
        return <g key={group.members[0].id} transform={`translate(${group.x} ${group.y})`}>
        <g className="smp-region-seal" data-label-scale="" transform={`scale(${1 / zoom})`}
          onPointerEnter={() => showGroup(ids)} onPointerLeave={() => showGroup(null)}
          onFocus={() => showGroup(ids)} onBlur={() => showGroup(null)}
          role="button" tabIndex={phase === 'visible' ? 0 : -1} aria-label={lang === "EN" ? `Show the ${group.members.length} islands` : `Afficher les ${group.members.length} îles`}
          onClick={event => { event.stopPropagation(); showGroup(null); onRegion(group.members.map(i => i.id), group.bounds); }}
          onKeyDown={activateWithKeyboard}>
          <rect x="-37" y="-27" width="152" height="58" fill="transparent" stroke="none" />
          <g aria-hidden="true">
            <path className="smp-detail-rule" d={`M${start[0]},${start[1]} L${edge[0]},${edge[1]}`} />
            <path className="smp-detail-star" d="M0,-7 L1.8,-1.8 6,0 1.8,1.8 0,7 -1.8,1.8 -6,0 -1.8,-1.8 Z" />
            <text className="smp-overview-name" x="12" y="0" dominantBaseline="central">{lang === "EN" ? `Detail · ${group.members.length} islands` : `Détail · ${group.members.length} îles`}</text>
          </g>
        </g>
      </g>;
      })}
      {/* A name that moves far is drawn afresh in its new place (new key)
          rather than sliding across the map; short moves still glide. */}
      {labels.map(island => <g key={island.id + ':' + island.jump} transform={`translate(${island.anchor[0]} ${island.anchor[1]})`}>
        <g data-label-scale="" data-selected={island.id === selectedId || undefined}
          transform={`scale(${(island.id === selectedId ? titleScale(zoom, focusZoom) : 1) / zoom})`}>
          <path className={'smp-label-leader smp-moving-leader' + (island.inert ? ' smp-label-leader--minor' : '')} aria-hidden="true"
            // Original: a straight line only, d: path("M0 0 L<end>").
            style={{ d: `path("${leaderPath(island)}")`,
              opacity: island.dx != null ? 1 : 0 }} />
          <g className="smp-label-offset" style={{ transform: `translate(${island.dx ?? 0}px, ${island.dy ?? 0}px)` }}>
          {island.id !== selectedId || arrival !== 'island' ? (
            <text className={'smp-overview-name' + (island.id === selectedId ? ' smp-chosen' : '') + (island.inert ? ' smp-overview-name--minor' : '') + (quiet(island.id) ? ' smp-overview-name--landmark' : '') + (island.halo ? ' smp-overview-name--halo' : '')} key={island.id}
              // Every island's name opens it, as a click on the island does,
              // at any level (many people click the names). Hovering a name
              // lights up its island. Original: names opened their island
              // only inside a "Détail" group (region?.members).
              role={!island.inert && island.id !== selectedId ? 'button' : undefined}
              tabIndex={!island.inert && island.id !== selectedId && phase === 'visible' ? 0 : undefined}
              aria-label={!island.inert && island.id !== selectedId ? (lang === "EN" ? `Open ${island.name}` : `Ouvrir ${island.name}`) : undefined}
              onPointerEnter={island.inert ? undefined : () => showGroup([island.id])}
              onPointerLeave={island.inert ? undefined : () => showGroup(null)}
              onKeyDown={activateWithKeyboard}
              onClick={event => {
                // Name-only islands have no folio yet, so their names do nothing.
                if (island.inert || island.id === selectedId) return;
                showGroup(null);
                event.stopPropagation();
                const b = island.bounds;
                onSelect(island.id, { x: b.left, y: b.top, width: b.right - b.left, height: b.bottom - b.top });
              }}
              textAnchor="middle" dominantBaseline="central">{island.name}</text>
          ) : (
            <foreignObject key={island.id} x="-300"
              y="-45" width="600" height="90">
              <div className={"smp-island-title" + (island.id === selectedId ? " selected" : " smp-neighbour") + (island.halo ? " smp-island-title--halo" : "")}>
                {[...island.name].map((letter, i) => (
                  <span key={i} style={letterStyle(i, island.name.length)}>
                    {letter === ' ' ? '\u00a0' : letter}
                  </span>
                ))}
              </div>
            </foreignObject>
          )}</g></g></g>)}
    </g>
  );
}
