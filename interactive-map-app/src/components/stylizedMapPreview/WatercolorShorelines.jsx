/**
 * Engraved waterlines around every coast of the stylized map.
 *
 * The lines are fixed map geometry, generated offline by
 * textureGenerate/generateEngravedShorelines.py (data/engravedShorelines.js):
 * hand-wobbled lines at fixed distances from the coast, in a geometric
 * series. Nothing is computed, masked or clipped in the browser.
 *
 * - The lines zoom with the map like any other ink, so they never need to be
 *   hidden while the camera moves or rebuilt when it settles (no pop-in, no
 *   flicker).
 * - Pen width is a fixed screen width (non-scaling stroke), the same in the
 *   overview and in the close-up of the smallest island.
 * - Each line's ink strength follows its distance from the coast ON SCREEN:
 *   at any zoom the few lines that sit 3–50 px from the shore are drawn, the
 *   nearest darkest; lines that would crowd the coast or drift too far fade
 *   out and are then not painted at all. Only one opacity per line changes
 *   per frame, written directly to the DOM by `updateZoom`.
 * - Water colour tiers come from the baked watercolor texture
 *   (textureGenerate/generateWatercolorTexture.py), so no live halo is drawn.
 *
 * Tune the ink in stylizedMapPreview.css (`.smp-engraving`) and below.
 */

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';

// Ink strength of a line 5 px from the coast; farther lines get lighter.
const NEAR_INK = .55;
const NEAR_PX = 5;
const FALLOFF = .8;
// Lines closer than this to the coast (screen px) merge with it, so fade out.
const FADE_IN_PX = [2.8, 5];
const MIN_INK = .04;
// The pen, in screen px (CSS px). On an ordinary screen it is drawn as a line of
// one device pixel, with the ink made stronger by as much as the pen is thinner,
// so the lines look the same. Graphics cards draw such hairlines several times
// faster than wider smooth lines: on Tianshun's screen (125 %) the lines took
// about 5 of the 21 ms of a zoom frame. High-density screens keep the full pen:
// one device pixel would look too thin there. (Dec 22)
// Original: stroke-width 1.05px everywhere (--smp-engraving-width in the CSS).
const PEN_PX = 1.05;
function penFor(ratio) {
  const hairline = .99 / ratio;
  return ratio < 1.5 ? Math.min(PEN_PX, hairline) : PEN_PX;
}
// Keep the overview chart free of waterlines, as before.
const REVEAL_ZOOM = [1.25, 1.6];

function smoothstep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function inkAt(screenDistance, zoom) {
  if (!(screenDistance > 0)) return 0;
  const ink = Math.min(NEAR_INK, NEAR_INK * (NEAR_PX / screenDistance) ** FALLOFF)
    * smoothstep(FADE_IN_PX[0], FADE_IN_PX[1], screenDistance)
    * smoothstep(REVEAL_ZOOM[0], REVEAL_ZOOM[1], zoom);
  return ink < MIN_INK ? 0 : Math.round(ink * 1000) / 1000;
}

let linesRequest = null;
function loadLines() {
  // Loaded after the first paint; the data is only decoration.
  linesRequest ??= import('./data/engravedShorelines.js').then(module => module.default);
  return linesRequest;
}

export default function WatercolorShorelines({ controllerRef, zoom = 1 }) {
  const layerRef = useRef(null);
  const groupsRef = useRef([]);
  const scaleRef = useRef(0);
  const zoomRef = useRef(zoom);
  const penRef = useRef(PEN_PX);
  const [lines, setLines] = useState(null);

  useEffect(() => {
    let active = true;
    loadLines().then(data => { if (active) setLines(data); }).catch(error => {
      console.error('Failed to load engraved shorelines:', error);
    });
    return () => { active = false; };
  }, []);

  function updateZoom(nextZoom = zoomRef.current) {
    zoomRef.current = nextZoom;
    if (!lines) return;
    if (!scaleRef.current) {
      // Screen pixels per map unit at zoom 1 (the fitted viewBox).
      const matrix = layerRef.current?.ownerSVGElement?.getScreenCTM();
      scaleRef.current = matrix ? Math.hypot(matrix.a, matrix.b) : 0;
      if (!scaleRef.current) return;
      // Measured again with the scale: the browser's own zoom changes both.
      penRef.current = penFor(window.devicePixelRatio || 1);
      layerRef.current.style.setProperty('--smp-engraving-width', penRef.current.toFixed(3) + 'px');
    }
    lines.forEach((line, index) => {
      const group = groupsRef.current[index];
      if (!group) return;
      // Original: the ink of inkAt alone (pen of PEN_PX).
      const ink = Math.min(1, inkAt(line.distance * nextZoom * scaleRef.current, nextZoom) * PEN_PX / penRef.current);
      const opacity = String(ink);
      if (group.dataset.ink === opacity) return;
      group.dataset.ink = opacity;
      group.style.opacity = opacity;
      // display:none, not visibility:hidden: hidden lines were still laid out
      // (all ~850 paths) on every zoom frame. Original: style.visibility.
      group.style.display = ink ? '' : 'none';
    });
  }
  useImperativeHandle(controllerRef, () => ({ updateZoom }));

  // Settled cameras, newly loaded data and resizes.
  useLayoutEffect(() => { updateZoom(zoom); });
  useLayoutEffect(() => {
    const svg = layerRef.current.ownerSVGElement;
    const observer = new ResizeObserver(() => {
      scaleRef.current = 0;
      updateZoom();
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [lines]);

  // The ~850 line paths never change, so build them once: each settled zoom
  // re-renders this layer, and React no longer re-checks every path.
  // Opacity and visibility are written by updateZoom, not by React.
  // Original: the list was rebuilt inline on every render.
  const content = useMemo(() => lines?.map((line, index) => <g key={line.distance}
    ref={element => { groupsRef.current[index] = element; }}
    style={{ display: 'none', opacity: 0 }}>
    {line.paths.map((d, tile) => <path key={tile} d={d} vectorEffect="non-scaling-stroke" />)}
  </g>), [lines]);

  return <g ref={layerRef} className="smp-engraving" aria-hidden="true" pointerEvents="none">
    {content}
  </g>;
}
