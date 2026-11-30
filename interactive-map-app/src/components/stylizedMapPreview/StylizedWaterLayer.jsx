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
  const patternId = `water-wash-${useId().replaceAll(':', '')}`;
  const bounds = metadata.worldBounds;
  // Each path is a water shape. Evenodd keeps the holes in the water open.
  return (
    <>
      {textured && <defs>
        {/* One world-aligned fill, shared by the existing culled water paths. */}
        <pattern id={patternId} patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse"
          width={bounds.width} height={bounds.height}
          patternTransform={`translate(${bounds.x} ${bounds.y})`}>
          <rect width={bounds.width} height={bounds.height} className="smp-water-color" />
          <image width={bounds.width} height={bounds.height} href={washUrl}
            preserveAspectRatio="none" className="smp-water-wash" />
        </pattern>
      </defs>}
      <g className="smp-water" fillRule="evenodd" aria-hidden="true">
        {paths.map((path, index) => (
          <path key={index} d={path} className="smp-water-base"
            style={textured ? { fill: `url(#${patternId})` } : undefined} />
        ))}
      </g>
    </>
  );
}
