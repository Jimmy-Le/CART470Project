import { useId, useLayoutEffect, useMemo, useRef } from 'react';
import { polygons } from './mapGeometry.js';
// Tree shapes live in treeShapes.js so the island decoration generator can use them too.
import { random, fmt, spline, drawBroadleaf, drawConifer } from './treeShapes.js';
import { scheduleReveal, revealStyle } from './revealWave.js';
import { forests, hills, landmarks, landNames, bridges } from './data/mapOrnaments.js';
import './riverNames.css';
import './mapOrnaments.css';

const INK = .22;
const TREE_TIERS = [
  { below: .22, reveal: 1.6, size: 3.6 },
  { below: .55, reveal: 2.6, size: 2.9 },
  { below: 1, reveal: 4.5, size: 2.2 },
];

function landOf(features, project) {
  return features.flatMap(feature => polygons(feature.geometry).flatMap(polygon => polygon.map(ring => {
    const points = ring.map(project);
    const xs = points.map(p => p[0]);
    const ys = points.map(p => p[1]);
    return { points, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  })));
}

function clearance([x, y], land) {
  let inside = false;
  let nearest = Infinity;
  for (const { points, box } of land) {
    if (x < box[0] - 3 || x > box[2] + 3 || y < box[1] - 3 || y > box[3] + 3) continue;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      const dx = xi - xj;
      const dy = yi - yj;
      const t = Math.max(0, Math.min(1, ((x - xj) * dx + (y - yj) * dy) / (dx * dx + dy * dy || 1)));
      nearest = Math.min(nearest, Math.hypot(x - xj - t * dx, y - yj - t * dy));
    }
  }
  return inside ? nearest : -1;
}

// How far a point lies out in the water from the nearest coast (map units),
// or -1 on land. Keeps the water drawn below the dam off the shores.
function offshore([x, y], land) {
  let inside = false;
  let nearest = Infinity;
  for (const { points, box } of land) {
    if (x < box[0] - 6 || x > box[2] + 6 || y < box[1] - 6 || y > box[3] + 6) continue;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      const dx = xi - xj;
      const dy = yi - yj;
      const t = Math.max(0, Math.min(1, ((x - xj) * dx + (y - yj) * dy) / (dx * dx + dy * dy || 1)));
      nearest = Math.min(nearest, Math.hypot(x - xj - t * dx, y - yj - t * dy));
    }
  }
  return inside ? -1 : nearest;
}

// Boxes [x0, y0, x1, y1] (map units) kept free of trees: the landmark
// drawings (symbol extents, scaled by size/10) and the landmark names.
const SYMBOL_EXTENT = {
  windmill: [-4.7, -11.1, 4.7, .3], watermill: [-5.7, -7.5, 5.7, 1.5], towers: [-5.7, -9.3, 5.7, .1],
  ruin: [-5.9, -7, 5.5, .1], village: [-5.5, -6.6, 5.5, .7], manor: [-5.9, -7.2, 5.9, .1],
  fort4: [-5.7, -10.1, 5.7, .1], stonefort: [-6.4, -7.7, 6.4, .1], millruin: [-5.7, -2.5, 5.9, 1.5],
  biosphere: [-5.7, -9.1, 5.7, .1], stadium: [-6.1, -10.3, 6.1, .1], arsenal: [-6.3, -7.5, 6.6, .1],
  ramezay: [-6.3, -7.3, 5.9, .1],
  habitat: [-6, -5.8, 5.6, .1], clocktower: [-2.4, -10.3, 2.4, .1], airport: [-6.4, -8.8, 6.4, .8],
  skyline: [-7.1, -12.7, 7.1, .1], rowhouses: [-6.2, -4.4, 6.2, .1], suburb: [-6.2, -5.4, 6.2, .1],
  // Dec 15: today's infrastructure.
  powerstation: [-5, -5.7, 5, .1], wastewater: [-6.6, -4.6, 6.6, .1], refinery: [-6.6, -10.4, 6.6, .1],
  containerport: [-6.6, -6.9, 6.6, .9], seaway: [-6.8, -5.6, 7.0, .9],
};
// A landmark drawn away from its real place (a shore building whose drawing
// would reach into the water there) marks that place with a small circle,
// joined to the drawing by a thin leader line, as old charts do. site: the
// real [lon, lat] in data/mapOrnaments.js. Map units. (Dec 7)
const SITE_RADIUS = .5;
function siteLeader(mark, project) {
  if (!mark.site) return null;
  const at = project(mark.at);
  const site = project(mark.site);
  const [x0, y0, x1, y1] = SYMBOL_EXTENT[mark.symbol].map(v => v * mark.size / 10);
  const box = [at[0] + x0, at[1] + y0, at[0] + x1, at[1] + y1];
  // Aim at the middle of the drawing; stop a little short of its box.
  const target = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const dx = target[0] - site[0], dy = target[1] - site[1];
  const length = Math.hypot(dx, dy);
  if (!length) return null;
  const ux = dx / length, uy = dy / length;
  // Where the line enters the box (slab method), from the site's side.
  let enter = 0;
  for (const [p, d, lo, hi] of [[site[0], ux, box[0], box[2]], [site[1], uy, box[1], box[3]]]) {
    if (Math.abs(d) < 1e-9) continue;
    enter = Math.max(enter, Math.min((lo - p) / d, (hi - p) / d));
  }
  const start = SITE_RADIUS + .35, end = enter - .6;
  const line = end > start
    ? `M${site[0] + ux * start} ${site[1] + uy * start}L${site[0] + ux * end} ${site[1] + uy * end}` : '';
  return { site, line };
}
function keepOutBoxes(project) {
  const boxes = landmarks.map(mark => {
    const [x, y] = project(mark.at);
    const [x0, y0, x1, y1] = SYMBOL_EXTENT[mark.symbol].map(v => v * mark.size / 10);
    return [x + x0 - 1.5, y + y0 - 1.5, x + x1 + 1.5, y + y1 + 1.5];
  });
  for (const mark of landmarks) {
    if (!mark.site) continue;
    const [x, y] = project(mark.site);
    boxes.push([x - SITE_RADIUS - 1, y - SITE_RADIUS - 1, x + SITE_RADIUS + 1, y + SITE_RADIUS + 1]);
  }
  for (const entry of landNames) {
    const pts = entry.points.map(project);
    let length = 0;
    for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const pad = length * 1.02 * (entry.size ?? 1) / entry.name.length * .8 + 1;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      boxes.push([Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad]);
    }
  }
  return boxes;
}

// What an island name should keep clear of (IslandLabelLayer): each landmark
// drawing and each landmark name, as map-unit boxes [x0, y0, x1, y1] (a name
// gives one box per stretch of its curve), with when it shows: reveal (first
// zoom), focus (false: by zoom only, not when its island is selected), eras.
// eslint-disable-next-line react-refresh/only-export-components
export function ornamentObstacles(project) {
  const obstacles = landmarks.map(mark => {
    const [x, y] = project(mark.at);
    const [x0, y0, x1, y1] = SYMBOL_EXTENT[mark.symbol].map(v => v * mark.size / 10);
    return { at: [x, y], box: [x + x0, y + y0, x + x1, y + y1], reveal: mark.reveal, focus: mark.focus, eras: mark.eras };
  });
  // The circle on a landmark's real place (siteLeader), when it has one.
  for (const mark of landmarks) {
    if (!mark.site) continue;
    const [x, y] = project(mark.site);
    obstacles.push({ at: [x, y], box: [x - SITE_RADIUS, y - SITE_RADIUS, x + SITE_RADIUS, y + SITE_RADIUS],
      reveal: mark.reveal, focus: mark.focus, eras: mark.eras });
  }
  for (const entry of landNames) {
    const pts = entry.points.map(project);
    let length = 0;
    for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    // About half the letters' height around the curve.
    const pad = length * 1.02 * (entry.size ?? 1) / entry.name.length * .6;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      obstacles.push({ at: pts[1], box: [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad],
        reveal: entry.reveal, focus: entry.focus, eras: entry.eras });
    }
  }
  // The Seaway lock (Dec 15): small, in a narrow channel, where an island
  // name would otherwise sit on top of it.
  for (const bridge of bridges) {
    if (bridge.kind !== 'lock') continue;
    const pts = bridge.segments.flat().map(project);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    obstacles.push({ at: pts[0], box: [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1],
      reveal: bridge.reveal, focus: false, eras: bridge.eras });
  }
  return obstacles;
}

