/**
 * Displays island names on the map.
 * Manages label positioning, sizing, visibility, and animations.
 *
 * Adjusts labels according to the map zoom level
 * and reduces overlapping labels to improve readability.
 */

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { groupSmallIslands, regionLabels } from './islandGroups.js';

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

function visibleLabels(records, zoom, selectedId, fontReady, groups, region, priorSlots) {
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
  const priority = ['montreal', 'jesus', 'bizard', 'sainte-helene'];
  const rank = id => priority.includes(id) ? priority.indexOf(id) : priority.length;
  measureContext ??= document.createElement('canvas').getContext('2d');
  const context = measureContext;
  const family = fontReady ? '"IM Fell English", Palatino, Georgia, serif' : 'Palatino, Georgia, serif';
  context.font = `400 15px ${family}`;
  const memberIds = new Set(groups.flatMap(g => g.members.map(i => i.id)));
  const expanded = new Set(region?.members);
  const regionNames = regionLabels(records.filter(i => expanded.has(i.id)), zoom, name => context.measureText(name).width);
  const reserved = [
    ...groups.map(g => ({ x: g.x * zoom + 36, y: g.y * zoom, half: 76 })),
    ...regionNames.map(i => ({ x: i.anchor[0] * zoom + i.dx, y: i.anchor[1] * zoom + i.dy, half: i.half })),
  ];
  const candidates = records.filter(island => island.anchor && !memberIds.has(island.id) && !expanded.has(island.id))
    .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId) || rank(a.id) - rank(b.id));
  const centered = [];
  const small = [];
  for (const island of candidates) {
    const [x, y] = island.anchor;
    const { left, right, top, bottom } = island.bounds;
    const half = context.measureText(island.name).width / 2;
    const fits = island.id === selectedId || !crossesCoast(x * zoom, y * zoom, half) && Math.min(x - left, right - x) * zoom >= half + 2
      && Math.min(y - top, bottom - y) * zoom >= 9;
    if (fits && reserved.some(b => Math.abs(b.x - x * zoom) < b.half + half + 6 && Math.abs(b.y - y * zoom) < 25)) continue;
    if (fits && centered.some(b => Math.abs(b.anchor[0] - x) * zoom < b.half + half + 6
      && Math.abs(b.anchor[1] - y) * zoom < 21)) continue;
    (fits ? centered : small).push({ ...island, half });
  }
  // Arrange in the same units as the counter-scaled SVG text.
  const boxes = centered.map(({ anchor: [x, y], half }) => ({ x: x * zoom, y: y * zoom, half }));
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
    // Try short callouts first, then diagonal placements in crowded channels.
    const slots = [[0, below], [after, 0], [before, 0], [0, above],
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
    const passes = [
      { land: new Set(), clearLeader: true, far: true },
      { land: new Set(['montreal']), clearLeader: true, far: false },
      { land: new Set(['montreal']), clearLeader: false, far: true },
      { land: null, clearLeader: false, far: false },
    ];
    let placed = false;
    for (const pass of passes) {
      if (placed) break;
      for (const slot of order) {
        // Far slots only help reach open water or mainland; on Montréal or in
        // the fallback, keep the short leaders of the original 12 slots.
        if (!pass.far && slot >= 12) continue;
        const [dx, dy] = slots[slot];
        const x = ax * zoom + dx, y = ay * zoom + dy;
        if (crossesCoast(x, y, half)) continue;
        if (boxes.some(b => Math.abs(b.x - x) < half + b.half + 6 && Math.abs(b.y - y) < 21)) continue;
        if (smallBounds.some(b => Math.abs(b.x - x) < half + b.w + 2 && Math.abs(b.y - y) < b.h + 9)) continue;
        if (pass.land) {
          // The box crosses no coast, so its centre tells which land it is on.
          const onIsland = islandAt(land, x / zoom, y / zoom);
          if (onIsland && onIsland !== island.id && !pass.land.has(onIsland)) continue;
        }
        let leader = 'straight';
        if (pass.clearLeader) {
          // The island itself and the land the name may sit on are not obstacles.
          const skip = new Set([island.id, ...pass.land]);
          const at = ([px, py]) => [ax + px / zoom, ay + py / zoom];
          // A straight leader first; if it crosses an island, an elbow that
          // leaves vertically (or sideways) and turns towards the name.
          const route = leaderRoutes(dx, dy, half).find(({ points }) =>
            points.slice(1).every((point, i) => !leaderCrossesIsland(land, skip, at(points[i]), at(point))));
          if (!route) continue;
          leader = route.kind;
        }
        boxes.push({ x, y, half });
        centered.push({ ...island, half, dx, dy, slot, leader });
        placed = true;
        break;
      }
    }
  }
  return [...centered, ...regionNames];
}

// Leader shapes, in counter-scaled screen units from the island's anchor to
// the name at (dx, dy). Always three points, so CSS can animate between them.
function leaderRoutes(dx, dy, half) {
  const ex = dx - Math.sign(dx) * (half + 3);
  const ey = dy - Math.sign(dy) * 9;
  const routes = [{ kind: 'straight', points: [[0, 0], [ex / 2, ey / 2], [ex, ey]] }];
  // Up or down first, then along the name's middle line to its side.
  if (dx && Math.abs(dy) >= 12) routes.push({ kind: 'vertical', points: [[0, 0], [0, dy], [ex, dy]] });
  // Sideways first, then up or down to the name's top or bottom.
  if (dy && Math.abs(dx) >= 12) routes.push({ kind: 'horizontal', points: [[0, 0], [dx, 0], [dx, ey]] });
  return routes;
}

