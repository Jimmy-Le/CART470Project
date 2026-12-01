import { useId, useLayoutEffect, useMemo, useState } from 'react';
import { polygons } from './mapGeometry.js';

const names = ['Rivière des Prairies', 'Rivière des Mille Îles', 'Fleuve Saint-Laurent', 'Lac Saint-Louis', 'Lac des Deux-Montagnes'];
const captions = names.map(name => name.toLocaleUpperCase('fr-CA'));
const font = 17;
const tracking = 6;
const stLawrence = new Set(['relation/1769291', 'relation/1775822', 'relation/16740072']);

// Use the same projected water outlines as the map, including island holes.
function waterShapes(water, project) {
  const shapes = [];
  for (const feature of water.features) {
    const props = feature.properties;
    const index = names.indexOf(stLawrence.has(props['@id']) ? names[2] : props.name);
    if (index < 0) continue;
    for (const polygon of polygons(feature.geometry)) {
      const path = new Path2D();
      for (const ring of polygon) {
        ring.forEach((point, i) => {
          const [x, y] = project(point);
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        });
        path.closePath();
      }
      shapes.push({ index, path });
    }
  }
  return shapes;
}

// Find space for the full word on visible water after the camera settles.
// Sample at quarter resolution and keep the type size in screen pixels.
function placeNames(shapes, camera, svg) {
  const rect = svg.getBoundingClientRect();
  const matrix = svg.getScreenCTM();
  if (!matrix || !rect.width || !rect.height) return [];
  const scale = matrix.a * camera.zoom;
  const left = matrix.e - rect.left + matrix.a * camera.dx;
  const top = matrix.f - rect.top + matrix.d * camera.dy;
  const canvas = document.createElement('canvas');
  const width = canvas.width = Math.ceil(rect.width / 4);
  const height = canvas.height = Math.ceil(rect.height / 4);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale / 4, 0, 0, scale / 4, left / 4, top / 4);
  for (const { index, path } of shapes) {
    ctx.fillStyle = 'rgb(' + (index + 1) * 32 + ',0,0)';
    ctx.fill(path, 'evenodd');
  }
  const pixels = ctx.getImageData(0, 0, width, height).data;
  function waterAt(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || x >= width - 2 || y < 2 || y >= height - 2) return -1;
    const i = 4 * (y * width + x);
    return pixels[i + 3] > 245 ? pixels[i] / 32 - 1 : -1;
  }
  ctx.font = font + 'px Georgia, serif';
  const lengths = captions.map(name => ctx.measureText(name).width + tracking * name.length);
  const best = new Map();

  // Trace the middle of each connected strip of water across successive
  // cross-sections. Scan both axes so upright and horizontal reaches work.
  for (const vertical of [false, true]) {
    const alongLimit = vertical ? height : width;
    const acrossLimit = vertical ? width : height;
    let previous = [];
    for (let along = 4; along < alongLimit - 3; along += 3) {
      const current = [];
      for (let start = 3; start < acrossLimit - 3;) {
        const at = across => vertical ? waterAt(across, along) : waterAt(along, across);
        const index = at(start);
        let end = start + 1;
        while (end < acrossLimit - 3 && at(end) === index) end++;
        if (Number.isInteger(index) && index >= 0 && end - start >= 2) {
          const mid = (start + end - 1) / 2;
          let parent;
          for (const branch of previous) {
            if (branch.index !== index || branch.end < start || branch.start > end) continue;
            if (!parent || Math.abs(branch.mid-mid) < Math.abs(parent.mid-mid)) parent = branch;
          }
          const continuous = parent && Math.abs(parent.mid - mid) < 8;
          const point = vertical ? [mid*4, along*4] : [along*4, mid*4];
          const trail = continuous ? [...parent.trail, point] : [point];
          const required = lengths[index] + 32;
          let length = 0;
          let first = trail.length - 1;
          while (first > 0 && length < required) {
            length += Math.hypot(trail[first][0]-trail[first-1][0], trail[first][1]-trail[first-1][1]);
            first--;
          }
          trail.splice(0, first);
          current.push({ start, end, mid, index, trail });
          if (length >= required) {
            const points = trail.map((p,i) => {
              if (!i || i === trail.length-1) return p;
              return p.map((v,k) => (trail[i-1][k]+2*v+trail[i+1][k])/4);
            });
            if (points[0][0] > points.at(-1)[0]) points.reverse();
            const center = points[Math.floor(points.length/2)];
            const chord = Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1]);
            const canRead = chord > length*.76 && points.every(([x,y]) => waterAt(x/4,y/4) === index);
            const score = Math.min(end-start, 12)/12 - Math.hypot(center[0]/rect.width-.5,center[1]/rect.height-.5)
              - (vertical ? .12 : 0) + Math.min(.2, (length-chord)/length*4);
            if (canRead && score > (best.get(index)?.score ?? -Infinity)) {
              const path = ['M', ...points[0]];
              for (let j=1; j<points.length-1; j++) {
                path.push('Q', ...points[j], (points[j][0]+points[j+1][0])/2, (points[j][1]+points[j+1][1])/2);
              }
              path.push('L', ...points.at(-1));
              best.set(index, { index, score, path: path.join(' '), scale, left, top, length: lengths[index] });
            }
          }
        }
        start = end;
      }
      previous = current;
    }
  }
  return Array.from(best.values());
}

export default function RiverNames({ project, water, svgRef, camera, visible }) {
  const prefix = useId();
  const shapes = useMemo(() => waterShapes(water, project), [water, project]);
  const [labels, setLabels] = useState([]);
  useLayoutEffect(() => {
    if (!visible || !camera || !svgRef.current) return;
    const svg = svgRef.current;
    const update = () => setLabels(placeNames(shapes, camera, svg));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [visible, camera, shapes, svgRef]);
  if (!visible) return null;
  return <g className="smp-river-names" pointerEvents="none" aria-hidden="true">
    {labels.map(({ index, path, scale, left, top, length }) =>
      <g key={index} transform={`scale(${1/scale}) translate(${-left} ${-top})`}>
        <defs><path id={prefix + index} d={path}/></defs>
        <text textAnchor="middle" dy={font*.3} style={{ fontSize: font, letterSpacing: tracking }}>
          <textPath href={'#'+prefix+index} startOffset="50%" textLength={length} lengthAdjust="spacing">{captions[index]}</textPath>
        </text>
      </g>
    )}
  </g>;
}
