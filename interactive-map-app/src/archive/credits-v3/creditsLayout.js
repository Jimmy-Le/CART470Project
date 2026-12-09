import { pointAt, directionAt, COURSE, EXIT } from './course.js';

// Where each name goes on the chart (Dec 8). Every credits section is a
// "station" on the boat's course; its people are written along the banks
// there, like place names, each tied to a small site circle on the course
// by a hairline leader (as the map's own landmark labels). The section's
// heading is written larger nearby, in spaced capitals.
//
// Placement tries several spots for each label and keeps the one that
// covers the least: the map's own names (obstacles, measured from the map),
// labels already placed, and the course itself. Sizes are in chart units
// (the map is 1400 x 900); the camera scales them with the map.

export const TYPE = {
  name: { size: 8.2, font: "'IM Fell English', Georgia, serif" },
  role: { size: 5.5, font: "italic 500 {s}px 'Atlas Water Italic', Georgia, serif" },
  head: { size: 5.2, spacing: 1.5, font: "'IM Fell English', Georgia, serif" },
  numeral: { size: 9.5, font: "'IM Fell English', Georgia, serif" },
};
const LINE_GAP = 1.9; // between a name and its role
export const START = Math.min(70, EXIT * 0.05); // where the opening shows the boat

let canvas;
function measure(text, font) {
  canvas ??= document.createElement('canvas');
  const context = canvas.getContext('2d');
  context.font = font;
  return context.measureText(text).width;
}
const nameWidth = (text) => measure(text, `${TYPE.name.size * 10}px ${TYPE.name.font}`) / 10;
const roleWidth = (text) => measure(text, TYPE.role.font.replace('{s}', TYPE.role.size * 10)) / 10;
const headWidth = (text) =>
  measure(text, `${TYPE.head.size * 10}px ${TYPE.head.font}`) / 10 + text.length * TYPE.head.spacing;

const area = (a, b) =>
  Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const grow = (box, by) => ({ x0: box.x0 - by, y0: box.y0 - by, x1: box.x1 + by, y1: box.y1 + by });

// Course points, to keep labels off the boat's way.
const coursePoints = COURSE.filter(([, y]) => y > -5);
function courseHits(box) {
  let hits = 0;
  for (const [x, y] of coursePoints) if (x > box.x0 - 3 && x < box.x1 + 3 && y > box.y0 - 3 && y < box.y1 + 3) hits++;
  return hits;
}

// Station distances: evenly spread along the course, before the exit.
export function stationDistances(count) {
  if (count <= 0) return [];
  if (count === 1) return [EXIT * 0.5];
  const first = START + (EXIT - START) * 0.1, last = EXIT * 0.9;
  return Array.from({ length: count }, (_, k) => first + ((last - first) * k) / (count - 1));
}