// keepOut: boxes from keepOutBoxes, so no tree covers a landmark or its name.
// Original: plantForest(forest, project, land, labels), without keepOut.
function plantForest(forest, project, land, labels, keepOut = []) {
  const clumps = forest.clumps.map(clump => ({ center: project(clump.at), radius: clump.radius }));
  const clearings = forest.clearings.map(clearing => ({ center: project(clearing.at), radius: clearing.radius }));
  const rng = random(forest.seed);
  const spacing = 2.5;
  const xs = clumps.flatMap(c => [c.center[0] - c.radius, c.center[0] + c.radius]);
  const ys = clumps.flatMap(c => [c.center[1] - c.radius, c.center[1] + c.radius]);
  const trees = [];
  for (let y = Math.min(...ys); y < Math.max(...ys); y += spacing) {
    for (let x = Math.min(...xs); x < Math.max(...xs); x += spacing) {
      const point = [x + (rng() - .5) * 2, y + (rng() - .5) * 2];
      const [chance, rank, variant, scale, delay, seed] = [rng(), rng(), rng(), .86 + rng() * .28, Math.round(rng() * 450), Math.floor(rng() * 1e9)];
      const density = 1.5 * Math.max(...clumps.map(({ center, radius }) => 1 - (Math.hypot(point[0] - center[0], point[1] - center[1]) / radius) ** 2));
      if (chance > density || clearings.some(({ center, radius }) => Math.hypot(point[0] - center[0], point[1] - center[1]) < radius)) continue;
      const tier = TREE_TIERS.findIndex(entry => rank < entry.below);
      const size = TREE_TIERS[tier].size * scale;
      if (clearance(point, land) < size * .45) continue;
      if (labels.some(([lx, ly]) => ((point[0] - lx) / 19) ** 2 + ((point[1] - ly) / 5) ** 2 < 1)) continue;
      if (keepOut.some(([x0, y0, x1, y1]) => point[0] > x0 - size * .4 && point[0] < x1 + size * .4
        && point[1] > y0 && point[1] - size < y1)) continue;
      const shape = variant < forest.conifers ? drawConifer(point[0], point[1], size, random(seed)) : drawBroadleaf(point[0], point[1], size, random(seed));
      trees.push({ ...shape, at: point, reveal: TREE_TIERS[tier].reveal, delay });
    }
  }
  return trees;
}

function drawHill({ width, height, profile }, [ox, oy], seed) {
  const rng = random(seed);
  const ridge = profile.map(([u, v]) => [ox + u * width / 2, oy + v * height]);
  const samples = [];
  for (let i = 0; i < ridge.length - 1; i++) {
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const at = j => ridge[Math.max(0, Math.min(ridge.length - 1, j))];
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      samples.push([0, 1].map(c => .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t * t * t)));
    }
  }
  let shade = '';
  let travelled = 0;
  for (let i = 1; i < samples.length - 1; i++) {
    const [x, y] = samples[i];
    travelled += Math.hypot(x - samples[i - 1][0], y - samples[i - 1][1]);
    const facing = samples[i + 1][1] - samples[i - 1][1];
    const shaded = facing > 0;
    if (travelled < (shaded ? .55 : 1.5)) continue;
    travelled = 0;
    const rise = oy - y;
    if (rise < .6) continue;
    const drop = rise * (shaded ? .5 + rng() * .25 : .18 + rng() * .14);
    shade += ` M${fmt([x, y + .2])} l${fmt([drop * (shaded ? .2 : -.12), drop])}`;
  }
  const base = ` M${fmt([ox - width * .56, oy])} h${(width * .34).toFixed(2)} M${fmt([ox + width * .02, oy + .4])} h${(width * .5).toFixed(2)}`;
  return { fill: spline(ridge, false) + 'Z', lines: shade + base };
}

