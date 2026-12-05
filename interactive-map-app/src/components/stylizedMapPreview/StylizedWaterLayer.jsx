/**
 * Renders water geometries using SVG paths.
 * Applies the pre-generated watercolor texture to the water areas.
 *
 * Keeps the texture aligned with the map coordinates
 * and supports viewport culling to reduce unnecessary rendering.
 *
 * Visual styles are defined in stylizedMapPreview.css.
 */

import { useId, useMemo } from 'react';
import washUrl from './textures/watercolor-wash.webp';
import metadata from './textures/water-wash-metadata.json';

export default function StylizedWaterLayer({ paths, textured = false }) {
  const clipId = `water-clip-${useId().replaceAll(':', '')}`;
  const bounds = metadata.worldBounds;
  // The water paths only change with the level of detail, so the clip is
  // built once per level instead of on every settled zoom (hooks come before
  // the early return below). Original: the paths were mapped inline.
  const clipShapes = useMemo(() => paths.map((path, index) => (
    <path key={index} d={path} className="smp-water-base" clipRule="evenodd" />
  )), [paths]);

  // Untextured water: plain filled paths.
  if (!textured) {
    return (
      <g className="smp-water" fillRule="evenodd" aria-hidden="true">
        {paths.map((path, index) => (
          <path key={index} d={path} className="smp-water-base" />
        ))}
      </g>
    );
  }

  // Textured water. The watercolor wash used to be a pattern fill on every
  // water path, which Chrome re-rasterised at each new zoom level on every
  // frame of a camera move (3–5 fps). Now the wash is drawn once as a plain
  // image, clipped to the same water shapes, so the browser can scale it
  // directly (about 20 fps). It is the same image at the same place, size and
  // opacity, so the chart looks the same.
  //
  // The water paths live inside the clipPath and keep the `smp-water` class,
  // so mapCulling.js still hides the off-screen ones (a hidden child simply
  // drops out of the clip). Evenodd keeps the holes in the water open.
  return (
    <>
      <defs>
        <clipPath id={clipId} className="smp-water" aria-hidden="true">
          {clipShapes}
          {/* Keeps zoomed-in drags smooth. With 42 or fewer visible shapes in a
              clip (mapCulling.js hides the off-screen water when zoomed in),
              Chrome merges them into one outline with path boolean ops, which
              took 2.5 s every time culling changed the set, i.e. at the start
              and end of every drag. A text child makes Chrome use its cheap
              mask-based clip instead, as it already does with all 73 shapes
              in the overview. The dot sits far outside the map, so it clips
              nothing visible. Original: no such child. */}
          <text x="-100000" y="-100000" fontSize="1">.</text>
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} aria-hidden="true" pointerEvents="none">
        <rect x={bounds.x} y={bounds.y} width={bounds.width} height={bounds.height}
          className="smp-water-color" />
        <image x={bounds.x} y={bounds.y} width={bounds.width} height={bounds.height} href={washUrl}
          preserveAspectRatio="none" className="smp-water-wash" />
      </g>
    </>
  );
}
