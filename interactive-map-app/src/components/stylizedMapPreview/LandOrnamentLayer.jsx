/**
 * Engraved decoration on the mainland around the archipelago: woods,
 * hatched fields, hills, roads and villages, in the manner of the old
 * engraved charts of Montréal.
 *
 * Everything is fixed geometry generated offline by
 * textureGenerate/generateLandOrnaments.py (data/landOrnaments.js). Marks
 * are merged into a few dozen paths and nothing is rebuilt while the camera
 * moves.
 *
 * Same rule as the island ornaments (MapOrnamentLayer.jsx): the closer you
 * get, the more detail. Trees and settlement marks are drawn at the same map
 * scale as the island forests and the Pointe-du-Moulin windmill, so they grow as
 * the camera approaches; the pen starts fine in the overview and thickens
 * with zoom (one CSS variable per frame). The mainland stays a step lighter
 * than the islands, and only fades out in very close views (small islands),
 * where the marks would become oversized.
 *
 * <LandOrnamentLayer part="land" /> draws woods, fields, hills and roads and
 * sits under the water; <LandOrnamentLayer part="places" /> draws village
 * settlement marks, village names and hill names above the water so the sea never
 * covers a name.
 */

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

// Fully visible up to the first zoom, gone by the second.
export const LAND_FADE_ZOOM = [9, 14];
// Pen width in screen px: fine in the overview, never heavier than this.
const PEN_PX = { min: .5, max: 1.25, perZoom: .22 };
// Settlement mark scale: the house is about 6 map units tall, like the windmill.
const HOUSE_SCALE = .6;
// Village names sit to the right of their mark unless moved here (screen px).
const LABEL_OFFSETS = { 'La Prairie': [-2, 15] };

let request = null;
function loadOrnaments() {
  // Loaded after the first paint; the data is only decoration.
  request ??= import('./data/landOrnaments.js').then(module => module.default);
  return request;
}

function fadeAt(zoom) {
  const t = Math.min(1, Math.max(0, (zoom - LAND_FADE_ZOOM[0]) / (LAND_FADE_ZOOM[1] - LAND_FADE_ZOOM[0])));
  return Math.round((1 - t * t * (3 - 2 * t)) * 1000) / 1000;
}

export default function LandOrnamentLayer({ controllerRef, zoom = 1, part = 'land' }) {
  const layerRef = useRef(null);
  const zoomRef = useRef(zoom);
  const scaleRef = useRef(0);
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    loadOrnaments().then(result => { if (active) setData(result); }).catch(error => {
      console.error('Failed to load land ornaments:', error);
    });
    return () => { active = false; };
  }, []);

  function updateZoom(nextZoom = zoomRef.current) {
    zoomRef.current = nextZoom;
    const layer = layerRef.current;
    if (!layer) return;
    const opacity = String(fadeAt(nextZoom));
    if (layer.dataset.fade !== opacity) {
      layer.dataset.fade = opacity;
      layer.style.opacity = opacity;
      layer.style.visibility = opacity === '0' ? 'hidden' : '';
    }
    if (opacity === '0') return;
    if (!scaleRef.current) {
      // Screen pixels per map unit at zoom 1 (the fitted viewBox).
      const matrix = layer.ownerSVGElement?.getScreenCTM();
      scaleRef.current = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
    }
    const pen = Math.min(PEN_PX.max, Math.max(PEN_PX.min, PEN_PX.perZoom * nextZoom * scaleRef.current));
    const penValue = pen.toFixed(2) + 'px';
    if (layer.dataset.pen !== penValue) {
      layer.dataset.pen = penValue;
      layer.style.setProperty('--smp-land-pen', penValue);
    }
    if (part === 'places') {
      // Village marks and names keep a fixed screen size.
      for (const mark of layer.querySelectorAll('[data-place-scale]')) {
        mark.setAttribute('transform', `scale(${1 / nextZoom})`);
      }
    }
  }
  useImperativeHandle(controllerRef, () => ({ updateZoom }));
  useLayoutEffect(() => { updateZoom(zoom); });
  useLayoutEffect(() => {
    const svg = layerRef.current.ownerSVGElement;
    const observer = new ResizeObserver(() => {
      scaleRef.current = 0;
      updateZoom();
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  if (part === 'places') {
    return <g ref={layerRef} className="smp-land-places" aria-hidden="true" pointerEvents="none">
      {data?.villages.map(({ name, at: [x, y] }) => {
        const [dx, dy] = LABEL_OFFSETS[name] ?? [4, 0];
        return <g key={name} transform={`translate(${x} ${y})`}>
          {/* The same small house for every town and community, so no place is
              marked differently from another (no religious or "folkloric"
              symbol); the names already say whose place it is. */}
          <path className="smp-land-village" transform={`scale(${HOUSE_SCALE})`}
            d="M-2.6 1.5h5.2v-3.3l-2.6-2.5-2.6 2.5zM-.6 1.5v-1.7h1.2v1.7" vectorEffect="non-scaling-stroke" />
          {/* The name keeps a fixed screen size beside the mark. */}
          <g transform={`translate(${HOUSE_SCALE * 3} 0)`}>
            <g data-place-scale="" transform={`scale(${1 / zoom})`}>
              <text x={dx} y={dy} dominantBaseline="central">{name}</text>
            </g>
          </g>
        </g>;
      })}
      {/* Names of the best-known hills, centred under them. */}
      {data?.hillNames?.map(({ name, at: [x, y] }) => <g key={name} transform={`translate(${x} ${y})`}>
        <g data-place-scale="" transform={`scale(${1 / zoom})`}>
          <text className="smp-land-hill-name" textAnchor="middle" dominantBaseline="central">{name}</text>
        </g>
      </g>)}
    </g>;
  }

  return <g ref={layerRef} className="smp-land-ornaments" aria-hidden="true" pointerEvents="none">
    {data && <>
      <g className="smp-land-woods">{data.trees.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
      <g className="smp-land-fields">{data.fields.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
      <g className="smp-land-hills">{data.hills.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
      <g className="smp-land-roads">{data.roads.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
    </>}
  </g>;
}
