import { useId, useLayoutEffect, useMemo, useRef } from 'react';
import { polygons } from './mapGeometry.js';
import { forests, hills, landmarks, landNames } from './data/mapOrnaments.js';
import './riverNames.css';
import './mapOrnaments.css';

const INK = .22;
const TREE_TIERS = [
  { below: .22, reveal: 1.6, size: 3.6 },
  { below: .55, reveal: 2.6, size: 2.9 },
  { below: 1, reveal: 4.5, size: 2.2 },
];

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fmt = ([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2);

function spline(points, closed) {
  const at = i => closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))];
  const count = closed ? points.length : points.length - 1;
  let d = 'M' + fmt(points[0]);
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ' C' + fmt(c1) + ' ' + fmt(c2) + ' ' + fmt(p2);
  }
  return closed ? d + 'Z' : d;
}

function drawBroadleaf(x, y, s, rng) {
  const cx = x + (rng() - .5) * .1 * s;
  const cy = y - .62 * s;
  const rx = .34 * s * (.88 + rng() * .24);
  const ry = .29 * s * (.88 + rng() * .24);
  const lobes = 6 + Math.floor(rng() * 3);
  const turn = rng() * Math.PI;
  const crown = Array.from({ length: lobes }, (_, i) => {
    const angle = turn + i / lobes * Math.PI * 2 + (rng() - .5) * .45;
    const reach = 1 + (rng() - .5) * .34;
    return [cx + Math.cos(angle) * rx * reach, cy + Math.sin(angle) * ry * reach];
  });
  const lean = (rng() - .5) * .12 * s;
  let lines = `M${fmt([cx + lean * .3, cy + ry * .75])} L${fmt([x + lean, y])}`;
  const marks = 1 + Math.floor(rng() * 2.4);
  for (let i = 0; i < marks; i++) {
    const sx = cx + rx * (.18 + rng() * .35);
    const sy = cy - ry * (.25 - i * .32 - rng() * .1);
    lines += ` M${fmt([sx, sy])} l${fmt([-.08 * s, .17 * s])}`;
  }
  if (rng() < .6) lines += ` M${fmt([x - .15 * s, y])} h${(.3 * s + rng() * .08 * s).toFixed(2)}`;
  return { fill: spline(crown, true), lines };
}

function drawConifer(x, y, s, rng) {
  const tiers = 2 + Math.floor(rng() * 2);
  const top = [x + (rng() - .5) * .06 * s, y - s];
  const base = y - .22 * s;
  const left = [];
  const right = [];
  for (let i = 1; i <= tiers; i++) {
    const ty = top[1] + (base - top[1]) * i / tiers;
    const half = .3 * s * (i / tiers) * (.85 + rng() * .3);
    left.push([x - half, ty + (rng() - .5) * .05 * s], [x - half * .45, ty - .02 * s]);
    right.push([x + half * .45, ty - .02 * s], [x + half, ty + (rng() - .5) * .05 * s]);
  }
  left.pop();
  right.shift();
  const outline = [top, ...left, ...right.reverse()];
  const fill = 'M' + outline.map(fmt).join(' L') + 'Z';
  let lines = `M${fmt([x, base])} L${fmt([x + (rng() - .5) * .06 * s, y])} M${fmt([x + .06 * s, top[1] + .3 * s])} l${fmt([.1 * s, .38 * s])}`;
  if (rng() < .5) lines += ` M${fmt([x - .12 * s, y])} h${(.26 * s).toFixed(2)}`;
  return { fill, lines };
}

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

function plantForest(forest, project, land, labels) {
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
export default function MapOrnamentLayer({ project, zoom, islands, features, selectedId }) {
  const prefix = useId().replaceAll(':', '') + '-';
  const art = useMemo(() => {
    const land = landOf(features, project);
    const labels = features.map(({ properties: { referenceLon, referenceLat } }) => Number.isFinite(referenceLon) && Number.isFinite(referenceLat) ? project([referenceLon, referenceLat]) : null).filter(Boolean);
    return {
      trees: forests.flatMap(forest => plantForest(forest, project, land, labels)).sort((a, b) => a.at[1] - b.at[1]),
      hills: hills.map((hill, i) => {
        const at = project(hill.at);
        return { id: hill.id, at, ...drawHill(hill, at, 97 + i) };
      }).sort((a, b) => a.at[1] - b.at[1]),
      landmarks: landmarks.map(mark => ({ ...mark, at: project(mark.at) })),
      names: landNames.map(entry => ({ ...entry, at: project(entry.points[1]) })),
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
  const marks = useMemo(() => [...art.trees, ...art.landmarks, ...art.names], [art]);
  const visibility = marks.map(mark => String(shown(mark.at, mark.reveal)));
  const visibilityKey = visibility.join();
  useLayoutEffect(() => {
    const elements = layerRef.current?.querySelectorAll('[data-reveal]') ?? [];
    for (const element of elements) {
      const value = visibility[element.dataset.reveal];
      if (element.getAttribute('data-visible') !== value) element.setAttribute('data-visible', value);
    }
  }, [visibilityKey, marks]); // eslint-disable-line react-hooks/exhaustive-deps

  const treeCount = art.trees.length;
  const nameStart = treeCount + art.landmarks.length;
  return useMemo(() => <g ref={layerRef} className="smp-ornaments" pointerEvents="none" aria-hidden="true">
    <Symbols prefix={prefix} />
    {art.hills.map(({ id, fill, lines }) => <g key={id} className="smp-ornament smp-hill" data-visible="true" strokeWidth={INK * 1.1}>
      <path className="smp-ornament-fill" d={fill} />
      <path d={lines} />
    </g>)}
    {art.trees.map((tree, i) => <g key={i} className="smp-ornament smp-tree" strokeWidth={INK}
      data-reveal={i} data-visible={visibility[i]} style={{ '--delay': tree.delay + 'ms' }}>
      <path className="smp-ornament-fill" d={tree.fill} />
      <path d={tree.lines} />
    </g>)}
    {art.landmarks.map(({ id, symbol, at, size }, i) => <use key={id} href={'#' + prefix + symbol}
      className="smp-ornament smp-landmark" data-reveal={treeCount + i}
      data-visible={visibility[treeCount + i]} strokeWidth={INK * 10 / size}
      transform={`translate(${at[0]} ${at[1]}) scale(${size / 10})`} />)}
    {art.names.map((entry, i) => <InkName key={entry.name} id={prefix + 'name-' + i} {...entry}
      index={nameStart + i} visible={visibility[nameStart + i]} project={project} />)}
  </g>, [art, prefix, project, treeCount, nameStart]); // eslint-disable-line react-hooks/exhaustive-deps
}
