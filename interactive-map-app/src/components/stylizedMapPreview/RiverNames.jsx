import { useId, useMemo } from 'react';
import './riverNames.css';

// The full inscription occupies the same geographic reach at every zoom.
const waterways = [
  { name: 'LAC SAINT-LOUIS', reveal: 1.5, points: [[-73.826,45.392],[-73.792,45.402],[-73.761,45.408],[-73.726,45.418]] },
  { name: 'LAC DES DEUX-MONTAGNES', reveal: 1.8, points: [[-74.024,45.452],[-74.003,45.469],[-73.984,45.479],[-73.959,45.49]] },
  { name: 'FLEUVE SAINT-LAURENT', reveal: 2, points: [[-73.541,45.438],[-73.532,45.446],[-73.52306,45.455],[-73.52167,45.46],[-73.52092,45.465]] },
  { name: 'RIVIÈRE DES PRAIRIES', reveal: 7, points: [[-73.743,45.52503],[-73.73975,45.52864],[-73.7365,45.52953],[-73.73325,45.53119],[-73.73,45.53183],[-73.72675,45.5339],[-73.7235,45.53685],[-73.72025,45.53816],[-73.717,45.5384]] },
  { name: 'RIVIÈRE DES MILLE ÎLES', reveal: 8, points: [[-73.766,45.65027],[-73.761,45.65395],[-73.756,45.65904],[-73.751,45.66318],[-73.746,45.66798]] },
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

  return <g className="smp-printed-water" pointerEvents="none" aria-hidden="true">
    {reaches.map(({ name, path, length, reveal }, i) =>
      <g key={name} data-visible={zoom >= reveal}>
        <defs><path id={prefix+i} d={path}/></defs>
        <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: length * 1.02 / name.length }}>
          <textPath href={'#'+prefix+i} startOffset="50%" textLength={length*.89} lengthAdjust="spacing">
            {Array.from(name, (ch,j) => <tspan key={j} style={{ '--delay': Math.round(200*Math.abs(Math.sin(j*17.91)))+'ms' }}>{ch}</tspan>)}
          </textPath>
        </text>
      </g>
    )}
  </g>;
}
