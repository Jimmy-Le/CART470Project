import { useId, useLayoutEffect, useMemo, useRef } from 'react';
import './riverNames.css';
import { noteHidden, parkHiddenLater, unpark } from './parking.js';

// The waterways list lives in data/riverNames.js (shared with generateIslandDecor.mjs).
import { waterways } from './data/riverNames.js';

export default function RiverNames({ project, zoom }) {
  const prefix = useId();
  const reaches = useMemo(() => waterways.map(waterway => {
    const pts = waterway.points.map(project);
    let path = 'M' + pts[0].join(' ');
    let length = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x,y] = pts[i];
      length += Math.hypot(x-pts[i-1][0], y-pts[i-1][1]);
      if (i === pts.length-1) path += ' L' + x + ' ' + y;
      else path += ' Q' + x + ' ' + y + ' ' + (x+pts[i+1][0])/2 + ' ' + (y+pts[i+1][1])/2;
    }
    return { ...waterway, path, length };
  }), [project]);

  // The lettering is built once; which names show is written straight to
  // their data-visible flag, so a name appearing no longer re-renders the
  // others. Original: data-visible={zoom >= reveal} in the JSX.
  const layerRef = useRef(null);
  const visibility = reaches.map(({ reveal }) => String(zoom >= reveal));
  const visibilityKey = visibility.join();
  // Faded-out names leave the render tree, and come back before fading in
  // (parking.js, Dec 15).
  useLayoutEffect(() => {
    const changes = [];
    for (const element of layerRef.current?.querySelectorAll('[data-reveal]') ?? []) {
      const value = visibility[element.dataset.reveal];
      if (element.getAttribute('data-visible') !== value) changes.push([element, value]);
    }
    unpark(changes.filter(([, value]) => value === 'true').map(([element]) => element));
    for (const [element, value] of changes) {
      if (value !== 'true') noteHidden(element);
      element.setAttribute('data-visible', value);
    }
    parkHiddenLater(layerRef.current);
  }, [visibilityKey, reaches]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => <g ref={layerRef} className="smp-printed-water" pointerEvents="none" aria-hidden="true">
    {reaches.map(({ name, path, length, size = 1, tier = 1 }, i) =>
      <g key={i} className={'smp-water-tier-' + tier} data-reveal={i}
        data-visible={visibility[i]}>
        <defs><path id={prefix+i} d={path}/></defs>
        <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: length * 1.02 * size / name.length }}>
          <textPath href={'#'+prefix+i} startOffset="50%" textLength={length*.89} lengthAdjust="spacing">
            {Array.from(name, (ch,j) => <tspan key={j} style={{ '--delay': Math.round(200*Math.abs(Math.sin(j*17.91)))+'ms' }}>{ch}</tspan>)}
          </textPath>
        </text>
      </g>
    )}
  </g>, [reaches, prefix]); // eslint-disable-line react-hooks/exhaustive-deps
}
