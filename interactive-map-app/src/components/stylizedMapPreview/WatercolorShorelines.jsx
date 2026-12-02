/**
 * Shore decoration for the stylized map: a watercolor halo around the
 * interactive islands plus engraved "waterlines" (concentric rings) along
 * every coast. Both are decorative and never change island geometry.
 *
 * Performance notes (this layer used to be the main source of lag):
 * - Halo and rings share ONE water clip and the rings share ONE luminance
 *   mask. Previously the rings used three masks, each stroking every coast
 *   twice, plus a second full-water clip.
 * - Every geometry is defined once in <defs> and drawn through <use>.
 * - Off-screen islands and water bodies are culled (display: none), in the
 *   halo, the ring mask and the clip.
 * - While the camera moves (wheel, drag, pinch or click flight) the whole
 *   layer is not painted at all; it fades back in once the camera settles.
 *   See `.smp-shorelines` in stylizedMapPreview.css.
 *
 * Tune the look in stylizedMapPreview.css (halo) and data/mapOrnaments.js
 * (`shoreLines`: ring distance, opacity and reveal zoom).
 */

import { useId, useLayoutEffect, useMemo, useRef } from 'react';
import { intersects, visibleWorldRect } from './mapCulling.js';
import { shoreLines } from './data/mapOrnaments.js';

const HALO_BANDS = ['diffuse', 'wash', 'bloom'];
// Engraved ring weight in screen pixels.
const RING_WEIGHT_PX = 1.15;

// Drop tiny sub-paths (docks, specks) so the rings follow real coastlines.
// Results are cached per level-of-detail path list, so switching levels
// during a click flight does not re-parse every coastline.
const outlineCache = new WeakMap();
function outlinesFor(waterPaths) {
  let result = outlineCache.get(waterPaths);
  if (!result) {
    result = waterPaths.map(outline);
    outlineCache.set(waterPaths, result);
  }
  return result;
}

// Prepare the ring outlines ahead of time (called while the browser is idle).
export function warmShoreOutlines(waterPaths) {
  outlinesFor(waterPaths);
}

function outline(path) {
  return path.split(/(?=M)/).filter(part => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const match of part.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
      const x = +match[1], y = +match[2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return maxX - minX > 3 || maxY - minY > 3;
  }).join('');
}

function unionBounds(list) {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const b of list) {
    if (!b) continue;
    box.minX = Math.min(box.minX, b.minX); box.minY = Math.min(box.minY, b.minY);
    box.maxX = Math.max(box.maxX, b.maxX); box.maxY = Math.max(box.maxY, b.maxY);
  }
  return box;
}