export function layoutCredits(sections, obstacles) {
  const placed = []; // boxes of labels placed so far
  const distances = stationDistances(sections.length);
  const gapBetween = distances.length > 1 ? distances[1] - distances[0] : EXIT * 0.6;
  const blocked = obstacles.map((box) => grow(box, 1.2));
  // The boat waits at each station: keep its spot clear (hull, sail, gull).
  const boats = distances.map((D) => {
    const [bx, by] = pointAt(D);
    return { x0: bx - 22, x1: bx + 22, y0: by - 44, y1: by + 11 };
  });
  blocked.push(...boats);

  // A leader line that runs through another label or the boat looks wrong.
  function leaderHits(x0, y0, x1, y1) {
    let hits = 0;
    for (let t = 0.15; t <= 0.85; t += 0.14) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      for (const b of placed) if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) hits++;
      for (const b of boats) if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) hits++;
    }
    return hits;
  }

  function score(box, extra) {
    let s = extra;
    for (const b of blocked) s += area(box, b) * 2.2;
    for (const b of placed) s += area(box, b) * 6;
    s += courseHits(box) * 22;
    if (box.y0 < 6) s += (6 - box.y0) * 40; // off the top of the chart
    if (box.x1 > 1394) s += (box.x1 - 1394) * 40;
    return s;
  }

  return sections.map((section, k) => {
    const D = distances[k];
    const n = section.people.length;
    // Names spread along the course on both sides of the boat's stop.
    const spacing = Math.min(30, (gapBetween * 0.7) / Math.max(1, n - 1));
    const labels = section.people.map((person, j) => {
      const d = D + (j - (n - 1) / 2) * spacing;
      const [mx, my] = pointAt(d);
      const angle = directionAt(d, 10);
      const dir = [Math.cos(angle), Math.sin(angle)];
      const normal = [-dir[1], dir[0]];
      const wName = nameWidth(person.name), wRole = person.role ? roleWidth(person.role) : 0;
      const width = Math.max(wName, wRole);
      const height = TYPE.name.size + (person.role ? LINE_GAP + TYPE.role.size : 0);
      const preferred = j % 2 === 0 ? 1 : -1;
      let best = null;
      for (const side of [preferred, -preferred]) {
        for (const offset of [15, 21, 28, 36, 46, 58]) {
          for (const slide of [0, -7, 7, -14, 14]) {
            const px = mx + normal[0] * side * offset + dir[0] * slide;
            const py = my + normal[1] * side * offset + dir[1] * slide;
            // Text runs away from the course: right of the anchor if the
            // anchor is right of the mark, left otherwise.
            const anchor = px >= mx ? 'start' : 'end';
            const x0 = anchor === 'start' ? px + 1.2 : px - 1.2 - width;
            const box = { x0, x1: x0 + width, y0: py - height / 2, y1: py + height / 2 };
            const s = score(box, offset * 0.35 + Math.abs(slide) * 0.25 + (side === preferred ? 0 : 3)) + leaderHits(mx, my, px, py) * 60;
            if (!best || s < best.s) best = { s, px, py, anchor, box };
          }
        }
      }
      placed.push(grow(best.box, 1.4));
      return {
        ...person,
        d,
        mark: [mx, my],
        at: [best.px, best.py],
        anchor: best.anchor,
        textX: best.anchor === 'start' ? best.px + 1.2 : best.px - 1.2,
        nameY: best.box.y0 + TYPE.name.size * 0.78,
        roleY: best.box.y0 + TYPE.name.size + LINE_GAP + TYPE.role.size * 0.8,
      };
    });

    // Heading: on the side with fewer names, a little further out.
    const [hx, hy] = pointAt(D);
    const angle = directionAt(D, 14);
    const normal = [-Math.sin(angle), Math.cos(angle)];
    const text = section.label.toLocaleUpperCase(section.lang === 'EN' ? 'en' : 'fr');
    const width = headWidth(text) + TYPE.numeral.size * 1.6;
    const left = labels.filter((l) => (l.at[0] - l.mark[0]) * normal[0] + (l.at[1] - l.mark[1]) * normal[1] > 0).length;
    const prefer = left <= labels.length - left ? 1 : -1;
    let head = null;
    for (const side of [prefer, -prefer]) {
      for (const offset of [48, 62, 76, 92, 38, 110]) {
        for (const slide of [0, -16, 16, -30, 30]) {
          const cx = hx + normal[0] * side * offset + Math.cos(angle) * slide;
          const cy = hy + normal[1] * side * offset + Math.sin(angle) * slide;
          const box = { x0: cx - width / 2, x1: cx + width / 2, y0: cy - 7.5, y1: cy + 4.5 };
          const s = score(box, Math.abs(offset - 62) * 0.3 + Math.abs(slide) * 0.2 + (side === prefer ? 0 : 6));
          if (!head || s < head.s) head = { s, cx, cy, box };
        }
      }
    }
    placed.push(grow(head.box, 2));
    return { d: D, number: section.number, text, title: section.title, note: section.note, head: { x: head.cx, y: head.cy, width }, labels };
  });
}

// Boxes of the map's own names and landmark names that are showing, in
// chart units, measured from the map's SVG (camera at rest).
export function mapObstacles(svg) {
  const camera = svg?.querySelector('.smp-camera');
  if (!camera) return [];
  const toChart = camera.getCTM()?.inverse();
  if (!toChart) return [];
  const boxes = [];
  for (const el of camera.querySelectorAll('text, foreignObject')) {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let bbox;
    try { bbox = el.getBBox(); } catch { continue; }
    if (!bbox.width || !bbox.height) continue;
    const m = toChart.multiply(el.getCTM());
    const corners = [[bbox.x, bbox.y], [bbox.x + bbox.width, bbox.y], [bbox.x, bbox.y + bbox.height], [bbox.x + bbox.width, bbox.y + bbox.height]]
      .map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
    const xs = corners.map((p) => p.x), ys = corners.map((p) => p.y);
    const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    // Skip huge boxes (whole-map layers), keep names.
    if (box.x1 - box.x0 > 260 || box.y1 - box.y0 > 120) continue;
    boxes.push(box);
  }
  return boxes;
}
