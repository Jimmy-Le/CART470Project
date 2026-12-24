// The papercraft look of the credits street (Dec 22), after the intro's:
// long paper fibres, a dark cut edge round every piece with a pale lip on
// the side that faces the sun, stronger side light, and front houses and
// trees made of several sheets standing apart, so their balconies, stairs,
// cornices and leaves throw real shadows.
//
// /credits?look=flat shows the street as it was before, for comparison.
const look = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('look') : null;
export const CRAFT = look !== 'flat';

// Where the sheets of a front house and of a tree stand, one in front of
// the other (scene units), from the back sheet.
export const HOUSE_SHEETS = { set: -0.34, mid: 0.2, front: 0.36 };
export const TREE_SHEETS = { set: -0.35, mid: 0.16, front: 0.32 };

// A tile of paper fibres: long soft strands, some lighter, some darker
// than the sheet, mostly lying the same way, and a fine tooth between.
export const FIBRE_UNITS = 4; // how much of a sheet one tile covers
let tile;
export function fibres(random) {
  if (tile) return tile;
  const n = 512;
  tile = document.createElement('canvas');
  tile.width = tile.height = n;
  const g = tile.getContext('2d');
  g.lineCap = 'round';
  for (let i = 0; i < 1100; i++) {
    const x = random() * n, y = random() * n, a = (random() - 0.5) * 1.1 + (random() < 0.18 ? 1.4 : 0);
    const l = 7 + random() * 24, bend = (random() - 0.5) * l * 0.5;
    const light = random() < 0.52;
    g.strokeStyle = light ? `rgba(255, 246, 224, ${0.1 + random() * 0.16})` : `rgba(62, 42, 26, ${0.08 + random() * 0.14})`;
    g.lineWidth = 0.7 + random() * 0.8;
    const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
    // Drawn again across the edges, so the tile repeats without a seam.
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      if (x + ox < -60 || x + ox > n + 60 || y + oy < -60 || y + oy > n + 60) continue;
      g.beginPath(); g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + dx / 2 - Math.sin(a) * bend, y + oy + dy / 2 + Math.cos(a) * bend, x + ox + dx, y + oy + dy);
      g.stroke();
    }
  }
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = random() < 0.5 ? 'rgba(255, 246, 224, .13)' : 'rgba(62, 42, 26, .1)';
    g.fillRect(random() * n, random() * n, 1.2, 1.2);
  }
  return tile;
}

// The cut edge, printed on the piece: a thin dark line right at its
// outline, and just inside it a pale lip where the edge faces the sun (up
// and to the left). None along the bottom, where the piece is folded.
const scratch = [];
function sheetOf(i, w, h) {
  const c = scratch[i] ??= document.createElement('canvas');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.clearRect(0, 0, w, h);
  return g;
}
export function cutEdge(ctx, px, strength) {
  const { canvas } = ctx, w = canvas.width, h = canvas.height;
  const e = Math.max(1, 0.03 * px), lip = e * 1.05;
  const line = (i, offsets, colour) => {
    const g = sheetOf(i, w, h);
    g.drawImage(canvas, 0, 0);
    // What is left of the shape when it is moved each way: its inside.
    const inside = sheetOf(2, w, h);
    offsets.forEach(([x, y], k) => {
      inside.globalCompositeOperation = k ? 'destination-in' : 'source-over';
      inside.drawImage(canvas, x, y);
    });
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(scratch[2], 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = colour; g.fillRect(0, 0, w, h);
    g.clearRect(0, h - Math.ceil(e * 2.2), w, Math.ceil(e * 2.2));
    return scratch[i];
  };
  const d = e * 0.71;
  const pale = line(0, [[lip * 1.3, lip * 2]], 'rgb(255, 243, 214)');
  const dark = line(1, [[e, 0], [-e, 0], [0, e], [0, -e], [d, d], [-d, d], [d, -d], [-d, -d]], 'rgb(52, 33, 21)');
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = 0.42 * strength; ctx.drawImage(pale, 0, 0);
  ctx.globalAlpha = 0.62 * strength; ctx.drawImage(dark, 0, 0);
  ctx.restore();
}
export function freeScratch() { for (const c of scratch) if (c) c.width = c.height = 1; scratch.length = 0; }
