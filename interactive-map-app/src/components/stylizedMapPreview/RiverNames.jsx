import { useId, useLayoutEffect, useMemo, useRef } from 'react';
import './riverNames.css';

// The full inscription occupies the same geographic reach at every zoom.
const waterways = [
  { name: 'LAC SAINT-LOUIS', reveal: 1.5, size: .9, points: [[-73.86685,45.38757],[-73.83659,45.39475],[-73.81042,45.40164],[-73.78425,45.40824],[-73.75399,45.41627]] },
  { name: 'LAC DES DEUX-MONTAGNES', reveal: 1.8, size: .95, points: [[-74.06887,45.43751],[-74.03616,45.44353],[-74.00426,45.45242],[-73.97727,45.46533],[-73.95519,45.48511]] },
  { name: 'FLEUVE SAINT-LAURENT', reveal: 2, size: 1.2, points: [[-73.53029,45.41771],[-73.52293,45.42402],[-73.51778,45.43119],[-73.51492,45.43894],[-73.51336,45.44726],[-73.51304,45.45529]] },
  { name: 'RIVIÈRE DES PRAIRIES', reveal: 7, points: [[-73.79946,45.51218],[-73.78817,45.51191],[-73.77738,45.51142],[-73.77051,45.51156],[-73.76462,45.51211]] },
  { name: 'RIVIÈRE DES MILLE ÎLES', reveal: 8, size: .8, points: [[-73.59772,45.69053],[-73.59027,45.69202],[-73.58282,45.69396],[-73.57537,45.69579],[-73.56854,45.69739],[-73.56172,45.69893]] },
  { name: 'RIVIÈRE DES OUTAOUAIS', tier: 2, reveal: 2.4, size: .72, points: [[-74.14412,45.47708],[-74.12367,45.46561],[-74.10322,45.45758],[-74.08278,45.45242],[-74.06396,45.45127]] },
  { name: 'FLEUVE SAINT-LAURENT', tier: 2, reveal: 2.4, size: 1.15, points: [[-73.51843,45.53954],[-73.50862,45.55214],[-73.50044,45.56359],[-73.49553,45.57275]] },
  { name: 'Rivière Châteauguay', tier: 3, reveal: 3.5, size: 1.15, points: [[-73.76544,45.33126],[-73.76053,45.33816],[-73.75603,45.34448],[-73.75153,45.35023],[-73.74826,45.3554]] },
  { name: 'Rapides de Lachine', tier: 3, reveal: 4, size: .9, points: [[-73.61086,45.41455],[-73.58795,45.41369],[-73.56505,45.41513]] },
];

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
  useLayoutEffect(() => {
    for (const element of layerRef.current?.querySelectorAll('[data-reveal]') ?? []) {
      const value = visibility[element.dataset.reveal];
      if (element.getAttribute('data-visible') !== value) element.setAttribute('data-visible', value);
    }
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
