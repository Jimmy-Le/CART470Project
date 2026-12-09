// The river of the credits page (Dec 8, fourth version): one river winding
// down the whole page, drawn like the water on the map (wash, inked banks,
// engraved waterlines, hatching on the banks). Each screen is a stop: the
// opening, one per credits section, the ending. At a section's stop its
// names are written on the banks, like place names, each tied to the shore
// by a hairline leader. All in page pixels.

import { COURSE, CUMULATIVE, EXIT } from './course.js';

const NAME = { size: 22, font: "'IM Fell English', Georgia, serif" };
const ROLE = { size: 15, font: "italic 500 15px 'Atlas Water Italic', Georgia, serif" };
const HEAD = { size: 13, spacing: 0.3, font: "'IM Fell English', Georgia, serif" };
const TOWN = { font: "italic 500 19px 'Atlas Water Italic', Georgia, serif" };
export const TYPE = { NAME, ROLE, HEAD };

// Towns along the real course, at their place on the main map (1400 x 900).
const TOWNS = [
  ['Beauharnois', 520, 888],
  ['Châteauguay', 700, 765],
  ['Lachine', 712, 655],
  ['Kahnawà:ke', 772, 708],
  ['Montréal', 880, 545],
  ['Longueuil', 958, 485],
  ['Boucherville', 1003, 382],
  ['Varennes', 1038, 252],
  ['Repentigny', 1074, 140],
];

let canvas;
function textWidth(text, font) {
  canvas ??= document.createElement('canvas');
  const context = canvas.getContext('2d');
  context.font = font;
  return context.measureText(text).width;
}

// x of the river's centre at page height y, as a smooth curve through
// control points (cubic Hermite, Catmull-Rom tangents).
function curve(points) {
  return (y) => {
    let i = 0;
    while (i < points.length - 2 && y > points[i + 1][1]) i++;
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const t = Math.max(0, Math.min(1, (y - p1[1]) / (p2[1] - p1[1])));
    const m1 = ((p2[0] - p0[0]) / (p2[1] - p0[1])) * (p2[1] - p1[1]);
    const m2 = ((p3[0] - p1[0]) / (p3[1] - p1[1])) * (p2[1] - p1[1]);
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p1[0] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[0] + (t3 - t2) * m2;
  };
}

