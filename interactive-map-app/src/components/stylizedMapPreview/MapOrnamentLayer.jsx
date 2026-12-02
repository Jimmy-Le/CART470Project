import { useId, useMemo } from 'react';
import { forests, hills, landmarks, shoreLines, landNames } from './data/mapOrnaments.js';
import './riverNames.css';
import './mapOrnaments.css';

const TREE_TIERS = [
  { below: .22, reveal: 1.6, size: 2.8 },
  { below: .55, reveal: 2.6, size: 2.2 },
  { below: 1, reveal: 4.5, size: 1.6 },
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

function plantForest(forest, project) {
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
      const [chance, rank, variant, scale, delay] = [rng(), rng(), rng(), .88 + rng() * .24, Math.round(rng() * 450)];
      const density = 1.5 * Math.max(...clumps.map(({ center, radius }) => 1 - (Math.hypot(point[0] - center[0], point[1] - center[1]) / radius) ** 2));
      const cleared = clearings.some(({ center, radius }) => Math.hypot(point[0] - center[0], point[1] - center[1]) < radius);
      if (cleared || chance > density) continue;
      const tier = TREE_TIERS.findIndex(entry => rank < entry.below);
      const symbol = variant < forest.conifers ? (variant < forest.conifers / 2 ? 'pine-a' : 'pine-b') : (variant < .5 + forest.conifers / 2 ? 'tree-a' : 'tree-b');
      trees.push({ x: point[0], y: point[1], symbol, tier: tier + 1, reveal: TREE_TIERS[tier].reveal, size: TREE_TIERS[tier].size * scale, delay });
    }
  }
  return trees;
}

function bezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
}

function drawHill({ width: w, height: h }) {
  const left = [[-w / 2, 0], [-w / 4, -h * .2], [-w * .12, -h], [w * .08, -h]];
  const right = [[w * .08, -h], [w * .25, -h], [w * .32, -h * .35], [w / 2, 0]];
  const ridge = `M${left[0]} C${left[1]} ${left[2]} ${left[3]} C${right[1]} ${right[2]} ${right[3]}`;
  let shade = '';
  for (let i = 1; i < 12; i++) {
    const [x, y] = bezier(...right, i / 12);
    const drop = -y * (.55 + (i % 2) * .15);
    shade += `M${x.toFixed(2)} ${(y + .25).toFixed(2)} l${(drop * .28).toFixed(2)} ${drop.toFixed(2)}`;
  }
  for (let i = 3; i < 9; i += 2) {
    const [x, y] = bezier(...left, i / 10);
    shade += `M${x.toFixed(2)} ${(y + .3).toFixed(2)} l${(y * -.08).toFixed(2)} ${(-y * .3).toFixed(2)}`;
  }
  return { ridge, shade, base: `M${(-w * .56).toFixed(2)} 0 h${(w * .3).toFixed(2)} M${(w * .3).toFixed(2)} 0 h${(w * .28).toFixed(2)}` };
}

function outlines(paths) {
  return paths.map(d => d.split(/(?=M)/).filter(part => {
    const values = part.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    const xs = values.filter((_, i) => i % 2 === 0);
    const ys = values.filter((_, i) => i % 2 === 1);
    return Math.max(...xs) - Math.min(...xs) > 3 || Math.max(...ys) - Math.min(...ys) > 3;
  }).join('')).filter(Boolean);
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
    <g id={prefix + 'tree-a'} strokeWidth=".85">
      <path className="smp-ornament-fill" d="M-3.6 -5.2 C-4.6 -7.6 -2.6 -9.8 -0.4 -9.4 C1.4 -10.4 3.8 -8.8 3.4 -6.6 C4.6 -5.2 3.4 -2.8 1.4 -3.2 C0.4 -2.2 -1.8 -2.4 -2.2 -3.4 C-3.8 -3.2 -4.6 -4.4 -3.6 -5.2 Z" />
      <path d="M0 -2.7 V0 M-1.6 0 H1.8 M1.5 -7.6 L2.5 -5.6 M0.4 -6.6 L1.4 -4.6" />
    </g>
    <g id={prefix + 'tree-b'} strokeWidth=".85">
      <path className="smp-ornament-fill" d="M-2.8 -4 C-4.2 -5.6 -3.2 -8.4 -1 -8.6 C0.2 -10.2 3 -9.2 2.8 -7.2 C4.2 -6 3.4 -3.4 1.2 -3.4 C0 -2.4 -2 -2.6 -2.8 -4 Z" />
      <path d="M0 -3 V0 M-1.4 0 H1.4 M1.2 -6.8 L2 -5 M0 -5.8 L0.9 -4.1" />
    </g>
    <g id={prefix + 'pine-a'} strokeWidth=".85">
      <path className="smp-ornament-fill" d="M0 -10 L-2.2 -6 L-1.1 -6.2 L-3 -2.4 L3 -2.4 L1.1 -6.2 L2.2 -6 Z" />
      <path d="M0 -2.4 V0 M-1.3 0 H1.3 M0.7 -7 L1.8 -3.4" />
    </g>
    <g id={prefix + 'pine-b'} strokeWidth=".85">
      <path className="smp-ornament-fill" d="M0 -10.4 L-1.6 -6.8 L-0.8 -6.9 L-2.3 -3.6 L-1.1 -3.7 L-2.6 -1.8 L2.6 -1.8 L1.1 -3.7 L2.3 -3.6 L0.8 -6.9 L1.6 -6.8 Z" />
      <path d="M0 -1.8 V0 M-1.1 0 H1.1 M0.5 -6.4 L1.5 -2.6" />
    </g>
    <g id={prefix + 'windmill'} strokeWidth=".42">
      <path className="smp-ornament-fill" d="M-2.2 0 L-1.5 -6 L1.5 -6 L2.2 0 Z" />
      <path className="smp-ornament-fill" d="M-1.9 -6 Q0 -8.4 1.9 -6 Z" />
      <path d="M-0.5 0 V-1.5 Q0 -2.1 0.5 -1.5 V0 M-0.4 -4.4 H0.4 V-3.5 H-0.4 Z M-3.4 0 H3.6 M1.1 -0.4 L1.7 -4.6" />
      {[40, 130, 220, 310].map(angle => <g key={angle}>{sail(angle)}</g>)}
      <circle className="smp-ornament-fill" cx="0" cy="-6.4" r=".45" />
    </g>
  </defs>;
}

