/**
 * Displays island names on the map.
 * Manages label positioning, sizing, visibility, and animations.
 *
 * Adjusts labels according to the map zoom level
 * and reduces overlapping labels to improve readability.
 */

import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

function titleScale(zoom, baseline) {
  return Math.max(.32, Math.min(1.8, (zoom / baseline) ** .45));
}

function visibleLabels(records, zoom, selectedId, fontReady) {
  const occupied = [];
  const priority = ['montreal', 'jesus', 'bizard', 'sainte-helene'];
  const rank = id => priority.includes(id) ? priority.indexOf(id) : priority.length;
  const context = document.createElement('canvas').getContext('2d');
  const family = fontReady ? '"IM Fell English", Palatino, Georgia, serif' : 'Palatino, Georgia, serif';
  context.font = `400 15px ${family}`;
  const candidates = records.filter(island => island.anchor)
    .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId) || rank(a.id) - rank(b.id));
  if (selectedId) return candidates.filter(({ name, anchor: [x, y] }) => {
      const half = context.measureText(name).width / 2 + 5;
      if (occupied.some(box => Math.abs(box.y - y) * zoom < 20 && Math.abs(box.x - x) * zoom < box.half + half)) return false;
      occupied.push({ x, y, half });
      return true;
    });
  const centered = [];
  const small = [];
  for (const island of candidates) {
    const [x, y] = island.anchor;
    const { left, right, top, bottom } = island.bounds;
    const half = context.measureText(island.name).width / 2;
    const fits = Math.min(x - left, right - x) * zoom >= half + 2
      && Math.min(y - top, bottom - y) * zoom >= 9;
    if (fits && centered.some(b => Math.abs(b.anchor[0] - x) * zoom < b.half + half + 6
      && Math.abs(b.anchor[1] - y) * zoom < 21)) continue;
    (fits ? centered : small).push({ ...island, half });
  }
  // Arrange in the same units as the counter-scaled SVG text.
  const boxes = centered.map(({ anchor: [x, y], half }) => ({ x: x * zoom, y: y * zoom, half }));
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
    for (const [dx, dy] of [[0, below], [after, 0], [before, 0], [0, above],
      [after, below], [before, below], [after, above], [before, above]]) {
      const x = ax * zoom + dx, y = ay * zoom + dy;
      if (boxes.some(b => Math.abs(b.x - x) < half + b.half + 6 && Math.abs(b.y - y) < 21)) continue;
      if (smallBounds.some(b => Math.abs(b.x - x) < half + b.w + 2 && Math.abs(b.y - y) < b.h + 9)) continue;
      boxes.push({ x, y, half });
      centered.push({ ...island, dx, dy });
      break;
    }
  }
  return centered;
}

function letterStyle(index, length) {
  const position = index / Math.max(1, length - 1);
  return {
    '--delay': index === 0 ? '0ms' : Math.round(240 * Math.abs(Math.sin(index * 17.91 + length))) + 'ms',
    '--arch': (-0.35 * Math.sin(position * Math.PI) + 0.06 * Math.sin(index * 1.73)) + 'em',
    '--tilt': (-6 * Math.cos(position * Math.PI) + 3 * Math.sin(index * 3.46)) + 'deg',
  };
}

export default function IslandLabelLayer({ ref, records, zoom, selectedId, focusZoom, phase, arrival, showLabels }) {
  const layerRef = useRef(null);
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let active = true;
    document.fonts.load('15px "IM Fell English"').then(() => {
      if (active) setFontReady(true);
    }).catch(() => { });
    return () => { active = false; };
  }, []);
  const labels = useMemo(() => showLabels ? visibleLabels(records, zoom, selectedId, fontReady) : [],
    [records, zoom, selectedId, showLabels, fontReady]);

  // The camera calls this during gestures. React takes over again when movement settles.
  useImperativeHandle(ref, () => ({
    updateCameraScale(currentZoom, baseline) {
      for (const label of layerRef.current?.querySelectorAll('[data-label-scale]') ?? []) {
        const size = label.dataset.selected ? titleScale(currentZoom, baseline) : 1;
        label.setAttribute('transform', `scale(${size / currentZoom})`);
      }
    },
  }), []);
  if (!showLabels) return null;
  return (
    <g ref={layerRef} className={`smp-labels smp-labels--${phase === 'sinking' ? 'visible smp-departing' : phase} smp-arrival-${arrival}`} aria-hidden="true">
      {labels.map(island => <g key={island.id} transform={`translate(${island.anchor[0]} ${island.anchor[1]})`}>
        <g data-label-scale="" data-selected={island.id === selectedId || undefined}
          transform={`scale(${(island.id === selectedId ? titleScale(zoom, focusZoom) : 1) / zoom})`}>
          {island.dx != null && <line className="smp-label-leader"
            x1="0" y1="0" x2={island.dx - Math.sign(island.dx) * (island.half + 3)}
            y2={island.dy - Math.sign(island.dy) * 9} />}
          {island.id !== selectedId || arrival !== 'island' ? (
            <text className={'smp-overview-name' + (island.id === selectedId ? ' smp-chosen' : '')} key={island.id}
              x={island.dx ?? 0} y={island.dy ?? 0}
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
          )}</g></g>)}
    </g>
  );
}