// Small pseudo-random numbers that are the same on every visit.
function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function buildRiver({ width: W, height: H, sections }) {
  const phone = W <= 700;
  const stops = sections.length + 2;
  const pageHeight = stops * H;
  const at = (i) => i * H + H * 0.5;
  // Where the river runs at each stop, and where it swings between them.
  const control = [[phone ? 0.62 * W : 0.72 * W, -0.4 * H]];
  for (let i = 0; i < stops; i++) {
    let x;
    if (i === 0) x = phone ? 0.58 : 0.66;
    else if (i === stops - 1) x = phone ? 0.5 : 0.44;
    // Phones: the river keeps to the left at a stop, names on the right.
    else x = phone ? 0.27 : (i % 2 ? 0.6 : 0.52);
    control.push([x * W, at(i)]);
    if (i < stops - 1) {
      const swing = phone ? (i % 2 ? 0.7 : 0.62) : (i % 2 ? 0.34 : 0.8);
      control.push([swing * W, at(i) + H * 0.5]);
    }
  }
  control.push([phone ? 0.5 * W : 0.42 * W, pageHeight + 0.4 * H]);
  const centreX = curve(control);
  const widthAt = (y) => (phone ? 70 : 118) + (phone ? 14 : 26) * Math.sin(y / 430) + (phone ? 8 : 14) * Math.sin(y / 170 + 1);

  // Centre line, banks and the lines drawn inside the water.
  const step = 6;
  const centre = [];
  for (let y = -0.4 * H; y <= pageHeight + 0.4 * H; y += step) centre.push([centreX(y), y]);
  const normals = centre.map((_, i) => {
    const a = centre[Math.max(0, i - 1)], b = centre[Math.min(centre.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    return [dy / len, -dx / len]; // points to the river's right bank (on screen: left when flowing down)
  });
  const offset = (inset, scale = 1) =>
    centre.map(([x, y], i) => {
      const w = (widthAt(y) / 2) * scale - inset;
      return [x + normals[i][0] * w, y + normals[i][1] * w];
    });
  const bankA = offset(0, 1), bankB = offset(0, -1); // bankA: normal side
  const toPath = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const water = toPath(bankA) + 'L' + bankB.slice().reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
  const waterlines = [6, 11, 17].flatMap((inset) => [toPath(offset(inset, 1)), toPath(offset(inset, -1))]);
  const flow = [0.18, -0.12, 0.04].map((f) => toPath(centre.map(([x, y], i) => {
    const w = widthAt(y) * f;
    return [x + normals[i][0] * w, y + normals[i][1] * w];
  })));

  // Short strokes on the banks, as along the map's shores, where the banks
  // run fairly straight.
  const rand = seeded(7);
  let hatch = '';
  const stretch = (y) => Math.sin(y / 360 + 0.6) > 0.25;
  centre.forEach(([, y], i) => {
    if (i % 2 || !stretch(y)) return;
    for (const [bank, sign] of [[bankA, 1], [bankB, -1]]) {
      if (sign === 1 ? Math.sin(y / 520) < -0.2 : Math.sin(y / 520) > 0.2) continue;
      const [bx, by] = bank[i];
      const [nx, ny] = normals[i];
      const len = 6 + rand() * 9, gap = 3;
      hatch += `M${(bx + nx * sign * gap).toFixed(1)} ${(by + ny * sign * gap).toFixed(1)}l${(nx * sign * len).toFixed(1)} ${(ny * sign * len).toFixed(1)}`;
    }
  });

  // The point of a bank at page height y (banks are offset across the
  // stream, so the bank point at index i is not at the centre's height).
  const leftBank = bankA[centre.length >> 1][0] < bankB[centre.length >> 1][0] ? bankA : bankB;
  const rightBank = leftBank === bankA ? bankB : bankA;
  function bankAt(y, side) {
    const bank = side < 0 ? leftBank : rightBank;
    let lo = 0, hi = bank.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (bank[mid][1] <= y) lo = mid; else hi = mid; }
    const a = bank[lo], b = bank[hi];
    const t = Math.max(0, Math.min(1, (y - a[1]) / ((b[1] - a[1]) || 1)));
    return [a[0] + (b[0] - a[0]) * t, y];
  }
  // The outermost point of a bank over a span of heights (a label spans
  // two lines, and the bank may lean under it).
  function bankReach(y0, y1, side) {
    let reach = side < 0 ? Infinity : -Infinity;
    for (let y = y0; y <= y1; y += 4) {
      const [x] = bankAt(y, side);
      reach = side < 0 ? Math.min(reach, x) : Math.max(reach, x);
    }
    return reach;
  }

  // ---- Names at each section's stop
  const placed = [];
  const stations = sections.map((section, k) => {
    const y0 = at(k + 1);
    const labels = section.people.map((person) => ({
      ...person,
      width: Math.max(textWidth(person.name, `${NAME.size}px ${NAME.font}`), person.role ? textWidth(person.role, ROLE.font) : 0),
    }));
    // Room on each side of the river at this stop.
    const room = (side) => (side < 0 ? bankAt(y0, -1)[0] - 24 : W - bankAt(y0, 1)[0] - 24);
    const gap = phone ? 48 : 58;
    const leaderLength = phone ? 22 : 40;
    // Alternate sides, unless a name does not fit on that side.
    const sides = labels.map((label, j) => {
      let side = j % 2 ? 1 : -1;
      if (phone) side = room(-1) > room(1) ? -1 : 1;
      if (label.width + leaderLength + 10 > room(side) && label.width + leaderLength + 10 <= room(-side)) side = -side;
      return side;
    });
    const result = [];
    for (const side of [-1, 1]) {
      const group = labels.map((l, j) => [l, j]).filter(([, j]) => sides[j] === side);
      group.forEach(([label, j], n) => {
        const y = y0 + (n - (group.length - 1) / 2) * gap;
        const [bx, by] = bankAt(y - 6, side);
        // Clear of the bank over the label's whole height.
        const edge = bankReach(y - NAME.size, y + 24, side);
        const ax = (side < 0 ? Math.min(bx, edge) : Math.max(bx, edge)) + side * leaderLength;
        result[j] = {
          ...label,
          side,
          bank: [bx + side * 3, by],
          end: [ax - side * 6, y - 7],
          x: ax,
          nameY: y,
          roleY: y + (phone ? 17 : 20),
          anchor: side < 0 ? 'end' : 'start',
        };
        placed.push({ x0: side < 0 ? ax - label.width : ax, x1: side < 0 ? ax : ax + label.width, y0: y - NAME.size, y1: y + 24 });
      });
    }
    // Heading above the names, on the side with more room.
    const headSide = room(-1) >= room(1) ? -1 : 1;
    const top = Math.min(...result.map((l) => l.nameY)) - (phone ? 62 : 74);
    const hx = bankReach(top - 26, top + 8, headSide);
    const head = { x: hx + headSide * (phone ? 18 : 30), y: top, anchor: headSide < 0 ? 'end' : 'start' };
    // Phones set the heading smaller (credits.css): 10px, spacing .16em.
    const headSize = phone ? 10 : HEAD.size, headSpacing = phone ? 0.16 : HEAD.spacing;
    const headWidth = textWidth(section.label.toUpperCase(), `${headSize}px ${HEAD.font}`) + section.label.length * headSize * headSpacing + (phone ? 34 : 40);
    // Keep it on the screen: if it would run off, end it at the edge.
    if (head.anchor === 'start' && head.x + headWidth > W - 10) { head.x = W - 10; head.anchor = 'end'; }
    if (head.anchor === 'end' && head.x - headWidth < 10) { head.x = 10; head.anchor = 'start'; }
    placed.push({ x0: head.anchor === 'end' ? head.x - headWidth : head.x, x1: head.anchor === 'end' ? head.x : head.x + headWidth, y0: top - 30, y1: top + 8 });
    return { y: y0, number: section.number, text: section.label, title: section.title, head, labels: result };
  });

  // The real towns the boat passes, in their order on the real course
  // (course.js), written like the map's town names with a small village
  // mark. Their height on the page follows how far along the course they
  // are, as the boat's progress does.
  const towns = [];
  const maxScroll = pageHeight - H;
  for (const [name, cx, cy] of TOWNS) {
    let best = 0, bestDist = Infinity;
    COURSE.forEach(([x, y], i) => { const dd = (x - cx) ** 2 + (y - cy) ** 2; if (dd < bestDist) { bestDist = dd; best = i; } });
    let y = (CUMULATIVE[best] / EXIT) * maxScroll + H * 0.5;
    const width = textWidth(name, TOWN.font) + 22;
    let spot = null;
    for (const shift of [0, 70, -70, 140, -140]) {
      for (const side of [cx > COURSE[best][0] ? 1 : -1, cx > COURSE[best][0] ? -1 : 1]) {
        const yy = y + shift;
        const edge = bankReach(yy - 18, yy + 6, side) + side * (phone ? 26 : 44);
        const box = { x0: side < 0 ? edge - width : edge, x1: side < 0 ? edge : edge + width, y0: yy - 22, y1: yy + 10 };
        if (box.x0 < 12 || box.x1 > W - 12) continue;
        if (placed.some((b) => box.x0 < b.x1 + 16 && box.x1 > b.x0 - 16 && box.y0 < b.y1 + 16 && box.y1 > b.y0 - 16)) continue;
        if (!phone && box.y0 < H && box.x0 < 470) continue; // under the cartouche at the start
        spot = { name, side, x: edge, y: yy };
        placed.push(box);
        break;
      }
      if (spot) break;
    }
    if (spot) towns.push(spot);
  }

  // Woods on the banks, in clumps, away from the names and the water.
  const trees = [];
  const treeRand = seeded(11);
  for (let n = 0; n < (phone ? 70 : 160); n++) {
    const y = treeRand() * pageHeight;
    const side = treeRand() < 0.5 ? -1 : 1;
    const [bx] = bankAt(y, side);
    const x = bx + side * (34 + treeRand() * (phone ? 70 : 300));
    if (x < 16 || x > W - 16) continue;
    const near = placed.some((b) => x > b.x0 - 44 && x < b.x1 + 44 && y > b.y0 - 40 && y < b.y1 + 40);
    const nearTop = y < H && x < 470 && !phone; // under the cartouche at the start
    if (near || nearTop) continue;
    const count = 6 + Math.floor(treeRand() * 16);
    for (let t = 0; t < count; t++) {
      const tx = x + (treeRand() - 0.5) * (30 + count * 3), ty = y + (treeRand() - 0.5) * (18 + count * 1.6);
      const [ex] = bankAt(ty, side);
      if ((side < 0 && tx > ex - 14) || (side > 0 && tx < ex + 14)) continue;
      if (placed.some((b) => tx > b.x0 - 12 && tx < b.x1 + 12 && ty > b.y0 - 12 && ty < b.y1 + 12)) continue;
      trees.push([tx, ty, 0.75 + treeRand() * 0.45]);
    }
  }
  trees.sort((a, b) => a[1] - b[1]);

  return { pageHeight, stops, water, waterlines, flow, hatch, banks: [toPath(bankA), toPath(bankB)], stations, towns, trees, centreX, at };
}