export default function WatercolorShorelines({ islands, waterPaths, waterBounds, zoom = 1, moving }) {
  const prefix = `shore-${useId().replaceAll(':', '')}`;
  const layerRef = useRef(null);
  const updateRef = useRef(() => { });

  // String work only happens when the level of detail changes.
  const waterOutlines = useMemo(() => outlinesFor(waterPaths), [waterPaths]);
  const islandBounds = useMemo(() => islands.map(({ bounds: b }) =>
    ({ minX: b.left, minY: b.top, maxX: b.right, maxY: b.bottom })), [islands]);
  const extent = useMemo(() => {
    const box = unionBounds([...waterBounds, ...islandBounds]);
    return { x: box.minX - 20, y: box.minY - 20, width: box.maxX - box.minX + 40, height: box.maxY - box.minY + 40 };
  }, [waterBounds, islandBounds]);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const svg = layer.ownerSVGElement;
    const camera = layer.closest('.smp-camera');
    // Every drawable copy of a water body / island, grouped by index.
    const byWater = waterBounds.map((_, i) => [...layer.querySelectorAll(`[data-shore-water="${i}"]`)]);
    const byIsland = islands.map((_, i) => [...layer.querySelectorAll(`[data-shore-island="${i}"]`)]);
    function set(elements, visible) {
      for (const element of elements) {
        const display = visible ? '' : 'none';
        if (element.style.display !== display) element.style.display = display;
      }
    }
    function update() {
      // Nothing is painted while moving; cull again once the camera settles.
      if (svg.classList.contains('smp-zooming') || layer.dataset.moving === 'true') return;
      const view = visibleWorldRect(svg, camera);
      byWater.forEach((elements, i) => set(elements, intersects(waterBounds[i], view)));
      byIsland.forEach((elements, i) => set(elements, intersects(islandBounds[i], view)));
    }
    updateRef.current = update;
    const observer = new ResizeObserver(update);
    observer.observe(svg);
    observer.observe(svg.parentElement);
    window.addEventListener('scroll', update, true);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update, true);
      updateRef.current = () => { };
    };
  }, [islands, waterBounds, islandBounds, waterOutlines]);
  // A settled camera is committed to React, so this runs after every move.
  useLayoutEffect(() => { updateRef.current(); }, [zoom, moving]);

  // Halo widths are screen pixels; narrower in overview to protect rivers.
  const haloScale = .65 + .35 * Math.min(1, Math.max(0, Math.log2(zoom) / 3));
  // Rings spread a little as you zoom in, but stay a fixed screen weight.
  const ringStep = zoom ** -.6;
  const weight = RING_WEIGHT_PX / zoom;
  const rings = shoreLines.filter(ring => zoom >= ring.reveal)
    .sort((a, b) => b.distance - a.distance);
  const strokeAll = (key, width, stroke, opacity, className) =>
    <g key={key} className={className} fill="none" stroke={stroke} strokeOpacity={opacity} strokeWidth={width}>
      {waterOutlines.map((d, i) => d && <use key={'w' + i} href={`#${prefix}-o${i}`} data-shore-water={i} />)}
      {islands.map((island, i) => <use key={island.id} href={`#${prefix}-i${i}`} data-shore-island={i} />)}
    </g>;

  return <g ref={layerRef} className="smp-shorelines" data-moving={moving ? 'true' : 'false'}
    aria-hidden="true" pointerEvents="none" style={{ '--smp-shore-scale': haloScale }}>
    <defs>
      {waterPaths.map((d, i) => <path key={'w' + i} id={`${prefix}-w${i}`} d={d} clipRule="evenodd" />)}
      {waterOutlines.map((d, i) => d && <path key={'o' + i} id={`${prefix}-o${i}`} d={d} />)}
      {islands.map((island, i) => <path key={island.id} id={`${prefix}-i${i}`} d={island.path} />)}
      <clipPath id={`${prefix}-water`} clipPathUnits="userSpaceOnUse">
        {waterPaths.map((_, i) => <use key={i} href={`#${prefix}-w${i}`} clipRule="evenodd" data-shore-water={i} />)}
      </clipPath>
      {/* One luminance mask for every ring: outermost first, each band then
          erased inside, so nearer rings sit on top with their own opacity. */}
      <mask id={`${prefix}-rings`} maskUnits="userSpaceOnUse" {...extent}
        style={{ colorInterpolation: 'sRGB' }} strokeLinejoin="round">
        {/* Each ring is its own group so it can spread out from the coast
            (see .smp-shore-ring in stylizedMapPreview.css). --ring-order 0 is
            the ring closest to the shore, so the reveal ripples outward. */}
        {rings.map((ring, i) => {
          const distance = ring.distance * ringStep;
          return <g key={ring.distance} className="smp-shore-ring"
            style={{ '--ring-d': distance, '--ring-w': weight, '--ring-order': rings.length - 1 - i }}>
            {strokeAll('b', undefined, '#fff', ring.opacity, 'smp-shore-ring-band')}
            {strokeAll('e', undefined, '#000', 1, 'smp-shore-ring-erase')}
          </g>;
        })}
      </mask>
    </defs>
    <g clipPath={`url(#${prefix}-water)`}>
      {/* Halo first; the island fill drawn later covers its inner half. */}
      <g className="smp-shore-halo" fill="none" strokeLinejoin="round" strokeLinecap="round">
        {islands.map((island, i) => <g key={island.id} data-shore-island={i}>
          {HALO_BANDS.map(band => <use key={band} href={`#${prefix}-i${i}`}
            className={`smp-shore-${band}`} vectorEffect="non-scaling-stroke" />)}
        </g>)}
      </g>
      {rings.length > 0 && <rect className="smp-shore-rings" {...extent} mask={`url(#${prefix}-rings)`} />}
    </g>
  </g>;
}
