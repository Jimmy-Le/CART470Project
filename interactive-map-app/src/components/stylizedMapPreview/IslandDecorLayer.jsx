/**
 * Decorative woods on the islands large enough for them.
 *
 * Positions come from data/islandDecor.js, generated offline by
 * generateIslandDecor.mjs (they are a texture, not historical). Île Bizard and
 * Île Perrot keep their hand-placed forests in MapOrnamentLayer.jsx.
 *
 * Performance:
 * - The outlines are drawn once, when the data loads, and merged into one
 *   pair of paths per row of trees (drawn back to front), so ~2,200 trees are
 *   a few hundred elements instead of thousands.
 * - Each island's marks appear at a zoom where the island is big enough on
 *   screen; the flag is written straight to the DOM, nothing re-renders.
 * - Off-screen marks cost nothing to paint (the browser skips them).
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { random, drawBroadleaf, drawConifer } from './treeShapes.js';
import { scheduleReveal, revealStyle } from './revealWave.js';

const INK = .22;
const ROW = 2.6;
// Rows are cut into stretches this long (map units), so each stretch appears
// on its own: a whole row of Montréal could be half on screen with its centre
// off screen, and then popped in without animating.
const CHUNK = 30;

let request = null;
function loadDecor() {
  // Loaded after the first paint; the data is only decoration.
  request ??= import('./data/islandDecor.js').then(module => module.default);
  return request;
}

function build(island) {
  const rows = new Map();
  for (const [x, y, size, conifer, seed] of island.trees) {
    const shape = (conifer ? drawConifer : drawBroadleaf)(x, y, size, random(seed));
    const key = Math.round(y / ROW) * 100000 + Math.floor(x / CHUNK);
    if (!rows.has(key)) rows.set(key, { fill: '', lines: '', x: 0, y: 0, count: 0 });
    const entry = rows.get(key);
    entry.fill += shape.fill;
    entry.lines += shape.lines;
    entry.x += x;
    entry.y += y;
    entry.count++;
  }
  return {
    id: island.id,
    reveal: island.reveal,
    // Each row keeps its centre, so it can fade in on its own (see the wave).
    rows: [...rows.entries()].sort((a, b) => a[0] - b[0])
      .map(([, row]) => ({ fill: row.fill, lines: row.lines, at: [row.x / row.count, row.y / row.count] })),
  };
}

// view: [x, y, halfWidth] of the visible map in map units (see revealWave.js).
export default function IslandDecorLayer({ zoom = 1, view = [700, 450, 700] }) {
  const layerRef = useRef(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    loadDecor().then(result => { if (active) setData(result); }).catch(error => {
      console.error('Failed to load island decoration:', error);
    });
    return () => { active = false; };
  }, []);

  const islands = useMemo(() => data?.map(build) ?? [], [data]);
  const visibility = islands.map(island => String(zoom >= island.reveal));
  const visibilityKey = visibility.join();
  // Applied on the next frame; each row of an appearing island fades in after
  // a delay from its distance to the centre of the view, so the woods spread
  // outwards instead of a whole island appearing at once (revealWave.js).
  const viewRef = useRef(view);
  viewRef.current = view;
  useLayoutEffect(() => scheduleReveal(layerRef.current, visibility,
    (element, index) => islands[index].rows.forEach((row, r) => {
      if (element.children[r]) revealStyle(element.children[r], row.at, viewRef.current, r, '--row-delay');
    }),
    element => { for (const row of element.children) row.style.transition = ''; }),
  [visibilityKey, islands]); // eslint-disable-line react-hooks/exhaustive-deps

  // Built once; data-visible starts at the value of the first render and is
  // then written by the layout effect above.
  return useMemo(() => <g ref={layerRef} className="smp-ornaments smp-island-decor"
    pointerEvents="none" aria-hidden="true">
    {islands.map((island, i) => <g key={island.id} className="smp-decor"
      data-reveal={i} data-visible={visibility[i]} data-decor-island={island.id}
      strokeWidth={INK}>
      {island.rows.map((row, r) => <g key={r}>
        <path className="smp-ornament-fill" d={row.fill} />
        <path d={row.lines} />
      </g>)}
    </g>)}
  </g>, [islands]); // eslint-disable-line react-hooks/exhaustive-deps
}
