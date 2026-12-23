// Generates data/islandDecor.js: engraved woods on every island large enough
// for them, so islands are not left blank. Run it again after changing the
// islands or the landmarks (from the app folder):
//
//   node src/components/stylizedMapPreview/generateIslandDecor.mjs
//
// Purely decorative: tree positions are not historical, only a plausible
// texture. Decoration must never hide information, so:
// - islands too small for a normal-sized tree get none;
// - trees keep clear of every coastline, so island outlines stay crisp;
// - nothing is planted under island names, landmarks, landmark names or
//   river and lake names.
// Île Bizard and Île Perrot keep their hand-placed forests (mapOrnaments.js).
//
// Only positions and sizes are stored; IslandDecorLayer.jsx draws the
// outlines when the page loads and merges them into a few paths per island,
// instead of one element per tree. Each island's decoration appears at a zoom
// where the island is large enough on screen.

import { readFileSync, writeFileSync } from 'node:fs';
import { mapProjection, polygons } from './mapGeometry.js';
import { random } from './treeShapes.js';
import { landmarks, landNames } from './data/mapOrnaments.js';
import { waterways } from './data/riverNames.js';

const here = new URL('.', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, here), 'utf8'));
const islands = [
  ...read('data/hochelaga-target-islands-filtered.geojson').features,
  ...read('data/hochelaga-extra-islands.geojson').features,
];
const project = mapProjection(1400, 900);
const SKIP = new Set(['bizard', 'perrot']);
const SPACING = 2.6;

