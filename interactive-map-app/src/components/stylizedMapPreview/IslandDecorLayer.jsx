/**
 * Decorative woods on the islands large enough for them.
 *
 * Positions come from data/islandDecor.js, generated offline by
 * generateIslandDecor.mjs (they are a texture, not historical). Île Bizard and
 * Île Perrot keep their hand-placed forests in MapOrnamentLayer.jsx.
 *
 * Performance:
 * - The outlines are drawn once, when the data loads, and merged into one
 *   pair of paths per stretch of a row of trees and per set of eras (drawn
 *   back to front), so ~3,600 trees are a few hundred groups instead of
 *   thousands of elements. Changing the era only shows or hides groups.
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

// Era bits of a tree's mask (generateIslandDecor.mjs).
const ERA_BITS = { '1535': 1, nf: 2, today: 4 };

// Groups of trees, flattened over all islands: one per stretch of a row and
// per set of eras (trees that appear and disappear together).
function build(island) {
  const rows = new Map();
  for (const [x, y, size, conifer, seed, mask = 7] of island.trees) {
    const shape = (conifer ? drawConifer : drawBroadleaf)(x, y, size, random(seed));
    const key = (Math.round(y / ROW) * 100000 + Math.floor(x / CHUNK)) * 8 + mask;
    if (!rows.has(key)) rows.set(key, { fill: '', lines: '', x: 0, y: 0, count: 0, mask, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const entry = rows.get(key);
    entry.fill += shape.fill;
    entry.lines += shape.lines;
    entry.x += x;
    entry.y += y;
    entry.count++;
    // Extent of the group's trees (a tree stands `size` tall above its base).
    entry.box = [Math.min(entry.box[0], x - size * .4), Math.min(entry.box[1], y - size),
      Math.max(entry.box[2], x + size * .4), Math.max(entry.box[3], y + .3)];
  }
  // Back to front (by row), each group keeping its centre so it can fade in
  // on its own (see the wave).
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([key, row]) => ({
    key: island.id + key, reveal: island.reveal, mask: row.mask,
    fill: row.fill, lines: row.lines, at: [row.x / row.count, row.y / row.count], box: row.box,
  }));
}

// view: [x, y, halfWidth, halfHeight] of the visible map in map units (see
// revealWave.js). era: the chart's era (eras.js).
// titleBox: map-unit box of the selected island's title; trees under it are
// drawn lighter (data-under-title, see mapOrnaments.css).
export default function IslandDecorLayer({ zoom = 1, view = [700, 450, 700], era = 'nf', titleBox = null }) {
  const layerRef = useRef(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    loadDecor().then(result => { if (active) setData(result); }).catch(error => {
      console.error('Failed to load island decoration:', error);
    });
    return () => { active = false; };
  }, []);

  const groups = useMemo(() => data?.flatMap(build) ?? [], [data]);
  const bit = ERA_BITS[era] ?? ERA_BITS.nf;
  const visibility = groups.map(group => String(zoom >= group.reveal && (group.mask & bit) > 0));
  const visibilityKey = visibility.join();
  // Applied on the next frame; each appearing group fades in after a delay
  // from its distance to the centre of the view, so the woods spread outwards
  // (also when the era changes) instead of appearing at once (revealWave.js).
  const viewRef = useRef(view);
  viewRef.current = view;
  useLayoutEffect(() => scheduleReveal(layerRef.current, visibility,
    (element, index) => revealStyle(element, groups[index].at, viewRef.current, +index, '--row-delay'),
    element => { element.style.transition = ''; }),
  [visibilityKey, groups]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    for (const element of layer.querySelectorAll('[data-reveal]')) {
      const box = groups[element.dataset.reveal]?.box;
      const under = Boolean(titleBox && box && box[0] < titleBox[2] && box[2] > titleBox[0]
        && box[1] < titleBox[3] && box[3] > titleBox[1]);
      if (under !== element.hasAttribute('data-under-title')) element.toggleAttribute('data-under-title', under);
    }
  }, [titleBox, groups]);

  // Built once; data-visible starts at the value of the first render and is
  // then written by the layout effect above.
  return useMemo(() => <g ref={layerRef} className="smp-ornaments smp-island-decor"
    pointerEvents="none" aria-hidden="true">
    {groups.map((group, i) => <g key={group.key} className="smp-decor"
      data-reveal={i} data-visible={visibility[i]} strokeWidth={INK}>
      <path className="smp-ornament-fill" d={group.fill} />
      <path d={group.lines} />
    </g>)}
  </g>, [groups]); // eslint-disable-line react-hooks/exhaustive-deps
}
