/**
 * Renders water geometries using SVG paths.
 * Applies the pre-generated watercolor texture to the water areas.
 *
 * Keeps the texture aligned with the map coordinates
 * and supports viewport culling to reduce unnecessary rendering.
 *
 * Visual styles are defined in stylizedMapPreview.css.
 */

import { useId } from 'react';
import washUrl from './textures/watercolor-wash.webp';
import metadata from './textures/water-wash-metadata.json';

export default function StylizedWaterLayer({ paths, textured = false }) {
  const clipId = `water-clip-${useId().replaceAll(':', '')}`;
  const bounds = metadata.worldBounds;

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
          {paths.map((path, index) => (
            <path key={index} d={path} className="smp-water-base" clipRule="evenodd" />
          ))}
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
