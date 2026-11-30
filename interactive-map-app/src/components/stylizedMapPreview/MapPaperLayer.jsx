import { useId, useLayoutEffect, useRef, useState } from 'react';
import paperUrl from './textures/paper-grain.webp';

/** One world-aligned paper surface, painted after labels inside the camera. */
export default function MapPaperLayer({ width, height }) {
  const patternId = `map-paper-${useId().replaceAll(':', '')}`;
  const layerRef = useRef(null);
  const [surface, setSurface] = useState(null);

  useLayoutEffect(() => {
    const svg = layerRef.current.ownerSVGElement;
    const frame = svg.parentElement;
    // Convert the configured overview tile and container-relative phase once at
    // overview. These world coordinates then remain fixed through every zoom.
    let anchor = null;

    function resizeSurface() {
      const current = svg.getScreenCTM();
      if (!current || current.a <= 0 || current.d <= 0) return;
      const viewport = svg.getBoundingClientRect();
      if (!viewport.width || !viewport.height) return;
      if (!anchor) {
        const bounds = frame.getBoundingClientRect();
        const tilePixels = parseFloat(getComputedStyle(frame).getPropertyValue('--smp-paper-grain-size')) || 512;
        anchor = { tile: tilePixels/current.a, origin: {
          x: (bounds.left+frame.clientLeft-current.e)/current.a,
          y: (bounds.top+frame.clientTop-current.f)/current.d,
        } };
      }
      // Overscan covers letterboxing and the existing bounded pan range. Only
      // coverage changes on resize; tile size and geographic phase never do.
      const x = (viewport.left-current.e)/current.a-width;
      const y = (viewport.top-current.f)/current.d-height;
      setSurface({ ...anchor, x, y,
        width: viewport.width/current.a+2*width,
        height: viewport.height/current.d+2*height });
    }
    resizeSurface();
    const observer = new ResizeObserver(resizeSurface);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [width, height]);

  return <g ref={layerRef} aria-hidden="true" pointerEvents="none">
    {surface && <>
      <defs>
        <pattern id={patternId} patternUnits="userSpaceOnUse"
          x={surface.origin.x} y={surface.origin.y} width={surface.tile} height={surface.tile}>
          <image href={paperUrl} width={surface.tile} height={surface.tile} preserveAspectRatio="none" />
        </pattern>
      </defs>
      <rect className="smp-paper-grain" x={surface.x} y={surface.y}
        width={surface.width} height={surface.height} fill={`url(#${patternId})`} />
    </>}
  </g>;
}
