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

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';

import VILLAGES from './data/villages.js';

// Fully visible up to the first zoom, gone by the second.
export const LAND_FADE_ZOOM = [9, 14];
// Pen width in screen px: fine in the overview, never heavier than this.
const PEN_PX = { min: .5, max: 1.25, perZoom: .22 };
// Settlement mark scale: the house is about 6 map units tall, like the windmill.
const HOUSE_SCALE = .6;
// Marks drawn around their base point (0, 0); y grows downwards.
// The house is a traditional Québec farmhouse (maison canadienne): steep
// roof with flared, bell-cast eaves, a chimney at each end, two dormers.
const HOUSE = 'M-3.1 1.5V-.4M3.1 1.5V-.4'
  + 'M-3.95 -.25C-3.5 -.35 -3.15 -.7 -2.95 -1.15L-2.1 -3.55H2.1L2.95 -1.15C3.15 -.7 3.5 -.35 3.95 -.25Z'
  + 'M-1.95 -3.55V-4.45H-1.35V-3.55M1.35 -3.55V-4.45H1.95V-3.55'
  + 'M-1.55 -1.05V-1.8L-1.15 -2.25 -.75 -1.8V-1.05ZM.75 -1.05V-1.8L1.15 -2.25 1.55 -1.8V-1.05Z'
  + 'M-.4 1.5V.2H.4V1.5M-2.3 .75V.05H-1.6V.75ZM1.6 .75V.05H2.3V.75Z';
const LONGHOUSE = 'M-5 1.5V-.3C-5 -2.3 -3.7 -3 -2.3 -3H2.3C3.7 -3 5 -2.3 5 -.3V1.5'
  + 'M-5 -.5H5M-.65 1.5v-1.6h1.3v1.6M-2 -3v-.7M2 -3v-.7';
// Village names sit to the right of their mark unless moved here (screen px).
const LABEL_OFFSETS = { 'La Prairie': [-2, 15] };
// Where the map unit part of that distance ends: the right edge of the mark.
const besideMark = kind => HOUSE_SCALE * (kind === 'community' ? 5.4 : 4.3);
// Their widths, measured on the map (px).
const LABEL_WIDTHS = { 'Longueuil': 44, 'La Prairie': 46, 'Boucherville': 56, 'Varennes': 41, 'Repentigny': 50,
  'Terrebonne': 50, 'Saint-Eustache': 68, 'Oka': 19, 'Kanehsatà:ke': 60, 'Vaudreuil': 44, 'Châteauguay': 59,
  'Kahnawà:ke': 55, 'Beauharnois': 56, 'Chambly': 41 };
// The boxes of the villages (name, then mark) at a zoom, in the units of the
// island names (IslandLabelLayer keeps those off them). None once the mainland
// has faded out.
// eslint-disable-next-line react-refresh/only-export-components
export function villageBoxes(zoom) {
  if (zoom >= LAND_FADE_ZOOM[1]) return [];
  return VILLAGES.flatMap(({ name, at: [x, y], kind }) => {
    const [dx, dy] = LABEL_OFFSETS[name] ?? [4, 0];
    const half = (LABEL_WIDTHS[name] ?? name.length * 5) / 2;
    return [
      { x: (x + besideMark(kind)) * zoom + dx + half, y: y * zoom + dy, half, hh: 6 },
      { x: x * zoom, y: (y - .8) * zoom, half: HOUSE_SCALE * (kind === 'community' ? 5 : 3.95) * zoom, hh: 1.8 * zoom },
    ];
  });
}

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

  // Woods, fields, hills and roads never change: build them once rather than
  // on every settled zoom. Original: built inline in the return below.
  const landMarks = useMemo(() => data && <>
    <g className="smp-land-woods">{data.trees.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
    <g className="smp-land-fields">{data.fields.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
    <g className="smp-land-hills">{data.hills.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
    <g className="smp-land-roads">{data.roads.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" />)}</g>
  </>, [data]);

  if (part === 'places') {
    return <g ref={layerRef} className="smp-land-places" aria-hidden="true" pointerEvents="none">
      {data?.villages.map(({ name, at: [x, y], kind }) => {
        const [dx, dy] = LABEL_OFFSETS[name] ?? [4, 0];
        return <g key={name} transform={`translate(${x} ${y})`}>
          {/* Towns get a Québec farmhouse; the Kanien'kehá:ka communities a
              traditional longhouse (long, low, barrel roof with smoke holes).
              Neither carries a religious symbol, and both stand open at the
              bottom like the other engraved marks, with no ground line. */}
          <path className="smp-land-village" transform={`scale(${HOUSE_SCALE})`}
            d={kind === 'community' ? LONGHOUSE : HOUSE}
            vectorEffect="non-scaling-stroke" />
          {/* The name keeps a fixed screen size beside the mark. */}
          <g transform={`translate(${besideMark(kind)} 0)`}>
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
    {landMarks}
  </g>;
}