function leaderPath(island) {
  const dx = island.dx ?? 0, dy = island.dy ?? 0;
  const route = leaderRoutes(dx, dy, island.half ?? 0).find(({ kind }) => kind === (island.leader ?? 'straight'))
    ?? leaderRoutes(dx, dy, island.half ?? 0)[0];
  return route.points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
}

function letterStyle(index, length) {
  const position = index / Math.max(1, length - 1);
  return {
    '--delay': index === 0 ? '0ms' : Math.round(240 * Math.abs(Math.sin(index * 17.91 + length))) + 'ms',
    '--arch': (-0.35 * Math.sin(position * Math.PI) + 0.06 * Math.sin(index * 1.73)) + 'em',
    '--tilt': (-6 * Math.cos(position * Math.PI) + 3 * Math.sin(index * 3.46)) + 'deg',
  };
}

export default function IslandLabelLayer({ ref, records, zoom, selectedId, focusZoom, phase, arrival, showLabels, region, onRegion, onSelect }) {
  const layerRef = useRef(null);
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let active = true;
    document.fonts.load('15px "IM Fell English"').then(() => {
      if (active) setFontReady(true);
    }).catch(() => { });
    return () => { active = false; };
  }, []);
  const groups = useMemo(() => showLabels && !region && !selectedId ? groupSmallIslands(records, zoom) : [],
    [records, zoom, selectedId, showLabels, region]);
  const priorSlots = useRef(new Map());
  const labels = useMemo(() => showLabels ? visibleLabels(records, zoom, selectedId, fontReady, groups, region, priorSlots.current) : [],
    [records, zoom, selectedId, showLabels, fontReady, groups, region]);

  useLayoutEffect(() => {
    priorSlots.current = new Map(labels.filter(i => i.slot != null).map(i => [i.id, i.slot]));
  }, [labels]);

  // The camera calls this during gestures. React takes over again when movement settles.
  useImperativeHandle(ref, () => ({
    updateCameraScale(currentZoom, baseline) {
      for (const label of layerRef.current?.querySelectorAll('[data-label-scale]') ?? []) {
        const size = label.dataset.selected ? titleScale(currentZoom, baseline) : 1;
        label.setAttribute('transform', `scale(${size / currentZoom})`);
      }
    },
  }), []);
  function activateWithKeyboard(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  }
  if (!showLabels) return null;
  return (
    <g ref={layerRef} className={`smp-labels smp-labels--${phase === 'sinking' ? 'visible smp-departing' : phase} smp-arrival-${arrival}`} >
      {groups.map(group => <g key={group.members[0].id} transform={`translate(${group.x} ${group.y})`}>
        <g className="smp-region-seal" data-label-scale="" transform={`scale(${1 / zoom})`}
          role="button" tabIndex={phase === 'visible' ? 0 : -1} aria-label={`Afficher les ${group.members.length} îles`}
          onClick={event => { event.stopPropagation(); onRegion(group.members.map(i => i.id), group.bounds); }}
          onKeyDown={activateWithKeyboard}>
          <rect x="-37" y="-27" width="152" height="58" fill="transparent" stroke="none" />
          <g aria-hidden="true">
            <path className="smp-detail-rule" d="M-33,9 L-19,0 H-9" />
            <path className="smp-detail-star" d="M0,-7 L1.8,-1.8 6,0 1.8,1.8 0,7 -1.8,1.8 -6,0 -1.8,-1.8 Z" />
            <text className="smp-overview-name" x="12" y="0" dominantBaseline="central">Détail · {group.members.length} îles</text>
          </g>
        </g>
      </g>)}
      {labels.map(island => <g key={island.id} transform={`translate(${island.anchor[0]} ${island.anchor[1]})`}>
        <g data-label-scale="" data-selected={island.id === selectedId || undefined}
          transform={`scale(${(island.id === selectedId ? titleScale(zoom, focusZoom) : 1) / zoom})`}>
          <path className="smp-label-leader smp-moving-leader" aria-hidden="true"
            // Original: a straight line only, d: path("M0 0 L<end>").
            style={{ d: `path("${leaderPath(island)}")`,
              opacity: island.dx != null ? 1 : 0 }} />
          <g className="smp-label-offset" style={{ transform: `translate(${island.dx ?? 0}px, ${island.dy ?? 0}px)` }}>
          {island.id !== selectedId || arrival !== 'island' ? (
            <text className={'smp-overview-name' + (island.id === selectedId ? ' smp-chosen' : '')} key={island.id}
              role={region?.members.includes(island.id) ? 'button' : undefined}
              tabIndex={region?.members.includes(island.id) && phase === 'visible' ? 0 : undefined}
              onKeyDown={activateWithKeyboard}
              onClick={event => {
                if (!region?.members.includes(island.id)) return;
                event.stopPropagation();
                const b = island.bounds;
                onSelect(island.id, { x: b.left, y: b.top, width: b.right - b.left, height: b.bottom - b.top });
              }}
              textAnchor="middle" dominantBaseline="central">{island.name}</text>
          ) : (
            <foreignObject key={island.id} x="-300"
              y="-45" width="600" height="90">
              <div className={"smp-island-title" + (island.id === selectedId ? " selected" : " smp-neighbour")}>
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
