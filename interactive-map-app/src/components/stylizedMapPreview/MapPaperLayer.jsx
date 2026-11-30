import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import paperUrl from './textures/paper-grain.webp';

/** Only the coverage depends on the viewport. The tile uses map coordinates. */
export default function MapPaperLayer({ width, height, controllerRef }) {
  const patternId = `map-paper-${useId().replaceAll(':', '')}`;
  const layerRef = useRef(null);
  const [surface, setSurface] = useState(null);

  useLayoutEffect(() => {
    const svg = layerRef.current.ownerSVGElement;

    function resizeSurface() {
      const current = svg.getScreenCTM();
      if (!current || current.a <= 0 || current.d <= 0) return;
      const viewport = svg.getBoundingClientRect();
      if (!viewport.width || !viewport.height) return;
      // Overscan covers letterboxing and the existing bounded pan range. Only
      // coverage changes on resize; tile size and geographic phase never do.
      const x = (viewport.left-current.e)/current.a-width;
      const y = (viewport.top-current.f)/current.d-height;
      setSurface({ x, y,
        width: viewport.width/current.a+2*width,
        height: viewport.height/current.d+2*height });
    }
    resizeSurface();
    const observer = new ResizeObserver(resizeSurface);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [width, height]);

  // Each level has a fixed geographic origin. Crossfade adjacent levels so
  // zooming reveals smaller fibres without sliding the texture over the map.
  const patterns = useRef([]);
  const paints = useRef([]);
  const baseScale = useRef(1);
  function updateZoom(zoom) {
    const level = Math.log2(zoom * baseScale.current);
    const lower = Math.floor(level);
    const fraction = level - lower;
    for (let offset = 0; offset < 2; offset++) {
      const octave = lower + offset;
      const slot = ((octave % 2) + 2) % 2;
      const pattern = patterns.current[slot];
      if (!pattern) continue;
      const size = String(220 / 2 ** octave);
      if (pattern.getAttribute('width') !== size) {
        pattern.setAttribute('width', size);
        pattern.setAttribute('height', size);
      }
      const weight = offset ? fraction : 1 - fraction;
      paints.current[slot].style.opacity = String(Math.sqrt(weight) * 0.36);
    }
  }
  useImperativeHandle(controllerRef, () => ({ updateZoom }), []);
  useLayoutEffect(() => {
    if (!surface) return;
    const camera = layerRef.current.parentNode;
    baseScale.current = camera.ownerSVGElement.getScreenCTM().a;
    let frame;
    function sample() {
      updateZoom(camera.getScreenCTM().a / baseScale.current);
    }
    function tick() {
      sample();
      frame = requestAnimationFrame(tick);
    }
    function start(event) {
      if (event.target !== camera || event.propertyName !== 'transform') return;
      cancelAnimationFrame(frame);
      tick();
    }
    function stop(event) {
      if (event.target !== camera || event.propertyName !== 'transform') return;
      cancelAnimationFrame(frame);
      sample();
    }
    sample();
    camera.addEventListener('transitionrun', start);
    camera.addEventListener('transitionend', stop);
    camera.addEventListener('transitioncancel', stop);
    return () => {
      cancelAnimationFrame(frame);
      camera.removeEventListener('transitionrun', start);
      camera.removeEventListener('transitionend', stop);
      camera.removeEventListener('transitioncancel', stop);
    };
  }, [surface]);

  return <g ref={layerRef} aria-hidden="true" pointerEvents="none">
    {surface && [0, 1].map(slot => <g key={slot}>
      <defs>
        <pattern ref={el => { patterns.current[slot] = el; }} id={patternId + slot}
          patternUnits="userSpaceOnUse" viewBox="0 0 512 512">
          <image href={paperUrl} width="512" height="512" />
        </pattern>
      </defs>
      <rect ref={el => { paints.current[slot] = el; }} className="smp-paper-grain"
        {...surface} fill={`url(#${patternId + slot})`} />
    </g>)}
  </g>;
}