// Same three tree sizes as the island forests in MapOrnamentLayer.jsx.
const SIZES = [3.6, 2.9, 2.2];

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Smooth value noise in [0, 1], so woods come in patches and clearings.
function noise(seed, scale) {
  const cell = (i, j) => random(seed ^ Math.imul(i, 73856093) ^ Math.imul(j, 19349663))();
  const smooth = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const gx = x / scale, gy = y / scale;
    const i = Math.floor(gx), j = Math.floor(gy);
    const u = smooth(gx - i), v = smooth(gy - j);
    const a = cell(i, j), b = cell(i + 1, j), c = cell(i, j + 1), d = cell(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function rings(feature) {
  return polygons(feature.geometry).flatMap(polygon => polygon.map(ring => ring.map(project)));
}

// Island area in map units squared: outer rings minus holes.
function area(feature) {
  let total = 0;
  for (const polygon of polygons(feature.geometry)) {
    polygon.forEach((ring, index) => {
      const pts = ring.map(project);
      let a = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
      total += (index ? -1 : 1) * Math.abs(a / 2);
    });
  }
  return total;
}

// Distance to the nearest coast if inside the island, else -1.
function clearance([x, y], list) {
  let inside = false;
  let nearest = Infinity;
  for (const points of list) {
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      const dx = xi - xj, dy = yi - yj;
      const t = Math.max(0, Math.min(1, ((x - xj) * dx + (y - yj) * dy) / (dx * dx + dy * dy || 1)));
      nearest = Math.min(nearest, Math.hypot(x - xj - t * dx, y - yj - t * dy));
    }
  }
  return inside ? nearest : -1;
}

// Eras (eras.js) as bits of each tree's mask: a tree is drawn in the eras
// whose bit it carries.
const ERA_BITS = { '1535': 1, nf: 2, today: 4 };

// Woods on Montréal and Île Jésus today: their large nature parks and woods
// ([lon, lat, radius in km], approximate; decorative, like all these trees).
const PARKS_TODAY = [
  [-73.5874, 45.5048, 1.1], // Mont Royal
  [-73.9450, 45.4655, 1.0], // Cap-Saint-Jacques
  [-73.9480, 45.4320, .8], // Arboretum Morgan
  [-73.7640, 45.5005, .9], // Bois-de-Liesse
  [-73.7300, 45.5155, .5], // Bois-de-Saraguay
  [-73.5070, 45.6740, 1.1], // Pointe-aux-Prairies
  [-73.7055, 45.5795, .6], // Bois Papineau (Laval)
  [-73.6745, 45.5630, .5], // Centre de la nature (Laval)
  [-73.6230, 45.6420, .6], // Bois Duvernay (Laval)
];
// Smaller city parks, so today's town keeps some green.
// Original: only the large parks above.
PARKS_TODAY.push(
  [-73.5695, 45.5265, .35], // Parc La Fontaine
  [-73.5545, 45.5590, .6], // Jardin botanique and Parc Maisonneuve
  [-73.6050, 45.4445, .45], // Parc Angrignon
  [-73.6290, 45.5345, .3], // Parc Jarry
  [-73.6600, 45.5705, .35], // Parc-nature de l'Île-de-la-Visitation
  [-73.5960, 45.4830, .25], // Parc Westmount and Summit Woods
);
const parkCircles = PARKS_TODAY.map(([lon, lat, km]) => {
  const [x, y] = project([lon, lat]);
  const [, y2] = project([lon, lat + km / 111]);
  return [x, y, Math.abs(y - y2)];
});
const inPark = ([x, y]) => parkCircles.some(([px, py, r]) => Math.hypot(x - px, y - py) < r);

// Share of the island under woods, by its area in map units squared.
function coverage(a) {
  if (a < 40) return .8;
  if (a < 400) return .5;
  if (a < 5000) return .3;
  return .07;
}

// First zoom at which the island's decoration is drawn: small islands wait
// until they are large enough on screen for the trees to read.
function revealFor(a) {
  if (a > 5000) return 1.6;
  if (a > 400) return 2.2;
  if (a > 40) return 3.2;
  if (a > 8) return 4.5;
  return 7;
}

const round = v => Math.round(v * 100) / 100;

// Areas kept free of trees, as boxes [x0, y0, x1, y1] in map units.
// Landmark drawings (symbol extents as in MapOrnamentLayer.jsx, scaled by size/10).
const FOOT = {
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
const keepOut = [];
for (const mark of landmarks) {
  const [x, y] = project(mark.at);
  const [x0, y0, x1, y1] = FOOT[mark.symbol].map(v => v * mark.size / 10);
  keepOut.push([x + x0 - 1.5, y + y0 - 1.5, x + x1 + 1.5, y + y1 + 1.5]);
}
// Map-scaled lettering along a curve (landmark names, river names): a box
// around every stretch of the curve, as tall as the letters plus a margin.
function letteringBoxes(points, name, size) {
  const pts = points.map(project);
  let length = 0;
  for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const pad = length * 1.02 * size / name.length * .8 + 1;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    keepOut.push([Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad]);
  }
}
for (const entry of landNames) letteringBoxes(entry.points, entry.name, entry.size ?? 1);
for (const entry of waterways) letteringBoxes(entry.points, entry.name, entry.size ?? 1);
const keptOut = ([x, y], r) => keepOut.some(([x0, y0, x1, y1]) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r);
const out = [];
let treeCount = 0;

for (const feature of islands) {
  const id = feature.properties.projectIslandId;
  if (SKIP.has(id)) continue;
  const list = rings(feature);
  const a = area(feature);
  if (!(a > 0)) continue;
  const seed = hash(id);
  const rng = random(seed);
  const field = noise(seed, a > 5000 ? 22 : 9);
  const share = coverage(a);
  // 1535: more woods than New France (no clearing for farms yet).
  const share1535 = a > 5000 ? .14 : Math.min(.85, share + .15);
  const label = Number.isFinite(feature.properties.referenceLon)
    ? project([feature.properties.referenceLon, feature.properties.referenceLat]) : null;
  const xs = list.flat().map(p => p[0]), ys = list.flat().map(p => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Small islands get a finer grid and smaller trees, so even an islet a few
  // units across carries a tree or two.
  const spacing = Math.max(.6, Math.min(SPACING, Math.sqrt(a) / 4));
  // Trees never shrink below 70% of their size: an island too small for that
  // is left plain (tiny trees read as scribbles).
  const shrink = Math.max(.7, spacing / SPACING);
  // Keep the name's spot clear. Names keep a fixed screen size, so in map
  // units they shrink as the camera nears: large islands keep the overview
  // footprint (19 x 5); smaller ones the footprint at about twice their reveal
  // zoom, sized to the name (about 6.5 px a letter, 1.2 px per map unit).
  const name = feature.properties.projectName ?? '';
  const nameZoom = Math.max(4, 2 * revealFor(a));
  const [rx, ry] = a >= 400 ? [19, 5]
    : [name.length * 3.25 / (1.2 * nameZoom) + 1, 9 / (1.2 * nameZoom) + .6];
  // An islet too small to hold its name has it beside it on a leader.
  const keepName = Boolean(label) && maxX - minX > 1.5 * rx;
  const candidates = [];
  for (let y = minY; y <= maxY; y += spacing) {
    for (let x = minX; x <= maxX; x += spacing) {
      const p = [x + (rng() - .5) * spacing * .7, y + (rng() - .5) * spacing * .7];
      const draws = [rng(), rng(), rng(), rng()];
      const c = clearance(p, list);
      if (c < 0) continue;
      if (keepName && ((p[0] - label[0]) / rx) ** 2 + ((p[1] - label[1]) / ry) ** 2 < 1) continue;
      if (keptOut(p, 1.5)) continue;
      candidates.push({ p, c, draws, n: field(p[0], p[1]) });
    }
  }
  // Woods take the points where the noise is highest, `share` of them in all,
  // so every island gets its planned share (value noise is not uniform).
  const ranked = candidates.map(entry => entry.n).sort((u, v) => v - u);
  const threshold = ranked[Math.max(0, Math.floor(ranked.length * share) - 1)] ?? 1;
  const threshold1535 = ranked[Math.max(0, Math.floor(ranked.length * share1535) - 1)] ?? 1;
  // Today on Montréal and Jésus: besides the parks, small woods and rows of
  // street trees here and there (the densest few per cent of the patches).
  // Original: only the parks' woods.
  const thresholdTown = ranked[Math.max(0, Math.floor(ranked.length * .045) - 1)] ?? 1;
  const trees = [];
  // Each tree: [x, y, size, conifer (1) or broadleaf (0), shape seed, era
  // mask]. The browser draws the outline from these with treeShapes.js.
  const plant = (p, size, r1, r4, mask = 7) => {
    trees.push([round(p[0]), round(p[1]), round(size), r4 < .3 ? 1 : 0, Math.floor(r1 * 1e6), mask]);
    treeCount++;
  };
  for (const { p, c, draws: [r1, r2, r3, r4], n } of candidates) {
    const size = SIZES[r2 < .22 ? 0 : r2 < .55 ? 1 : 2] * (.86 + r3 * .28) * shrink;
    // Clear of the coast by more than the crown, so the outline stays clean.
    // Original: c > size * .45, plus reed tufts along the shore.
    if (!(c > size * .75 + .4)) continue;
    // New France: the share chosen above. 1535: a larger share (the same
    // trees and more). Today: as New France on the smaller islands; on
    // Montréal and Jésus only the woods of their parks remain.
    let mask = 0;
    if (n >= threshold1535) mask |= ERA_BITS['1535'];
    if (n >= threshold) mask |= ERA_BITS.nf;
    if (a <= 5000 && n >= threshold) mask |= ERA_BITS.today;
    if (a > 5000 && n >= thresholdTown) mask |= ERA_BITS.today;
    // The parks' woods (most of their ground) stand in every era: they were
    // woodland before, and are what remains today.
    // Original: today only kept 1535 trees that fell inside a park.
    if (a > 5000 && inPark(p) && r3 < .75) mask = ERA_BITS['1535'] | ERA_BITS.nf | ERA_BITS.today;
    if (mask) plant(p, size, r1, r4, mask);
  }
  // A lone tree or two looks like a stray mark: leave such islands plain.
  if (trees.length < 3) continue;
  out.push({ id, reveal: revealFor(a), trees });
}

const banner = '// Generated by generateIslandDecor.mjs. Do not edit by hand.\n'
  + '// Decorative woods on the islands (positions are not historical).\n'
  + '// Each island: reveal zoom; trees [x, y, size, conifer?, seed, era mask\n'
  + '// (1 = 1535, 2 = New France, 4 = today)].\n'
  + '// Drawn by IslandDecorLayer.jsx.\n';
const text = banner + 'export default ' + JSON.stringify(out) + ';\n';
writeFileSync(new URL('data/islandDecor.js', here), text);
console.log({ islands: out.length, trees: treeCount, kb: Math.round(text.length / 1024) });