// A bridge over the water: its deck as a double line (dark casing, paper
// deck) on short piers across it, every PIER_SPACING map units.
// kind 'dam' (Dec 15, the Rivière-des-Prairies dam): a heavier wall, its
// sluice gates closer together, and white water ruffled below it on the
// downstream side (downstream: 1 or -1, which side of the line).
const PIER_SPACING = 2.2;
function drawBridge(bridge, project, land = []) {
  // kind 'lock' (Dec 15, the Saint-Lambert lock of the Seaway): the chamber's
  // two walls along the channel, a gate across each end and one partway.
  if (bridge.kind === 'lock') {
    const [a, b] = bridge.segments[0].map(project);
    const run = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / run, (b[1] - a[1]) / run];
    const [nx, ny] = [-uy, ux];
    const half = bridge.width ?? .45;
    const f = v => v.toFixed(2);
    let walls = '';
    for (const s of [-1, 1]) walls += `M${f(a[0] + nx * half * s)} ${f(a[1] + ny * half * s)}L${f(b[0] + nx * half * s)} ${f(b[1] + ny * half * s)}`;
    let gates = '';
    for (const k of [0, .5, 1]) {
      const [px, py] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      gates += `M${f(px - nx * half * 1.9)} ${f(py - ny * half * 1.9)}L${f(px + nx * half * 1.9)} ${f(py + ny * half * 1.9)}`;
    }
    return { id: bridge.id, d: '', piers: '', walls, gates, lock: true, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], reveal: bridge.reveal, eras: bridge.eras, focus: false };
  }
  const dam = bridge.kind === 'dam';
  const spacing = dam ? 1.3 : PIER_SPACING;
  const reach = dam ? .75 : 1.25;
  let d = '';
  let piers = '';
  let foam = '';
  let longest = [0, [0, 0]];
  let abutments = '';
  for (const segment of bridge.segments) {
    const pts = segment.map(project);
    if (dam) {
      // Fit the wall to the drawn banks: each end stops a little short of
      // the coast, and a short abutment across the wall meets the bank, so
      // no corner of the wall pokes out over the land.
      const f = v => v.toFixed(2);
      for (const [end, other] of [[0, pts.length - 1], [pts.length - 1, 0]]) {
        const [ex, ey] = pts[end];
        const [ox, oy] = pts[other];
        const len = Math.hypot(ox - ex, oy - ey);
        const [ux, uy] = [(ox - ex) / len, (oy - ey) / len];
        let k = 0;
        while (k < len / 3 && offshore([ex + ux * k, ey + uy * k], land) < .08) k += .04;
        pts[end] = [ex + ux * k, ey + uy * k];
        // bridge.abutments: [first end, last end]; an end that meets a
        // landmark (the powerhouse) needs none.
        if ((bridge.abutments ?? [true, true])[end === 0 ? 0 : 1]) {
          const [ax, ay] = pts[end];
          abutments += `M${f(ax - uy * .75)} ${f(ay + ux * .75)}L${f(ax + uy * .75)} ${f(ay - ux * .75)}`;
        }
      }
    }
    d += 'M' + pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join(' L');
    let carry = spacing / 2;
    let length = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const run = Math.hypot(bx - ax, by - ay);
      length += run;
      const [nx, ny] = [-(by - ay) / run, (bx - ax) / run];
      for (let t = carry; t < run; t += spacing) {
        const [px, py] = [ax + (bx - ax) * t / run, ay + (by - ay) * t / run];
        if (dam && offshore([px, py], land) < .5) continue;
        piers += `M${(px - nx * reach).toFixed(2)} ${(py - ny * reach).toFixed(2)}L${(px + nx * reach).toFixed(2)} ${(py + ny * reach).toFixed(2)}`;
        if (dam && t > spacing * .5 && t + spacing * .5 < run) {
          // Water pouring through each gate, as old charts engrave a weir:
          // short broken strokes trailing downstream with the current, two
          // rows per gate, the dashes shortening as the water calms.
          const s = bridge.downstream ?? 1;
          const [ux, uy] = [(bx - ax) / run, (by - ay) / run];
          const k = Math.round(t / spacing);
          for (const [offset, start, count] of [[-.25, .95, 3 + k % 2], [.25, 1.25, 2 + (k + 1) % 2]]) {
            let d0 = start;
            for (let j = 0; j < count; j++) {
              const len = .7 * (1 - j * .22);
              const bend = (j % 2 ? .1 : -.1) * (k % 2 ? 1 : -1);
              const [ox, oy] = [px + ux * (spacing / 2 + offset), py + uy * (spacing / 2 + offset)];
              const [x0, y0] = [ox + nx * d0 * s, oy + ny * d0 * s];
              const [x1, y1] = [ox + nx * (d0 + len) * s, oy + ny * (d0 + len) * s];
              // Only out in the river, clear of both shores (and of the
              // powerhouse at the dam's end).
              if (offshore([x0, y0], land) < .55 || offshore([x1, y1], land) < .55) { d0 += len + .32; continue; }
              foam += `M${x0.toFixed(2)} ${y0.toFixed(2)}Q${((x0 + x1) / 2 + ux * bend).toFixed(2)} ${((y0 + y1) / 2 + uy * bend).toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
              d0 += len + .32;
            }
          }
        }
        carry = t + spacing - run;
      }
      if (carry < 0) carry = spacing / 2;
    }
    if (length > longest[0]) longest = [length, pts[Math.floor(pts.length / 2)]];
  }
  return { id: bridge.id, d, piers, foam, abutments, dam, at: longest[1], reveal: bridge.reveal, eras: bridge.eras, focus: false };
}

function curve(points) {
  let path = 'M' + points[0].join(' ');
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    length += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
    if (i === points.length - 1) path += ' L' + x + ' ' + y;
    else path += ' Q' + x + ' ' + y + ' ' + (x + points[i + 1][0]) / 2 + ' ' + (y + points[i + 1][1]) / 2;
  }
  return { path, length };
}

const sail = angle => <g transform={`rotate(${angle} 0 -6.4)`}>
  <path d="M0 -6.4 L0 -11" />
  <path className="smp-ornament-fill" d="M0.2 -7.4 L1.5 -7.4 L1.5 -10.8 L0.2 -10.8 Z M0.2 -8.5 H1.5 M0.2 -9.6 H1.5" />
</g>;

function Symbols({ prefix }) {
  return <defs>
    <g id={prefix + 'windmill'}>
      <path className="smp-ornament-fill" d="M-2.2 0 L-1.5 -6 L1.5 -6 L2.2 0 Z" />
      <path className="smp-ornament-fill" d="M-1.9 -6 Q0 -8.4 1.9 -6 Z" />
      <path d="M-0.5 0 V-1.5 Q0 -2.1 0.5 -1.5 V0 M-0.4 -4.4 H0.4 V-3.5 H-0.4 Z M-3.4 0 H3.6 M1.1 -0.4 L1.7 -4.6" />
      {[40, 130, 220, 310].map(angle => <g key={angle}>{sail(angle)}</g>)}
      <circle className="smp-ornament-fill" cx="0" cy="-6.4" r=".45" />
    </g>
    {/* Stone watermill (moulin à eau): mill house with a wheel and a ripple
        of the race below. Sault-au-Récollet, Terrebonne. */}
    <g id={prefix + 'watermill'}>
      <path className="smp-ornament-fill" d="M-4.6 0 V-4 L-1.6 -6.9 L1.4 -4 V0 Z" />
      <path d="M-4.6 -4 H1.4 M-3.4 0 V-1.8 H-2.2 V0 M-.7 -2.9 H.3 V-2 H-.7 Z M-3.7 -3.1 H-2.8 V-2.3 H-3.7 Z M0 -5.35 V-6.6 H.6 V-4.77" />
      <circle className="smp-ornament-fill" cx="3.3" cy="-2" r="2.3" />
      <path d="M3.3 -4.3 V.3 M1 -2 H5.6 M1.67 -3.63 L4.93 -.37 M1.67 -.37 L4.93 -3.63" />
      <circle className="smp-ornament-fill" cx="3.3" cy="-2" r=".5" />
      <path d="M-5.6 .9 q1 -.5 2 0 t2 0 t2 0 t2 0 t2 0 t2 0" />
    </g>
    {/* Two round stone towers joined by a low wall: the towers of the
        Sulpicians' Fort de la Montagne. */}
    <g id={prefix + 'towers'}>
      <path className="smp-ornament-fill" d="M-4.6 0 V-5 H-1.8 V0 Z M1.8 0 V-5 H4.6 V0 Z M-1.8 0 V-2.6 H1.8 V0 Z" />
      <path className="smp-ornament-fill" d="M-4.9 -5 L-3.2 -8.4 L-1.5 -5 Z M1.5 -5 L3.2 -8.4 L4.9 -5 Z" />
      <path d="M-5.6 0 H5.6 M-3.2 -3.7 V-2.7 M3.2 -3.7 V-2.7 M-.5 0 V-1.2 Q0 -1.8 .5 -1.2 V0 M-3.2 -8.4 L-2.6 -5 M3.2 -8.4 L3.8 -5 M-3.2 -8.4 V-9.2 M3.2 -8.4 V-9.2 M-1.8 -2.6 V-3 H-1.1 V-2.6 M-.4 -2.6 V-3 H.4 V-2.6 M1.1 -2.6 V-3 H1.8 V-2.6" />
    </g>
    {/* A ruined stone fort: broken wall and the stump of a tower, a few
        fallen stones. Fort Senneville. */}
    <g id={prefix + 'ruin'}>
      <path className="smp-ornament-fill" d="M-5 0 V-3.2 L-4.4 -3.6 L-3.8 -3 L-3.2 -3.5 V-6.4 L-2.6 -6.9 L-2 -6.2 L-1.4 -6.8 L-.9 -5.6 V-2.4 L-.2 -2.9 L.6 -2.1 L1.4 -2.6 L2.2 -1.8 L3 -2.3 L3.6 -1.4 V0 Z" />
      <path d="M-5.8 0 H4.4 M-3.2 -1.4 H-.9 M-4.3 -2.3 H-3.2 M-2.6 -4.6 H-1.4 M-3.2 -5.6 H-2.2 M.2 -1.1 H1.6 M-2.4 -2.4 V-3.2 Q-2 -3.8 -1.6 -3.2 V-2.4 M4.1 -.4 h.5 M3.9 -.9 l.4 -.2 M5 -.2 l.3 -.3" />
    </g>
    {/* Fort de la Montagne as it stood in New France: a walled enclosure
        with a round tower at each corner (the two back ones smaller, behind). */}
    <g id={prefix + 'fort4'}>
      <path className="smp-ornament-fill" d="M-4.2 -5.2 V-7.6 H-2.6 V-5.2 Z M2.6 -5.2 V-7.6 H4.2 V-5.2 Z M-2.6 -5.2 V-6.2 H2.6 V-5.2 Z" />
      <path className="smp-ornament-fill" d="M-4.4 -7.6 L-3.4 -9.4 L-2.4 -7.6 Z M2.4 -7.6 L3.4 -9.4 L4.4 -7.6 Z" />
      <path d="M-3.4 -9.4 V-10 M3.4 -9.4 V-10" />
      <path className="smp-ornament-fill" d="M-5 0 V-4.4 H-2.6 V0 Z M2.6 0 V-4.4 H5 V0 Z M-2.6 0 V-2.6 H2.6 V0 Z" />
      <path className="smp-ornament-fill" d="M-5.3 -4.4 L-3.8 -7.2 L-2.3 -4.4 Z M2.3 -4.4 L3.8 -7.2 L5.3 -4.4 Z" />
      <path d="M-5.6 0 H5.6 M-3.8 -3.3 V-2.5 M3.8 -3.3 V-2.5 M-.5 0 V-1.2 Q0 -1.7 .5 -1.2 V0 M-3.8 -7.2 V-7.9 M3.8 -7.2 V-7.9 M-2.6 -2.6 V-3 H-1.8 V-2.6 M-1 -2.6 V-3 H-.2 V-2.6 M.6 -2.6 V-3 H1.4 V-2.6 M-3.8 -7.2 L-3.3 -4.4 M3.8 -7.2 L4.3 -4.4" />
    </g>
    {/* Fort Senneville intact (New France): a stone enclosure between two
        square corner towers, a gate, the house roof showing behind. */}
    <g id={prefix + 'stonefort'}>
      <path className="smp-ornament-fill" d="M-2.6 -3.6 V-6 L0 -7.6 L2.6 -6 V-3.6 Z" />
      <path className="smp-ornament-fill" d="M-4.6 0 V-3.6 H4.6 V0 Z M-5.8 0 V-5 H-3.8 V0 Z M3.8 0 V-5 H5.8 V0 Z" />
      <path d="M-6.3 0 H6.3 M-5.8 -5 V-5.6 H-5.2 V-5 M-4.4 -5 V-5.6 H-3.8 V-5 M3.8 -5 V-5.6 H4.4 V-5 M5.2 -5 V-5.6 H5.8 V-5 M-3.6 -3.6 V-4.1 H-2.8 V-3.6 M-2 -3.6 V-4.1 H-1.2 V-3.6 M1.2 -3.6 V-4.1 H2 V-3.6 M2.8 -3.6 V-4.1 H3.6 V-3.6 M-.7 0 V-1.6 Q0 -2.4 .7 -1.6 V0 M-4.8 -3.6 V-2.6 M4.8 -3.6 V-2.6 M-.5 -5.7 H.5 V-4.9 H-.5 Z" />
    </g>
    {/* The Sault-au-Récollet mills today: low broken walls and part of a
        wheel by the race. */}
    <g id={prefix + 'millruin'}>
      <path className="smp-ornament-fill" d="M-4.6 0 V-3 L-4 -3.6 L-3.2 -2.8 L-2.4 -3.4 L-1.6 -2.2 L-.6 -2.9 L.2 -1.8 L1.2 -2.3 V0 Z" />
      <path d="M-4 -1.2 H-2.6 M-1.8 -.8 H-.4 M-3.2 -2 H-2.2 M1.4 0 A2.2 2.2 0 0 1 5 -1.5 M3.6 0 L2.05 -1.55 M3.6 0 V-2.2 M3.6 0 L5 -1.5 M5 -1.5 l.5 -.6 M1.4 0 H5.8 M-5.6 .9 q1 -.5 2 0 t2 0 t2 0 t2 0 t2 0 t2 0" />
    </g>
    {/* Present-day landmarks, drawn in the same engraved manner. */}
    {/* Biosphère (Expo 67), Île Sainte-Hélène: a lattice dome. */}
    <g id={prefix + 'biosphere'}>
      <path className="smp-ornament-fill" d="M-1.34 0 A4.6 4.6 0 1 1 1.34 0 Z" />
      <path d="M-5.6 0 H5.6 M-3.92 -2 H3.92 M-4.6 -4.4 H4.6 M-3.92 -6.8 H3.92 M0 -9 V0 M0 -9 C-2.6 -7.6 -2.6 -1.6 -1 0 M0 -9 C2.6 -7.6 2.6 -1.6 1 0 M-3.2 -7.7 C-4.6 -5.2 -4.2 -2.2 -2.6 -1 M3.2 -7.7 C4.6 -5.2 4.2 -2.2 2.6 -1" />
    </g>
    {/* Stade olympique: the shell and its leaning tower. */}
    <g id={prefix + 'stadium'}>
      <path className="smp-ornament-fill" d="M-5.6 0 C-5.6 -2.6 -2.6 -3.6 0 -3.6 C2.6 -3.6 5.6 -2.6 5.6 0 Z" />
      <path className="smp-ornament-fill" d="M-5.4 -.4 C-5.4 -4 -3.8 -7.8 -.9 -10.2 L-.3 -9.6 C-3 -7.3 -4.3 -4.1 -4.3 -.9 Z" />
      <path d="M-6 0 H6 M-3.4 -2.5 L-3.6 0 M-1.6 -3.3 L-1.7 0 M.2 -3.6 V0 M2 -3.3 L2.1 0 M3.8 -2.5 L4 0 M-1.4 -8.9 L1.6 -3.5 M-2.5 -7.5 L.6 -3.6 M-3.3 -5.9 L-.6 -3.6" />
    </g>
    {/* Fort de l'Île Sainte-Hélène (1820s): a low stone arsenal behind a
        parapet, arched openings, a flag. */}
    <g id={prefix + 'arsenal'}>
      <path className="smp-ornament-fill" d="M-5.6 0 V-3.4 H5.6 V0 Z" />
      <path d="M-6.2 0 H6.2 M-5.6 -3.4 V-4 H-4.9 V-3.4 M-4.2 -3.4 V-4 H-3.5 V-3.4 M-2.8 -3.4 V-4 H-2.1 V-3.4 M-1.4 -3.4 V-4 H-0.7 V-3.4 M0.0 -3.4 V-4 H0.7 V-3.4 M1.4 -3.4 V-4 H2.1 V-3.4 M2.8 -3.4 V-4 H3.5 V-3.4 M4.2 -3.4 V-4 H4.9 V-3.4 M5.6 -3.4 V-4 H6.3 V-3.4 M-4.2 -.9 V-2 Q-3.8 -2.6 -3.4 -2 V-.9 M-2.4 -.9 V-2 Q-2 -2.6 -1.6 -2 V-.9 M1.6 -.9 V-2 Q2 -2.6 2.4 -2 V-.9 M3.4 -.9 V-2 Q3.8 -2.6 4.2 -2 V-.9 M-.7 0 V-2.2 Q0 -3 .7 -2.2 V0 M4.9 -4 V-7.4" />
      <path className="smp-ornament-fill" d="M4.9 -7.4 L6.5 -6.9 L4.9 -6.4 Z" />
    </g>
    {/* Château Ramezay (1705): a steep-roofed stone house with a round
        corner turret. */}
    <g id={prefix + 'ramezay'}>
      <path className="smp-ornament-fill" d="M-3.6 0 V-3 L-2.6 -6 H4 L5 -3 V0 Z" />
      <path className="smp-ornament-fill" d="M-5.6 0 V-4 H-3.6 V0 Z M-5.9 -4 L-4.6 -6.6 L-3.3 -4 Z" />
      <path d="M-6.2 0 H5.8 M-3.6 -3 H5 M-2.2 -6 V-7 H-1.5 V-6 M3.4 -6 V-7 H4.1 V-6 M-.4 0 V-1.6 H.6 V0 M-2.6 -2.2 H-1.8 V-1.4 H-2.6 Z M1.6 -2.2 H2.4 V-1.4 H1.6 Z M3.2 -2.2 H4 V-1.4 H3.2 Z M.1 -4.8 H.9 V-4.1 H.1 Z M-4.6 -3.2 V-2.2 M-4.6 -6.6 V-7.2" />
    </g>
    {/* Added Dec 7: more of today's chart (eras: today). */}
    {/* Habitat 67 (Expo 67): stacked concrete boxes. */}
    <g id={prefix + 'habitat'}>
      <path className="smp-ornament-fill" d="M-5.2 -1.1 H-3.5 V0 H-5.2 Z" /><path d="M-5.2 -1.1 H-3.5 V0 H-5.2 Z M-4.75 -0.75 h.5" /><path className="smp-ornament-fill" d="M-3.5 -1.1 H-1.8 V0 H-3.5 Z" /><path d="M-3.5 -1.1 H-1.8 V0 H-3.5 Z M-3.05 -0.75 h.5" /><path className="smp-ornament-fill" d="M-1.8 -1.1 H-0.1 V0 H-1.8 Z" /><path d="M-1.8 -1.1 H-0.1 V0 H-1.8 Z M-1.35 -0.75 h.5" /><path className="smp-ornament-fill" d="M-0.1 -1.1 H1.6 V0 H-0.1 Z" /><path d="M-0.1 -1.1 H1.6 V0 H-0.1 Z M0.35 -0.75 h.5" /><path className="smp-ornament-fill" d="M1.6 -1.1 H3.3 V0 H1.6 Z" /><path d="M1.6 -1.1 H3.3 V0 H1.6 Z M2.05 -0.75 h.5" /><path className="smp-ornament-fill" d="M3.3 -1.1 H5 V0 H3.3 Z" /><path d="M3.3 -1.1 H5 V0 H3.3 Z M3.75 -0.75 h.5" /><path className="smp-ornament-fill" d="M-4.4 -2.25 H-2.7 V-1.15 H-4.4 Z" /><path d="M-4.4 -2.25 H-2.7 V-1.15 H-4.4 Z M-3.95 -1.9 h.5" /><path className="smp-ornament-fill" d="M-2.5 -2.25 H-0.8 V-1.15 H-2.5 Z" /><path d="M-2.5 -2.25 H-0.8 V-1.15 H-2.5 Z M-2.05 -1.9 h.5" /><path className="smp-ornament-fill" d="M-0.6 -2.25 H1.1 V-1.15 H-0.6 Z" /><path d="M-0.6 -2.25 H1.1 V-1.15 H-0.6 Z M-0.15 -1.9 h.5" /><path className="smp-ornament-fill" d="M1.6 -2.25 H3.3 V-1.15 H1.6 Z" /><path d="M1.6 -2.25 H3.3 V-1.15 H1.6 Z M2.05 -1.9 h.5" /><path className="smp-ornament-fill" d="M-3.3 -3.4 H-1.6 V-2.3 H-3.3 Z" /><path d="M-3.3 -3.4 H-1.6 V-2.3 H-3.3 Z M-2.85 -3.05 h.5" /><path className="smp-ornament-fill" d="M-1.1 -3.4 H0.6 V-2.3 H-1.1 Z" /><path d="M-1.1 -3.4 H0.6 V-2.3 H-1.1 Z M-0.65 -3.05 h.5" /><path className="smp-ornament-fill" d="M1 -3.4 H2.7 V-2.3 H1 Z" /><path d="M1 -3.4 H2.7 V-2.3 H1 Z M1.45 -3.05 h.5" /><path className="smp-ornament-fill" d="M-2 -4.55 H-0.3 V-3.45 H-2 Z" /><path d="M-2 -4.55 H-0.3 V-3.45 H-2 Z M-1.55 -4.2 h.5" /><path className="smp-ornament-fill" d="M0.2 -4.55 H1.9 V-3.45 H0.2 Z" /><path d="M0.2 -4.55 H1.9 V-3.45 H0.2 Z M0.65 -4.2 h.5" /><path className="smp-ornament-fill" d="M-0.8 -5.7 H0.9 V-4.6 H-0.8 Z" /><path d="M-0.8 -5.7 H0.9 V-4.6 H-0.8 Z M-0.35 -5.35 h.5" /><path d="M-6 0 H5.6" />
    </g>
    {/* Tour de l'Horloge, Old Port: a slender clock tower. */}
    <g id={prefix + 'clocktower'}>
      <path className="smp-ornament-fill" d="M-1.1 0 V-6.6 H1.1 V0 Z" /><path className="smp-ornament-fill" d="M-1.4 -6.6 V-7.8 H1.4 V-6.6 Z M-1.2 -7.8 L0 -9.6 L1.2 -7.8 Z" /><circle className="smp-ornament-fill" cx="0" cy="-7.2" r=".5" /><path d="M-2.4 0 H2.4 M0 -9.6 V-10.2 M0 -7.2 L0 -7.55 M0 -7.2 L.3 -7.1 M-1.1 -4.6 H1.1 M-1.1 -2.4 H1.1 M-.35 0 V-1.2 H.35 V0 M-.3 -5.8 H.3 V-5.1 H-.3 Z M-.3 -3.6 H.3 V-2.9 H-.3 Z" />
    </g>
    {/* Montréal-Trudeau airport: control tower, terminal, a plane taking off. */}
    <g id={prefix + 'airport'}>
      <path className="smp-ornament-fill" d="M-1.2 0 V-2.2 H6 V0 Z" /><path className="smp-ornament-fill" d="M-4.6 0 L-4.3 -5.4 H-3.5 L-3.2 0 Z" /><path className="smp-ornament-fill" d="M-5.4 -5.4 L-5 -6.6 H-2.8 L-2.4 -5.4 Z" /><path d="M-6.4 0 H6.4 M-5.2 .7 h1.4 M-2.6 .7 h1.4 M0 .7 h1.4 M2.6 .7 h1.4 M5.2 .7 h1 M-3.9 -6.6 V-7.2 M-4.8 -6 H-3 M.2 -1.4 H1.2 V-.6 H.2 Z M2.2 -1.4 H3.2 V-.6 H2.2 Z M4.2 -1.4 H5.2 V-.6 H4.2 Z M-1.2 -2.2 H6" /><path className="smp-ornament-fill" d="M1.2 -6.2 L5.6 -7.6 Q6.3 -7.8 6.1 -7.2 L1.9 -5.6 Z M3.6 -6.9 L4.6 -8.7 H5.2 L4.6 -6.9 Z M3.2 -6.0 L4.0 -4.7 H4.6 L4.2 -6.3 Z M1.2 -6.2 L.6 -7.2 H1.1 L1.9 -6.4 Z" />
    </g>
    {/* Town vignette, downtown: a cluster of towers. */}
    <g id={prefix + 'skyline'}>
      <path className="smp-ornament-fill" d="M-4.6 -7.4 H-2.6 V0 H-4.6 Z" /><path d="M-4.6 -5.9 H-2.6 M-4.6 -4.4 H-2.6 M-4.6 -2.9 H-2.6" /><path className="smp-ornament-fill" d="M1 -9 H3.2 V0 H1 Z" /><path d="M1 -7.5 H3.2 M1 -6 H3.2 M1 -4.5 H3.2 M1 -3 H3.2 M1 -1.5 H3.2" /><path className="smp-ornament-fill" d="M-2.4 -11.6 H0 V0 H-2.4 Z" /><path d="M-2.4 -10.1 H0 M-2.4 -8.6 H0 M-2.4 -7.1 H0 M-2.4 -5.6 H0 M-2.4 -4.1 H0 M-2.4 -2.6 H0" /><path className="smp-ornament-fill" d="M3.4 -6.6 H5.4 V0 H3.4 Z" /><path d="M3.4 -5.1 H5.4 M3.4 -3.6 H5.4 M3.4 -2.1 H5.4" /><path className="smp-ornament-fill" d="M-6.2 -4.8 H-4.4 V0 H-6.2 Z" /><path d="M-6.2 -3.3 H-4.4 M-6.2 -1.8 H-4.4" /><path className="smp-ornament-fill" d="M4.8 -4.2 H6.6 V0 H4.8 Z" /><path d="M4.8 -2.7 H6.6" /><path className="smp-ornament-fill" d="M-0.6 -5.8 H1.4 V0 H-0.6 Z" /><path d="M-0.6 -4.3 H1.4 M-0.6 -2.8 H1.4" /><path d="M-1.2 -11.6 V-12.6 M-7 0 H7" />
    </g>
    {/* Town vignette: a row of Montréal plexes with their outside stairs. */}
    <g id={prefix + 'rowhouses'}>
      <path className="smp-ornament-fill" d="M-5.4 -3.8 H-2.7 V0 H-5.4 Z" /><path d="M-5.55 -3.8 H-2.55 M-5 0 L-4 -1.9 M-3.7 -2.356 H-3.1 V-1.596 H-3.7 Z M-4.9 -3.116 H-4.3 V-2.432 H-4.9 Z M-3.8 -3.116 H-3.2 V-2.432 H-3.8 Z" /><path className="smp-ornament-fill" d="M-2.7 -4.3 H0 V0 H-2.7 Z" /><path d="M-2.85 -4.3 H0.15 M-2.3 0 L-1.3 -2.15 M-1 -2.666 H-0.4 V-1.806 H-1 Z M-2.2 -3.526 H-1.6 V-2.752 H-2.2 Z M-1.1 -3.526 H-0.5 V-2.752 H-1.1 Z" /><path className="smp-ornament-fill" d="M0 -3.8 H2.7 V0 H0 Z" /><path d="M-0.15 -3.8 H2.85 M0.4 0 L1.4 -1.9 M1.7 -2.356 H2.3 V-1.596 H1.7 Z M0.5 -3.116 H1.1 V-2.432 H0.5 Z M1.6 -3.116 H2.2 V-2.432 H1.6 Z" /><path className="smp-ornament-fill" d="M2.7 -4.3 H5.4 V0 H2.7 Z" /><path d="M2.55 -4.3 H5.55 M3.1 0 L4.1 -2.15 M4.4 -2.666 H5 V-1.806 H4.4 Z M3.2 -3.526 H3.8 V-2.752 H3.2 Z M4.3 -3.526 H4.9 V-2.752 H4.3 Z" /><path d="M-6.2 0 H6.2" />
    </g>
    {/* Town vignette: suburban houses and a tree. */}
    <g id={prefix + 'suburb'}>
      <path className="smp-ornament-fill" d="M-5.6 0 V-2 L-4.2 -3.6 L-2.8 -2 V0 Z" /><path d="M-5.6 0 V-2 L-4.2 -3.6 L-2.8 -2 V0 Z M-3.864 0 V-1 M-5.096 -1.4 H-4.424 V-0.9 H-5.096 Z" /><path className="smp-ornament-fill" d="M-1.2 0 V-1.8 L0.1 -3.3 L1.4 -1.8 V0 Z" /><path d="M-1.2 0 V-1.8 L0.1 -3.3 L1.4 -1.8 V0 Z M0.412 0 V-0.9 M-0.732 -1.26 H-0.108 V-0.81 H-0.732 Z" /><path className="smp-ornament-fill" d="M2.8 0 V-2.1 L4.2 -3.7 L5.6 -2.1 V0 Z" /><path d="M2.8 0 V-2.1 L4.2 -3.7 L5.6 -2.1 V0 Z M4.536 0 V-1.05 M3.304 -1.47 H3.976 V-0.945 H3.304 Z" /><path className="smp-ornament-fill" d="M2.0 -2.9 C1.0 -2.9 1.0 -4.4 2.0 -4.5 C2.2 -5.3 3.3 -5.0 3.0 -4.2 C3.6 -3.6 3.0 -2.8 2.0 -2.9 Z" /><path d="M2.1 -2.9 V0 M-6.2 0 H6.2" />
    </g>
    {/* A long stone house of the French regime: steep roof, a chimney at
        each gable, small windows. Maison Le Ber-Le Moyne, Lachine. */}
    <g id={prefix + 'manor'}>
      <path className="smp-ornament-fill" d="M-5 0 V-3 L-3.9 -6 H3.9 L5 -3 V0 Z" />
      <path d="M-5.8 0 H5.8 M-5 -3 H5 M-3.7 -6 V-7.1 H-2.9 V-6 M2.9 -6 V-7.1 H3.7 V-6 M-.5 0 V-1.7 H.5 V0 M-3.9 -2.3 H-3.1 V-1.4 H-3.9 Z M-2.1 -2.3 H-1.3 V-1.4 H-2.1 Z M1.3 -2.3 H2.1 V-1.4 H1.3 Z M3.1 -2.3 H3.9 V-1.4 H3.1 Z M-1.1 -4.6 H-.3 V-3.9 H-1.1 Z M.3 -4.6 H1.1 V-3.9 H.3 Z" />
    </g>
    {/* A palisaded Iroquoian village: two longhouse roofs inside a ring of
        pointed stakes, smoke rising. Hochelaga. */}
    <g id={prefix + 'village'}>
      <path d="M-5.4 -2.4 Q0 -4.6 5.4 -2.4" />
      <path className="smp-ornament-fill" d="M-4.3 -2.3 V-3.1 Q-4.3 -4 -3.3 -4 H-.9 Q.1 -4 .1 -3.1 V-2.3 Z M.7 -2.6 V-3.5 Q.7 -4.5 1.7 -4.5 H3.5 Q4.5 -4.5 4.5 -3.5 V-2.6 Z" />
      <path d="M-3.3 -4 V-2.3 M-2.1 -4 V-2.3 M-.9 -4 V-2.3 M1.7 -4.5 V-2.6 M2.6 -4.5 V-2.6 M3.5 -4.5 V-2.6 M-1.5 -4.2 q-.35 -.55 0 -1.05 t0 -1 M2.15 -4.7 q.35 -.55 0 -1.05 t0 -1" />
      <path className="smp-ornament-fill" d="M-5.40 .00L-4.50 .15L-3.60 .28L-2.70 .38L-1.80 .44L-.90 .49L.00 .50L.90 .49L1.80 .44L2.70 .38L3.60 .28L4.50 .15L5.40 .00L5.40 -2.55L4.95 -1.92L4.50 -2.40L4.05 -1.78L3.60 -2.27L3.15 -1.67L2.70 -2.17L2.25 -1.59L1.80 -2.11L1.35 -1.53L.90 -2.06L.45 -1.50L.00 -2.05L-.45 -1.50L-.90 -2.06L-1.35 -1.53L-1.80 -2.11L-2.25 -1.59L-2.70 -2.17L-3.15 -1.67L-3.60 -2.27L-4.05 -1.78L-4.50 -2.40L-4.95 -1.92L-5.40 -2.55Z" />
      <path d="M-4.50 .15V-2.40M-3.60 .28V-2.27M-2.70 .38V-2.17M-1.80 .44V-2.11M-.90 .49V-2.06M.00 .50V-2.05M.90 .49V-2.06M1.80 .44V-2.11M2.70 .38V-2.17M3.60 .28V-2.27M4.50 .15V-2.40" />
    </g>
    {/* Added Dec 15 (Liz's list): the infrastructure of today's archipelago. */}
    {/* Centrale de la Rivière-des-Prairies (1930): the brick powerhouse with
        its tall arched windows and a pylon; the dam itself is drawn across the
        river as a 'dam' in bridges (data/mapOrnaments.js). */}
    <g id={prefix + 'powerstation'}>
      <path className="smp-ornament-fill" d="M-4.2 0 V-3.2 H4.2 V0 Z" />
      <path className="smp-ornament-fill" d="M-4.5 -3.2 L-3.9 -3.9 H3.9 L4.5 -3.2 Z" />
      <path d="M-5 0 H5 M-3.5 -.5 V-2.2 Q-3.15 -2.7 -2.8 -2.2 V-.5 M-2.1 -.5 V-2.2 Q-1.75 -2.7 -1.4 -2.2 V-.5 M-.7 -.5 V-2.2 Q-.35 -2.7 0 -2.2 V-.5 M.7 -.5 V-2.2 Q1.05 -2.7 1.4 -2.2 V-.5 M2.1 -.5 V-2.2 Q2.45 -2.7 2.8 -2.2 V-.5 M-4.2 -.3 H4.2 M3.3 -3.9 L3.7 -5.2 L4.1 -3.9 M3.45 -4.4 H3.95 M3.7 -5.2 V-5.6" />
    </g>
    {/* Station d'épuration Jean-R.-Marcotte, east end: the treatment hall
        and its round settling tanks. */}
    <g id={prefix + 'wastewater'}>
      <path className="smp-ornament-fill" d="M-6 0 V-3.4 H-2.4 V0 Z" />
      <path className="smp-ornament-fill" d="M-1.8 0 V-1.3 A1.7 .55 0 0 1 1.6 -1.3 V0 Z M2.4 0 V-1.3 A1.7 .55 0 0 1 5.8 -1.3 V0 Z" />
      <path d="M-6.4 0 H6.4 M-6.2 -3.4 H-2.2 M-4.9 -3.4 V-4.5 H-4.3 V-3.4 M-5.3 -2.4 H-4.7 V-1.7 H-5.3 Z M-4.1 -2.4 H-3.5 V-1.7 H-4.1 Z M-3.4 0 V-1.1 H-2.8 V0 M-1.8 -1.3 A1.7 .55 0 0 0 1.6 -1.3 M2.4 -1.3 A1.7 .55 0 0 0 5.8 -1.3 M-1.2 -.9 V0 M1 -.9 V0 M3 -.9 V0 M5.2 -.9 V0 M-2.4 -.6 H-1.8 M1.6 -.6 H2.4" />
    </g>
    {/* Raffinerie de Montréal-Est: distillation columns, a flare stack,
        round storage tanks. */}
    <g id={prefix + 'refinery'}>
      <path className="smp-ornament-fill" d="M-3.8 0 V-8.6 Q-3.3 -9.2 -2.8 -8.6 V0 Z M-2.2 0 V-6.4 Q-1.75 -6.9 -1.3 -6.4 V0 Z" />
      <path className="smp-ornament-fill" d="M.2 0 V-2.4 Q1.5 -3 2.8 -2.4 V0 Z M3.3 0 V-2.9 Q4.65 -3.5 6 -2.9 V0 Z" />
      <path className="smp-ornament-fill" d="M-5.2 -9.6 q-.5 -.4 -.1 -.8 q.1 .3 .3 .3 q-.1 -.3 .2 -.4 q.2 .5 .1 .9 Z" />
      <path d="M-6.4 0 H6.4 M-5.1 0 V-9.5 M-5.6 0 L-5.1 -3 L-4.6 0 M-3.8 -6.6 H-2.8 M-3.8 -4.6 H-2.8 M-3.8 -2.6 H-2.8 M-2.2 -4.6 H-1.3 M-2.2 -2.6 H-1.3 M-2.8 -5.6 H-2.2 M-1.3 -1.6 H.2 M.2 -1.2 H2.8 M3.3 -1.4 H6 M2.8 -.8 H3.3 M-4.3 -8.6 H-2.3 M-2.6 -6.4 H-.9" />
    </g>
    {/* Port de Montréal, east terminals: a container ship at the quay under
        a gantry crane. */}
    <g id={prefix + 'containerport'}>
      <path className="smp-ornament-fill" d="M-6.2 -1 H1.4 L.9 .3 H-5.5 Z" />
      <path className="smp-ornament-fill" d="M-5.8 -1 V-3.3 H-4.6 V-1 Z" />
      <path className="smp-ornament-fill" d="M-4.2 -1 V-2.6 H.6 V-1 Z" />
      <path className="smp-ornament-fill" d="M-1.8 -5.8 H6.2 V-5.2 H-1.8 Z" />
      <path d="M-6.4 .3 H6.4 M1.4 0 H6.4 M-5.8 -2.4 H-4.6 M-5.2 -3.3 V-3.9 M-4.2 -1.8 H.6 M-3 -2.6 V-1 M-1.8 -2.6 V-1 M-.6 -2.6 V-1 M2.4 0 V-5.2 M5 0 V-5.2 M2.4 -2.6 H5 M2.4 -2.6 L5 -5.2 M3.7 -6.8 L2.4 -5.8 M3.7 -6.8 L5 -5.8 M3.7 -6.8 L-1.4 -5.8 M3.7 -6.8 L6 -5.8 M-.6 -5.2 V-4.2 M-1.1 -4.2 H-.1 M-6.2 .9 q.8 -.4 1.6 0 t1.6 0 t1.6 0 t1.6 0" />
    </g>
    {/* Voie maritime du Saint-Laurent: a laker in the Saint-Lambert lock,
        the lock gates and the lift bridge's towers at each end. */}
    <g id={prefix + 'seaway'}>
      <path className="smp-ornament-fill" d="M-4.6 -1.6 H4.4 L5.2 -2.6 H5.6 L4.8 -.4 H-4.2 Z" />
      <path className="smp-ornament-fill" d="M-4.4 -1.6 V-3.8 H-2.8 V-1.6 Z" />
      <path className="smp-ornament-fill" d="M-6.6 0 V-5.4 H-5.4 V0 Z M5.6 0 V-5.4 H6.8 V0 Z" />
      <path d="M-6.6 0 H6.8 M-6.6 .8 H6.8 M-5.4 0 V.8 M5.6 0 V.8 M-6.8 -5.4 H-5.2 M5.4 -5.4 H7 M-5.4 -4.6 H5.6 M-5.4 -4.2 H5.6 M-5.4 -4.6 L-4.4 -4.2 M5.6 -4.6 L4.6 -4.2 M-4 -3.2 H-3.2 M-3.6 -3.8 V-4.2 M3.8 -1.6 V-2.6 M-2.4 -1.6 H4 M-1.2 -1.6 V-2.1 H3.2 V-1.6 M-6.2 -2.8 H-5.8 M6 -2.8 H6.4 M-5.4 -.3 q.7 -.3 1.4 0 t1.4 0 t1.4 0 t1.4 0 t1.4 0 t1.4 0 t1.4 0" />
    </g>
  </defs>;
}

function InkName({ id, name, points, size, tier, visible, project, index }) {
  const { path, length } = curve(points.map(project));
  // `visible` is only the starting value; later changes are written by
  // MapOrnamentLayer's layout effect without re-rendering this name.
  return <g className={'smp-land-name smp-land-name--' + tier} data-reveal={index} data-visible={visible}>
    <defs><path id={id} d={path} /></defs>
    <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: length * 1.02 * size / name.length }}>
      <textPath href={'#' + id} startOffset="50%" textLength={length * .89} lengthAdjust="spacing">
        {Array.from(name, (ch, j) => <tspan key={j} style={{ '--delay': Math.round(200 * Math.abs(Math.sin(j * 17.91))) + 'ms' }}>{ch}</tspan>)}
      </textPath>
    </text>
  </g>;
}

// Coast waterlines moved to WatercolorShorelines.jsx (one shared mask, culled, hidden while moving).
// view: [x, y, halfWidth] of the visible map in map units (see revealWave.js).
// era: the chart's era (eras.js); marks with an `eras` list show only in those.
// titleBox: map-unit box of the selected island's title; trees under it are
// drawn lighter (data-under-title, see mapOrnaments.css).
export default function MapOrnamentLayer({ project, zoom, islands, features, selectedId, view = [700, 450, 700], era = 'nf', titleBox = null }) {
  const prefix = useId().replaceAll(':', '') + '-';
  const art = useMemo(() => {
    const land = landOf(features, project);
    const labels = features.map(({ properties: { referenceLon, referenceLat } }) => Number.isFinite(referenceLon) && Number.isFinite(referenceLat) ? project([referenceLon, referenceLat]) : null).filter(Boolean);
    return {
      trees: forests.flatMap(forest => plantForest(forest, project, land, labels, keepOutBoxes(project))).sort((a, b) => a.at[1] - b.at[1]),
      hills: hills.map((hill, i) => {
        const at = project(hill.at);
        return { id: hill.id, at, ...drawHill(hill, at, 97 + i) };
      }).sort((a, b) => a.at[1] - b.at[1]),
      landmarks: landmarks.map(mark => ({ ...mark, at: project(mark.at), leader: siteLeader(mark, project) })),
      names: landNames.map(entry => ({ ...entry, at: project(entry.points[1]) })),
      bridges: bridges.map(bridge => drawBridge(bridge, project, land)),
    };
  }, [project, features]);
  const focus = islands.find(island => island.id === selectedId)?.bounds;
  const shown = ([x, y], reveal) => zoom >= reveal ||
    Boolean(focus && x >= focus.left && x <= focus.right && y >= focus.top - 4 && y <= focus.bottom + 4);
  // The marks are built once; only their data-visible flag changes with the
  // zoom and the selection, and it is written straight to the DOM here. When
  // an island was reached, React used to rebuild all ~160 marks just to flip
  // that flag, in the same frame the drawings started to appear (a visible
  // hitch). The CSS transitions are the same, so the drawings appear as before.
  // The JSX only carries the starting values (the memo keeps them unchanged).
  // Original: data-visible={shown(...)} in the JSX, rebuilt when it changed.
  const layerRef = useRef(null);
  const marks = useMemo(() => [...art.trees, ...art.landmarks, ...art.names, ...art.bridges], [art]);
  // A mark with focus: false shows by zoom only, not because its island is
  // selected (the landmark names, unreadably small at Montréal's view).
  const visibility = marks.map(mark => String((!mark.eras || mark.eras.includes(era)) && (mark.focus === false
    ? zoom >= mark.reveal : shown(mark.at, mark.reveal))));
  const visibilityKey = visibility.join();
  // Applied on the next frame; appearing marks start in a wave from the centre
  // of the view (revealWave.js). Original: written at once, with each tree's
  // fixed random delay, in the same frame as the camera's arrival.
  const viewRef = useRef(view);
  viewRef.current = view;
  useLayoutEffect(() => scheduleReveal(layerRef.current, visibility,
    (element, index) => revealStyle(element, marks[index].at, viewRef.current, +index, '--delay'),
    element => { element.style.transition = ''; }),
  [visibilityKey, marks]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    art.trees.forEach((tree, i) => {
      const element = layer.querySelector(`.smp-tree[data-reveal="${i}"]`);
      if (!element) return;
      const [x, y] = tree.at;
      const under = Boolean(titleBox && x + 1.8 > titleBox[0] && x - 1.8 < titleBox[2]
        && y + .3 > titleBox[1] && y - 3.8 < titleBox[3]);
      if (under !== element.hasAttribute('data-under-title')) element.toggleAttribute('data-under-title', under);
    });
  }, [titleBox, art]);

  const treeCount = art.trees.length;
  const nameStart = treeCount + art.landmarks.length;
  const bridgeStart = nameStart + art.names.length;
  return useMemo(() => <g ref={layerRef} className="smp-ornaments" pointerEvents="none" aria-hidden="true">
    <Symbols prefix={prefix} />
    {art.hills.map(({ id, fill, lines }) => <g key={id} className="smp-ornament smp-hill" data-visible="true" strokeWidth={INK * 1.1}>
      <path className="smp-ornament-fill" d={fill} />
      <path d={lines} />
    </g>)}
    {art.bridges.map((bridge, i) => <g key={bridge.id} className={'smp-ornament smp-bridge' + (bridge.dam ? ' smp-dam' : '')}
      data-reveal={bridgeStart + i} data-visible={visibility[bridgeStart + i]}>
      {bridge.lock ? <>
        <path className="smp-lock-walls" d={bridge.walls} />
        <path className="smp-lock-gates" d={bridge.gates} />
      </> : <>
        {bridge.foam && <path className="smp-dam-foam" d={bridge.foam} />}
        <path className="smp-bridge-piers" d={bridge.piers} />
        <path className="smp-bridge-casing" d={bridge.d} />
        <path className="smp-bridge-deck" d={bridge.d} />
        {bridge.abutments && <path className="smp-dam-abutment" d={bridge.abutments} />}
      </>}
    </g>)}
    {art.trees.map((tree, i) => <g key={i} className="smp-ornament smp-tree" strokeWidth={INK}
      data-reveal={i} data-visible={visibility[i]} style={{ '--delay': tree.delay + 'ms' }}>
      <path className="smp-ornament-fill" d={tree.fill} />
      <path d={tree.lines} />
    </g>)}
    {/* A landmark with a site (siteLeader) is a group: the drawing, the leader
        line and the circle on its real place ink in and fade together.
        Original: each landmark was the <use> alone, with these classes. */}
    {art.landmarks.map(({ id, symbol, at, size, leader }, i) => {
      const drawing = <use href={'#' + prefix + symbol} strokeWidth={INK * 10 / size}
        transform={`translate(${at[0]} ${at[1]}) scale(${size / 10})`} />;
      const flags = { className: 'smp-ornament smp-landmark', 'data-reveal': treeCount + i, 'data-visible': visibility[treeCount + i] };
      if (!leader) return <use key={id} {...flags} {...drawing.props} />;
      return <g key={id} {...flags}>
        {leader.line && <path className="smp-site-leader" d={leader.line} strokeWidth={INK * .45} />}
        <circle className="smp-site" cx={leader.site[0]} cy={leader.site[1]} r={SITE_RADIUS} strokeWidth={INK * .8} />
        <circle className="smp-site-dot" cx={leader.site[0]} cy={leader.site[1]} r={SITE_RADIUS * .3} />
        {drawing}
      </g>;
    })}
    {art.names.map((entry, i) => <InkName key={entry.name} id={prefix + 'name-' + i} {...entry}
      index={nameStart + i} visible={visibility[nameStart + i]} project={project} />)}
  </g>, [art, prefix, project, treeCount, nameStart, bridgeStart]); // eslint-disable-line react-hooks/exhaustive-deps
}
