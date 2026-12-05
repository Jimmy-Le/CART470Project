// Engraved tree shapes, shared by the map ornaments (MapOrnamentLayer.jsx)
// and the offline island decoration generator (generateIslandDecor.mjs).
// Moved here unchanged from MapOrnamentLayer.jsx.

export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const fmt = ([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2);

export function spline(points, closed) {
  const at = i => closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))];
  const count = closed ? points.length : points.length - 1;
  let d = 'M' + fmt(points[0]);
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ' C' + fmt(c1) + ' ' + fmt(c2) + ' ' + fmt(p2);
  }
  return closed ? d + 'Z' : d;
}

export function drawBroadleaf(x, y, s, rng) {
  const cx = x + (rng() - .5) * .1 * s;
  const cy = y - .62 * s;
  const rx = .34 * s * (.88 + rng() * .24);
  const ry = .29 * s * (.88 + rng() * .24);
  const lobes = 6 + Math.floor(rng() * 3);
  const turn = rng() * Math.PI;
  const crown = Array.from({ length: lobes }, (_, i) => {
    const angle = turn + i / lobes * Math.PI * 2 + (rng() - .5) * .45;
    const reach = 1 + (rng() - .5) * .34;
    return [cx + Math.cos(angle) * rx * reach, cy + Math.sin(angle) * ry * reach];
  });
  const lean = (rng() - .5) * .12 * s;
  let lines = `M${fmt([cx + lean * .3, cy + ry * .75])} L${fmt([x + lean, y])}`;
  const marks = 1 + Math.floor(rng() * 2.4);
  for (let i = 0; i < marks; i++) {
    const sx = cx + rx * (.18 + rng() * .35);
    const sy = cy - ry * (.25 - i * .32 - rng() * .1);
    lines += ` M${fmt([sx, sy])} l${fmt([-.08 * s, .17 * s])}`;
  }
  if (rng() < .6) lines += ` M${fmt([x - .15 * s, y])} h${(.3 * s + rng() * .08 * s).toFixed(2)}`;
  return { fill: spline(crown, true), lines };
}

export function drawConifer(x, y, s, rng) {
  const tiers = 2 + Math.floor(rng() * 2);
  const top = [x + (rng() - .5) * .06 * s, y - s];
  const base = y - .22 * s;
  const left = [];
  const right = [];
  for (let i = 1; i <= tiers; i++) {
    const ty = top[1] + (base - top[1]) * i / tiers;
    const half = .3 * s * (i / tiers) * (.85 + rng() * .3);
    left.push([x - half, ty + (rng() - .5) * .05 * s], [x - half * .45, ty - .02 * s]);
    right.push([x + half * .45, ty - .02 * s], [x + half, ty + (rng() - .5) * .05 * s]);
  }
  left.pop();
  right.shift();
  const outline = [top, ...left, ...right.reverse()];
  const fill = 'M' + outline.map(fmt).join(' L') + 'Z';
  let lines = `M${fmt([x, base])} L${fmt([x + (rng() - .5) * .06 * s, y])} M${fmt([x + .06 * s, top[1] + .3 * s])} l${fmt([.1 * s, .38 * s])}`;
  if (rng() < .5) lines += ` M${fmt([x - .12 * s, y])} h${(.26 * s).toFixed(2)}`;
  return { fill, lines };
}