function InkName({ id, name, points, reveal, size, tier, zoom, project }) {
  const { path, length } = curve(points.map(project));
  return <g className={'smp-land-name smp-land-name--' + tier} data-visible={zoom >= reveal}>
    <defs><path id={id} d={path} /></defs>
    <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: length * 1.02 * size / name.length }}>
      <textPath href={'#' + id} startOffset="50%" textLength={length * .89} lengthAdjust="spacing">
        {Array.from(name, (ch, j) => <tspan key={j} style={{ '--delay': Math.round(200 * Math.abs(Math.sin(j * 17.91))) + 'ms' }}>{ch}</tspan>)}
      </textPath>
    </text>
  </g>;
}

export default function MapOrnamentLayer({ project, zoom, waterPaths, islands }) {
  const prefix = useId().replaceAll(':', '') + '-';
  const art = useMemo(() => {
    const region = shoreLines.region.map(project);
    const xs = region.map(p => p[0]);
    const ys = region.map(p => p[1]);
    return {
      trees: forests.flatMap(forest => plantForest(forest, project)).sort((a, b) => a.y - b.y),
      hills: hills.map(hill => ({ ...hill, at: project(hill.at), shape: drawHill(hill) })).sort((a, b) => a.at[1] - b.at[1]),
      landmarks: landmarks.map(mark => ({ ...mark, at: project(mark.at) })),
      region: { path: 'M' + region.map(p => p.join(' ')).join(' L') + ' Z', box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)] },
    };
  }, [project]);
  const [bx, by, bw, bh] = art.region.box;
  const shores = outlines([...waterPaths, ...islands.map(island => island.path)]);

  return <g className="smp-ornaments" pointerEvents="none" aria-hidden="true">
    <Symbols prefix={prefix} />
    <defs>
      <filter id={prefix + 'shore-fade'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
      <mask id={prefix + 'shore-region'} maskUnits="userSpaceOnUse" x={bx - 20} y={by - 20} width={bw + 40} height={bh + 40}>
        <path d={art.region.path} fill="#fff" filter={`url(#${prefix}shore-fade)`} />
      </mask>
      <clipPath id={prefix + 'shore-water'}>{waterPaths.map((d, i) => <path key={i} d={d} clipRule="evenodd" />)}</clipPath>
      {shoreLines.rings.map(({ distance }, i) => <mask key={i} id={prefix + 'ring-' + i} maskUnits="userSpaceOnUse" x={bx} y={by} width={bw} height={bh}>
        <g fill="none" stroke="#fff" strokeWidth={distance * 2 + .45}>{shores.map((d, k) => <path key={k} d={d} />)}</g>
        <g fill="none" stroke="#000" strokeWidth={distance * 2 - .45}>{shores.map((d, k) => <path key={k} d={d} />)}</g>
        <g fill="#000" fillRule="evenodd">{islands.map(island => <path key={island.id} d={island.path} />)}</g>
      </mask>)}
    </defs>
    <g mask={`url(#${prefix}shore-region)`}>
      <g clipPath={`url(#${prefix}shore-water)`}>
        {shoreLines.rings.map(({ reveal }, i) => <rect key={i} className={'smp-shore-ring smp-shore-ring--' + i}
          data-visible={zoom >= reveal} x={bx} y={by} width={bw} height={bh} mask={`url(#${prefix}ring-${i})`} />)}
      </g>
    </g>
    {art.hills.map(({ id, at, shape }) => <g key={id} className="smp-ornament smp-hill" data-visible="true" strokeWidth=".3"
      transform={`translate(${at[0]} ${at[1]})`}>
      <path className="smp-ornament-fill" d={shape.ridge + ' Z'} />
      <path d={shape.shade} />
      <path d={shape.base} />
    </g>)}
    {art.trees.map((tree, i) => <use key={i} href={'#' + prefix + tree.symbol} className={'smp-ornament smp-tree--' + tree.tier}
      data-visible={zoom >= tree.reveal} style={{ '--delay': tree.delay + 'ms' }}
      transform={`translate(${tree.x.toFixed(2)} ${tree.y.toFixed(2)}) scale(${(tree.size / 10).toFixed(3)})`} />)}
    {art.landmarks.map(({ id, symbol, at, size, reveal }) => <use key={id} href={'#' + prefix + symbol}
      className="smp-ornament smp-landmark" data-visible={zoom >= reveal}
      transform={`translate(${at[0]} ${at[1]}) scale(${size / 10})`} />)}
    {landNames.map((entry, i) => <InkName key={entry.name} id={prefix + 'name-' + i} {...entry} zoom={zoom} project={project} />)}
  </g>;
}
