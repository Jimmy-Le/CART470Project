// An engraved frame with notched corners, like the title cartouche
// (MapGuide.jsx): paper, a heavy rule and a hairline inside it. It measures
// its parent, so the corners stay round at any size. Place it as the first
// child of a positioned element; the content goes above it.
import { useId, useLayoutEffect, useRef, useState } from "react";

function notched(width, height, margin, radius, inset) {
  const r = radius + inset;
  const reach = Math.sqrt(r * r - inset * inset);
  const x0 = margin, y0 = margin, x1 = width - margin, y1 = height - margin;
  const top = y0 + inset, bottom = y1 - inset, left = x0 + inset, right = x1 - inset;
  return `M${x0 + reach} ${top} H${x1 - reach} A${r} ${r} 0 0 0 ${right} ${y0 + reach}` +
    ` V${y1 - reach} A${r} ${r} 0 0 0 ${x1 - reach} ${bottom}` +
    ` H${x0 + reach} A${r} ${r} 0 0 0 ${left} ${y1 - reach}` +
    ` V${y0 + reach} A${r} ${r} 0 0 0 ${x0 + reach} ${top}`;
}

export default function EngravedFrame({ radius = 14, hairline = 4 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  const tone = "frame-tone-" + useId().replaceAll(":", "");
  useLayoutEffect(() => {
    const box = ref.current.parentElement;
    const measure = () => setSize([box.offsetWidth, box.offsetHeight]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const [width, height] = size ?? [0, 0];
  return (
    <svg ref={ref} className="smp-engraved-frame" aria-hidden="true"
      viewBox={`0 0 ${width || 1} ${height || 1}`}>
      {size && (
        <>
          <defs>
            <radialGradient id={tone} cx="50%" cy="40%" r="75%">
              <stop offset="0" stopColor="#efe6cf" />
              <stop offset=".7" stopColor="#e5dbc1" />
              <stop offset="1" stopColor="#d9ceb2" />
            </radialGradient>
          </defs>
          <path d={notched(width, height, 1, radius, 0) + "Z"} fill={`url(#${tone})`} />
          <path d={notched(width, height, 1, radius, 0)} className="smp-engraved-heavy" />
          <path d={notched(width, height, 1, radius, hairline)} className="smp-engraved-hair" />
        </>
      )}
    </svg>
  );
}
