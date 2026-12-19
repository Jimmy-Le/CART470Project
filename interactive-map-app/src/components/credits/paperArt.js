// Paper-cut pieces for the credits street (Dec 8, fifth version). Each
// function draws one piece on its own canvas: flat colours, no outlines,
// windows and railings cut out, a light paper grain. The three.js scene
// (paperCity.js) puts every piece on its own plane, so the pieces cast real
// shadows on the layers behind them. Sizes are in scene units; PX pixels
// are drawn per unit.

// Pixels drawn per unit, set from the screen's density before the street is
// built (setDetail), so the paper edges stay sharp on high-density screens.
export let PX = 96;
export function setDetail(px) { PX = px; }

export const COLOURS = {
  ink: '#4b4338',
  paper: '#efe7d3',
  cream: '#f4eedd',
  beige: '#e0d6bc',
  sky: '#e6dfcc',
  mountain: '#bdb5a1',
  far: '#c3b9a3',
  mid: '#b0a690',
  water: '#93b2b2',
  waterLight: '#b2c8c4',
  waterDeep: '#7ea0a1',
  // the river, back to front: misty by the quay, deeper in front
  river: ['#b7ccc6', '#9dbab6', '#85a8a7', '#6e9596'],
  glass: '#f2deac',
  glassDark: '#5b5246',
  iron: '#3d352c',
  wood: '#b08a5a',
  signBlue: '#2a5a96',
};
// Red and brown brick, greystone, and a few painted fronts, as in Plateau.
const BRICKS = ['#a9573f', '#bb6c4c', '#94503c', '#a79f90', '#bdb39e', '#c4824f', '#8a6b55', '#6f8b84', '#b9a26a', '#9a5e4a'];
const DOORS = ['#3f6b5b', '#2f4f6e', '#8e3b2f', '#4b4338', '#6b5a3c'];
const LEAVES = ['#c8643b', '#d98b3a', '#b54a32', '#d2a03f', '#8f9a5b', '#c4552f'];

// Small pseudo-random numbers that are the same on every visit.
export function seeded(seed) {
  let s = Math.max(1, Math.floor(seed * 9973) % 2147483647);
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement('canvas');
  grainTile.width = grainTile.height = 128;
  const g = grainTile.getContext('2d');
  const image = g.createImageData(128, 128);
  const r = seeded(3);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 200 + r() * 55;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  return grainTile;
}

// A canvas of w x h units, drawn with fn(ctx) in unit coordinates
// (y down, origin top left), then grained.
// res: a fraction of PX for pieces that are far away or soft (sky, hills).
function piece(w, h, fn, { grainy = true, res = 1 } = {}) {
  const px = PX * res;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.ceil(w * px));
  canvas.height = Math.max(2, Math.ceil(h * px));
  const ctx = canvas.getContext('2d');
  ctx.scale(px, px);
  fn(ctx);
  if (grainy) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = ctx.createPattern(grain(), 'repeat');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  return { canvas, w, h };
}

const rect = (ctx, x, y, w, h, colour) => { ctx.fillStyle = colour; ctx.fillRect(x, y, w, h); };
const cut = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; fn(); ctx.restore(); };

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c * (1 + amount))));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

// ------------------------------------------------------------ Buildings

// A Montréal plex: two or three storeys of brick or stone, a cornice, and
// the iron staircase outside that climbs to the upper door.
// shop: the ground floor is a little shop with an awning and its sign.
const AWNINGS = ['#3f6b5b', '#8e3b2f', '#2f4f6e', '#b5853a'];
// Shops with their own colours (Dec 14): Ivirtivik, the Inuit centre in
// Verdun, in the blue of its sign.
const SHOP_AWNINGS = { Ivirtivik: '#4f86b5' };
// res: how finely it is drawn (Dec 18: the back row, further away, uses
// its own, coarser set of plexes, so it never repeats the front row's).
export function plex(seed, shop = null, signStyle = 'board', res = 1) {
  const r = seeded(seed);
  const floors = r() < 0.55 ? 3 : 2;
  const w = 5.2 + r() * 1.8;
  const floorH = 1.85;
  const base = 0.5;
  const corniceH = 0.55;
  const brick = BRICKS[Math.floor(r() * BRICKS.length)];
  const stairsLeft = r() < 0.5;
  const arched = r() < 0.4;
  const door = DOORS[Math.floor(r() * DOORS.length)];
  // Dec 14: more kinds of plex, drawn from the same seed. The roof line:
  // the plain cornice, a slate mansard with dormers, a stepped brick
  // parapet with its name plate, or a wooden cornice on brackets; a bay
  // window up the middle; flower boxes; railings painted or iron.
  // Dec 18: two more roof lines, a pointed gable with an attic window and
  // a greystone corner turret with its slate cone.
  const roofStyle = ['cornice', 'mansard', 'parapet', 'brackets', 'gable', 'turret'][Math.floor(r() * 6)];
  const bay = !shop && floors >= 2 && r() < 0.35;
  const flowers = r() < 0.35;
  const railing = r() < 0.6 ? COLOURS.iron : ['#3f6b5b', '#2f4f6e', '#e9e4d8', '#8e3b2f'][Math.floor(r() * 4)];
  const trimColour = r() < 0.5 ? shade(brick, 0.35) : '#e4dccb';
  const extra = roofStyle === 'mansard' ? 1.15 : roofStyle === 'parapet' ? 0.5 : roofStyle === 'gable' ? 1.25 : roofStyle === 'turret' ? 1.5 : 0;
  const h = base + floors * floorH + corniceH + 0.2 + extra;
  const top = h - base - floors * floorH; // where the walls begin
  const windows = []; // [x, y, w, h, arched]: lit at night (windowLights)
  const neon = []; // [x, y, w, h, text, colour]: a neon sign, bright at night
  const art = piece(w, h, (ctx) => {
    // Facade, with fine mortar courses, and the base.
    rect(ctx, 0, top, w, h - top, brick);
    if (brick !== '#a79f90' && brick !== '#bdb39e') { // not on greystone
      ctx.fillStyle = 'rgba(40, 25, 15, .07)';
      for (let y = top + 0.12; y < h - base; y += 0.17) ctx.fillRect(0, y, w, 0.015);
    } else {
      ctx.fillStyle = 'rgba(60, 55, 45, .12)'; // greystone blocks
      for (let y = top + 0.3; y < h - base; y += 0.46) { ctx.fillRect(0, y, w, 0.02); for (let x = (y * 7) % 0.9; x < w; x += 0.9) ctx.fillRect(x, y - 0.46, 0.02, 0.46); }
    }
    rect(ctx, 0, h - base, w, base, shade(brick, -0.2));
    // The roof line.
    if (roofStyle === 'mansard') {
      const mt = top - corniceH - extra;
      ctx.fillStyle = '#5d6168';
      ctx.beginPath(); ctx.moveTo(-0.05, top - corniceH + 0.05); ctx.lineTo(0.35, mt); ctx.lineTo(w - 0.35, mt); ctx.lineTo(w + 0.05, top - corniceH + 0.05); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .08)'; // slate courses
      for (let y = mt + 0.15; y < top - corniceH; y += 0.16) ctx.fillRect(0.2, y, w - 0.4, 0.03);
      rect(ctx, 0.3, mt - 0.08, w - 0.6, 0.1, '#43464c');
      for (const dx of [w * 0.25, w * 0.68]) { // dormers
        ctx.fillStyle = trimColour;
        ctx.beginPath(); ctx.moveTo(dx - 0.42, mt + 0.98); ctx.lineTo(dx - 0.42, mt + 0.45); ctx.lineTo(dx, mt + 0.12); ctx.lineTo(dx + 0.42, mt + 0.45); ctx.lineTo(dx + 0.42, mt + 0.98); ctx.closePath(); ctx.fill();
        rect(ctx, dx - 0.26, mt + 0.48, 0.52, 0.45, r() < 0.6 ? COLOURS.glass : COLOURS.glassDark);
        windows.push([dx - 0.26, mt + 0.48, 0.52, 0.45, false]);
        rect(ctx, dx - 0.02, mt + 0.48, 0.04, 0.45, trimColour);
      }
    } else if (roofStyle === 'gable') {
      // A steep pointed gable over the middle, its trim boards, a round
      // attic window (lit at night like the others).
      const gt = top - corniceH - extra, gb = top - corniceH + 0.04, gl = w * 0.18, gr = w * 0.82;
      ctx.fillStyle = shade(brick, -0.06);
      ctx.beginPath(); ctx.moveTo(gl, gb); ctx.lineTo(w / 2, gt); ctx.lineTo(gr, gb); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = trimColour; ctx.lineWidth = 0.1; ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(gl - 0.1, gb + 0.02); ctx.lineTo(w / 2, gt - 0.06); ctx.lineTo(gr + 0.1, gb + 0.02); ctx.stroke();
      const cx = w / 2, cy = gt + (gb - gt) * 0.6, rr = 0.26;
      ctx.fillStyle = trimColour; ctx.beginPath(); ctx.arc(cx, cy, rr + 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r() < 0.6 ? COLOURS.glass : COLOURS.glassDark; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
      rect(ctx, cx - 0.02, cy - rr, 0.04, rr * 2, trimColour); rect(ctx, cx - rr, cy - 0.02, rr * 2, 0.04, trimColour);
      windows.push([cx - rr * 0.8, cy - rr * 0.8, rr * 1.6, rr * 1.6, false]);
    } else if (roofStyle === 'parapet') {
      const pt = top - corniceH - extra;
      ctx.fillStyle = shade(brick, -0.08);
      ctx.beginPath(); ctx.moveTo(0, top - corniceH + 0.02); ctx.lineTo(0, pt + 0.3); ctx.lineTo(w * 0.3, pt + 0.3); ctx.lineTo(w * 0.3, pt); ctx.lineTo(w * 0.7, pt); ctx.lineTo(w * 0.7, pt + 0.3); ctx.lineTo(w, pt + 0.3); ctx.lineTo(w, top - corniceH + 0.02); ctx.closePath(); ctx.fill();
      rect(ctx, w * 0.34, pt + 0.1, w * 0.32, 0.26, trimColour); // name plate
      rect(ctx, w * 0.4, pt + 0.21, w * 0.2, 0.03, 'rgba(60, 45, 35, .45)');
      rect(ctx, -0.04, pt - 0.04, w * 0.3 + 0.04, 0.08, shade(brick, -0.4)); rect(ctx, w * 0.7, pt + 0.26, w * 0.3 + 0.04, 0.08, shade(brick, -0.4));
      rect(ctx, w * 0.3 - 0.04, pt - 0.06, w * 0.4 + 0.08, 0.08, shade(brick, -0.4));
    }
    if (roofStyle === 'brackets') {
      const cy = top - corniceH;
      const wood = ['#5c4a3a', '#3f6b5b', '#2f4f6e', '#6e3b30'][Math.floor(r() * 4)];
      rect(ctx, -0.15, cy, w + 0.3, 0.2, wood);
      rect(ctx, -0.1, cy + 0.2, w + 0.2, 0.18, shade(wood, 0.15));
      for (let x = 0.1; x < w - 0.1; x += 0.55) {
        ctx.fillStyle = wood;
        ctx.beginPath(); ctx.moveTo(x, cy + 0.2); ctx.lineTo(x + 0.2, cy + 0.2); ctx.lineTo(x + 0.16, cy + 0.55); ctx.quadraticCurveTo(x + 0.08, cy + 0.62, x + 0.04, cy + 0.5); ctx.closePath(); ctx.fill();
      }
      rect(ctx, -0.1, cy + 0.38, w + 0.2, 0.05, shade(wood, -0.2));
    } else {
      rect(ctx, -0.1, top - corniceH, w + 0.2, corniceH, shade(brick, -0.45));
      for (let x = 0.15; x < w - 0.1; x += 0.36) rect(ctx, x, top - 0.16, 0.18, 0.16, shade(brick, -0.25));
      rect(ctx, -0.1, top - corniceH, w + 0.2, 0.06, 'rgba(255, 250, 235, .12)');
    }
    // A bay window up the middle bay: a lighter projecting column.
    const bayW = w / 3;
    if (bay) {
      rect(ctx, bayW + 0.08, top + 0.15, bayW - 0.16, (floors - 1) * floorH - 0.1, trimColour);
      rect(ctx, bayW + 0.08, top + 0.15, 0.12, (floors - 1) * floorH - 0.1, 'rgba(0, 0, 0, .08)');
    }
    // Windows and doors on every floor.
    for (let f = 0; f < floors; f++) {
      const y = top + f * floorH + 0.35;
      for (let b = 0; b < 3; b++) {
        if (shop && f === floors - 1) continue; // the shop front is drawn below
        const isDoor = f === floors - 1 && b === (stairsLeft ? 0 : 2);
        const upperDoor = f === floors - 2 && b === (stairsLeft ? 0 : 2);
        const inBay = bay && b === 1 && f < floors - 1;
        const x = b * bayW + bayW * (inBay ? 0.18 : 0.28);
        const ww = bayW * (inBay ? 0.64 : 0.44), wh = isDoor || upperDoor ? floorH - 0.35 : floorH * 0.55;
        // Stone lintel, then the opening (lit or dark).
        rect(ctx, x - 0.08, y - 0.14, ww + 0.16, 0.14, trimColour);
        const lit = r() < 0.5;
        ctx.fillStyle = isDoor || upperDoor ? door : lit ? COLOURS.glass : COLOURS.glassDark;
        if (arched && !isDoor && !upperDoor && !inBay) {
          ctx.beginPath();
          ctx.moveTo(x, y + wh);
          ctx.lineTo(x, y + ww / 2);
          ctx.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0);
          ctx.lineTo(x + ww, y + wh);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(x, y, ww, wh);
        }
        if (isDoor || upperDoor) {
          rect(ctx, x + 0.06, y + 0.06, ww - 0.12, 0.22, COLOURS.glass); // transom
          rect(ctx, x + ww - 0.12, y + wh * 0.55, 0.05, 0.05, '#d9c27e'); // knob
        } else {
          windows.push([x, y, ww, wh, arched && !inBay]);
          // Window bars, cut so the light shows through; the sill.
          rect(ctx, x + ww / 2 - 0.03, y + 0.05, 0.06, wh - 0.05, COLOURS.cream);
          rect(ctx, x, y + wh * 0.45, ww, 0.05, COLOURS.cream);
          if (inBay) { rect(ctx, x + ww * 0.22, y + 0.05, 0.04, wh - 0.05, COLOURS.cream); rect(ctx, x + ww * 0.74, y + 0.05, 0.04, wh - 0.05, COLOURS.cream); }
          rect(ctx, x - 0.06, y + wh, ww + 0.12, 0.07, trimColour);
          // A flower box under some windows.
          if (flowers && f < floors - 1 && r() < 0.6) {
            rect(ctx, x, y + wh + 0.07, ww, 0.14, '#7a5a3a');
            for (let k = 0; k < 6; k++) {
              ctx.fillStyle = ['#c0392f', '#e0b33c', '#d97a9a', '#f1e6c8', '#6f8b4f'][Math.floor(r() * 5)];
              ctx.beginPath(); ctx.arc(x + 0.06 + (k / 5) * (ww - 0.12), y + wh + 0.04, 0.06, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
      // Balcony slab and railing on the upper floors.
      if (f < floors - 1) {
        const by = top + (f + 1) * floorH;
        rect(ctx, 0.05, by - 0.06, w - 0.1, 0.12, COLOURS.iron);
        rect(ctx, 0.05, by - 0.75, w - 0.1, 0.06, railing);
        for (let x = 0.1; x < w - 0.1; x += 0.18) rect(ctx, x, by - 0.75, 0.035, 0.7, railing);
        if (railing !== COLOURS.iron) rect(ctx, 0.05, by - 0.4, w - 0.1, 0.03, railing);
      }
    }
    // The corner turret (Dec 18): a round greystone tower up the side the
    // stairs leave free, from the first balcony to over the cornice, under a
    // slate cone with a finial. The windows it covers are taken out of the
    // night lights.
    if (roofStyle === 'turret') {
      const tw = Math.min(1.7, bayW * 0.95), tx = stairsLeft ? w - tw - 0.06 : 0.06;
      const tTop = top - corniceH - 0.15, tBottom = top + Math.max(1, floors - 1) * floorH - 0.05;
      const stone = '#b5ab96';
      rect(ctx, tx, tTop, tw, tBottom - tTop, stone);
      rect(ctx, tx + tw * 0.68, tTop, tw * 0.32, tBottom - tTop, 'rgba(50, 40, 30, .12)'); // round: its far side in shade
      rect(ctx, tx + tw * 0.08, tTop, tw * 0.14, tBottom - tTop, 'rgba(255, 250, 235, .14)');
      ctx.fillStyle = 'rgba(60, 55, 45, .12)';
      for (let y = tTop + 0.3; y < tBottom; y += 0.46) ctx.fillRect(tx, y, tw, 0.02);
      ctx.fillStyle = shade(stone, -0.18); // corbel under it
      ctx.beginPath(); ctx.moveTo(tx, tBottom); ctx.lineTo(tx + tw, tBottom); ctx.lineTo(tx + tw / 2, tBottom + 0.45); ctx.closePath(); ctx.fill();
      rect(ctx, tx - 0.06, tTop - 0.1, tw + 0.12, 0.14, shade(stone, -0.25));
      ctx.fillStyle = '#5d6168';
      const tip = tTop - 0.1 - extra - 0.35;
      ctx.beginPath(); ctx.moveTo(tx - 0.12, tTop - 0.08); ctx.lineTo(tx + tw / 2, tip); ctx.lineTo(tx + tw + 0.12, tTop - 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, .1)'; ctx.beginPath(); ctx.moveTo(tx + tw / 2, tip); ctx.lineTo(tx - 0.12, tTop - 0.08); ctx.lineTo(tx + tw / 2, tTop - 0.08); ctx.closePath(); ctx.fill();
      rect(ctx, tx + tw / 2 - 0.03, tip - 0.35, 0.06, 0.38, COLOURS.iron);
      ctx.fillStyle = COLOURS.iron; ctx.beginPath(); ctx.arc(tx + tw / 2, tip - 0.36, 0.06, 0, Math.PI * 2); ctx.fill();
      for (let i = windows.length - 1; i >= 0; i--) {
        const [x, y, ww] = windows[i];
        if (x + ww > tx && x < tx + tw && y < tBottom) windows.splice(i, 1);
      }
      // Its own tall windows, one a floor.
      for (let f = 0; f < floors - 1; f++) {
        const y = top + f * floorH + 0.35, ww = tw * 0.42, wx = tx + tw * 0.24, wh = floorH * 0.55;
        rect(ctx, wx - 0.06, y - 0.12, ww + 0.12, 0.12, '#e4dccb');
        rect(ctx, wx, y, ww, wh, r() < 0.5 ? COLOURS.glass : COLOURS.glassDark);
        rect(ctx, wx + ww / 2 - 0.025, y + 0.05, 0.05, wh - 0.05, COLOURS.cream);
        windows.push([wx, y, ww, wh, false]);
      }
    }
    // The shop on the ground floor (Dec 14: signs of several kinds). Every
    // shop has its window and door; the sign is a painted board over a
    // scalloped awning, a hanging sign on an iron bracket, a neon script
    // (it glows in the evening), the name on a flat awning's valance, or
    // gold letters on the glass.
    if (shop) {
      const y = top + (floors - 1) * floorH;
      const awning = SHOP_AWNINGS[shop] ?? AWNINGS[Math.floor(r() * AWNINGS.length)];
      const text = (str, x, yy, size, font, colour, align = 'center') => {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
        ctx.font = font.replace('{s}', `${size * PX}px`);
        ctx.fillText(str, x * PX, yy * PX);
        ctx.restore();
      };
      const SCRIPT = "italic 500 {s} 'Atlas Water Italic', Georgia, serif", SERIF = "{s} 'IM Fell English', Georgia, serif", SANS = "bold {s} Helvetica, Arial, sans-serif";
      let wy; // top of the shop window
      if (signStyle === 'board') {
        const signY = y + 0.12;
        rect(ctx, 0.25, signY, w - 0.5, 0.42, shade(brick, -0.5));
        rect(ctx, 0.3, signY + 0.04, w - 0.6, 0.02, 'rgba(241, 230, 200, .35)');
        text(shop, w / 2, signY + 0.23, 0.3, SCRIPT, '#f1e6c8');
        const ay = signY + 0.5;
        for (let x = 0.2, k = 0; x < w - 0.2; x += 0.42, k++) {
          ctx.fillStyle = k % 2 ? COLOURS.cream : awning;
          ctx.beginPath(); ctx.moveTo(x, ay); ctx.lineTo(x + 0.42, ay); ctx.lineTo(x + 0.46, ay + 0.42); ctx.arc(x + 0.25, ay + 0.42, 0.21, 0, Math.PI); ctx.closePath(); ctx.fill();
        }
        wy = ay + 0.62;
      } else if (signStyle === 'blade') {
        // an iron bracket off the wall, the painted sign hanging from it
        rect(ctx, 0.2, y + 0.18, w - 0.4, 0.1, shade(brick, -0.3));
        const bx = stairsLeft ? w - 0.25 : 1.85; // on the side the stairs leave free
        rect(ctx, bx - 0.04, y + 0.05, 0.06, 0.45, COLOURS.iron);
        ctx.strokeStyle = COLOURS.iron; ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(bx, y + 0.12); ctx.lineTo(bx - 1.6, y + 0.12); ctx.moveTo(bx, y + 0.45); ctx.quadraticCurveTo(bx - 0.6, y + 0.42, bx - 1.3, y + 0.13); ctx.stroke();
        ctx.beginPath(); ctx.arc(bx - 0.42, y + 0.27, 0.09, 0, Math.PI * 2); ctx.stroke(); // a curl
        ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(bx - 1.5, y + 0.12); ctx.lineTo(bx - 1.5, y + 0.26); ctx.moveTo(bx - 0.3, y + 0.12); ctx.lineTo(bx - 0.3, y + 0.26); ctx.stroke();
        const sw = 1.6, sx = bx - 1.7, sy = y + 0.26;
        ctx.fillStyle = awning; ctx.beginPath(); ctx.roundRect(sx, sy, sw, 0.72, 0.12); ctx.fill();
        ctx.fillStyle = '#f3ead2'; ctx.beginPath(); ctx.roundRect(sx + 0.07, sy + 0.07, sw - 0.14, 0.58, 0.08); ctx.fill();
        ctx.strokeStyle = awning; ctx.lineWidth = 0.015; ctx.beginPath(); ctx.roundRect(sx + 0.12, sy + 0.12, sw - 0.24, 0.48, 0.05); ctx.stroke();
        text(shop, sx + sw / 2, sy + 0.37, Math.min(0.27, 2.6 / Math.max(7, shop.length) * 0.42), SERIF, '#3b3127');
        rect(ctx, 0.3, y + 0.95, w - 0.6, 0.08, awning); // a thin painted band over the window
        wy = y + 1.1;
      } else if (signStyle === 'neon') {
        const signY = y + 0.1, colour = ['#ff7aa8', '#5fe0d0', '#ffd35a'][Math.floor(r() * 3)];
        rect(ctx, 0.35, signY, w - 0.7, 0.58, '#2b2724');
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = `italic 500 ${0.36 * PX}px 'Atlas Water Italic', Georgia, serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = colour; ctx.globalAlpha = 0.35; ctx.lineWidth = 0.08 * PX; ctx.strokeText(shop, (w / 2) * PX, (signY + 0.3) * PX);
        ctx.globalAlpha = 1; ctx.fillStyle = colour; ctx.fillText(shop, (w / 2) * PX, (signY + 0.3) * PX);
        ctx.restore();
        neon.push([0.35, signY, w - 0.7, 0.58, shop, colour]);
        rect(ctx, 0.25, signY + 0.66, w - 0.5, 0.06, COLOURS.iron);
        wy = signY + 0.82;
      } else if (signStyle === 'valance') {
        const ay = y + 0.2;
        ctx.fillStyle = awning;
        ctx.beginPath(); ctx.moveTo(0.15, ay + 0.55); ctx.lineTo(0.45, ay); ctx.lineTo(w - 0.45, ay); ctx.lineTo(w - 0.15, ay + 0.55); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, .12)'; for (let x = 0.5; x < w - 0.5; x += 0.5) ctx.fillRect(x, ay + 0.02, 0.22, 0.5);
        rect(ctx, 0.15, ay + 0.55, w - 0.3, 0.32, shade(awning, -0.12));
        text(shop.toUpperCase(), w / 2, ay + 0.72, 0.19, SANS, '#f6efdc');
        wy = ay + 1.0;
      } else { // 'glass': gold leaf on the window, a plain wooden fascia above
        rect(ctx, 0.25, y + 0.15, w - 0.5, 0.28, '#4a3a2c');
        rect(ctx, 0.25, y + 0.43, w - 0.5, 0.06, '#c9a24a');
        wy = y + 0.6;
      }
      const wh = h - base - wy - 0.05;
      windows.push([0.35, wy, w * 0.55, wh, false]);
      rect(ctx, 0.3, wy - 0.05, w * 0.55 + 0.1, wh + 0.05, shade(brick, -0.35)); // the frame
      rect(ctx, 0.35, wy, w * 0.55, wh, signStyle === 'glass' ? '#4f4034' : COLOURS.glass); // gold leaf reads on a dark window
      if (signStyle === 'glass') rect(ctx, 0.35, wy + wh * 0.55, w * 0.55, wh * 0.45, '#8a6e4e'); // the lit shelves inside
      // goods on display
      for (let x = 0.45; x < 0.35 + w * 0.55 - 0.2; x += 0.22) rect(ctx, x, wy + wh - 0.3 - r() * 0.15, 0.14, 0.3, ['#b5853a', '#8e3b2f', '#6f8b84', '#d9c27e'][Math.floor(r() * 4)]);
      if (signStyle === 'glass') {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = `600 ${0.3 * PX}px 'IM Fell English', Georgia, serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#e0bd5c'; ctx.strokeStyle = '#7a5a22'; ctx.lineWidth = 0.025 * PX;
        const gx = (0.35 + w * 0.275) * PX, gy = (wy + 0.4) * PX;
        ctx.strokeText(shop, gx, gy); ctx.fillText(shop, gx, gy);
        ctx.restore();
        rect(ctx, 0.5, wy + 0.62, w * 0.55 - 0.3, 0.02, '#c9a24a');
      } else rect(ctx, 0.35 + w * 0.275 - 0.03, wy, 0.06, wh, COLOURS.cream);
      rect(ctx, w * 0.68, wy - 0.1, w * 0.2, wh + 0.1, DOORS[Math.floor(r() * DOORS.length)]);
      rect(ctx, w * 0.7, wy, w * 0.16, wh * 0.45, COLOURS.glass);
      rect(ctx, w * 0.68 + w * 0.16, wy + wh * 0.6, 0.04, 0.04, '#d9c27e');
    }
    // The outside staircase: from the first balcony down to the sidewalk.
    if (floors >= 2) {
      const landing = top + (floors - 1) * floorH;
      const foot = h - 0.02;
      const x0 = stairsLeft ? 0.1 : w - 0.1;
      const dir = stairsLeft ? 1 : -1;
      const run = Math.min(w * 0.42, 2.4);
      ctx.fillStyle = COLOURS.iron;
      const steps = 9;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const sx = x0 + dir * run * (1 - (1 - t) ** 1.6);
        const sy = landing + (foot - landing) * t;
        ctx.fillRect(Math.min(sx, sx + dir * 0.42), sy, 0.42, 0.07);
      }
      // Stringer and railing (curved, as the stairs of Plateau and Verdun).
      ctx.strokeStyle = COLOURS.iron;
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.07;
      for (const lift of [0, -0.75]) {
        ctx.beginPath();
        for (let s = 0; s <= 20; s++) {
          const t = s / 20;
          const sx = x0 + dir * (run * (1 - (1 - t) ** 1.6) + 0.42);
          const sy = landing + (foot - landing) * t + lift;
          if (s) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.lineWidth = 0.035;
      for (let s = 1; s < 20; s += 2) {
        const t = s / 20;
        const sx = x0 + dir * (run * (1 - (1 - t) ** 1.6) + 0.42);
        const sy = landing + (foot - landing) * t;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 0.75); ctx.stroke();
      }
    }
  }, { res });
  // roof: height of the roof line above the bottom (for snow at the end):
  // on the cornice under a gable or a turret's cone.
  const flatTop = roofStyle === 'gable' || roofStyle === 'turret' ? top - corniceH : top - corniceH - extra;
  return { ...art, floors, floorH, base, top, stairsLeft, shop, windows, neon, roof: h - flatTop };
}

// Trees along the sidewalk (Dec 14: several kinds, in autumn): sugar
// maples in red and orange, birches with their white bark and yellow
// leaves, a dark spruce, a tall poplar in gold, a round linden. Each canopy
// is three sheets of paper: a shaded one behind, the leaves, and a lit
// sheet on the sunny side, with a few leaves cut out.
export const TREE_KINDS = ['maple', 'maple', 'birch', 'spruce', 'poplar', 'linden'];
function canopy(ctx, r, cx, cy, rx, ry, n, colour, light) {
  const blobs = [];
  for (let b = 0; b < n; b++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    blobs.push([cx + Math.cos(a) * d * rx * 0.62, cy + Math.sin(a) * d * ry * 0.62, Math.min(rx, ry) * (0.42 + r() * 0.22)]);
  }
  // Dec 15: keep the whole crown on its sheet. The blobs could reach past
  // the sheet's edge (up to 1.26 × rx from the centre), and the part outside
  // was cut off in a straight line, so some trees had flat sides or a flat
  // top. Now the crown is drawn in a little toward its centre when it would
  // not fit.
  const m = ctx.getTransform();
  const sheetW = ctx.canvas.width / m.a, sheetH = ctx.canvas.height / m.d, pad = 0.04;
  let k = 1;
  for (const [x, y, rr] of blobs) {
    const reach = rr + 0.1; // with the shaded sheet behind
    if (x + reach > sheetW - pad) k = Math.min(k, (sheetW - pad - cx) / (x - cx + reach));
    if (x - reach < pad) k = Math.min(k, (cx - pad) / (cx - x + reach));
    if (y - reach < pad) k = Math.min(k, (cy - pad) / (cy - y + reach));
  }
  if (k < 1) for (const blob of blobs) { blob[0] = cx + (blob[0] - cx) * k; blob[1] = cy + (blob[1] - cy) * k; blob[2] *= k; }
  const fill = (dx, dy, grow, style) => {
    ctx.fillStyle = style; ctx.beginPath();
    for (const [x, y, rr] of blobs) { ctx.moveTo(x + dx + rr + grow, y + dy); ctx.arc(x + dx, y + dy, rr + grow, 0, Math.PI * 2); }
    ctx.fill();
  };
  fill(-0.06, 0.08, 0, shade(colour, -0.28)); // the shaded sheet behind
  fill(0, 0, 0, colour);
  ctx.save();
  ctx.beginPath(); for (const [x, y, rr] of blobs) { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, Math.PI * 2); } ctx.clip();
  fill(0.1, -0.12, -0.12, light ?? shade(colour, 0.16)); // lit towards the sun
  ctx.restore();
}
export function tree(seed, height = 4.2, kind = null) {
  const r = seeded(seed);
  kind ??= TREE_KINDS[Math.floor(r() * TREE_KINDS.length)];
  const w = height * (kind === 'poplar' ? 0.5 : kind === 'spruce' ? 0.6 : 0.74);
  return piece(w, height, (ctx) => {
    const cx = w / 2;
    // Trunk.
    if (kind === 'birch') {
      ctx.fillStyle = '#eee8dc';
      ctx.beginPath(); ctx.moveTo(cx - 0.09, height); ctx.lineTo(cx - 0.05, height * 0.3); ctx.lineTo(cx + 0.05, height * 0.3); ctx.lineTo(cx + 0.09, height); ctx.fill();
      ctx.strokeStyle = '#eee8dc'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, height * 0.55); ctx.lineTo(cx + 0.35, height * 0.35); ctx.moveTo(cx, height * 0.45); ctx.lineTo(cx - 0.3, height * 0.28); ctx.stroke();
      ctx.fillStyle = '#2d2a26';
      for (let y = height * 0.35; y < height - 0.1; y += 0.22 + r() * 0.2) ctx.fillRect(cx - 0.07 + r() * 0.04, y, 0.06 + r() * 0.05, 0.03);
    } else {
      ctx.fillStyle = '#5b4a3a';
      const tw = kind === 'spruce' ? 0.1 : 0.12;
      ctx.beginPath(); ctx.moveTo(cx - tw, height); ctx.lineTo(cx - tw / 2, height * 0.45); ctx.lineTo(cx + tw / 2, height * 0.45); ctx.lineTo(cx + tw, height); ctx.fill();
      if (kind !== 'spruce' && kind !== 'poplar') {
        ctx.strokeStyle = '#5b4a3a'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, height * 0.6); ctx.lineTo(cx + 0.4, height * 0.42); ctx.moveTo(cx, height * 0.55); ctx.lineTo(cx - 0.38, height * 0.4); ctx.stroke();
      }
    }
    // Crown.
    if (kind === 'spruce') {
      const green = '#3f5a45';
      for (let k = 0; k < 6; k++) {
        const ty = height * 0.04 + k * height * 0.13, half = 0.25 + k * (w * 0.08);
        ctx.fillStyle = shade(green, -0.15);
        ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx + half + 0.06, ty + height * 0.24); ctx.lineTo(cx - half + 0.06, ty + height * 0.24); ctx.closePath(); ctx.fill();
        ctx.fillStyle = green;
        ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx + half, ty + height * 0.22); ctx.lineTo(cx - half, ty + height * 0.22); ctx.closePath(); ctx.fill();
        ctx.fillStyle = shade(green, 0.18);
        ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx + half, ty + height * 0.22); ctx.lineTo(cx + half * 0.35, ty + height * 0.2); ctx.closePath(); ctx.fill();
      }
    } else if (kind === 'poplar') {
      const gold = ['#d9a83a', '#c99a2e', '#e0b84a'][Math.floor(r() * 3)];
      canopy(ctx, r, cx, height * 0.42, w * 0.42, height * 0.38, 14, gold);
    } else if (kind === 'birch') {
      const yellow = ['#e0b33c', '#d8b84e', '#c9a43a'][Math.floor(r() * 3)];
      canopy(ctx, r, cx, height * 0.33, w * 0.48, height * 0.26, 11, yellow);
      // gaps where the branches show through
      cut(ctx, () => { for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * w * 0.8, height * (0.2 + r() * 0.3), 0.05 + r() * 0.05, 0, Math.PI * 2); ctx.fill(); } });
    } else if (kind === 'linden') {
      const olive = ['#a8a24a', '#b9a94a', '#8f9a5b'][Math.floor(r() * 3)];
      canopy(ctx, r, cx, height * 0.38, w * 0.48, height * 0.32, 12, olive);
    } else {
      const leaf = LEAVES[Math.floor(r() * LEAVES.length)];
      canopy(ctx, r, cx, height * 0.37, w * 0.5, height * 0.32, 10, leaf);
      cut(ctx, () => {
        for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(w * (0.2 + r() * 0.6), height * (0.16 + r() * 0.4), 0.05, 0.1, r() * 3, 0, Math.PI * 2); ctx.fill(); }
      });
    }
    // A few leaves falling (not on the evergreen).
    if (kind !== 'spruce') {
      ctx.fillStyle = kind === 'maple' ? LEAVES[Math.floor(r() * LEAVES.length)] : '#d9a83a';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(cx + (r() - 0.5) * w * 0.9, height * (0.7 + r() * 0.25), 0.06, 0.035, r() * 3, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}

export function lamp() {
  return piece(0.9, 4.2, (ctx) => {
    ctx.fillStyle = COLOURS.iron;
    ctx.fillRect(0.4, 0.9, 0.1, 3.3);
    ctx.fillRect(0.28, 4.0, 0.34, 0.2);
    ctx.beginPath(); ctx.moveTo(0.15, 0.9); ctx.lineTo(0.75, 0.9); ctx.lineTo(0.62, 0.3); ctx.lineTo(0.28, 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = COLOURS.glass;
    ctx.fillRect(0.34, 0.42, 0.22, 0.4);
    ctx.fillStyle = COLOURS.iron;
    ctx.beginPath(); ctx.arc(0.45, 0.28, 0.12, 0, Math.PI * 2); ctx.fill();
  });
}

// ------------------------------------------------------------ Landmarks

// Mont Royal, as a long soft hill (no cross: Dec 8, too many religious
// signs in the picture).
export function mountRoyal(width) {
  return piece(width, 6, (ctx) => {
    ctx.fillStyle = COLOURS.mountain;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    for (let x = 0; x <= width; x += 0.5) ctx.lineTo(x, 6 - (2.4 + 1.6 * Math.sin((x / width) * Math.PI) + 0.25 * Math.sin(x * 0.9)));
    ctx.lineTo(width, 6);
    ctx.fill();
  }, { res: 0.45 });
}

const LANDMARKS = {
  // Habitat 67: boxes stacked at angles.
  habitat(ctx) {
    const boxes = [[0, 3.2, 2.2], [1.6, 3.2, 2.2], [3.2, 3.2, 2.2], [0.8, 2.2, 2.0], [2.6, 2.2, 2.0], [1.4, 1.2, 2.2], [3.4, 1.2, 1.8], [2.2, 0.2, 2.0]];
    for (const [x, y, w] of boxes) {
      rect(ctx, x, y + 0.6, w, 1.0, COLOURS.mid);
      rect(ctx, x + 0.2, y + 0.9, w * 0.5, 0.35, COLOURS.glass);
    }
  },
  // The Biosphère: a dome of triangles.
  biosphere(ctx) {
    ctx.fillStyle = COLOURS.mid;
    ctx.beginPath(); ctx.arc(2.4, 2.6, 2.3, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(4.7, 4.6); ctx.lineTo(0.1, 4.6); ctx.fill();
    cut(ctx, () => {
      ctx.lineWidth = 0.07;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath(); ctx.moveTo(2.4 + i * 0.5, 0); ctx.lineTo(2.4 + i * 0.5 + 2.4, 4.6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2.4 + i * 0.5, 0); ctx.lineTo(2.4 + i * 0.5 - 2.4, 4.6); ctx.stroke();
      }
      for (let y = 0.6; y < 4.6; y += 0.62) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(5, y); ctx.stroke(); }
    });
  },
  // Tour de l'Horloge, at the Vieux-Port.
  clock(ctx) {
    ctx.fillStyle = COLOURS.mid;
    ctx.fillRect(0.9, 1.2, 1.2, 4.8);
    ctx.beginPath(); ctx.moveTo(0.8, 1.3); ctx.lineTo(1.5, 0); ctx.lineTo(2.2, 1.3); ctx.fill();
    ctx.fillRect(0.3, 5.2, 2.4, 0.8);
    ctx.fillStyle = COLOURS.cream;
    ctx.beginPath(); ctx.arc(1.5, 2.0, 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLOURS.mid;
    ctx.fillRect(1.47, 1.75, 0.06, 0.28); ctx.fillRect(1.5, 1.97, 0.22, 0.06);
  },
  // Pont Jacques-Cartier: the steel cantilever span over its stone piers,
  // the truss cut out in triangles.
  bridge(ctx) {
    ctx.fillStyle = COLOURS.far;
    const deck = 3.4, span = (x) => deck - 0.35 - 2.5 * Math.max(0, 1 - ((x - 7) / 4.6) ** 2);
    ctx.fillRect(0, deck, 14, 0.32);
    for (const x of [2.2, 11.4]) ctx.fillRect(x, deck, 0.55, 2.6);
    ctx.beginPath();
    ctx.moveTo(2.4, deck);
    for (let x = 2.4; x <= 11.6; x += 0.1) ctx.lineTo(x, span(x));
    ctx.lineTo(11.6, deck);
    ctx.closePath();
    ctx.fill();
    cut(ctx, () => {
      for (let x = 2.8; x < 11.2; x += 0.6) {
        const top = Math.min(span(x), span(x + 0.6)) + 0.18;
        if (deck - 0.12 - top < 0.25) continue;
        ctx.beginPath(); ctx.moveTo(x + 0.1, deck - 0.1); ctx.lineTo(x + 0.3, top); ctx.lineTo(x + 0.5, deck - 0.1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + 0.4, top); ctx.lineTo(x + 0.6 + 0.2, top); ctx.lineTo(x + 0.6, deck - 0.3); ctx.fill();
      }
    });
    // The two small towers at the top of the span.
    ctx.fillRect(6.55, span(6.6) - 0.8, 0.14, 0.85); ctx.fillRect(7.3, span(7.35) - 0.8, 0.14, 0.85);
  },
  // Stade olympique: the leaning tower over the bowl.
  stadium(ctx) {
    ctx.fillStyle = COLOURS.far;
    ctx.beginPath(); ctx.ellipse(3.6, 5.2, 3.4, 1.0, 0, Math.PI, 0); ctx.lineTo(7, 6); ctx.lineTo(0.2, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.8, 5.2); ctx.lineTo(1.6, 5.2); ctx.lineTo(3.2, 0.4); ctx.lineTo(2.7, 0.2); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 0.05; ctx.strokeStyle = COLOURS.far;
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(3.1, 0.5); ctx.quadraticCurveTo(4.5, 2 + k * 0.4, 1 + k, 4.4); ctx.stroke(); }
  },
  // Downtown: Place Ville Marie, 1000 de La Gauchetière with its copper
  // roof, the Tour de la Bourse and lower towers around them.
  skyline(ctx) {
    const towers = [[0.2, 3.4, 1.0], [1.3, 2.0, 1.2], [2.6, 0.9, 1.5], [4.3, 1.6, 1.1], [5.5, 0.4, 1.6], [7.3, 2.4, 1.0], [8.4, 1.4, 1.3], [9.9, 3.0, 1.0]];
    ctx.fillStyle = COLOURS.far;
    for (const [x, top, w] of towers) ctx.fillRect(x, top, w, 7 - top);
    // Place Ville Marie (x 2.6): the notch of its cross plan.
    ctx.fillStyle = shade(COLOURS.far, -0.1);
    ctx.fillRect(3.15, 0.9, 0.4, 6.1);
    // 1000 de La Gauchetière (x 5.5): the pointed copper roof.
    ctx.fillStyle = COLOURS.far;
    ctx.beginPath(); ctx.moveTo(5.5, 0.45); ctx.lineTo(6.3, 0.0); ctx.lineTo(7.1, 0.45); ctx.fill();
    // Rows of lit windows, cut thin.
    ctx.fillStyle = 'rgba(242, 222, 172, .55)';
    for (const [x, top, w] of towers) for (let y = top + 0.35; y < 6.6; y += 0.42) ctx.fillRect(x + 0.15, y, w - 0.3, 0.08);
  },
  // The grain silos of the Vieux-Port.
  silo(ctx) {
    ctx.fillStyle = '#c9bc9f'; // Dec 14: a little warmer than the grey, as the concrete in the sun
    for (let x = 0; x < 6.4; x += 0.8) { ctx.fillRect(x, 1.2, 0.72, 4.8); ctx.beginPath(); ctx.arc(x + 0.36, 1.2, 0.36, Math.PI, 0); ctx.fill(); }
    ctx.fillRect(6.4, 0.2, 1.6, 5.8);
  },
  // ---- Dec 14 (Liz's notes and reference photos): infrastructure of the
  // archipelago today. Muted colours, so they still read as far away.

  // Montréal-Est refinery: chimneys banded by their spiral stairs, two
  // distillation columns with domes, the long brick plant at their feet.
  // The smoke is drawn by the scene (REFINERY_SMOKE: the chimney tops).
  refinery(ctx) {
    const rust = '#9a7a5f', rustDark = '#78604d', steel = '#bdb6a7', stair = 'rgba(62, 52, 43, .75)';
    // Distillation columns, left.
    for (const [x, top, w] of [[0.4, 1.6, 0.8], [1.5, 2.5, 0.95]]) {
      rect(ctx, x, top, w, 5.6 - top, steel);
      ctx.fillStyle = steel; ctx.beginPath(); ctx.arc(x + w / 2, top, w / 2, Math.PI, 0); ctx.fill();
      ctx.fillStyle = shade(steel, -0.18); ctx.fillRect(x + w * 0.62, top, w * 0.38, 5.6 - top);
      for (let y = top + 0.7; y < 5.4; y += 0.9) rect(ctx, x - 0.12, y, w + 0.24, 0.06, COLOURS.iron);
      rect(ctx, x + w + 0.05, top + 0.2, 0.05, 5.4 - top, COLOURS.iron); // ladder
    }
    // Chimneys: [x, top, width].
    for (const [x, top, w] of REFINERY_CHIMNEYS) {
      const g = ctx.createLinearGradient(0, top, 0, 5.6);
      g.addColorStop(0, rust); g.addColorStop(1, rustDark);
      ctx.fillStyle = g; ctx.fillRect(x, top, w, 5.6 - top);
      rect(ctx, x, top, w, 0.45, '#c9c2b2'); // pale band at the top
      rect(ctx, x + w * 0.65, top + 0.45, w * 0.35, 5.15 - top, 'rgba(60, 45, 35, .18)');
      // The stair winding round it.
      ctx.save();
      ctx.beginPath(); ctx.rect(x, top + 0.45, w, 5.6 - top); ctx.clip();
      ctx.strokeStyle = stair; ctx.lineWidth = 0.06;
      for (let y = top + 0.5; y < 5.8; y += 0.85) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + 0.42); ctx.stroke(); }
      ctx.restore();
      rect(ctx, x - 0.1, top + 0.55, w + 0.2, 0.06, COLOURS.iron); // gallery
    }
    // Pipes and the plant.
    rect(ctx, 0.2, 4.7, 8.6, 0.12, '#8d8577');
    rect(ctx, 0.2, 5.0, 8.6, 0.08, '#8d8577');
    rect(ctx, 0, 5.6, 9, 1.4, '#a06b55');
    rect(ctx, 0, 5.5, 9, 0.12, '#80584a');
    for (let x = 0.3; x < 8.7; x += 0.55) rect(ctx, x, 5.95, 0.32, 0.38, 'rgba(242, 222, 172, .7)');
  },

  // The port of Montréal, container terminal: two ship-to-shore cranes over
  // stacks of containers.
  port(ctx) {
    const boxes = ['#a1624e', '#6f8b84', '#b59a62', '#5f7590', '#9c7c62', '#7d8f6c', '#b07a5c'];
    const r = seeded(29);
    rect(ctx, 0, 6.4, 11, 0.6, '#b3aa96');
    for (let row = 0; row < 3; row++) {
      for (let x = 0.2; x < 10.6; x += 0.95) {
        if (row === 2 && r() < 0.35) continue;
        rect(ctx, x, 6.4 - (row + 1) * 0.46, 0.9, 0.42, boxes[Math.floor(r() * boxes.length)]);
        rect(ctx, x + 0.1, 6.4 - (row + 1) * 0.46 + 0.08, 0.7, 0.03, 'rgba(255,255,255,.18)');
      }
    }
    const crane = '#5d7d99';
    ctx.strokeStyle = crane; ctx.fillStyle = crane; ctx.lineCap = 'round';
    for (const [x0, reachL, reachR] of [[1.7, 0.1, 5.0], [6.6, 4.9, 10.9]]) {
      const x1 = x0 + 1.7;
      ctx.fillRect(x0, 2.2, 0.2, 4.2); ctx.fillRect(x1, 2.2, 0.2, 4.2); // legs
      ctx.fillRect(x0 - 0.1, 3.9, x1 - x0 + 0.4, 0.16); // sill beam
      ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(x0 + 0.1, 2.3); ctx.lineTo(x1 + 0.1, 3.9); ctx.moveTo(x1 + 0.1, 2.3); ctx.lineTo(x0 + 0.1, 3.9); ctx.stroke();
      ctx.fillRect(reachL, 2.0, reachR - reachL, 0.24); // boom
      ctx.lineWidth = 0.06;
      const apex = [x0 + 0.95, 0.4];
      ctx.beginPath(); ctx.moveTo(x0 + 0.1, 2.0); ctx.lineTo(...apex); ctx.lineTo(x1 + 0.1, 2.0);
      ctx.moveTo(...apex); ctx.lineTo(reachL + 0.2, 2.0); ctx.moveTo(...apex); ctx.lineTo(reachR - 0.2, 2.0); ctx.stroke();
      rect(ctx, x0 + 1.1, 1.62, 0.9, 0.4, '#e8e2d2'); // machinery house
      const trolley = reachL + (reachR - reachL) * 0.25;
      rect(ctx, trolley, 2.24, 0.4, 0.16, COLOURS.iron);
      ctx.strokeStyle = COLOURS.iron; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.moveTo(trolley + 0.1, 2.4); ctx.lineTo(trolley + 0.1, 4.0); ctx.moveTo(trolley + 0.3, 2.4); ctx.lineTo(trolley + 0.3, 4.0); ctx.stroke();
      rect(ctx, trolley - 0.25, 4.0, 0.9, 0.42, boxes[(x0 | 0) % boxes.length]);
      ctx.strokeStyle = crane;
    }
  },

  // Rivière-des-Prairies generating station: the white spillway gates on
  // their arches, and the red-brick powerhouse, white water below.
  station(ctx) {
    // Spillway.
    rect(ctx, 0.2, 3.3, 7.4, 0.3, '#d9d6cc');
    for (let x = 0.2; x < 7.6; x += 0.62) rect(ctx, x, 3.6, 0.62, 0.95, '#cfcabd');
    rect(ctx, 0.2, 2.0, 7.2, 1.3, '#ebe8e0');
    rect(ctx, 0.2, 2.2, 7.2, 0.75, '#c3cfd2');
    for (let x = 0.2; x < 7.5; x += 0.58) rect(ctx, x, 1.8, 0.14, 1.5, '#b9b8b0');
    rect(ctx, 3.5, 1.45, 0.6, 0.45, '#ebe8e0');
    // Powerhouse.
    rect(ctx, 7.4, 1.15, 5.5, 0.22, '#c3a58f');
    rect(ctx, 7.5, 1.35, 5.3, 2.5, '#a5644c');
    for (let row = 0; row < 3; row++) for (let x = 7.75; x < 11.4; x += 0.42) rect(ctx, x, 1.6 + row * 0.7, 0.22, 0.34, row === 1 ? 'rgba(242, 222, 172, .75)' : COLOURS.glassDark);
    for (let x = 11.6; x < 12.7; x += 0.36) rect(ctx, x, 1.6, 0.2, 1.9, COLOURS.glassDark);
    rect(ctx, 7.4, 3.85, 5.5, 0.7, '#9d927f');
    // Arches over the water, cut through.
    cut(ctx, () => {
      for (let x = 0.51; x < 7.5; x += 0.62) { ctx.beginPath(); ctx.arc(x, 4.55, 0.24, Math.PI, 0); ctx.lineTo(x + 0.24, 4.6); ctx.lineTo(x - 0.24, 4.6); ctx.fill(); }
      for (let x = 7.8; x < 12.8; x += 0.62) { ctx.beginPath(); ctx.arc(x, 4.55, 0.22, Math.PI, 0); ctx.lineTo(x + 0.22, 4.6); ctx.lineTo(x - 0.22, 4.6); ctx.fill(); }
    });
    // White water.
    ctx.fillStyle = '#f3f1ea';
    const r = seeded(41);
    for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.ellipse(0.4 + r() * 8, 4.55 + r() * 0.35, 0.2 + r() * 0.35, 0.08 + r() * 0.08, 0, 0, Math.PI * 2); ctx.fill(); }
    rect(ctx, 0, 4.75, 13, 0.25, '#bcd0cc');
  },

  // The Seaway lift bridge (Liz's photo): two lattice towers joined at the
  // top, the sheaves on top, truss spans on each side. The lifting span is
  // its own piece (liftSpan), raised and lowered by the scene.
  liftBridge(ctx) {
    const steel = '#7d6858';
    ctx.strokeStyle = steel; ctx.fillStyle = steel; ctx.lineCap = 'square';
    // Piers and deck (open where the span lifts).
    for (const x of [0.15, 4.25, 10.25, 14.35]) rect(ctx, x, 5.15, 0.5, 1.85, '#b8b0a0');
    rect(ctx, 0, 5.0, LIFT.from, 0.15, steel);
    rect(ctx, LIFT.to, 5.0, 15 - LIFT.to, 0.15, steel);
    // Approach trusses, sloped at the ends.
    for (const [a, b] of [[0.2, 4.4], [10.6, 14.8]]) {
      const top = 3.6, slope = 0.7;
      ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.moveTo(a, 5.0); ctx.lineTo(a + slope, top); ctx.lineTo(b - slope, top); ctx.lineTo(b, 5.0); ctx.stroke();
      ctx.lineWidth = 0.05;
      const n = 6, step = (b - a - 2 * slope) / n;
      for (let i = 0; i <= n; i++) {
        const x = a + slope + i * step;
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, 5.0); ctx.stroke();
        if (i < n) { ctx.beginPath(); ctx.moveTo(x, i < n / 2 ? 5.0 : top); ctx.lineTo(x + step, i < n / 2 ? top : 5.0); ctx.stroke(); }
      }
    }
    // Towers.
    for (const x of [4.4, 9.6]) {
      ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.moveTo(x + 0.06, 0.6); ctx.lineTo(x + 0.06, 5.05); ctx.moveTo(x + 0.94, 0.6); ctx.lineTo(x + 0.94, 5.05); ctx.stroke();
      ctx.lineWidth = 0.045;
      for (let y = 0.6; y < 5.0; y += 0.62) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y + 0.62); ctx.moveTo(x + 1, y); ctx.lineTo(x, y + 0.62); ctx.moveTo(x, y); ctx.lineTo(x + 1, y); ctx.stroke();
      }
      // The sheave on top.
      ctx.beginPath(); ctx.arc(x + 0.5, 0.42, 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9bfae'; ctx.beginPath(); ctx.arc(x + 0.5, 0.42, 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = steel;
    }
    // The truss joining the towers at the top.
    ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(4.4, 0.62); ctx.lineTo(10.6, 0.62); ctx.moveTo(5.4, 1.15); ctx.lineTo(9.6, 1.15); ctx.stroke();
    ctx.lineWidth = 0.045;
    for (let x = 5.4; x < 9.6; x += 0.6) { ctx.beginPath(); ctx.moveTo(x, 1.15); ctx.lineTo(x + 0.3, 0.62); ctx.lineTo(x + 0.6, 1.15); ctx.stroke(); }
  },
};
const LANDMARK_SIZE = { habitat: [5.6, 4.8], biosphere: [4.8, 4.6], clock: [3, 6], bridge: [14, 6], stadium: [7, 6], skyline: [11, 7], silo: [8, 6],
  refinery: [9, 7], port: [11, 7], station: [13, 5], liftBridge: [15, 7] };
export const LANDMARK_NAMES = Object.keys(LANDMARKS);

// Far parish churches (Dec 18): Montréal's "hundred steeples", for the
// back of the street once every landmark has been shown (a landmark is
// shown once, however many sections there are). Not any one church: each
// seed gives its own nave, roof, tower(s) and spire, in the far colours.
export const CHURCH_SIZE = [6, 7.2];
export function church(seed) {
  const r = seeded(seed);
  const [W, H] = CHURCH_SIZE;
  const kind = ['spire', 'twin', 'dome', 'spire'][Math.floor(r() * 4)];
  const stone = ['#c3b9a3', '#bdb29b', '#c8bea8'][Math.floor(r() * 3)];
  const roof = ['#a7a9a6', '#9aa7a0', '#b4a58c'][Math.floor(r() * 3)]; // tin, weathered copper, slate
  return piece(W, H, (ctx) => {
    const ground = H;
    const naveL = kind === 'twin' ? 1.0 : 1.9, naveR = W - 0.3, naveTop = 4.3 + r() * 0.5;
    // The nave and its pitched roof.
    rect(ctx, naveL, naveTop, naveR - naveL, ground - naveTop, stone);
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(naveL - 0.1, naveTop); ctx.lineTo((naveL + naveR) / 2, naveTop - 1.1); ctx.lineTo(naveR + 0.1, naveTop); ctx.closePath(); ctx.fill();
    // Tall windows down the nave, faint.
    for (let x = naveL + 0.5; x < naveR - 0.4; x += 0.7) {
      ctx.fillStyle = 'rgba(80, 70, 58, .28)';
      ctx.beginPath(); ctx.moveTo(x, ground - 0.5); ctx.lineTo(x, naveTop + 0.75); ctx.arc(x + 0.14, naveTop + 0.75, 0.14, Math.PI, 0); ctx.lineTo(x + 0.28, ground - 0.5); ctx.fill();
    }
    const tower = (x, w, top, spire) => {
      rect(ctx, x, top, w, ground - top, shade(stone, -0.04));
      rect(ctx, x + w - w * 0.28, top, w * 0.28, ground - top, 'rgba(60, 50, 40, .08)'); // its shaded side
      // Belfry: a louvred arch, then a cornice.
      ctx.fillStyle = 'rgba(70, 60, 50, .4)';
      ctx.beginPath(); ctx.moveTo(x + w * 0.3, top + 1.0); ctx.lineTo(x + w * 0.3, top + 0.55); ctx.arc(x + w / 2, top + 0.55, w * 0.2, Math.PI, 0); ctx.lineTo(x + w * 0.7, top + 1.0); ctx.fill();
      rect(ctx, x - 0.08, top - 0.12, w + 0.16, 0.14, shade(stone, -0.12));
      ctx.fillStyle = roof;
      if (spire === 'dome') {
        ctx.beginPath(); ctx.ellipse(x + w / 2, top - 0.12, w * 0.5, w * 0.6, 0, Math.PI, 0); ctx.fill();
        rect(ctx, x + w / 2 - 0.08, top - 0.12 - w * 0.6 - 0.45, 0.16, 0.45, roof);
      } else {
        const tip = top - 0.12 - (spire === 'tall' ? 2.4 : 1.3);
        ctx.beginPath(); ctx.moveTo(x - 0.05, top - 0.12); ctx.lineTo(x + w / 2, tip); ctx.lineTo(x + w + 0.05, top - 0.12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, .12)'; // the lit face of the spire
        ctx.beginPath(); ctx.moveTo(x + w / 2, tip); ctx.lineTo(x + w / 2, top - 0.12); ctx.lineTo(x - 0.05, top - 0.12); ctx.closePath(); ctx.fill();
      }
      // The cross.
      ctx.fillStyle = COLOURS.iron;
      const ct = spire === 'dome' ? top - 0.12 - w * 0.6 - 0.75 : top - 0.12 - (spire === 'tall' ? 2.4 : 1.3) - 0.35;
      ctx.fillRect(x + w / 2 - 0.025, ct, 0.05, 0.38); ctx.fillRect(x + w / 2 - 0.13, ct + 0.1, 0.26, 0.05);
    };
    if (kind === 'twin') { tower(0.15, 1.15, 2.6, 'short'); tower(W - 1.6, 1.15, 2.6, 'short'); }
    else if (kind === 'dome') tower(0.3, 1.5, 3.4, 'dome');
    else tower(0.35, 1.35, 2.9 + r() * 0.4, 'tall');
  }, { res: 0.75 });
}
export function landmark(name) {
  const [w, h] = LANDMARK_SIZE[name];
  return piece(w, h, LANDMARKS[name], { res: 0.75 });
}

// ------------------------------------------------------------ Credits pieces

const NAME_FONT = "'IM Fell English', Georgia, serif";
const ROLE_FONT = "'Atlas Water Italic', Georgia, serif";

function measure(text, font) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = font;
  return ctx.measureText(text).width;
}

// A paper card hung on the line with a wooden clothes-peg: name and role.
// The names hung on the lines (Dec 14: in several kinds of paper, so the
// lines read as everyone's own): a plain card, a kraft luggage tag on its
// string, a postcard with its stamp and postmark, a torn notebook page in
// handwriting, a scrap of an old chart. Each hangs from a peg, wooden or
// painted. style: 0-4; seed picks the paper's tint and the peg.
export const CARD_STYLES = ['card', 'tag', 'postcard', 'notebook', 'chart'];
const CARD_TINTS = ['#f7f2e6', '#f4e8d2', '#e9eef0', '#f4e6e2', '#eaf0e1'];
const PEGS = [COLOURS.wood, COLOURS.wood, '#b5483a', '#3f6f8f', '#4f7a5f', '#d9b04a'];
export function card(name, role, style = 0, seed = 1) {
  const kind = CARD_STYLES[style % CARD_STYLES.length];
  const r = seeded(seed);
  const tint = CARD_TINTS[Math.floor(r() * CARD_TINTS.length)];
  const peg = PEGS[Math.floor(r() * PEGS.length)];
  const hand = kind === 'notebook';
  const nameFont = hand ? `italic 500 {s} ${ROLE_FONT}` : `{s} ${NAME_FONT}`;
  const nameSize = hand ? 0.56 : 0.48;
  const nameW = measure(name, nameFont.replace('{s}', `${nameSize * 100}px`)) / 100;
  const roleW = role ? measure(role, `italic 500 32px ${ROLE_FONT}`) / 100 : 0;
  const pad = kind === 'tag' ? 1.0 : kind === 'postcard' ? 1.25 : 0.6;
  const w = Math.max(1.8, nameW, roleW) + pad;
  const h = (role ? 1.25 : 0.95) + (kind === 'postcard' ? 0.15 : 0);
  const top = 0.32, tilt = (r() - 0.5) * 0.03;
  const textX = kind === 'tag' ? (w + 0.5) / 2 : kind === 'postcard' ? (w - 0.6) / 2 + 0.05 : w / 2;
  const nameBase = top + (role ? 0.62 : 0.66) + (kind === 'postcard' ? 0.08 : 0);
  const art = piece(w, h + top, (ctx) => {
    const sheet = new Path2D();
    if (kind === 'tag') {
      sheet.moveTo(0.35, top); sheet.lineTo(w, top); sheet.lineTo(w, top + h); sheet.lineTo(0.35, top + h); sheet.lineTo(0, top + h - 0.3); sheet.lineTo(0, top + 0.3); sheet.closePath();
    } else if (kind === 'notebook') {
      sheet.moveTo(0, top + 0.06);
      for (let x = 0; x <= w + 0.001; x += 0.12) sheet.lineTo(x, top + (Math.round(x / 0.12) % 2 ? 0 : 0.08)); // torn along the holes
      sheet.lineTo(w, top + h); sheet.lineTo(0, top + h); sheet.closePath();
    } else sheet.rect(0, top, w, h);
    // a shadow sheet, the paper, then what is printed or written on it
    ctx.save(); ctx.translate(0.04, 0.05); ctx.fillStyle = 'rgba(70, 55, 35, .25)'; ctx.fill(sheet); ctx.restore();
    ctx.fillStyle = kind === 'tag' ? '#d8c096' : kind === 'chart' ? '#efe3c6' : tint;
    ctx.fill(sheet);
    ctx.save(); ctx.clip(sheet);
    if (kind === 'card') {
      ctx.strokeStyle = 'rgba(75, 67, 56, .35)'; ctx.lineWidth = 0.02; ctx.strokeRect(0.09, top + 0.09, w - 0.18, h - 0.18);
    } else if (kind === 'tag') {
      ctx.fillStyle = 'rgba(120, 90, 50, .12)'; for (let k = 0; k < 40; k++) ctx.fillRect(r() * w, top + r() * h, 0.08, 0.01); // kraft fibres
      ctx.fillStyle = '#c4a874'; ctx.beginPath(); ctx.arc(0.32, top + h / 2, 0.16, 0, Math.PI * 2); ctx.fill(); // the reinforced hole
    } else if (kind === 'postcard') {
      ctx.strokeStyle = 'rgba(75, 67, 56, .3)'; ctx.lineWidth = 0.018; ctx.strokeRect(0.07, top + 0.07, w - 0.14, h - 0.14);
      const sx = w - 0.62, sy = top + 0.12;
      ctx.fillStyle = '#fbf8f0'; ctx.fillRect(sx - 0.03, sy - 0.03, 0.5, 0.56);
      ctx.fillStyle = ['#b5483a', '#3f6f8f', '#4f7a5f'][Math.floor(r() * 3)]; ctx.fillRect(sx + 0.03, sy + 0.03, 0.38, 0.44);
      ctx.fillStyle = '#f3e3b0'; ctx.beginPath(); ctx.arc(sx + 0.22, sy + 0.22, 0.09, 0, Math.PI * 2); ctx.fill(); // a little sun on the stamp
      ctx.strokeStyle = 'rgba(60, 50, 40, .45)'; ctx.lineWidth = 0.014; // the postmark
      ctx.beginPath(); ctx.arc(sx - 0.05, sy + 0.32, 0.2, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = sx - 0.05; x < sx + 0.6; x += 0.04) ctx.lineTo(x, sy + 0.18 + k * 0.1 + Math.sin(x * 25) * 0.015); ctx.stroke(); }
    } else if (kind === 'notebook') {
      ctx.strokeStyle = 'rgba(80, 120, 170, .35)'; ctx.lineWidth = 0.012;
      for (let y = top + 0.32; y < top + h; y += 0.2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(190, 70, 60, .45)'; ctx.beginPath(); ctx.moveTo(0.28, top); ctx.lineTo(0.28, top + h); ctx.stroke();
    } else if (kind === 'chart') {
      ctx.strokeStyle = 'rgba(110, 92, 70, .22)'; ctx.lineWidth = 0.014;
      for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = 0; x <= w; x += 0.08) { const y = top + 0.15 + k * 0.22 + 0.05 * Math.sin(x * 2.3 + k * 1.7); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
      const cx = w - 0.3, cy = top + h - 0.3; // a tiny compass rose in the corner
      ctx.fillStyle = 'rgba(162, 89, 64, .55)';
      ctx.beginPath(); ctx.moveTo(cx, cy - 0.18); ctx.lineTo(cx + 0.05, cy); ctx.lineTo(cx, cy + 0.18); ctx.lineTo(cx - 0.05, cy); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 0.18, cy); ctx.lineTo(cx, cy + 0.05); ctx.lineTo(cx + 0.18, cy); ctx.lineTo(cx, cy - 0.05); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(110, 92, 70, .35)'; ctx.strokeRect(0.08, top + 0.08, w - 0.16, h - 0.16);
    }
    ctx.restore();
    // Text in pixels (fonts below 1px are not drawn reliably).
    const tx = kind === 'tag' ? (w + 0.5) / 2 : kind === 'postcard' ? (w - 0.6) / 2 + 0.05 : w / 2;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(tx * PX, (top + h / 2) * PX); ctx.rotate(tilt); ctx.translate(-tx * PX, -(top + h / 2) * PX);
    ctx.fillStyle = hand ? '#2f3a55' : COLOURS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = nameFont.replace('{s}', `${nameSize * PX}px`);
    ctx.fillText(name, tx * PX, (top + (role ? 0.62 : 0.66) + (kind === 'postcard' ? 0.08 : 0)) * PX);
    if (role) {
      ctx.fillStyle = hand ? '#4a5470' : '#6a5b49';
      ctx.font = `italic 500 ${0.32 * PX}px ${ROLE_FONT}`;
      ctx.fillText(role, tx * PX, (top + 1.0 + (kind === 'postcard' ? 0.1 : 0)) * PX);
    }
    ctx.restore();
    // The string of the tag, up to its peg.
    if (kind === 'tag') {
      ctx.strokeStyle = '#8a7350'; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.moveTo(0.32, top + h / 2); ctx.quadraticCurveTo(0.5, top - 0.05, w / 2 - 0.05, 0.3); ctx.stroke();
      ctx.fillStyle = '#f4ead4'; ctx.beginPath(); ctx.arc(0.32, top + h / 2, 0.07, 0, Math.PI * 2); ctx.fill();
    }
    // The peg.
    rect(ctx, w / 2 - 0.08, 0, 0.16, 0.5, peg);
    rect(ctx, w / 2 + 0.02, 0, 0.06, 0.5, shade(peg, -0.18));
    rect(ctx, w / 2 - 0.1, 0.2, 0.2, 0.05, '#8d8a82'); // its spring
  });
  // Where the name sits on the card (for the inked underline).
  return { ...art, nameW, textX, nameBase, hasRole: !!role };
}


// A paper flag with a swallowtail, for a name run up a flagpole above the
// roofs (Dec 16: the AI coding assistants, which as a card on the line was
// too big for the street). A red band at the hoist, a fine printed border,
// the name and its role smaller than on the cards. Drawn with the hoist at
// the left edge, which goes against the pole.
export function pennant(name, role) {
  const nameSize = 0.36, roleSize = 0.22;
  const nameW = measure(name, `${nameSize * 100}px ${NAME_FONT}`) / 100;
  const roleW = role ? measure(role, `italic 500 ${roleSize * 100}px ${ROLE_FONT}`) / 100 : 0;
  const band = 0.22, notch = 0.42;
  const w = Math.max(nameW, roleW) + band + notch + 0.55;
  const h = role ? 1.0 : 0.78;
  return piece(w, h, (ctx) => {
    const sheet = new Path2D();
    sheet.moveTo(0, 0); sheet.lineTo(w, 0); sheet.lineTo(w - notch, h / 2); sheet.lineTo(w, h); sheet.lineTo(0, h); sheet.closePath();
    ctx.fillStyle = '#f1e7cf'; ctx.fill(sheet);
    ctx.save(); ctx.clip(sheet);
    rect(ctx, 0, 0, band, h, '#a8473a');
    ctx.strokeStyle = 'rgba(75, 67, 56, .35)'; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(band + 0.07, 0.07); ctx.lineTo(w - 0.1, 0.07); ctx.lineTo(w - notch - 0.06, h / 2); ctx.lineTo(w - 0.1, h - 0.07); ctx.lineTo(band + 0.07, h - 0.07); ctx.closePath(); ctx.stroke();
    ctx.restore();
    // Text in pixels (fonts below 1px are not drawn reliably).
    const tx = band + (w - band - notch) / 2;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLOURS.ink;
    ctx.font = `${nameSize * PX}px ${NAME_FONT}`;
    ctx.fillText(name, tx * PX, (role ? 0.47 : 0.5) * PX);
    if (role) {
      ctx.fillStyle = '#6a5b49';
      ctx.font = `italic 500 ${roleSize * PX}px ${ROLE_FONT}`;
      ctx.fillText(role, tx * PX, 0.78 * PX);
    }
    ctx.restore();
  });
}
export function sign(numeral, label) {
  const textW = measure(label, `bold 40px Helvetica, Arial, sans-serif`) / 100;
  const w = Math.max(2.4, textW + 1.2);
  return piece(w, 4.6, (ctx) => {
    rect(ctx, w / 2 - 0.06, 0.9, 0.12, 3.7, COLOURS.iron);
    ctx.fillStyle = COLOURS.signBlue;
    ctx.beginPath(); ctx.roundRect(0, 0, w, 0.95, 0.1); ctx.fill();
    ctx.strokeStyle = '#f4f1e8'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.roundRect(0.07, 0.07, w - 0.14, 0.81, 0.07); ctx.stroke();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#f4f1e8';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${0.26 * PX}px Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(numeral, 0.22 * PX, 0.48 * PX);
    ctx.font = `bold ${0.4 * PX}px Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, (w / 2 + 0.2) * PX, 0.5 * PX);
    ctx.restore();
  });
}

// The paper boat from the side (as the little ships on old charts).
// The paper boat: folded from a page of the old atlas. Side view, origin at
// the waterline under the middle; three tones for the faces the light hits,
// crisp creases, and the chart still faintly printed on the paper.
const PAPER = { lit: '#f6efdd', mid: '#e8dec6', shade: '#d3c6a8', deep: '#c2b392', crease: 'rgba(92, 78, 60, .42)', edge: 'rgba(255, 253, 246, .85)' };
export function boat(chart = null) {
  const W = 3.9, H = 2.5, WL = 2.02; // sheet size; waterline from the top
  const art = piece(W, H, (ctx) => {
    ctx.translate(W / 2, WL);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
    // Hull: brim from peak to peak, the folded flanks, the keel.
    // Dec 15: the sail now reaches down behind the brim (it stopped 0.02
    // above it, leaving a thin gap), and every face is laid over a solid
    // underlay of the whole boat and drawn a hair larger than itself, so no
    // seam of the river shows between faces.
    const sail = { l: poly([[-0.78, -0.58], [0, -1.87], [0, -0.58]]), r: poly([[0, -1.87], [0.78, -0.58], [0, -0.58]]) };
    const hull = poly([[-1.78, -0.9], [-1.5, -0.62], [1.5, -0.62], [1.78, -0.9], [1.12, 0.3], [-1.12, 0.3]]);
    const flankL = poly([[-1.78, -0.9], [-1.5, -0.62], [-0.78, -0.62], [-1.12, 0.3]]);
    const flankR = poly([[1.78, -0.9], [1.5, -0.62], [0.78, -0.62], [1.12, 0.3]]);
    const brim = poly([[-1.5, -0.62], [1.5, -0.62], [1.42, -0.44], [-1.42, -0.44]]);
    const farSail = poly([[0, -1.87], [0.12, -1.62], [0.86, -0.58], [0.78, -0.58]]);
    const face = (path, colour) => { ctx.fillStyle = colour; ctx.strokeStyle = colour; ctx.lineWidth = 0.014; ctx.fill(path); ctx.stroke(path); };
    // The underlay: the whole boat in one piece.
    const whole = new Path2D(); [farSail, sail.l, sail.r, hull].forEach((p) => whole.addPath(p));
    ctx.fillStyle = PAPER.mid; ctx.fill(whole);
    // Faces, back to front, each lit a little unevenly, as folded paper is.
    const lean = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    face(farSail, PAPER.deep);
    face(sail.l, lean(-1.87, -0.6, '#f8f2e3', '#ece3cd'));
    face(sail.r, lean(-1.87, -0.6, '#d9ccb0', '#cbbd9e'));
    face(hull, PAPER.mid);
    face(flankL, lean(-0.9, 0.3, '#f6efdd', '#e9dfc8'));
    face(flankR, lean(-0.9, 0.3, '#d6c9ac', '#c8b998'));
    face(brim, PAPER.lit);
    // The atlas page it was folded from, still printed on it: the chart
    // itself (the same one that folds into it on the way in), or, without
    // it, a few contour lines; and the dotted route of the journey.
    const all = new Path2D(); [sail.l, sail.r, hull].forEach((p) => all.addPath(p));
    ctx.save();
    ctx.clip(all);
    if (chart) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.42; // printed, then faded by the river and the sun
      // Around the island of Montréal, as on the lower left of the sheet.
      const sw = chart.naturalWidth || chart.width, sh = chart.naturalHeight || chart.height;
      ctx.drawImage(chart, sw * 0.18, sh * 0.32, sw * 0.5, sh * 0.62, -2.0, -1.95, 4.0, 2.35);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = 'rgba(110, 92, 70, .2)'; ctx.lineWidth = 0.014;
      for (let k = 0; k < 7; k++) {
        ctx.beginPath();
        for (let x = -1.9; x <= 1.9; x += 0.05) {
          const y = -1.3 + k * 0.24 + 0.08 * Math.sin(x * 2.3 + k * 1.7) + 0.04 * Math.sin(x * 5.1 + k);
          if (x === -1.9) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(158, 70, 50, .45)'; ctx.lineWidth = 0.022; ctx.setLineDash([0.05, 0.06]);
    ctx.beginPath(); ctx.moveTo(-1.5, -0.1); ctx.bezierCurveTo(-0.8, -0.35, -0.1, 0.12, 0.6, -0.2); ctx.bezierCurveTo(0.9, -0.33, 1.2, -0.3, 1.45, -0.42); ctx.stroke();
    ctx.setLineDash([]);
    // The faces in shade stay darker over the print.
    ctx.fillStyle = 'rgba(92, 78, 60, .16)'; ctx.fill(sail.r); ctx.fill(flankR);
    ctx.fillStyle = 'rgba(255, 252, 242, .12)'; ctx.fill(sail.l); ctx.fill(flankL); ctx.fill(brim);
    // soft shade under the brim, and where the hull goes into the water
    const g = ctx.createLinearGradient(0, -0.44, 0, -0.25);
    g.addColorStop(0, 'rgba(92, 78, 60, .16)'); g.addColorStop(1, 'rgba(92, 78, 60, 0)');
    ctx.fillStyle = g; ctx.fillRect(-1.8, -0.44, 3.6, 0.2);
    const w = ctx.createLinearGradient(0, -0.1, 0, 0.3);
    w.addColorStop(0, 'rgba(70, 100, 100, 0)'); w.addColorStop(1, 'rgba(70, 100, 100, .35)');
    ctx.fillStyle = w; ctx.fillRect(-1.8, -0.1, 3.6, 0.4);
    ctx.restore();
    // Creases, then the bright cut edges catching the light.
    ctx.strokeStyle = PAPER.crease; ctx.lineWidth = 0.022;
    ctx.stroke(new Path2D('M0 -1.87 L0 -0.64 M-0.78 -0.62 L-1.12 0.3 M0.78 -0.62 L1.12 0.3 M-1.42 -0.44 L1.42 -0.44 M-1.5 -0.62 L1.5 -0.62'));
    // A soft shadow the sail casts on the brim.
    ctx.fillStyle = 'rgba(92, 78, 60, .1)'; ctx.fill(poly([[0, -0.62], [0.78, -0.62], [0.9, -0.5], [0.05, -0.5]]));
    // The bright cut edges, kept fine (Dec 15: they read as gaps when wide
    // and bright), then a thin ink edge round the whole boat, as the other
    // cut-outs have.
    ctx.strokeStyle = 'rgba(255, 253, 246, .55)'; ctx.lineWidth = 0.014;
    ctx.stroke(new Path2D('M-0.76 -0.62 L0 -1.84 M-1.74 -0.88 L-1.5 -0.64 M1.5 -0.64 L1.74 -0.88'));
    ctx.strokeStyle = 'rgba(75, 66, 54, .45)'; ctx.lineWidth = 0.018;
    ctx.stroke(poly([[-1.78, -0.9], [-1.5, -0.62], [-0.78, -0.62], [0, -1.87], [0.12, -1.62], [0.86, -0.62], [1.5, -0.62], [1.78, -0.9], [1.12, 0.3], [-1.12, 0.3]]));
  }, { grainy: true, res: 2.2 });
  return { ...art, waterline: H - WL, tip: 1.87 };
}

// Steven Gull standing, and flying with wings up or down (facing left).
// Steven Gull, a ring-billed gull in cut paper, seen from the side, facing
// left. Every pose is drawn on the same sheet with the feet at the bottom
// middle, so frames swap without the bird jumping.
//   stand   on the sail, wings folded
//   fold    just landed: wings half folded
//   land    braking: body tipped up, wings cupped forward, legs down
//   up / mid / down   flapping (mid is also the glide)
export const GULL_SIZE = { w: 2.5, h: 2.4 };
const G = {
  white: '#f9f5eb', belly: '#e9e2d2', grey: '#b6b4ab', greyDark: '#97948b', far: '#8c897f',
  black: '#2f2b27', bill: '#e8bd4c', spot: '#c4473a', legs: '#d89a80', eye: '#2b2622', ring: '#efcf62',
};
const WINGS = {
  up: { w: [-0.02, -0.82], t: [0.5, -1.32] },
  mid: { w: [-0.06, -0.42], t: [0.62, -0.58] },
  down: { w: [0.02, 0.4], t: [0.42, 0.86] },
  land: { w: [-0.32, -0.78], t: [-0.12, -1.3] },
  fold: { w: [0.2, -0.36], t: [0.78, -0.42] },
};

function gullWing(ctx, { w, t }, colour, far = false) {
  const [r1x, r1y, r2x, r2y] = far ? [-0.02, -0.12, 0.45, -0.1] : [-0.16, -0.06, 0.36, -0.02];
  const off = far ? [0.14, -0.06] : [0, 0];
  const W = [w[0] + off[0], w[1] + off[1]], T = [t[0] + off[0], t[1] + off[1]];
  const up = W[1] < 0 ? -1 : 1;
  const path = new Path2D();
  path.moveTo(r1x, r1y);
  path.quadraticCurveTo(r1x - 0.08, (r1y + W[1]) / 2 + 0.06 * up, W[0], W[1]);
  path.quadraticCurveTo((W[0] + T[0]) / 2, (W[1] + T[1]) / 2 + 0.1 * up, T[0], T[1]);
  // Trailing edge: a few soft feather scallops back to the body.
  const steps = 4;
  let px = T[0], py = T[1];
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    // Bowed back toward the tail, so the wing reads broad, not as a strip.
    const bow = Math.sin(k * Math.PI);
    const x = T[0] + (r2x - T[0]) * k + 0.24 * bow, y = T[1] + (r2y - T[1]) * k - 0.04 * up * bow;
    path.quadraticCurveTo((px + x) / 2 + 0.05, (py + y) / 2 - 0.05 * up, x, y);
    px = x; py = y;
  }
  path.closePath();
  ctx.fillStyle = colour;
  ctx.fill(path);
  // Black wingtip with white "mirrors", clipped to the wing.
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = G.black;
  ctx.beginPath(); ctx.arc(T[0], T[1], 0.36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = G.white;
  const mx = T[0] + (W[0] - T[0]) * 0.12, my = T[1] + (W[1] - T[1]) * 0.12;
  ctx.beginPath(); ctx.arc(mx, my, 0.045, 0, Math.PI * 2); ctx.fill();
  // A paler leading edge and a white trailing line, as layered paper.
  if (!far) {
    ctx.strokeStyle = 'rgba(249, 245, 235, .7)'; ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(r1x, r1y); ctx.quadraticCurveTo(r1x - 0.08, (r1y + W[1]) / 2 + 0.06 * up, W[0], W[1]); ctx.stroke();
    ctx.strokeStyle = shade(G.grey, -0.12); ctx.lineWidth = 0.02;
    for (const k of [0.35, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(r1x + (W[0] - r1x) * k, r1y + (W[1] - r1y) * k);
      ctx.lineTo(r2x + (T[0] - r2x) * k * 0.8, r2y + (T[1] - r2y) * k * 0.8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function gullHead(ctx, cx, cy, tilt = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.fillStyle = G.white;
  ctx.beginPath(); ctx.ellipse(0, 0, 0.24, 0.21, 0, 0, Math.PI * 2); ctx.fill();
  // Bill: yellow with a slight hook, the red spot near the tip.
  ctx.fillStyle = G.bill;
  ctx.beginPath();
  ctx.moveTo(-0.18, -0.06);
  ctx.lineTo(-0.5, -0.03);
  ctx.quadraticCurveTo(-0.55, -0.01, -0.52, 0.04);
  ctx.lineTo(-0.44, 0.05);
  ctx.lineTo(-0.18, 0.06);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.spot;
  ctx.beginPath(); ctx.arc(-0.43, 0.03, 0.022, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = shade(G.bill, -0.3); ctx.lineWidth = 0.012;
  ctx.beginPath(); ctx.moveTo(-0.2, 0.012); ctx.lineTo(-0.5, 0.012); ctx.stroke();
  // Eye: pale ring, dark iris, a fleck of light.
  ctx.fillStyle = G.ring; ctx.beginPath(); ctx.arc(-0.07, -0.05, 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = G.eye; ctx.beginPath(); ctx.arc(-0.07, -0.05, 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-0.08, -0.06, 0.009, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function gullLegs(ctx, spread = 0, dangle = false) {
  ctx.strokeStyle = G.legs; ctx.lineWidth = 0.05; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const legs = dangle ? [[-0.02, 0.2, -0.16 - spread, 0.86], [0.16, 0.2, 0.08 + spread, 0.9]] : [[-0.06, 0.4, -0.1, 0.93], [0.12, 0.4, 0.15, 0.93]];
  for (const [x0, y0, x1, y1] of legs) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = G.legs;
    ctx.beginPath(); ctx.moveTo(x1 + 0.03, y1 - 0.02); ctx.lineTo(x1 - 0.17, y1 + 0.02); ctx.lineTo(x1 + 0.03, y1 + 0.03); ctx.closePath(); ctx.fill();
  }
}

function gullStanding(ctx, wing) {
  gullLegs(ctx);
  // Tail, then the long black primaries crossing over it.
  ctx.fillStyle = G.white;
  ctx.beginPath(); ctx.moveTo(0.5, 0.02); ctx.lineTo(0.98, -0.02); ctx.lineTo(0.98, 0.1); ctx.lineTo(0.58, 0.28); ctx.closePath(); ctx.fill();
  if (!wing) {
    ctx.fillStyle = G.black;
    ctx.beginPath(); ctx.moveTo(0.45, -0.02); ctx.bezierCurveTo(0.8, -0.05, 1.05, -0.02, 1.2, 0.06); ctx.bezierCurveTo(1.0, 0.13, 0.75, 0.16, 0.5, 0.15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.white;
    ctx.beginPath(); ctx.arc(1.05, 0.05, 0.03, 0, Math.PI * 2); ctx.arc(0.92, 0.075, 0.026, 0, Math.PI * 2); ctx.fill();
  } else gullWing(ctx, wing, G.far, true);
  // Body, with a soft belly shade.
  const body = new Path2D('M-0.55 -0.2 C-0.68 0.15 -0.36 0.48 0.05 0.47 C0.4 0.46 0.62 0.3 0.75 0.1 L0.42 -0.16 C0.1 -0.31 -0.3 -0.31 -0.55 -0.2 Z');
  ctx.fillStyle = G.white; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = G.belly; ctx.beginPath(); ctx.ellipse(0.05, 0.52, 0.62, 0.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Neck up to the head.
  ctx.fillStyle = G.white;
  ctx.fill(new Path2D('M-0.8 -0.46 C-0.82 -0.16 -0.62 0.0 -0.45 0.05 L-0.2 -0.2 C-0.3 -0.35 -0.36 -0.55 -0.42 -0.62 Z'));
  if (!wing) {
    // Folded wing: grey mantle with a white trailing edge and feather lines.
    const mantle = new Path2D('M-0.36 -0.18 C-0.1 -0.33 0.36 -0.28 0.7 -0.05 C0.84 0.04 0.9 0.08 0.95 0.1 C0.6 0.21 0.2 0.25 -0.1 0.18 C-0.3 0.13 -0.43 -0.02 -0.36 -0.18 Z');
    ctx.fillStyle = G.grey; ctx.fill(mantle);
    ctx.save(); ctx.clip(mantle);
    ctx.strokeStyle = G.greyDark; ctx.lineWidth = 0.02;
    for (const [a, b, c, d] of [[-0.2, 0.0, 0.5, 0.06], [-0.05, 0.1, 0.7, 0.1], [0.0, -0.15, 0.6, -0.04]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b + 0.06, c, d); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = G.white; ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(-0.12, 0.18); ctx.bezierCurveTo(0.2, 0.25, 0.6, 0.2, 0.92, 0.1); ctx.stroke();
  } else gullWing(ctx, wing, G.grey);
  gullHead(ctx, -0.6, -0.52);
}

function gullFlying(ctx, wing, { tipUp = 0, dangle = false } = {}) {
  ctx.save();
  ctx.rotate(tipUp);
  gullWing(ctx, wing, G.far, true);
  // Tail, fanned a little.
  ctx.fillStyle = G.white;
  ctx.beginPath(); ctx.moveTo(0.5, -0.08); ctx.lineTo(1.02, dangle ? 0.02 : -0.1); ctx.quadraticCurveTo(1.08, 0.04, 1.0, dangle ? 0.24 : 0.1); ctx.lineTo(0.5, 0.1); ctx.closePath(); ctx.fill();
  const body = new Path2D('M-0.6 -0.12 C-0.5 -0.25 0.3 -0.22 0.6 -0.08 L0.62 0.1 C0.3 0.22 -0.4 0.2 -0.6 0.05 Z');
  ctx.fillStyle = G.white; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = G.belly; ctx.beginPath(); ctx.ellipse(0, 0.24, 0.7, 0.13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
  if (dangle) gullLegs(ctx, 0.04, true);
  else {
    ctx.fillStyle = G.legs;
    ctx.beginPath(); ctx.ellipse(0.46, 0.08, 0.12, 0.03, -0.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.rotate(tipUp);
  gullWing(ctx, wing, G.grey);
  gullHead(ctx, -0.72, -0.12, -tipUp * 0.4);
  ctx.restore();
}

export function gull(pose) {
  return piece(GULL_SIZE.w, GULL_SIZE.h, (ctx) => {
    // Body centre; the feet touch the bottom middle of the sheet.
    ctx.translate(GULL_SIZE.w / 2, GULL_SIZE.h - 0.95);
    if (pose === 'stand') gullStanding(ctx, null);
    else if (pose === 'fold') gullStanding(ctx, WINGS.fold);
    else if (pose === 'land') gullFlying(ctx, WINGS.land, { tipUp: 0.42, dangle: true });
    else gullFlying(ctx, WINGS[pose]);
  }, { grainy: false, res: 1.4 });
}

// A long strip of paper river, its top edge rolling in waves with sharp
// crests and wide troughs (a trochoid, like real water), a pale crest line,
// a darker fold just under it, glints on the surface, foam on the crests.
// Whole waves across the strip, so it repeats without a seam.
export function waves(width, { colour, top = shade(colour, 0.08), seed = 1, height = 1.6, amp = 0.2, length = 2, glints = 0, foam = 0, streaks = 0 } = {}) {
  const r = seeded(seed);
  const count = Math.max(1, Math.round(width / length));
  const second = count * 3, phase = r() * 6;
  const N = 900;
  const edge = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2 * count;
    const x = ((t - 0.55 * Math.sin(t)) / (Math.PI * 2 * count)) * width;
    const y = amp * (1 - Math.cos(t)) * 0.5 + amp * 0.18 * (1 - Math.cos((i / N) * Math.PI * 2 * second + phase)) * 0.5 + amp * 0.12;
    edge.push([x, y]);
  }
  return piece(width, height, (ctx) => {
    const body = new Path2D();
    body.moveTo(0, height);
    for (const [x, y] of edge) body.lineTo(x, y);
    body.lineTo(width, height);
    body.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, top); g.addColorStop(0.55, colour); g.addColorStop(1, colour);
    ctx.fillStyle = g;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    const line = (dy, style, lw) => {
      ctx.strokeStyle = style; ctx.lineWidth = lw;
      ctx.beginPath();
      edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy)));
      ctx.stroke();
    };
    line(0.03, 'rgba(250, 248, 238, .75)', 0.05); // pale crest
    line(0.13, 'rgba(40, 70, 72, .12)', 0.07); // the fold under it
    // Glints: short light dashes drifting on the surface.
    ctx.fillStyle = 'rgba(250, 248, 238, .5)';
    for (let k = 0; k < glints; k++) {
      const x = r() * width, y = amp * 1.3 + 0.12 + r() * (height * 0.55 - amp);
      const len = 0.12 + r() * 0.4;
      ctx.globalAlpha = 0.35 + r() * 0.5;
      ctx.fillRect(x, y, len, 0.03);
      if (r() < 0.4) ctx.fillRect(x + len + 0.06, y, len * 0.35, 0.03);
    }
    // Long reflections (near the quay): the city's light on the water.
    ctx.fillStyle = 'rgba(250, 248, 238, .35)';
    for (let k = 0; k < streaks; k++) {
      ctx.globalAlpha = 0.3 + r() * 0.5;
      ctx.fillRect(r() * width, amp * 1.4 + r() * (height * 0.5), 0.6 + r() * 1.8, 0.035);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Foam: little curls of white paper riding some crests.
    ctx.fillStyle = 'rgba(250, 248, 238, .95)';
    for (let c = 0; c < count; c++) {
      if (r() > foam) continue;
      const i = Math.round((c / count) * N);
      const [x, y] = edge[i];
      const s = 0.6 + r() * 0.5;
      ctx.beginPath();
      ctx.moveTo(x - 0.28 * s, y + 0.07 * s);
      ctx.quadraticCurveTo(x - 0.05 * s, y - 0.1 * s, x + 0.22 * s, y - 0.02 * s);
      ctx.quadraticCurveTo(x + 0.3 * s, y + 0.06 * s, x + 0.16 * s, y + 0.08 * s);
      ctx.quadraticCurveTo(x + 0.1 * s, y + 0.01 * s, x - 0.02 * s, y + 0.04 * s);
      ctx.quadraticCurveTo(x - 0.15 * s, y + 0.06 * s, x - 0.28 * s, y + 0.07 * s);
      ctx.fill();
    }
  }, { grainy: true });
}

// The sky, a single soft gradient with a pale sun.
// sun: false (Dec 18) leaves the painted sun out: the sun is its own piece
// now (sunDisc), moving across the sky as the day goes on.
export function sky({ sun = true } = {}) {
  return piece(16, 9, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 9);
    g.addColorStop(0, '#e2dccb');
    g.addColorStop(0.6, '#efe9d8');
    g.addColorStop(1, '#f3e6cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 9);
    if (sun) {
      ctx.fillStyle = 'rgba(244, 220, 170, .55)';
      ctx.beginPath(); ctx.arc(11.5, 3.2, 0.9, 0, Math.PI * 2); ctx.fill();
    }
  }, { grainy: true, res: 0.3 });
}

// ---- The daylight (Dec 18): pieces for the light of the street.

// The sun: a pale paper disc with a soft edge (Dec 18, second try).
export function sunDisc() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(248, 228, 186, 1)'); g.addColorStop(0.7, 'rgba(248, 228, 186, 1)');
  g.addColorStop(0.8, 'rgba(248, 228, 186, .35)'); g.addColorStop(1, 'rgba(248, 228, 186, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

// A shaft of light: brightest at the top, fading down and to its edges.
export function lightShaft() {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const v = Math.pow(1 - y / 256, 1.4);
    const g = ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255, 236, 196, 0)'); g.addColorStop(0.5, `rgba(255, 236, 196, ${v})`); g.addColorStop(1, 'rgba(255, 236, 196, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, y, 64, 1);
  }
  return canvas;
}

// The sun's sparkles on the river: short bright strokes, spread evenly so
// the strip repeats along the water without a seam.
export function sunGlitter(width, seed = 57) {
  const r = seeded(seed);
  return piece(width, 1.6, (ctx) => {
    for (let k = 0; k < width * 2.2; k++) {
      const x = r() * width, y = 0.08 + r() * 1.4, len = 0.06 + r() * 0.28;
      ctx.fillStyle = `rgba(255, ${238 + Math.floor(r() * 17)}, ${210 + Math.floor(r() * 35)}, ${0.35 + r() * 0.6})`;
      ctx.fillRect(Math.min(width - len, x), y, len, 0.025 + r() * 0.03);
    }
  }, { grainy: false, res: 0.6 });
}

// The same tree with gaps between its leaves, for its shadow only: the
// sun comes through, so the shade it casts on the houses is dappled.
export function dappled(treeArt, seed) {
  const r = seeded(seed);
  const canvas = document.createElement('canvas');
  canvas.width = treeArt.canvas.width; canvas.height = treeArt.canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(treeArt.canvas, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  const W = canvas.width, H = canvas.height;
  for (let k = 0; k < 70; k++) {
    const x = r() * W, y = r() * H * 0.7, rad = (0.025 + r() * 0.05) * W;
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.6 + r() * 0.5), r() * 3, 0, Math.PI * 2); ctx.fill();
  }
  return { canvas, w: treeArt.w, h: treeArt.h };
}

// La Grande Roue at the Vieux-Port: the wheel (turned by the scene) and its
// legs, drawn apart.
export function wheelRim() {
  return piece(6, 6, (ctx) => {
    ctx.translate(3, 3);
    ctx.strokeStyle = COLOURS.mid;
    ctx.lineWidth = 0.14;
    ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 2.6, Math.sin(a) * 2.6); ctx.stroke();
      ctx.fillStyle = k % 3 ? COLOURS.mid : '#a7745a';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 2.75, Math.sin(a) * 2.75, 0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = COLOURS.mid;
    ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, Math.PI * 2); ctx.fill();
  }, { res: 0.8 });
}
export function wheelBase() {
  return piece(4, 4.4, (ctx) => {
    ctx.fillStyle = COLOURS.mid;
    ctx.beginPath(); ctx.moveTo(2, 0.2); ctx.lineTo(0.4, 4.4); ctx.lineTo(0.75, 4.4); ctx.lineTo(2, 0.9); ctx.lineTo(3.25, 4.4); ctx.lineTo(3.6, 4.4); ctx.closePath(); ctx.fill();
    ctx.fillRect(0.2, 4.1, 3.6, 0.3);
  }, { res: 0.8 });
}

// A cargo ship going up the St. Lawrence: dark hull, white bridge, containers.
export function ship() {
  return piece(13, 3.4, (ctx) => {
    ctx.fillStyle = '#5d4c46';
    ctx.beginPath(); ctx.moveTo(0, 2.0); ctx.lineTo(13, 2.0); ctx.lineTo(12.2, 3.4); ctx.lineTo(0.9, 3.4); ctx.closePath(); ctx.fill();
    rect(ctx, 0.3, 2.0, 12.5, 0.18, '#8e3b2f');
    const boxes = ['#8e3b2f', '#3f6b5b', '#b5853a', '#2f4f6e', '#a9573f', '#6f8b84'];
    for (let x = 4.2, k = 0; x < 12.2; x += 0.95, k++) {
      rect(ctx, x, 1.3, 0.9, 0.7, boxes[k % boxes.length]);
      if (k % 2) rect(ctx, x, 0.6, 0.9, 0.7, boxes[(k + 2) % boxes.length]);
    }
    rect(ctx, 0.8, 0.2, 2.4, 1.8, '#ede6d4');
    for (let x = 1.0; x < 3.0; x += 0.45) rect(ctx, x, 0.5, 0.25, 0.2, COLOURS.glassDark);
    rect(ctx, 1.6, -0.0, 0.5, 0.25, '#ede6d4');
    rect(ctx, 2.5, 0.0, 0.3, 0.6, '#5d4c46');
  });
}

// A soft white dot, for falling snow.
export function snowflake() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
}

// ------------------------------------------------------------ Dec 14 additions

// Refinery chimneys [x, top, width] (units on the refinery sheet); the
// scene sends smoke up from their tops.
export const REFINERY_CHIMNEYS = [[3.0, 0.9, 0.42], [4.1, 0.3, 0.48], [5.25, 1.2, 0.4], [6.4, 0.5, 0.46], [7.7, 1.0, 0.42]];
// The Seaway bridge: where the lifting span sits on the bridge sheet.
export const LIFT = { from: 5.4, to: 9.6, deckBottom: 5.15, height: 0.9, rise: 3.0 };

// The lifting span: a short truss girder with its deck.
export function liftSpan() {
  const w = LIFT.to - LIFT.from, h = LIFT.height;
  return piece(w, h, (ctx) => {
    const steel = '#7d6858';
    ctx.strokeStyle = steel; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(0.05, 0.08); ctx.lineTo(w - 0.05, 0.08); ctx.stroke();
    rect(ctx, 0, h - 0.2, w, 0.2, steel);
    ctx.lineWidth = 0.05;
    for (let x = 0.05; x < w - 0.1; x += 0.52) { ctx.beginPath(); ctx.moveTo(x, h - 0.2); ctx.lineTo(x + 0.26, 0.08); ctx.lineTo(x + 0.52, h - 0.2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0.05, 0.08); ctx.lineTo(0.05, h); ctx.moveTo(w - 0.05, 0.08); ctx.lineTo(w - 0.05, h); ctx.stroke();
  }, { res: 0.75 });
}

// A puff of smoke or steam: soft cream paper.
export function puff(seed) {
  const r = seeded(seed);
  return piece(2, 1.6, (ctx) => {
    ctx.fillStyle = '#f5f1e7';
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(0.5 + r() * 1.0, 0.6 + r() * 0.5, 0.3 + r() * 0.25, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(214, 205, 186, .55)';
    ctx.beginPath(); ctx.ellipse(1.0, 1.25, 0.7, 0.16, 0, 0, Math.PI * 2); ctx.fill();
  }, { res: 0.35 });
}

// A paper cloud (Dec 14, rounder): a cumulus built from round bumps, a
// row along the bottom and a smaller row stacked on top, the valleys
// between them filled so the outline stays round. Three sheets of paper:
// a shaded one under it, the cloud itself, and a lit one towards the sun
// (upper right in the sky), with a bright cut edge along the top.
// flat: a long low stratocumulus instead (for the far layer).
export function cloud(seed, { flat = false } = {}) {
  const r = seeded(seed);
  const n = flat ? 6 + Math.floor(r() * 3) : 4 + Math.floor(r() * 3);
  const bumps = [];
  let x = 0.9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const rr = flat ? 0.38 + r() * 0.25 : 0.5 + Math.sin(t * Math.PI) * (0.5 + r() * 0.3);
    bumps.push([x + rr * 0.55, rr, 0]);
    x += rr * (flat ? 1.1 : 0.95) + r() * 0.15;
  }
  const w = x + 0.9, h = flat ? 1.8 : 3.6, base = h - 0.4;
  // The stacked top row: one or two bumps over the middle.
  if (!flat) {
    const mid = bumps[Math.floor(n / 2)];
    const tops = r() < 0.5 ? 1 : 2;
    for (let k = 0; k < tops; k++) {
      const tr = mid[1] * (0.62 + r() * 0.18);
      bumps.push([mid[0] + (k - (tops - 1) / 2) * tr * 1.3 + (r() - 0.5) * 0.3, tr, mid[1] * 0.75]);
    }
  }
  const outline = (ctx, dx, dy, grow) => {
    ctx.beginPath();
    const circle = (cx, cy, cr) => { ctx.moveTo(cx + cr, cy); ctx.arc(cx, cy, cr, 0, Math.PI * 2); };
    for (const [bx, br, lift] of bumps) circle(bx + dx, base - br * 0.62 - lift + dy, br + grow);
    const row = bumps.filter((b) => !b[2]);
    for (let i = 1; i < row.length; i++) {
      const [ax, ar] = row[i - 1], [bx, br] = row[i];
      const mr = Math.min(ar, br) * 0.85;
      circle((ax + bx) / 2 + dx, base - mr * 0.55 + dy, mr + grow);
    }
    const [fx, fr] = row[0], [lx, lr] = row[row.length - 1];
    ctx.roundRect(fx - fr * 0.35 + dx - grow, base - 0.56 + dy - grow, lx + lr * 0.35 - (fx - fr * 0.35) + grow * 2, 0.56 + grow * 2, Math.max(0.01, 0.28 + grow));
  };
  return piece(w, h, (ctx) => {
    ctx.fillStyle = 'rgba(196, 182, 156, .75)'; outline(ctx, -0.08, 0.14, 0); ctx.fill('nonzero'); // shaded sheet, below and away from the sun
    ctx.fillStyle = '#f4eee0'; outline(ctx, 0, 0, 0); ctx.fill('nonzero');
    ctx.save();
    outline(ctx, 0, 0, 0); ctx.clip('nonzero');
    ctx.fillStyle = '#fcfaf3'; outline(ctx, 0.1, -0.1, -0.16); ctx.fill('nonzero'); // lit sheet, towards the sun
    const g = ctx.createLinearGradient(0, base - 0.6, 0, base);
    g.addColorStop(0, 'rgba(214, 200, 172, 0)'); g.addColorStop(1, 'rgba(214, 200, 172, .45)');
    ctx.fillStyle = g; ctx.fillRect(0, base - 0.6, w, 0.62); // the underside in shade
    ctx.restore();
    // Bright cut edge along the top: the outline minus itself moved down a
    // hair, drawn on a sheet of its own (so no inner arcs show).
    const rim = document.createElement('canvas');
    rim.width = ctx.canvas.width; rim.height = ctx.canvas.height;
    const rc = rim.getContext('2d');
    rc.setTransform(ctx.getTransform());
    rc.fillStyle = 'rgba(255, 255, 250, .85)'; outline(rc, 0, 0, 0); rc.fill('nonzero');
    rc.globalCompositeOperation = 'destination-out';
    outline(rc, -0.02, 0.06, 0); rc.fill('nonzero');
    rc.fillRect(0, base - 0.45, w, 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(rim, 0, 0); ctx.restore();
  }, { res: 0.5 });
}

// Two map turtles sunning on a log, the small one on the big one's back
// (Liz's photo; Turtle Island). Drawn in parts so the scene can move them:
// the log, each body (shell, legs, tail) and each head on its neck. The
// head sits just behind its body, so when it slides back it goes in under
// the rim of the shell, as a turtle's does.
const T = {
  shell: '#6f5f3a', shellMid: '#837146', shellLight: '#9c8a57', seam: 'rgba(48, 38, 22, .6)', map: 'rgba(222, 202, 128, .75)',
  keel: '#2f2a1f', rim: '#d8c07a', rimDark: '#b49c5c', skin: '#3b3c30', skinLight: '#4c4d3e', stripe: '#d7c35f',
  claw: '#d9cfb4', eye: '#e3c25a',
};
// Body sheet: the shell spans x 0.35-2.25, the plastron at y 1.0; the neck
// comes out at TURTLE_NECK.
export const TURTLE_BODY = { w: 2.7, h: 1.25 };
export const TURTLE_NECK = { x: 0.52, y: 0.76 };
export const TURTLE_HEAD = { w: 1.15, h: 0.62, x: 1.02, y: 0.36 }; // x, y: where the neck joins (on the head sheet)
function leg(ctx, x, y, dx, dy, w, colour, claws = true) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w / 2 + dx * 0.4, y + dy * 0.6, x + dx - w * 0.38, y + dy);
  ctx.lineTo(x + dx + w * 0.42, y + dy);
  ctx.quadraticCurveTo(x + w / 2 + dx * 0.3, y + dy * 0.5, x + w / 2, y);
  ctx.closePath(); ctx.fill();
  if (claws) {
    ctx.fillStyle = T.claw;
    for (const k of [-0.3, 0, 0.3]) {
      const cx = x + dx + k * w * 0.8;
      ctx.beginPath(); ctx.moveTo(cx - 0.03, y + dy - 0.01); ctx.lineTo(cx - 0.07, y + dy + 0.06); ctx.lineTo(cx + 0.02, y + dy); ctx.fill();
    }
  }
}
export function turtleBody() {
  const { w, h } = TURTLE_BODY;
  return piece(w, h, (ctx) => {
    const x0 = 0.35, x1 = 2.25, base = 1.0, top = 0.3;
    // Far legs, in shade.
    leg(ctx, 0.75, 0.92, -0.12, 0.2, 0.22, shade(T.skin, -0.25), false);
    leg(ctx, 1.95, 0.92, 0.1, 0.19, 0.24, shade(T.skin, -0.25), false);
    // Tail.
    ctx.fillStyle = T.skin;
    ctx.beginPath(); ctx.moveTo(2.15, 0.84); ctx.quadraticCurveTo(2.45, 0.9, 2.6, 1.03); ctx.quadraticCurveTo(2.4, 1.0, 2.15, 0.98); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = T.stripe; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(2.2, 0.9); ctx.quadraticCurveTo(2.42, 0.94, 2.55, 1.01); ctx.stroke();
    // Plastron and bridge: the pale underside showing under the shell.
    ctx.fillStyle = T.rimDark;
    ctx.beginPath(); ctx.moveTo(x0 + 0.1, 0.84); ctx.quadraticCurveTo((x0 + x1) / 2, base + 0.1, x1 - 0.08, 0.86); ctx.lineTo(x1 - 0.12, 0.8); ctx.lineTo(x0 + 0.14, 0.78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = T.rim;
    ctx.beginPath(); ctx.moveTo(x0 + 0.12, 0.82); ctx.quadraticCurveTo((x0 + x1) / 2, base + 0.04, x1 - 0.1, 0.84); ctx.lineTo(x1 - 0.12, 0.78); ctx.lineTo(x0 + 0.14, 0.76); ctx.closePath(); ctx.fill();
    // Carapace outline: a low dome, the rear edge serrated.
    const shell = new Path2D();
    shell.moveTo(x0, 0.8);
    shell.bezierCurveTo(x0 + 0.02, 0.45, 0.75, top, 1.25, top);
    shell.bezierCurveTo(1.75, top, 2.12, 0.42, x1, 0.7);
    // serrations along the back
    const teeth = [[2.27, 0.74], [2.2, 0.77], [2.24, 0.8], [2.14, 0.82]];
    for (const [tx, ty] of teeth) shell.lineTo(tx, ty);
    shell.lineTo(x0 + 0.05, 0.84);
    shell.closePath();
    ctx.fillStyle = T.shell; ctx.fill(shell);
    ctx.save(); ctx.clip(shell);
    // Paper layers: lighter towards the top, catching the sun.
    ctx.fillStyle = T.shellMid; ctx.beginPath(); ctx.ellipse(1.2, 0.36, 0.9, 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = T.shellLight; ctx.beginPath(); ctx.ellipse(1.05, 0.31, 0.55, 0.12, -0.05, 0, Math.PI * 2); ctx.fill();
    // Marginal scutes along the rim.
    ctx.fillStyle = shade(T.shell, -0.12);
    ctx.beginPath(); ctx.moveTo(x0, 0.7); ctx.bezierCurveTo(0.9, 0.66, 1.7, 0.66, x1 + 0.05, 0.64); ctx.lineTo(x1 + 0.1, 0.9); ctx.lineTo(x0, 0.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = T.seam; ctx.lineWidth = 0.02;
    for (let x = x0 + 0.17; x < x1; x += 0.19) { ctx.beginPath(); ctx.moveTo(x, 0.68); ctx.lineTo(x + 0.015, 0.84); ctx.stroke(); }
    // Costal and vertebral scutes: seams, then the yellow "map" contours
    // inside each, that give the turtle its name.
    const costal = [[0.42, 0.95], [0.95, 1.5], [1.5, 2.0], [2.0, 2.3]];
    ctx.strokeStyle = T.seam; ctx.lineWidth = 0.024;
    ctx.beginPath(); ctx.moveTo(x0 + 0.05, 0.66); ctx.bezierCurveTo(0.9, 0.5, 1.7, 0.5, x1, 0.6); ctx.stroke();
    for (const [a] of costal.slice(1)) { ctx.beginPath(); ctx.moveTo(a - 0.05, 0.33); ctx.quadraticCurveTo(a + 0.02, 0.5, a, 0.68); ctx.stroke(); }
    // The "map": fine, uneven yellow lines wandering over each scute,
    // like contour lines on a chart (drawn from a seed, so never regular).
    const rm = seeded(13);
    ctx.strokeStyle = T.map; ctx.lineWidth = 0.011;
    costal.forEach(([a, b], i) => {
      const cy = 0.55 + (i === 0 || i === 3 ? 0.04 : 0);
      for (let k = 0; k < 3; k++) {
        const rx = (b - a) * (0.22 + k * 0.13), ry = 0.05 + k * 0.035;
        const cx = (a + b) / 2 + (rm() - 0.5) * 0.08;
        ctx.beginPath();
        for (let s = 0; s <= 24; s++) {
          const ang = Math.PI * (1.08 + 0.84 * (s / 24));
          const wob = 1 + (rm() - 0.5) * 0.18;
          const px = cx + Math.cos(ang) * rx * wob, py = cy + 0.06 + Math.sin(ang) * ry * wob;
          if (s) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
    });
    ctx.lineWidth = 0.009;
    for (let k = 0; k < 9; k++) {
      const x = x0 + 0.16 + k * 0.2;
      ctx.beginPath(); ctx.moveTo(x - 0.06, 0.83); ctx.quadraticCurveTo(x + (rm() - 0.5) * 0.04, 0.74 + rm() * 0.03, x + 0.06, 0.83); ctx.stroke();
    }
    // Shade on the lower, far side of the dome.
    const g = ctx.createLinearGradient(0, 0.3, 0, 0.9);
    g.addColorStop(0, 'rgba(255, 248, 220, .08)'); g.addColorStop(1, 'rgba(30, 24, 12, .22)');
    ctx.fillStyle = g; ctx.fill(shell);
    ctx.restore();
    // The keel: dark knobs along the spine (the black tips of a map turtle).
    ctx.fillStyle = T.keel;
    for (const [x, y] of [[0.86, 0.37], [1.26, 0.31], [1.66, 0.35]]) {
      ctx.beginPath(); ctx.moveTo(x - 0.09, y + 0.03); ctx.quadraticCurveTo(x - 0.01, y - 0.06, x + 0.06, y + 0.0); ctx.lineTo(x + 0.08, y + 0.03); ctx.closePath(); ctx.fill();
    }
    // A bright cut edge along the top, as on the other paper pieces.
    ctx.strokeStyle = 'rgba(255, 250, 230, .45)'; ctx.lineWidth = 0.02;
    ctx.beginPath(); ctx.moveTo(x0 + 0.04, 0.68); ctx.bezierCurveTo(x0 + 0.06, 0.45, 0.75, top + 0.01, 1.25, top + 0.01); ctx.stroke();
    // Near legs, in front of the rim.
    leg(ctx, 0.62, 0.86, -0.16, 0.2, 0.26, T.skin);
    leg(ctx, 2.02, 0.86, 0.12, 0.2, 0.28, T.skinLight);
    ctx.strokeStyle = 'rgba(215, 195, 95, .8)'; ctx.lineWidth = 0.016;
    ctx.beginPath(); ctx.moveTo(0.6, 0.88); ctx.quadraticCurveTo(0.55, 0.96, 0.5, 1.03); ctx.moveTo(2.0, 0.88); ctx.quadraticCurveTo(2.06, 0.96, 2.1, 1.03); ctx.stroke();
  }, { grainy: true, res: 1.8 });
}
// Head and neck, facing left; the neck's root at (x, y) of TURTLE_HEAD.
export function turtleHead() {
  const { w, h, x: nx, y: ny } = TURTLE_HEAD;
  return piece(w, h, (ctx) => {
    // Neck: a soft tube widening into the shell.
    const neck = new Path2D();
    neck.moveTo(nx + 0.1, ny - 0.14);
    neck.quadraticCurveTo(0.65, ny - 0.19, 0.42, ny - 0.17);
    neck.lineTo(0.42, ny + 0.07);
    neck.quadraticCurveTo(0.6, ny + 0.1, nx + 0.1, ny + 0.16);
    neck.closePath();
    ctx.fillStyle = T.skin; ctx.fill(neck);
    ctx.save(); ctx.clip(neck);
    ctx.strokeStyle = T.stripe; ctx.lineWidth = 0.022;
    for (const d of [-0.1, -0.03, 0.04, 0.11]) { ctx.beginPath(); ctx.moveTo(nx + 0.1, ny + d * 1.1); ctx.quadraticCurveTo(0.6, ny + d - 0.04, 0.3, ny + d * 0.6 - 0.05); ctx.stroke(); }
    ctx.restore();
    // Head: a round crown, a short blunt snout, the jaw underneath.
    const head = new Path2D();
    head.moveTo(0.52, ny - 0.15);
    head.bezierCurveTo(0.44, ny - 0.28, 0.2, ny - 0.28, 0.1, ny - 0.15);
    head.quadraticCurveTo(0.03, ny - 0.1, 0.035, ny - 0.04);
    head.quadraticCurveTo(0.11, ny + 0.07, 0.3, ny + 0.08);
    head.quadraticCurveTo(0.46, ny + 0.08, 0.53, ny + 0.03);
    head.closePath();
    ctx.fillStyle = T.skinLight; ctx.fill(head);
    ctx.save(); ctx.clip(head);
    ctx.fillStyle = 'rgba(255, 245, 210, .08)'; ctx.beginPath(); ctx.ellipse(0.3, ny - 0.2, 0.2, 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = T.stripe; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(0.52, ny - 0.06); ctx.quadraticCurveTo(0.36, ny - 0.07, 0.24, ny - 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.52, ny + 0.03); ctx.quadraticCurveTo(0.3, ny + 0.04, 0.12, ny + 0.02); ctx.stroke();
    ctx.restore();
    // The yellow spot behind the eye (a map turtle's mark), the eye, the mouth.
    ctx.fillStyle = T.stripe; ctx.beginPath(); ctx.ellipse(0.35, ny - 0.13, 0.055, 0.035, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = T.eye; ctx.beginPath(); ctx.arc(0.19, ny - 0.13, 0.042, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16140f'; ctx.beginPath(); ctx.ellipse(0.19, ny - 0.13, 0.034, 0.014, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(0.178, ny - 0.145, 0.009, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20, 18, 12, .65)'; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(0.05, ny - 0.03); ctx.quadraticCurveTo(0.15, ny - 0.0, 0.27, ny - 0.03); ctx.stroke();
    ctx.fillStyle = '#16140f'; ctx.beginPath(); ctx.arc(0.06, ny - 0.1, 0.008, 0, Math.PI * 2); ctx.fill(); // nostril
    ctx.strokeStyle = 'rgba(255, 250, 230, .35)'; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(0.5, ny - 0.17); ctx.bezierCurveTo(0.42, ny - 0.27, 0.2, ny - 0.27, 0.11, ny - 0.15); ctx.stroke();
  }, { grainy: true, res: 2.2 });
}
// The log they sun on, its lower half in the water.
export const TURTLE_LOG = { w: 4.4, h: 1.05, top: 0.32 };
export function turtleLog() {
  const { w, h } = TURTLE_LOG;
  return piece(w, h, (ctx) => {
    const bark = '#6a523f';
    ctx.fillStyle = bark;
    ctx.beginPath(); ctx.moveTo(1.05, 0.38); ctx.lineTo(0.72, 0.0); ctx.lineTo(0.86, -0.0); ctx.lineTo(1.24, 0.36); ctx.fill(); // a broken branch
    ctx.beginPath(); ctx.roundRect(0.1, 0.3, 4.0, 0.68, 0.34); ctx.fill();
    ctx.fillStyle = shade(bark, 0.14); ctx.beginPath(); ctx.roundRect(0.25, 0.32, 3.7, 0.2, 0.1); ctx.fill();
    ctx.strokeStyle = shade(bark, -0.32); ctx.lineWidth = 0.026;
    for (const y of [0.5, 0.64, 0.79]) { ctx.beginPath(); ctx.moveTo(0.35, y); ctx.bezierCurveTo(1.3, y - 0.05, 2.6, y + 0.06, 3.8, y); ctx.stroke(); }
    ctx.fillStyle = '#b08d62'; ctx.beginPath(); ctx.ellipse(4.0, 0.64, 0.17, 0.33, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6b48'; ctx.lineWidth = 0.018;
    for (const r of [0.07, 0.13, 0.2]) { ctx.beginPath(); ctx.ellipse(4.0, 0.64, r * 0.5, r, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#7d8a4f'; ctx.beginPath(); ctx.ellipse(2.4, 0.33, 0.42, 0.06, 0, 0, Math.PI * 2); ctx.fill(); // moss
    ctx.fillStyle = 'rgba(40, 70, 72, .28)'; ctx.fillRect(0.1, 0.8, 4.1, 0.18); // wet where the water laps
  }, { grainy: true, res: 1.6 });
}

// ---- Street-level landmarks (front row, full colour).

// Café de la Maison ronde (Liz: the Roundhouse Café), Square Cabot, after
// Tianshun's photo: the little octagonal granite pavilion. Two faces seen,
// angled away from each other at the corner pilaster: on the left one the
// sign and the tall arched window with its fanlight and iron grille, on the
// right one the order window with its shutters open. Fluted pilasters with
// carved capitals at the corners, a deep cornice, the low attic with its
// vents. In front: the wooden box painted with an Indigenous mural, and the
// menu board.
// The bagel bakery (Dec 18), after the St-Viateur bakery in the Mile End,
// drawn in the street's own paper and not copied: a shop front of green
// painted wood with its dentil cornice and pilasters, a tall window of white
// frames with BAGEL painted on the glass in golden letters edged in blue,
// sacks of flour stacked inside, a flower box under it, a white light-box
// sign hanging over the door (a hot bagel, BOULANGERIE), a green awning by
// the door, two floors of brick flats above. Only "BAGEL" is written: the
// shop's name and its mascot are its own. Beside it stands a little bagel
// of our own who waves (bagelBuddy, bagelArm; the scene moves the arm).
export const BAGEL = { w: 6.8, h: 7.4, buddyX: 0.25 };
export function bagelShop() {
  const { w, h } = BAGEL;
  const windows = [];
  const art = piece(w, h, (ctx) => {
    const brick = '#a35d45', trim = '#e2d8c4', green = '#2f6a4e', greenDark = '#24523c', greenLight = '#3f7d5f', frame = '#ece8dc';
    const ground = h, top = 0.9, shopTop = 4.05;
    // Brick, a cornice, two floors of windows with balconies.
    rect(ctx, 0, top, w, ground - top, brick);
    ctx.fillStyle = 'rgba(40, 25, 15, .08)';
    for (let y = top + 0.12; y < shopTop; y += 0.17) ctx.fillRect(0, y, w, 0.015);
    rect(ctx, -0.1, top - 0.45, w + 0.2, 0.45, shade(brick, -0.45));
    for (let x = 0.15; x < w - 0.1; x += 0.36) rect(ctx, x, top - 0.13, 0.18, 0.13, shade(brick, -0.25));
    for (const [f, y] of [[0, top + 0.4], [1, top + 1.85]]) {
      for (const b of [0, 1, 2]) {
        const x = 0.6 + b * 2.05, ww = 0.95, wh = 0.95;
        rect(ctx, x - 0.08, y - 0.13, ww + 0.16, 0.13, trim);
        rect(ctx, x, y, ww, wh, (f + b) % 2 ? COLOURS.glassDark : COLOURS.glass);
        windows.push([x, y, ww, wh, false]);
        rect(ctx, x + ww / 2 - 0.03, y + 0.05, 0.06, wh - 0.05, COLOURS.cream);
        rect(ctx, x - 0.06, y + wh, ww + 0.12, 0.07, trim);
      }
      const by = y + 1.3;
      rect(ctx, 0.1, by, w - 0.2, 0.09, COLOURS.iron);
      rect(ctx, 0.1, by - 0.55, w - 0.2, 0.05, COLOURS.iron);
      for (let x = 0.15; x < w - 0.15; x += 0.18) rect(ctx, x, by - 0.55, 0.03, 0.55, COLOURS.iron);
    }
    // The green shop front: cornice with dentils, a frieze, pilasters.
    rect(ctx, -0.08, shopTop, w + 0.16, 0.22, green);
    rect(ctx, -0.08, shopTop, w + 0.16, 0.05, greenLight);
    for (let x = 0.05; x < w; x += 0.2) rect(ctx, x, shopTop + 0.22, 0.1, 0.1, greenDark);
    rect(ctx, 0, shopTop + 0.32, w, 0.42, green);
    rect(ctx, 0, shopTop + 0.72, w, 0.05, greenDark);
    const fy = shopTop + 0.77; // top of the window and door
    rect(ctx, 0, fy, 0.32, ground - fy, green); // left pilaster
    rect(ctx, 0.24, fy, 0.08, ground - fy, greenDark);
    rect(ctx, -0.04, fy - 0.02, 0.4, 0.16, greenLight); // its capital
    // The window: white frames, transom lights on top.
    const wx = 0.32, ww = w * 0.6, wb = ground - 0.75; // wb: the sill
    rect(ctx, wx, fy, ww, wb - fy, frame);
    const inside = '#6b5644';
    const tH = 0.45;
    for (let k = 0; k < 4; k++) rect(ctx, wx + 0.1 + k * (ww - 0.2) / 4 + 0.04, fy + 0.08, (ww - 0.2) / 4 - 0.08, tH - 0.12, k % 2 ? '#7a6450' : inside);
    const gx = wx + 0.1, gy = fy + tH + 0.04, gw = ww - 0.2, gh = wb - gy - 0.1;
    rect(ctx, gx, gy, gw, gh, inside);
    // Warm light inside, at the back.
    const warm = ctx.createLinearGradient(gx, gy, gx, gy + gh);
    warm.addColorStop(0, 'rgba(255, 226, 170, .35)'); warm.addColorStop(1, 'rgba(255, 226, 170, .05)');
    ctx.fillStyle = warm; ctx.fillRect(gx, gy, gw, gh);
    windows.push([gx, gy, gw, gh * 0.55, false]);
    // Sacks of flour stacked against the glass, at the left.
    for (let row = 0; row < 4; row++) for (let c = 0; c < 2 - (row > 2 ? 1 : 0); c++) {
      const sx = gx + 0.05 + c * 0.55, sy = gy + gh - 0.28 - row * 0.27;
      ctx.fillStyle = row % 2 ? '#dcc7a0' : '#e6d4b0';
      ctx.beginPath(); ctx.roundRect(sx, sy, 0.52, 0.26, 0.07); ctx.fill();
      rect(ctx, sx + 0.06, sy + 0.1, 0.4, 0.03, 'rgba(160, 90, 40, .5)');
    }
    // The mullions of the window.
    rect(ctx, wx + ww * 0.5 - 0.04, gy, 0.08, gh, frame);
    rect(ctx, gx, gy + gh * 0.45, gw, 0.06, frame);
    // BAGEL, painted on the glass: golden letters edged in blue.
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const size = 0.78;
    ctx.font = `900 ${size * PX}px 'Arial Black', 'Helvetica Neue', Arial, sans-serif`;
    const tx = (gx + gw / 2) * PX, ty = (gy + gh * 0.52) * PX;
    ctx.strokeStyle = '#2b5ba6'; ctx.lineWidth = 0.11 * PX; ctx.strokeText('BAGEL', tx, ty);
    ctx.fillStyle = '#f4b54c'; ctx.fillText('BAGEL', tx, ty);
    ctx.font = `700 ${0.2 * PX}px 'IM Fell English', Georgia, serif`;
    ctx.lineWidth = 0.04 * PX; ctx.strokeText('BOULANGERIE', tx, ty - 0.55 * PX); ctx.fillText('BOULANGERIE', tx, ty - 0.55 * PX);
    ctx.restore();
    // The flower box under the window, on a stone base.
    rect(ctx, wx, wb, ww, 0.75, '#9e978a');
    rect(ctx, wx, wb, ww, 0.06, '#b9b2a4');
    rect(ctx, wx + 0.1, wb + 0.08, ww - 0.2, 0.22, '#6e5a44');
    const r = seeded(77);
    for (let k = 0; k < 26; k++) {
      const x = wx + 0.15 + r() * (ww - 0.3);
      ctx.fillStyle = ['#5f8a4a', '#6f9a52', '#4d7a40'][k % 3];
      ctx.beginPath(); ctx.ellipse(x, wb + 0.02, 0.1, 0.12, 0, 0, Math.PI * 2); ctx.fill();
      if (k % 2) { ctx.fillStyle = ['#e46c9a', '#f2d04a', '#f4f0e6', '#d9533f'][k % 4]; ctx.beginPath(); ctx.arc(x + 0.03, wb - 0.06, 0.05, 0, Math.PI * 2); ctx.fill(); }
    }
    // The door: green, with its glass, under a green awning.
    const dx = wx + ww + 0.12, dw = w - dx - 0.12;
    rect(ctx, dx - 0.06, fy, dw + 0.12, ground - fy, green);
    rect(ctx, dx + 0.08, fy + 0.15, dw - 0.16, (ground - fy) * 0.62, '#efe0b8');
    rect(ctx, dx + 0.08, fy + 0.15, dw - 0.16, (ground - fy) * 0.62, 'rgba(120, 90, 60, .25)');
    windows.push([dx + 0.08, fy + 0.15, dw - 0.16, (ground - fy) * 0.62, false]);
    rect(ctx, dx + dw - 0.22, fy + (ground - fy) * 0.7, 0.06, 0.06, '#d9c27e');
    rect(ctx, dx + dw / 2 - 0.03, fy + 0.15, 0.06, (ground - fy) * 0.62, green); // the door's glazing bar
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0662e'; ctx.font = `700 ${0.14 * PX}px 'Helvetica Neue', Arial, sans-serif`;
    ctx.fillText('OUVERT', (dx + dw / 2) * PX, (fy + 0.75) * PX);
    ctx.fillStyle = '#2b5ba6'; ctx.font = `700 ${0.22 * PX}px 'Helvetica Neue', Arial, sans-serif`;
    ctx.fillText('24h', (dx + dw / 2) * PX, (fy + 1.0) * PX);
    ctx.restore();
    ctx.fillStyle = '#2f7a5a';
    ctx.beginPath(); ctx.moveTo(dx - 0.1, fy + 0.02); ctx.lineTo(w + 0.05, fy + 0.02); ctx.lineTo(w + 0.05, fy + 0.42); ctx.lineTo(dx + 0.2, fy + 0.42); ctx.closePath(); ctx.fill();
    rect(ctx, dx + 0.2, fy + 0.42, w - dx - 0.15, 0.08, '#24614a');
    // The white light-box sign over the door, on its iron arm.
    const bxL = dx - 0.55, bxT = shopTop - 1.25, bw = 1.75, bh = 1.0;
    ctx.strokeStyle = COLOURS.iron; ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.moveTo(w - 0.05, bxT - 0.22); ctx.lineTo(bxL - 0.1, bxT - 0.22); ctx.stroke();
    ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(bxL + 0.2, bxT - 0.22); ctx.lineTo(bxL + 0.2, bxT); ctx.moveTo(bxL + bw - 0.2, bxT - 0.22); ctx.lineTo(bxL + bw - 0.2, bxT); ctx.stroke();
    rect(ctx, bxL - 0.05, bxT - 0.05, bw + 0.1, bh + 0.1, '#2c2a28');
    rect(ctx, bxL, bxT, bw, bh, '#f7f4ec');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2b5ba6'; ctx.font = `700 italic ${0.2 * PX}px 'Helvetica Neue', Arial, sans-serif`;
    ctx.fillText('BAGELS', (bxL + bw / 2) * PX, (bxT + 0.17) * PX);
    ctx.fillStyle = '#e0662e'; ctx.font = `700 ${0.15 * PX}px 'Helvetica Neue', Arial, sans-serif`;
    ctx.fillText('BOULANGERIE', (bxL + bw / 2) * PX, (bxT + bh - 0.14) * PX);
    ctx.restore();
    // A hot bagel in the middle of the sign.
    const cx = bxL + bw / 2, cy = bxT + 0.5;
    ctx.fillStyle = '#c9a477'; ctx.beginPath(); ctx.arc(cx, cy, 0.23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c798'; ctx.beginPath(); ctx.arc(cx - 0.03, cy - 0.03, 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7f4ec'; ctx.beginPath(); ctx.arc(cx, cy, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#d4442e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${0.075 * PX}px 'Helvetica Neue', Arial, sans-serif`;
    ctx.fillText('CHAUD', cx * PX, (cy + 0.005) * PX);
    ctx.restore();
    windows.push([bxL + 0.05, bxT + 0.05, bw - 0.1, bh - 0.1, false]); // it is lit at night
  });
  return { ...art, windows, neon: [], roof: h - 0.45 };
}

// Our own bagel (Dec 18): a real Montréal sesame bagel, a little uneven,
// shaded as a ring of dough (dark down into the hole, a lighter ridge, browner
// at the outer edge, baked darker in patches) and covered in sesame seeds.
// Its hole is its grin, wide and open, as in a cartoon mascot's laugh; big
// eyes above it looking down at you, a crooked baker's cap. Its legs and
// arms are separate pieces (bagelLeg, bagelArm): the scene makes it wave.
export const BUDDY = { w: 1.12, h: 1.3, ring: [0.56, 0.8], rx: 0.47, ry: 0.42 };
export function bagelBuddy() {
  return piece(BUDDY.w, BUDDY.h, (ctx) => {
    const ink = '#3b3127';
    const [cx, cy] = BUDDY.ring, rx = BUDDY.rx, ry = BUDDY.ry, hx = cx + 0.01, hy = cy + 0.03, hr = 0.14;
    const outline = () => {
      ctx.beginPath();
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2, wob = 1 + 0.035 * Math.sin(a * 4 + 0.7) + 0.02 * Math.sin(a * 7 + 2);
        const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    };
    // The ring of dough, shaded from the hole out: dark where it dips into
    // the hole, the light ridge, browner again at the outer edge.
    const dough = ctx.createRadialGradient(hx, hy, hr * 0.8, cx, cy, rx * 1.02);
    dough.addColorStop(0, '#7e4a22'); dough.addColorStop(0.28, '#c9874a'); dough.addColorStop(0.5, '#e8b062');
    dough.addColorStop(0.72, '#d6984f'); dough.addColorStop(0.92, '#a8682f'); dough.addColorStop(1, '#8a5326');
    ctx.fillStyle = dough; outline(); ctx.fill();
    // Light from the upper left, shade lower right.
    ctx.save(); outline(); ctx.clip();
    const light = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    light.addColorStop(0, 'rgba(255, 236, 196, .28)'); light.addColorStop(0.5, 'rgba(255, 236, 196, 0)'); light.addColorStop(1, 'rgba(70, 35, 12, .28)');
    ctx.fillStyle = light; ctx.fillRect(cx - rx - 0.05, cy - ry - 0.05, rx * 2 + 0.1, ry * 2 + 0.1);
    // Patches baked darker, as from the wood oven.
    const r = seeded(29);
    for (let k = 0; k < 9; k++) {
      const a = r() * Math.PI * 2, d = 0.55 + r() * 0.35;
      ctx.fillStyle = `rgba(110, 58, 20, ${0.12 + r() * 0.14})`;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 0.06 + r() * 0.06, 0.03 + r() * 0.03, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Sesame seeds all over (a Montréal bagel is covered), each with a
    // little shadow; none on the eyes or in the grin.
    const eyes = [[cx - 0.16, cy - 0.21], [cx + 0.15, cy - 0.21]];
    for (let k = 0; k < 150; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.93;
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      if (Math.abs(x - hx) < hr * 1.75 && y > hy - hr * 0.8 && y < hy + hr * 1.6) continue;
      if (eyes.some(([ex, ey]) => Math.hypot(x - ex, (y - ey) * 0.8) < 0.1)) continue;
      const rot = r() * 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(90, 50, 20, .3)'; ctx.beginPath(); ctx.ellipse(0.006, 0.006, 0.022, 0.01, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r() < 0.2 ? '#e9d6aa' : '#fbf1d8'; ctx.beginPath(); ctx.ellipse(0, 0, 0.022, 0.01, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // The grin, cut clear through: a wide top edge, curving up at the right,
    // a deep round chin.
    const grin = () => {
      ctx.beginPath();
      ctx.moveTo(hx - hr * 1.55, hy - hr * 0.45);
      ctx.quadraticCurveTo(hx - hr * 0.1, hy - hr * 0.05, hx + hr * 1.6, hy - hr * 0.75);
      ctx.quadraticCurveTo(hx + hr * 1.35, hy + hr * 1.1, hx - hr * 0.05, hy + hr * 1.3);
      ctx.quadraticCurveTo(hx - hr * 1.2, hy + hr * 1.1, hx - hr * 1.55, hy - hr * 0.45);
      ctx.closePath();
    };
    ctx.save(); ctx.strokeStyle = 'rgba(95, 50, 20, .7)'; ctx.lineWidth = 0.06; ctx.lineJoin = 'round'; grin(); ctx.stroke(); ctx.restore();
    cut(ctx, () => { grin(); ctx.fill(); });
    // Big eyes, looking down at the passers-by, and raised brows.
    for (const [ex, ey] of eyes) {
      ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.ellipse(ex, ey, 0.068, 0.095, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.02; ctx.stroke();
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(ex + 0.012, ey + 0.04, 0.038, 0.045, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.arc(ex + 0.022, ey + 0.025, 0.011, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 0.024; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, ey - 0.07, 0.07, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    }
    // The baker's cap, a little askew.
    ctx.save(); ctx.translate(cx + 0.08, cy - ry + 0.04); ctx.rotate(0.18);
    ctx.fillStyle = '#f7f3ea';
    ctx.fillRect(-0.18, -0.07, 0.36, 0.09);
    ctx.beginPath(); ctx.arc(-0.1, -0.14, 0.11, 0, Math.PI * 2); ctx.arc(0.03, -0.19, 0.12, 0, Math.PI * 2); ctx.arc(0.13, -0.13, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, .06)'; ctx.fillRect(-0.18, -0.01, 0.36, 0.03);
    ctx.restore();
  }, { res: 1.3 });
}
// ---- The sidewalk (Dec 18): paving slabs on the quay, a granite curb at
// the water's edge, and low iron bollards with a chain between them.

// The face of the quay as seen from the river: slabs of pale stone with
// fine joints, each a little different, over a lighter granite curb with
// its shadow line at the bottom (where the water meets it). Repeats
// along the street. height: the strip's height; curbAt: the curb's top,
// from the top of the strip.
export function pavement(width, height, curbAt) {
  const r = seeded(37);
  return piece(width, height, (ctx) => {
    rect(ctx, 0, 0, width, height, '#d9cfb6');
    // The slabs: two courses, joints staggered.
    const courses = [[0, curbAt * 0.48], [curbAt * 0.48, curbAt]];
    courses.forEach(([y0, y1], c) => {
      let x = c ? -0.6 : 0;
      while (x < width) {
        const w = 1.1 + r() * 0.6;
        const tone = 0.96 + r() * 0.08;
        ctx.fillStyle = `rgba(${Math.round(217 * tone)}, ${Math.round(207 * tone)}, ${Math.round(182 * tone)}, 1)`;
        ctx.fillRect(Math.max(0, x), y0, Math.min(w, width - x), y1 - y0);
        ctx.fillStyle = 'rgba(95, 82, 62, .32)';
        if (x > 0) ctx.fillRect(x, y0, 0.025, y1 - y0); // the joint
        x += w;
      }
      ctx.fillStyle = 'rgba(95, 82, 62, .28)';
      ctx.fillRect(0, y1 - 0.02, width, 0.02);
    });
    // The curb: a lighter granite band, its rounded top catching the light,
    // a darker line under it.
    rect(ctx, 0, curbAt, width, 0.16, '#e6dfcd');
    rect(ctx, 0, curbAt, width, 0.035, '#f3eee1');
    for (let x = 1.9; x < width; x += 2.4) rect(ctx, x, curbAt, 0.02, 0.16, 'rgba(95, 82, 62, .25)');
    rect(ctx, 0, curbAt + 0.16, width, 0.05, 'rgba(70, 60, 45, .35)');
    // Below the curb, the quay wall, in big dark blocks (mostly under the water).
    rect(ctx, 0, curbAt + 0.21, width, height - curbAt - 0.21, '#b5ab93');
    for (let y = curbAt + 0.21; y < height; y += 0.42) {
      ctx.fillStyle = 'rgba(80, 70, 52, .22)'; ctx.fillRect(0, y, width, 0.02);
      for (let x = ((y * 3.1) % 1.3); x < width; x += 1.3) ctx.fillRect(x, y, 0.02, 0.42);
    }
  }, { res: 0.5 });
}

// A low cast-iron bollard, black, with a round cap and a ring for the
// chain (sheet units; the ring is at BOLLARD.ring from the top).
export const BOLLARD = { w: 0.22, h: 0.58, ring: 0.16 };
export function bollard() {
  const { w, h } = BOLLARD;
  return piece(w, h, (ctx) => {
    const iron = '#2f2a25';
    ctx.fillStyle = iron;
    ctx.beginPath(); ctx.moveTo(0.04, h); ctx.lineTo(0.06, 0.14); ctx.lineTo(w - 0.06, 0.14); ctx.lineTo(w - 0.04, h); ctx.closePath(); ctx.fill();
    rect(ctx, 0.02, h - 0.06, w - 0.04, 0.06, iron); // base
    rect(ctx, 0.045, 0.2, w - 0.09, 0.03, '#4a433b'); // a band
    ctx.beginPath(); ctx.ellipse(w / 2, 0.12, w / 2 - 0.02, 0.06, 0, 0, Math.PI * 2); ctx.fill(); // the cap
    ctx.beginPath(); ctx.arc(w / 2, 0.06, 0.035, 0, Math.PI * 2); ctx.fill(); // its knob
    ctx.fillStyle = 'rgba(255, 245, 225, .18)'; ctx.fillRect(0.07, 0.24, 0.025, h - 0.32); // a glint
  }, { res: 1 });
}

// A leg with its boot, hanging from the hip (top middle).
export function bagelLeg() {
  return piece(0.3, 0.36, (ctx) => {
    rect(ctx, 0.12, 0, 0.06, 0.28, '#3b3127');
    ctx.fillStyle = '#8e3b2f';
    ctx.beginPath(); ctx.ellipse(0.18, 0.3, 0.12, 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe2'; ctx.fillRect(0.08, 0.28, 0.2, 0.02);
  }, { res: 1.3 });
}
// The waving arm, drawn upright from the shoulder (bottom middle).
export function bagelArm() {
  return piece(0.4, 0.62, (ctx) => {
    ctx.strokeStyle = '#3b3127'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.2, 0.6); ctx.quadraticCurveTo(0.12, 0.38, 0.2, 0.2); ctx.stroke();
    ctx.fillStyle = '#c0392f';
    ctx.beginPath(); ctx.arc(0.2, 0.14, 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.29, 0.13, 0.035, 0.06, -0.5, 0, Math.PI * 2); ctx.fill(); // the thumb
  }, { res: 1.2 });
}

export const RONDE = { w: 6.2, h: 4.9, windowX: 4.25 }; // windowX: the order window (for the queue)
export function maisonRonde() {
  const { w, h } = RONDE;
  return piece(w, h, (ctx) => {
    const r = seeded(61);
    const granite = '#a09e98', graniteA = '#a7a59f', graniteB = '#8f8d87', graniteDark = '#7d7b76', trim = '#b4b2ab';
    const ground = 4.55, plinth = 0.42, top = 1.55; // top: underside of the entablature
    const L = 1.1, C = 3.25, R = 5.45; // left edge, the corner, right edge of the walls
    // Slivers of the faces beyond, in deeper shade.
    rect(ctx, L - 0.22, top, 0.22, ground - top, graniteDark);
    rect(ctx, R, top, 0.2, ground - top, shade(graniteDark, -0.08));
    // The two faces: the left one towards the light.
    rect(ctx, L, top, C - L, ground - top, graniteA);
    rect(ctx, C, top, R - C, ground - top, graniteB);
    // Granite speckle.
    for (let k = 0; k < 700; k++) {
      const x = L - 0.2 + r() * (R - L + 0.4), y = top + r() * (ground - top);
      ctx.fillStyle = r() < 0.5 ? 'rgba(50, 48, 45, .22)' : 'rgba(235, 232, 225, .25)';
      ctx.fillRect(x, y, 0.025, 0.025);
    }
    // Plinth.
    rect(ctx, L - 0.3, ground - plinth, R - L + 0.6, plinth, graniteDark);
    rect(ctx, L - 0.3, ground - plinth, R - L + 0.6, 0.06, trim);
    // Entablature: architrave, frieze, then the deep cornice with its dentils.
    rect(ctx, L - 0.25, top - 0.2, R - L + 0.5, 0.2, trim);
    rect(ctx, L - 0.25, top - 0.5, R - L + 0.5, 0.3, granite);
    rect(ctx, L - 0.48, top - 0.72, R - L + 0.96, 0.24, trim);
    for (let x = L - 0.42; x < R + 0.42; x += 0.16) rect(ctx, x, top - 0.5, 0.09, 0.08, graniteDark);
    rect(ctx, L - 0.48, top - 0.5, R - L + 0.96, 0.03, 'rgba(40, 38, 35, .35)'); // shadow under the cornice
    // The attic, set back, with its vents; the coping on top.
    rect(ctx, L - 0.05, top - 1.28, R - L + 0.1, 0.56, granite);
    rect(ctx, L - 0.05, top - 1.28, C - L, 0.56, graniteA);
    for (const [vx, vw] of [[L + 0.35, 1.25], [C + 0.3, 1.5]]) {
      rect(ctx, vx, top - 1.12, vw, 0.26, '#3b3a37');
      for (let y = top - 1.08; y < top - 0.88; y += 0.05) rect(ctx, vx + 0.04, y, vw - 0.08, 0.015, '#6a6863');
    }
    rect(ctx, L - 0.14, top - 1.4, R - L + 0.28, 0.13, '#5f5d58');
    // Fluted pilasters at the corners, with their carved capitals.
    for (const x of [L - 0.12, C - 0.15, R - 0.18]) {
      rect(ctx, x, top + 0.42, 0.3, ground - plinth - top - 0.42, trim);
      for (let f = 0; f < 4; f++) rect(ctx, x + 0.05 + f * 0.065, top + 0.5, 0.025, ground - plinth - top - 0.55, 'rgba(70, 68, 64, .45)');
      rect(ctx, x - 0.04, ground - plinth - 0.12, 0.38, 0.12, trim); // base
      // capital: a band and acanthus curls
      rect(ctx, x - 0.05, top + 0.02, 0.4, 0.08, trim);
      ctx.fillStyle = '#c4c2bb';
      ctx.beginPath(); ctx.moveTo(x - 0.02, top + 0.1); ctx.quadraticCurveTo(x + 0.15, top + 0.5, x + 0.32, top + 0.1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 0.02, top + 0.15, 0.08, 0, Math.PI * 2); ctx.arc(x + 0.28, top + 0.15, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(70, 68, 64, .5)'; ctx.lineWidth = 0.018;
      ctx.beginPath(); ctx.arc(x + 0.02, top + 0.15, 0.04, 0, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 0.28, top + 0.15, 0.04, Math.PI, Math.PI * 2.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 0.15, top + 0.38); ctx.lineTo(x + 0.15, top + 0.16); ctx.stroke();
    }
    // Left face: the sign, then the tall arched window in its surround.
    const sx = L + 0.12;
    rect(ctx, sx, top + 0.32, 1.85, 0.27, '#3a3936');
    rect(ctx, sx, top + 0.32, 0.06, 0.27, '#b4352d');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#efe9dc'; ctx.textBaseline = 'middle';
    ctx.font = `500 ${0.145 * PX}px Helvetica, Arial, sans-serif`;
    ctx.fillText('Café de la Maison ronde', (sx + 0.12) * PX, (top + 0.46) * PX);
    ctx.restore();
    const aw = 1.0, ax = L + (C - L - aw) / 2 + 0.05, ay = top + 0.95, abot = ground - plinth - 0.05;
    ctx.fillStyle = trim; // the moulded surround
    ctx.beginPath(); ctx.moveTo(ax - 0.16, abot); ctx.lineTo(ax - 0.16, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2 + 0.16, Math.PI, 0); ctx.lineTo(ax + aw + 0.16, abot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3c3a36';
    ctx.beginPath(); ctx.moveTo(ax, abot); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, abot); ctx.closePath(); ctx.fill();
    // Fanlight: glass with radiating bars round a small hub.
    ctx.fillStyle = '#e8d7ae';
    ctx.beginPath(); ctx.moveTo(ax + 0.06, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2 - 0.06, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c3a36'; ctx.lineWidth = 0.035;
    for (let k = 1; k < 6; k++) { const ang = Math.PI + (k / 6) * Math.PI; ctx.beginPath(); ctx.moveTo(ax + aw / 2, ay + aw / 2); ctx.lineTo(ax + aw / 2 + Math.cos(ang) * aw / 2, ay + aw / 2 + Math.sin(ang) * aw / 2); ctx.stroke(); }
    ctx.fillStyle = '#3c3a36'; ctx.beginPath(); ctx.arc(ax + aw / 2, ay + aw / 2, 0.12, Math.PI, 0); ctx.fill();
    // Below: the shop window, goods on shelves, the card signs.
    const gy = ay + aw / 2 + 0.06;
    rect(ctx, ax + 0.06, gy, aw - 0.12, abot - gy - 0.06, '#d9b67c');
    for (let y = gy + 0.25; y < abot - 0.5; y += 0.32) {
      rect(ctx, ax + 0.08, y, aw - 0.16, 0.03, '#8a6a47');
      for (let x = ax + 0.1; x < ax + aw - 0.15; x += 0.13) rect(ctx, x, y - 0.12, 0.08, 0.12, ['#b5853a', '#8e3b2f', '#6f8b84', '#f1e6c8'][Math.floor(r() * 4)]);
    }
    rect(ctx, ax + aw / 2 - 0.02, gy, 0.04, abot - gy, '#3c3a36');
    rect(ctx, ax + 0.06, gy + 0.55, aw - 0.12, 0.04, '#3c3a36');
    rect(ctx, ax + 0.6, abot - 0.75, 0.14, 0.1, '#e9e4d8'); // VISA sticker
    // The iron grille across the bottom.
    rect(ctx, ax - 0.06, abot - 0.42, aw + 0.12, 0.04, '#25231f');
    for (let x = ax - 0.04; x < ax + aw + 0.06; x += 0.08) rect(ctx, x, abot - 0.42, 0.022, 0.42, '#25231f');
    for (let x = ax; x < ax + aw; x += 0.16) { ctx.strokeStyle = '#25231f'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(x + 0.08, abot - 0.3, 0.07, Math.PI, 0); ctx.stroke(); }
    // Wall lamps either side of the arch.
    for (const x of [ax - 0.42, ax + aw + 0.3]) { rect(ctx, x, ay + 0.35, 0.1, 0.14, '#dcdad3'); rect(ctx, x + 0.02, ay + 0.37, 0.06, 0.1, '#f3e2b0'); }
    // Right face: the order window in its frame, shutters open, the sign.
    const ox = C + 0.45, ow = 1.0, oy = top + 0.85, ob = ground - plinth - 0.55;
    rect(ctx, ox - 0.15, oy - 0.15, ow + 0.3, ob - oy + 0.3, shade(trim, -0.08));
    rect(ctx, ox, oy, ow, ob - oy, '#3c3a36');
    rect(ctx, ox + 0.06, oy + 0.06, ow - 0.12, 0.4, '#d8c8a2'); // transom
    for (const f of [1 / 3, 2 / 3]) rect(ctx, ox + ow * f - 0.015, oy + 0.06, 0.03, 0.4, '#3c3a36');
    rect(ctx, ox + 0.08, oy + 0.56, ow - 0.16, ob - oy - 0.62, '#f0d9a6'); // the open window, lit inside
    rect(ctx, ox + 0.12, oy + 0.58, ow - 0.24, ob - oy - 0.66, '#e9c483');
    rect(ctx, ox + 0.08, oy + 0.56, 0.06, ob - oy - 0.62, '#f4f2ec'); // white sash
    rect(ctx, ox + ow - 0.14, oy + 0.56, 0.06, ob - oy - 0.62, '#f4f2ec');
    rect(ctx, ox - 0.24, oy + 0.56, 0.2, ob - oy - 0.6, '#3c3a36'); // shutter, open
    rect(ctx, ox + 0.2, oy + 0.6, 0.56, 0.32, '#1f1e1c'); // "commander ici / order here", hung in the window
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#ecebe6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${0.06 * PX}px Helvetica, Arial, sans-serif`;
    ctx.fillText('COMMANDER ICI', (ox + 0.48) * PX, (oy + 0.7) * PX);
    ctx.fillText('ORDER HERE', (ox + 0.48) * PX, (oy + 0.83) * PX);
    ctx.restore();
    rect(ctx, ox - 0.1, ob, ow + 0.2, 0.08, trim); // sill
    // Paving.
    rect(ctx, 0, ground, w, h - ground, '#bdb6a4');
    for (let k = 0; k < 120; k++) { ctx.fillStyle = 'rgba(90, 84, 72, .18)'; ctx.fillRect(r() * w, ground + r() * (h - ground), 0.04, 0.03); }
    // The wooden box with its mural (figures in blue, orange and peach).
    const bx = 0.05, bw = 1.45, bh = 1.05, by = ground - bh + 0.12;
    rect(ctx, bx, by, bw, bh, '#a8835b');
    for (let x = bx + 0.18; x < bx + bw; x += 0.18) rect(ctx, x, by, 0.015, bh, 'rgba(70, 50, 30, .35)');
    rect(ctx, bx - 0.04, by - 0.08, bw + 0.08, 0.1, '#8c6c4a');
    ctx.fillStyle = '#d9894a'; ctx.beginPath(); ctx.ellipse(bx + 0.45, by + 0.6, 0.38, 0.32, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f6f8f'; ctx.beginPath(); ctx.ellipse(bx + 0.25, by + 0.3, 0.22, 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 1.0, by + 0.75, 0.3, 0.16, 0.4, 0, Math.PI * 2); ctx.fill();
    for (const [fx, fy, fr] of [[bx + 0.55, by + 0.42, 0.13], [bx + 1.1, by + 0.35, 0.11], [bx + 0.3, by + 0.82, 0.1]]) {
      ctx.fillStyle = '#7a4f35'; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2622'; ctx.beginPath(); ctx.arc(fx - fr * 0.35, fy - fr * 0.1, fr * 0.13, 0, Math.PI * 2); ctx.arc(fx + fr * 0.35, fy - fr * 0.1, fr * 0.13, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e8b9a0'; ctx.beginPath(); ctx.ellipse(bx + 0.8, by + 0.55, 0.16, 0.08, 0.5, 0, Math.PI * 2); ctx.fill(); // the pink flower
    ctx.fillStyle = '#7fb0c9'; ctx.fillRect(bx + 1.15, by + 0.12, 0.18, 0.14); // a little blue book
    // The menu board, leaning.
    ctx.fillStyle = '#f3f1ec';
    ctx.beginPath(); ctx.moveTo(1.2, ground + 0.12); ctx.lineTo(1.42, ground - 1.0); ctx.lineTo(1.85, ground - 1.0); ctx.lineTo(1.72, ground + 0.12); ctx.fill();
    rect(ctx, 1.47, ground - 0.93, 0.33, 0.1, '#c9c4b8');
    for (let y = ground - 0.78; y < ground - 0.05; y += 0.12) rect(ctx, 1.47 - (y - ground + 0.78) * 0.15, y, 0.3, 0.055, '#e08a55');
  });
}

// Centre d'amitié autochtone de Montréal (Native Friendship Centre), on
// Saint-Laurent: the old bank of pale stone with three tall arched windows,
// the entrance with its emblem, the red flags; its green-roofed neighbour.
export function friendshipCentre() {
  const w = 10.4, h = 8.6;
  return piece(w, h, (ctx) => {
    const stone = '#d6cdb8', shadeStone = '#bdb39c', W = 6.6, top = 1.2, base = 8.6;
    rect(ctx, 0, top, W, base - top, stone);
    rect(ctx, W - 0.9, top, 0.9, base - top, shadeStone);
    // Cornice, frieze with its name, attic windows.
    rect(ctx, -0.12, top - 0.3, W + 0.24, 0.34, '#c8bea7');
    for (let x = 0; x < W; x += 0.3) rect(ctx, x + 0.05, top + 0.04, 0.16, 0.12, shadeStone);
    rect(ctx, 0.2, top + 0.3, W - 0.4, 0.42, '#cfc5ae');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#6b5f4c';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${0.2 * PX}px Georgia, serif`;
    ctx.fillText('CENTRE D’AMITIÉ AUTOCHTONE', (W / 2) * PX, (top + 0.52) * PX);
    ctx.restore();
    for (let x = 0.45; x < W - 0.4; x += 0.75) rect(ctx, x, top + 0.95, 0.42, 0.62, COLOURS.glassDark);
    rect(ctx, 0, top + 1.8, W, 0.14, shadeStone);
    // Three tall arched windows over two storeys.
    for (let k = 0; k < 3; k++) {
      const x = 0.45 + k * 1.55, aw = 1.05, ay = top + 2.4, bottom = 7.3;
      rect(ctx, x - 0.15, ay - 0.15, aw + 0.3, bottom - ay + 0.2, shadeStone);
      ctx.fillStyle = '#3d4a55';
      ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x, ay + aw / 2); ctx.arc(x + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(x + aw, bottom); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7f8a8f'; ctx.lineWidth = 0.035;
      for (const f of [0.33, 0.66]) { ctx.beginPath(); ctx.moveTo(x + aw * f, ay + 0.2); ctx.lineTo(x + aw * f, bottom); ctx.stroke(); }
      for (let y = ay + 1.0; y < bottom; y += 0.7) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + aw, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(242, 222, 172, .35)'; ctx.fillRect(x + 0.1, ay + 1.1, aw * 0.25, 0.5);
    }
    // Entrance at the corner: green doors under an arch with the emblem.
    const ex = 5.05, ew = 1.25, ey = 5.9;
    ctx.fillStyle = '#2f6a4f';
    ctx.beginPath(); ctx.moveTo(ex, 7.9); ctx.lineTo(ex, ey + ew / 2); ctx.arc(ex + ew / 2, ey + ew / 2, ew / 2, Math.PI, 0); ctx.lineTo(ex + ew, 7.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d4a55'; ctx.fillRect(ex + 0.12, ey + 0.75, ew - 0.24, 1.05);
    ctx.fillStyle = '#2f6a4f'; ctx.fillRect(ex + ew / 2 - 0.03, ey + 0.75, 0.06, 1.05);
    ctx.fillStyle = '#f0e6c8'; ctx.beginPath(); ctx.arc(ex + ew / 2, ey + 0.42, 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0b33c'; ctx.beginPath(); ctx.arc(ex + ew / 2, ey + 0.42, 0.22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#4f86b5'; ctx.beginPath(); ctx.arc(ex + ew / 2, ey + 0.42, 0.22, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f0e6c8'; ctx.beginPath(); ctx.moveTo(ex + ew / 2 - 0.14, ey + 0.52); ctx.lineTo(ex + ew / 2, ey + 0.22); ctx.lineTo(ex + ew / 2 + 0.14, ey + 0.52); ctx.fill();
    rect(ctx, ex - 0.1, 7.9, ew + 0.2, 0.12, shadeStone);
    // Rusticated base.
    rect(ctx, 0, 7.4, W - 1.6, 1.2, shadeStone);
    for (let x = 0.05; x < W - 1.7; x += 0.55) rect(ctx, x, 7.95, 0.5, 0.04, '#a99f88');
    // The neighbour: brick with a green mansard roof and dormers.
    const nx = W + 0.1, nw = w - nx;
    rect(ctx, nx, 2.6, nw, base - 2.6, '#8f5a44');
    ctx.fillStyle = '#4f7a64';
    ctx.beginPath(); ctx.moveTo(nx, 2.7); ctx.lineTo(nx + 0.35, 0.9); ctx.lineTo(w - 0.35, 0.9); ctx.lineTo(w, 2.7); ctx.closePath(); ctx.fill();
    rect(ctx, nx - 0.05, 0.8, nw + 0.1, 0.12, '#3e6150');
    for (const dx of [0.55, 2.0]) {
      ctx.fillStyle = '#5c8a72'; ctx.beginPath(); ctx.moveTo(nx + dx - 0.1, 2.3); ctx.lineTo(nx + dx + 0.45, 1.25); ctx.lineTo(nx + dx + 1.0, 2.3); ctx.fill();
      rect(ctx, nx + dx + 0.18, 1.75, 0.55, 0.55, COLOURS.glass);
    }
    rect(ctx, nx, 2.65, nw, 0.14, '#6e4636');
    for (let row = 0; row < 2; row++) for (let k = 0; k < 2; k++) rect(ctx, nx + 0.45 + k * 1.6, 3.2 + row * 1.6, 0.8, 1.0, row ? COLOURS.glass : COLOURS.glassDark);
    // Its corner shop.
    rect(ctx, nx + 0.2, 6.2, nw - 0.4, 0.42, '#f2efe6');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2f4f6e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${0.24 * PX}px Helvetica, Arial, sans-serif`;
    ctx.fillText('Super marché', (nx + nw / 2) * PX, (6.42) * PX);
    ctx.restore();
    rect(ctx, nx + 0.3, 6.8, nw - 1.3, 1.5, COLOURS.glass);
    rect(ctx, w - 0.85, 6.75, 0.6, 1.6, '#4b4338');
    // Two red flags on either side of the door (Liz's photo), their poles
    // leaning out from the wall above it, the cloth hanging from them.
    for (const dir of [-1, 1]) {
      const bx = dir < 0 ? ex - 0.22 : ex + ew + 0.22, by = ey + 0.05; // bracket on the wall
      ctx.save(); ctx.translate(bx, by); ctx.scale(1.35, 1.35); ctx.translate(-bx, -by);
      const tx = bx + dir * 0.75, ty = by - 1.15; // pole tip
      rect(ctx, bx - 0.07, by - 0.04, 0.14, 0.12, '#8d8576'); // bracket
      ctx.strokeStyle = '#ddd6c6'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.fillStyle = '#e0c65e'; ctx.beginPath(); ctx.arc(tx, ty, 0.05, 0, Math.PI * 2); ctx.fill(); // finial
      // The cloth: hoisted along the upper part of the pole, falling softly.
      const mx = tx + (bx - tx) * 0.55, my = ty + (by - ty) * 0.55;
      const cloth = new Path2D();
      cloth.moveTo(tx - dir * 0.02, ty + 0.05);
      cloth.lineTo(mx, my);
      cloth.bezierCurveTo(mx + dir * 0.05, my + 0.3, mx + dir * 0.12, my + 0.55, mx + dir * 0.2, my + 0.78);
      cloth.bezierCurveTo(mx + dir * 0.36, my + 0.72, tx + dir * 0.18, ty + 0.95, tx + dir * 0.28, ty + 0.98);
      cloth.bezierCurveTo(tx + dir * 0.2, ty + 0.6, tx + dir * 0.06, ty + 0.3, tx - dir * 0.02, ty + 0.05);
      cloth.closePath();
      ctx.fillStyle = '#b8352c'; ctx.fill(cloth);
      ctx.save(); ctx.clip(cloth);
      // a fold of shade, and the emblem in the middle of the cloth
      ctx.fillStyle = 'rgba(70, 18, 14, .25)';
      ctx.beginPath(); ctx.ellipse(mx + dir * 0.22, my + 0.35, 0.08, 0.5, dir * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const cx = (tx + mx) / 2 + dir * 0.17, cy = (ty + my) / 2 + 0.36;
      ctx.fillStyle = '#f0e6c8'; ctx.beginPath(); ctx.arc(cx, cy, 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0b33c'; ctx.beginPath(); ctx.arc(cx, cy, 0.1, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#4f86b5'; ctx.beginPath(); ctx.arc(cx, cy, 0.1, 0, Math.PI); ctx.fill();
      ctx.restore();
    }
  });
}

// Water against the boat's hull (Dec 14): a short sheet of the river that
// sits just in front of the boat and moves with it, so the hull is always
// down in the water, with the hull's dark reflection under the line and a
// curl of foam at the bow. Its ends fade into the river around it.
export function waterLap(colour) {
  const w = 5.2, h = 1.0;
  return piece(w, h, (ctx) => {
    const top = 0.12;
    const edge = new Path2D();
    edge.moveTo(0, h);
    for (let x = 0; x <= w + 0.001; x += 0.05) edge.lineTo(x, top + 0.035 * Math.sin(x * 3.1) + 0.02 * Math.sin(x * 7.3 + 1));
    edge.lineTo(w, h);
    edge.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, shade(colour, 0.1)); g.addColorStop(1, colour);
    ctx.fillStyle = g; ctx.fill(edge);
    ctx.save(); ctx.clip(edge);
    // The hull's reflection: a dark soft band under the line, broken by ripples.
    const mid = w / 2;
    for (let k = 0; k < 7; k++) {
      ctx.fillStyle = `rgba(40, 62, 64, ${0.2 - k * 0.025})`;
      const y = top + 0.08 + k * 0.08, half = 1.45 - k * 0.16;
      ctx.beginPath(); ctx.ellipse(mid, y, half, 0.03, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Pale reflection of the paper sail, in pieces.
    ctx.fillStyle = 'rgba(246, 239, 221, .22)';
    for (let k = 0; k < 4; k++) ctx.fillRect(mid - 0.45 + k * 0.08, top + 0.14 + k * 0.1, 0.9 - k * 0.2, 0.025);
    ctx.restore();
    // Crest line and foam curls at the bow (right) and a little at the stern.
    ctx.strokeStyle = 'rgba(250, 248, 238, .8)'; ctx.lineWidth = 0.035;
    ctx.beginPath();
    for (let x = 0.4; x <= w - 0.4; x += 0.05) { const y = top + 0.035 * Math.sin(x * 3.1) + 0.02 * Math.sin(x * 7.3 + 1) + 0.02; if (x === 0.4) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 248, 238, .95)';
    for (const [x, s] of [[mid + 1.7, 1], [mid + 1.35, 0.6], [mid - 1.65, 0.55]]) {
      ctx.beginPath();
      ctx.moveTo(x - 0.3 * s, top + 0.06 * s);
      ctx.quadraticCurveTo(x - 0.05 * s, top - 0.1 * s, x + 0.25 * s, top - 0.01 * s);
      ctx.quadraticCurveTo(x + 0.32 * s, top + 0.07 * s, x + 0.16 * s, top + 0.09 * s);
      ctx.quadraticCurveTo(x + 0.08 * s, top + 0.02 * s, x - 0.04 * s, top + 0.05 * s);
      ctx.closePath(); ctx.fill();
    }
    // Fade both ends into the river.
    ctx.globalCompositeOperation = 'destination-in';
    const f = ctx.createLinearGradient(0, 0, w, 0);
    f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(0.22, 'rgba(0,0,0,1)'); f.addColorStop(0.78, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = f; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }, { grainy: true, res: 1.2 });
}

// The wake behind the boat while it sails: streaks of foam trailing back.
export function wake() {
  const w = 3.6, h = 0.7;
  const r = seeded(77);
  return piece(w, h, (ctx) => {
    for (let k = 0; k < 14; k++) {
      const t = r();
      const x = w * (1 - t) - 0.3, y = 0.12 + t * 0.12 + r() * 0.3 * t;
      ctx.fillStyle = `rgba(250, 248, 238, ${0.85 * (1 - t) + 0.1})`;
      ctx.beginPath(); ctx.ellipse(x, y, 0.12 + (1 - t) * 0.3, 0.025 + (1 - t) * 0.02, -0.04, 0, Math.PI * 2); ctx.fill();
    }
  }, { grainy: false, res: 1.2 });
}

// ------------------------------------------------------------ Night (Dec 14)

// The lit windows of a plex, for the snowy evening at the end: warm light
// in most of its windows (some stay dark), the bars dark against it, a soft
// glow around each. Drawn on a sheet the size of the building, laid over it.
export function windowLights(building, seed) {
  const r = seeded(seed);
  return piece(building.w, building.h, (ctx) => {
    for (const [x, y, w, h, str, colour] of building.neon || []) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = `italic 500 ${0.36 * PX * 0.6}px 'Atlas Water Italic', Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = colour; ctx.shadowBlur = 0.25 * PX * 0.6;
      ctx.fillStyle = colour;
      for (let k = 0; k < 2; k++) ctx.fillText(str, (x + w / 2) * PX * 0.6, (y + h / 2) * PX * 0.6);
      ctx.restore();
    }
    for (const [x, y, w, h, arched] of building.windows) {
      if (r() < 0.28) continue;
      const warm = r() < 0.2 ? '#ffe3a3' : '#ffc96b';
      const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.95);
      glow.addColorStop(0, 'rgba(255, 196, 110, .35)'); glow.addColorStop(1, 'rgba(255, 196, 110, 0)');
      ctx.fillStyle = glow; ctx.fillRect(x - w, y - h * 0.5, w * 3, h * 2);
      ctx.fillStyle = warm;
      if (arched) {
        ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      } else ctx.fillRect(x, y, w, h);
      // a curtain or a lamp inside, now and then
      if (r() < 0.4) { ctx.fillStyle = 'rgba(190, 110, 60, .45)'; ctx.fillRect(x, y, w * (0.25 + r() * 0.2), h); }
      ctx.fillStyle = 'rgba(90, 60, 30, .8)';
      ctx.fillRect(x + w / 2 - 0.03, y + 0.05, 0.06, h - 0.05);
      ctx.fillRect(x, y + h * 0.45, w, 0.05);
    }
  }, { grainy: false, res: 0.6 });
}

// A round soft glow (street lamps), and warm light streaks on the river.
export function glow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 244, 210, 1)'); g.addColorStop(0.08, 'rgba(255, 228, 170, 1)'); g.addColorStop(0.22, 'rgba(255, 205, 130, .55)');
  g.addColorStop(0.55, 'rgba(255, 190, 110, .16)'); g.addColorStop(1, 'rgba(255, 190, 110, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return canvas;
}
export function riverLights(width) {
  const r = seeded(91);
  return piece(width, 1.2, (ctx) => {
    for (let k = 0; k < width * 1.6; k++) {
      const x = r() * width, y = 0.1 + r() * 1.0, len = 0.15 + r() * 0.7;
      ctx.fillStyle = `rgba(255, ${190 + Math.floor(r() * 50)}, 120, ${0.25 + r() * 0.55})`;
      ctx.fillRect(x, y, len, 0.035 + r() * 0.03);
    }
  }, { grainy: false, res: 0.5 });
}

// ------------------------------------------------------------ People (Dec 14)

// Montrealers in cut paper, seen from the side, facing right, feet at the
// bottom middle of the sheet. Frames 'a' and 'b' are the two steps of a
// walk; 'stand' is standing still. Coats, tuques and scarves from a seed.
const COATS = ['#2f4f6e', '#8e3b2f', '#3f6b5b', '#b5853a', '#5a4b6e', '#6f6a60', '#a9573f', '#2d2b28'];
const SKINS = ['#e9c4a3', '#c99a73', '#a8754f', '#7a5238', '#f0d2b6'];
const HATS = ['#c0392f', '#e0b33c', '#3f6f8f', '#2d2b28', '#e9e4d8', '#3f6b5b'];
// kind: 'plain', 'elder' (a cane, a flat cap, grey hair, a little bent),
// 'kid' (drawn the same, shown smaller, with a school bag), 'hijab',
// 'beard', 'long' (long hair), 'backpack', 'jogger' (running).
const HAIR = ['#2d2420', '#5a3d2a', '#c9a46a', '#1f1d1a', '#8e8a84', '#7a3b22'];
function walker(ctx, r, frame, cx, feet, opts = {}) {
  const kind = opts.kind ?? 'plain';
  const coat = COATS[Math.floor(r() * COATS.length)], skin = SKINS[Math.floor(r() * SKINS.length)];
  const pants = r() < 0.5 ? '#2b2a2e' : '#3e4a5c';
  const jog = kind === 'jogger', elder = kind === 'elder';
  const long = !jog && r() < 0.4, scarf = !jog && kind !== 'hijab' && r() < 0.4, hat = HATS[Math.floor(r() * HATS.length)];
  const tuque = (kind === 'plain' || kind === 'kid' || kind === 'backpack' || (kind === 'beard' && r() < 0.5)) && r() < 0.7;
  const hairColour = elder ? ['#d9d6cf', '#b9b5ad'][Math.floor(r() * 2)] : HAIR[Math.floor(r() * HAIR.length)];
  const lean = elder ? 0.07 : jog ? 0.06 : 0;
  const hip = feet - 0.78, shoulder = feet - 1.3;
  const step = frame === 'a' ? 1 : frame === 'b' ? -0.25 : 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Legs (far one darker) and shoes; a runner's stride is longer, knees bent.
  const stride = jog ? 0.34 : 0.22;
  const legs = frame === 'stand' ? [[-0.08, 0.05], [0.08, -0.03]] : [[-stride * 0.9 * step, 0], [stride * step, 0]];
  legs.forEach(([dx], i) => {
    ctx.strokeStyle = i ? pants : shade(pants, -0.3); ctx.lineWidth = 0.13;
    ctx.beginPath(); ctx.moveTo(cx, hip);
    if (jog) ctx.lineTo(cx + dx * 0.4 + 0.08 * (i ? 1 : -0.4), hip + 0.38);
    ctx.lineTo(cx + dx, feet - 0.06 - (jog && i === 0 && frame === 'a' ? 0.12 : 0)); ctx.stroke();
    ctx.fillStyle = jog ? '#e9e4d8' : '#1f1d1a';
    ctx.beginPath(); ctx.ellipse(cx + dx + 0.05, feet - 0.04 - (jog && i === 0 && frame === 'a' ? 0.12 : 0), 0.1, 0.045, 0, 0, Math.PI * 2); ctx.fill();
  });
  const sx = cx + lean, sy = shoulder + (elder ? 0.04 : 0);
  // Far arm (a runner's bent at the elbow).
  const swing = frame === 'stand' ? 0 : 0.18 * step;
  ctx.strokeStyle = shade(coat, -0.28); ctx.lineWidth = 0.11;
  ctx.beginPath(); ctx.moveTo(sx, sy + 0.08);
  if (jog) { ctx.lineTo(sx + 0.15 * step, sy + 0.32); ctx.lineTo(sx + 0.3 * step, sy + 0.18); } else ctx.lineTo(sx + swing, sy + 0.5);
  ctx.stroke();
  // A bag on the back.
  if (kind === 'backpack' || kind === 'kid') {
    const bag = ['#c0392f', '#3f6f8f', '#e0b33c', '#3f6b5b'][Math.floor(r() * 4)];
    ctx.fillStyle = bag; ctx.beginPath(); ctx.roundRect(sx - 0.34, sy + 0.04, 0.22, 0.48, 0.06); ctx.fill();
    ctx.fillStyle = shade(bag, -0.2); ctx.fillRect(sx - 0.33, sy + 0.3, 0.2, 0.05);
  }
  // Coat (a short jacket on a runner).
  ctx.fillStyle = coat;
  const hem = hip + (jog ? -0.02 : long ? 0.32 : 0.06);
  ctx.beginPath();
  ctx.moveTo(sx - 0.15, sy); ctx.lineTo(sx + 0.15, sy);
  ctx.lineTo(cx + 0.2, hem); ctx.lineTo(cx - 0.2, hem);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 235, .12)'; ctx.fillRect(sx - 0.15, sy, 0.08, hem - sy);
  if (scarf) { ctx.fillStyle = HATS[Math.floor(r() * HATS.length)]; ctx.fillRect(sx - 0.12, sy - 0.04, 0.24, 0.09); ctx.fillRect(sx - 0.1, sy + 0.04, 0.07, 0.22); }
  // Near arm (with whatever it carries).
  ctx.strokeStyle = shade(coat, -0.12); ctx.lineWidth = 0.11;
  let hand = opts.hand ?? [sx - swing, sy + 0.52];
  if (elder && !opts.hand) hand = [sx + 0.24, sy + 0.56];
  ctx.beginPath(); ctx.moveTo(sx, sy + 0.08);
  if (jog && !opts.hand) { ctx.lineTo(sx - 0.12 * step, sy + 0.32); hand = [sx - 0.02 * step + 0.1, sy + 0.2]; }
  ctx.lineTo(...hand); ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hand[0], hand[1], 0.045, 0, Math.PI * 2); ctx.fill();
  if (opts.cup) { rect(ctx, hand[0] - 0.04, hand[1] - 0.14, 0.09, 0.13, '#f3efe6'); rect(ctx, hand[0] - 0.04, hand[1] - 0.1, 0.09, 0.04, '#8a6a47'); }
  if (elder) { // the cane
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(hand[0] - 0.08, hand[1] - 0.03); ctx.quadraticCurveTo(hand[0], hand[1] - 0.09, hand[0] + 0.02, hand[1]); ctx.lineTo(hand[0] + 0.06 + swing * 0.3, feet - 0.02); ctx.stroke();
  }
  // Head.
  const hx = sx + 0.02, hy = sy - 0.2;
  if (kind === 'long') { // long hair: volume behind the head, falling past the shoulders
    ctx.fillStyle = hairColour;
    ctx.beginPath();
    ctx.moveTo(hx + 0.04, hy - 0.17);
    ctx.bezierCurveTo(hx - 0.2, hy - 0.2, hx - 0.25, hy + 0.05, hx - 0.22, hy + 0.22);
    ctx.bezierCurveTo(hx - 0.2, sy + 0.18, hx - 0.14, sy + 0.32, hx - 0.06, sy + 0.34);
    ctx.quadraticCurveTo(hx - 0.04, sy + 0.24, hx + 0.0, sy + 0.2);
    ctx.lineTo(hx + 0.02, hy + 0.08);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(hairColour, 0.25); ctx.lineWidth = 0.012; // a few strands
    for (const d of [-0.1, -0.04]) { ctx.beginPath(); ctx.moveTo(hx + d, hy - 0.12); ctx.quadraticCurveTo(hx + d - 0.12, hy + 0.15, hx + d - 0.06, sy + 0.25); ctx.stroke(); }
  }
  if (kind === 'hijab') { // the scarf round the head and down to the shoulders
    const scarfColour = ['#3f6b5b', '#8e3b2f', '#5a4b6e', '#2f4f6e', '#b5853a', '#e9e4d8'][Math.floor(r() * 6)];
    ctx.fillStyle = scarfColour;
    ctx.beginPath(); ctx.arc(hx - 0.01, hy - 0.01, 0.19, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx - 0.2, hy); ctx.lineTo(hx - 0.22, sy + 0.22); ctx.lineTo(hx + 0.16, sy + 0.18); ctx.lineTo(hx + 0.14, hy + 0.08); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx, hy, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 0.14, hy + 0.02, 0.035, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.arc(hx + 0.07, hy - 0.02, 0.016, 0, Math.PI * 2); ctx.fill();
  if (kind === 'hijab') return; // the scarf covers the hair
  if (kind === 'beard') {
    ctx.fillStyle = hairColour;
    ctx.beginPath(); ctx.moveTo(hx - 0.06, hy + 0.02); ctx.quadraticCurveTo(hx - 0.02, hy + 0.2, hx + 0.1, hy + 0.16); ctx.quadraticCurveTo(hx + 0.15, hy + 0.1, hx + 0.14, hy + 0.06); ctx.lineTo(hx + 0.04, hy + 0.07); ctx.closePath(); ctx.fill();
  }
  if (jog) { // headband
    ctx.fillStyle = hairColour; ctx.beginPath(); ctx.arc(hx - 0.02, hy - 0.02, 0.155, Math.PI * 0.95, Math.PI * 2.02); ctx.lineTo(hx - 0.06, hy + 0.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HATS[Math.floor(r() * HATS.length)]; ctx.fillRect(hx - 0.16, hy - 0.1, 0.3, 0.06);
  } else if (elder) { // grey hair and a flat cap
    ctx.fillStyle = hairColour; ctx.beginPath(); ctx.arc(hx - 0.02, hy + 0.0, 0.15, Math.PI * 0.85, Math.PI * 1.3); ctx.lineTo(hx - 0.05, hy + 0.04); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ['#5f574b', '#3e4a5c', '#6f5a43'][Math.floor(r() * 3)];
    ctx.beginPath(); ctx.ellipse(hx, hy - 0.1, 0.17, 0.08, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 0.08, hy - 0.11); ctx.lineTo(hx + 0.26, hy - 0.08); ctx.lineTo(hx + 0.1, hy - 0.06); ctx.closePath(); ctx.fill();
  } else if (tuque) {
    ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(hx - 0.01, hy - 0.03, 0.16, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.fillRect(hx - 0.17, hy - 0.06, 0.32, 0.06);
    ctx.fillStyle = shade(hat, 0.25); ctx.beginPath(); ctx.arc(hx - 0.01, hy - 0.21, 0.055, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'long') {
    // the crown, and a soft fringe swept over the forehead to the ear
    ctx.fillStyle = hairColour;
    ctx.beginPath();
    ctx.moveTo(hx - 0.16, hy + 0.04);
    ctx.arc(hx - 0.01, hy - 0.01, 0.16, Math.PI * 0.95, Math.PI * 1.85);
    ctx.quadraticCurveTo(hx + 0.17, hy - 0.06, hx + 0.12, hy - 0.04);
    ctx.quadraticCurveTo(hx + 0.02, hy - 0.08, hx - 0.03, hy + 0.02);
    ctx.quadraticCurveTo(hx - 0.06, hy + 0.1, hx - 0.06, hy + 0.14);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = hairColour;
    ctx.beginPath(); ctx.arc(hx - 0.02, hy - 0.02, 0.155, Math.PI * 0.95, Math.PI * 2.02); ctx.lineTo(hx - 0.06, hy + 0.05); ctx.closePath(); ctx.fill();
    if (kind === 'bun') { // hair drawn back into a bun, with its band
      ctx.beginPath(); ctx.arc(hx - 0.16, hy - 0.13, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(hairColour, 0.22); ctx.beginPath(); ctx.arc(hx - 0.14, hy - 0.15, 0.03, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = HATS[Math.floor(r() * HATS.length)]; ctx.fillRect(hx - 0.13, hy - 0.11, 0.035, 0.06);
    }
  }
}
export const PERSON = { w: 1.2, h: 2.0 };
export function person(seed, frame = 'a', opts = {}) {
  return piece(PERSON.w, PERSON.h, (ctx) => walker(ctx, seeded(seed), frame, PERSON.w / 2, PERSON.h, opts), { grainy: true, res: 1.3 });
}
// Someone walking a dog on a leash; the dog trots ahead.
export const DOG_WALKER = { w: 2.6, h: 2.0 };
export function dogWalker(seed, frame = 'a') {
  return piece(DOG_WALKER.w, DOG_WALKER.h, (ctx) => {
    const r = seeded(seed);
    const fur = ['#c9a46a', '#3b3530', '#e9e2d2', '#8a5a3a'][Math.floor(r() * 4)];
    const cx = 0.55, feet = DOG_WALKER.h;
    walker(ctx, r, frame, cx, feet, { hand: [cx + 0.32, feet - 0.85] });
    // The dog.
    const dx = 1.85, back = feet - 0.5;
    const step = frame === 'a' ? 0.1 : -0.1;
    ctx.strokeStyle = shade(fur, -0.2); ctx.lineWidth = 0.08; ctx.lineCap = 'round';
    for (const [lx, s] of [[-0.3, step], [0.25, -step]]) { ctx.beginPath(); ctx.moveTo(dx + lx, back + 0.1); ctx.lineTo(dx + lx + s, feet - 0.03); ctx.stroke(); }
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(dx, back + 0.05, 0.42, 0.17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(dx + 0.42, back - 0.14, 0.15, 0.13, 0, 0, Math.PI * 2); ctx.fill(); // head
    ctx.beginPath(); ctx.ellipse(dx + 0.56, back - 0.1, 0.1, 0.06, 0, 0, Math.PI * 2); ctx.fill(); // muzzle
    ctx.fillStyle = shade(fur, -0.3); ctx.beginPath(); ctx.ellipse(dx + 0.36, back - 0.2, 0.05, 0.11, -0.4, 0, Math.PI * 2); ctx.fill(); // ear
    ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.arc(dx + 0.65, back - 0.11, 0.025, 0, Math.PI * 2); ctx.arc(dx + 0.46, back - 0.17, 0.018, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fur; ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.moveTo(dx - 0.4, back); ctx.quadraticCurveTo(dx - 0.55, back - 0.2 - step, dx - 0.5, back - 0.32); ctx.stroke(); // tail
    rect(ctx, dx + 0.3, back - 0.06, 0.06, 0.12, '#c0392f'); // collar
    // The leash, slack.
    ctx.strokeStyle = '#3b2f28'; ctx.lineWidth = 0.022;
    ctx.beginPath(); ctx.moveTo(cx + 0.32, feet - 0.85); ctx.quadraticCurveTo(dx - 0.1, feet - 0.6, dx + 0.32, back - 0.02); ctx.stroke();
  }, { grainy: true, res: 1.3 });
}
// A cyclist on a city bike (the wheels are drawn apart, to turn).
export const BIKE = { w: 2.4, h: 2.3, r: 0.42, back: [0.55, 1.88], front: [1.85, 1.88] };
export function cyclist(seed, frame = 'a') {
  return piece(BIKE.w, BIKE.h, (ctx) => {
    const r = seeded(seed);
    const coat = COATS[Math.floor(r() * COATS.length)], skin = SKINS[Math.floor(r() * SKINS.length)], hat = HATS[Math.floor(r() * HATS.length)];
    const bikeColour = ['#3f6b5b', '#2f4f6e', '#8e3b2f', '#e9e4d8'][Math.floor(r() * 4)];
    const [bx, by] = BIKE.back, [fx, fy] = BIKE.front;
    const crank = [1.15, 1.85], seat = [0.95, 1.12], bar = [1.68, 1.05];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Far leg.
    const pedal = frame === 'a' ? [[0.22, 0.05], [-0.22, -0.05]] : [[0.0, 0.22], [0.0, -0.22]];
    const hip = [seat[0] + 0.02, seat[1] - 0.05];
    const leg = (p, colour) => {
      const foot = [crank[0] + p[0], crank[1] + p[1]];
      const knee = [(hip[0] + foot[0]) / 2 + 0.22, (hip[1] + foot[1]) / 2 - 0.08];
      ctx.strokeStyle = colour; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...knee); ctx.lineTo(...foot); ctx.stroke();
      ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.ellipse(foot[0] + 0.04, foot[1], 0.09, 0.04, 0, 0, Math.PI * 2); ctx.fill();
    };
    leg(pedal[1], '#1f2228');
    // Frame.
    ctx.strokeStyle = bikeColour; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(crank[0], crank[1]); ctx.lineTo(seat[0], seat[1] + 0.1); ctx.lineTo(bx, by);
    ctx.moveTo(crank[0], crank[1]); ctx.lineTo(bar[0] - 0.05, bar[1] + 0.2); ctx.lineTo(fx, fy);
    ctx.moveTo(seat[0], seat[1] + 0.12); ctx.lineTo(bar[0] - 0.05, bar[1] + 0.2); ctx.stroke();
    ctx.strokeStyle = '#2b2a28'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(bar[0] - 0.05, bar[1] + 0.2); ctx.lineTo(bar[0], bar[1]); ctx.lineTo(bar[0] - 0.14, bar[1] - 0.02); ctx.stroke();
    rect(ctx, seat[0] - 0.12, seat[1] + 0.03, 0.24, 0.06, '#2b2a28');
    ctx.fillStyle = '#e9e4d8'; ctx.beginPath(); ctx.arc(crank[0], crank[1], 0.07, 0, Math.PI * 2); ctx.fill();
    rect(ctx, fx - 0.05, bar[1] + 0.12, 0.26, 0.16, '#8a6a47'); // a basket
    // Body, leaning forward to the bars.
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.moveTo(hip[0] - 0.15, hip[1] + 0.05); ctx.lineTo(hip[0] + 0.12, hip[1] + 0.05); ctx.lineTo(hip[0] + 0.42, hip[1] - 0.52); ctx.lineTo(hip[0] + 0.12, hip[1] - 0.62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(coat, -0.15); ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.moveTo(hip[0] + 0.3, hip[1] - 0.5); ctx.lineTo(bar[0] - 0.08, bar[1]); ctx.stroke();
    const head = [hip[0] + 0.4, hip[1] - 0.78];
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(head[0], head[1], 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(head[0] - 0.01, head[1] - 0.02, 0.155, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.fillRect(head[0] - 0.16, head[1] - 0.05, 0.3, 0.05);
    leg(pedal[0], '#2b2e36');
  }, { grainy: true, res: 1.3 });
}
export function bikeWheel() {
  const d = BIKE.r * 2 + 0.1;
  return piece(d, d, (ctx) => {
    const c = d / 2;
    ctx.strokeStyle = '#26241f'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.arc(c, c, BIKE.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(60, 58, 52, .8)'; ctx.lineWidth = 0.015;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(a) * BIKE.r, c + Math.sin(a) * BIKE.r); ctx.stroke(); }
    ctx.fillStyle = '#8d8a82'; ctx.beginPath(); ctx.arc(c, c, 0.05, 0, Math.PI * 2); ctx.fill();
  }, { grainy: false, res: 1.3 });
}

// Someone in a wheelchair (the big wheel drawn apart, to turn), and a
// parent pushing a stroller.
export const CHAIR = { w: 1.5, h: 1.8, wheel: [0.62, 1.38], r: 0.4 };
export function wheelchair(seed) {
  return piece(CHAIR.w, CHAIR.h, (ctx) => {
    const r = seeded(seed);
    const coat = COATS[Math.floor(r() * COATS.length)], skin = SKINS[Math.floor(r() * SKINS.length)];
    const pants = '#2b2a2e', feet = CHAIR.h;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Chair frame, seat, footrest, small front caster.
    ctx.strokeStyle = '#3a3936'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(0.4, 0.75); ctx.lineTo(0.45, 1.25); ctx.lineTo(1.05, 1.25); ctx.lineTo(1.15, 1.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.4, 0.75); ctx.lineTo(0.28, 0.72); ctx.stroke(); // push handle
    ctx.fillStyle = '#26241f'; ctx.beginPath(); ctx.arc(1.12, feet - 0.1, 0.09, 0, Math.PI * 2); ctx.fill();
    // Legs on the footrest, the body sitting up.
    ctx.strokeStyle = pants; ctx.lineWidth = 0.13;
    ctx.beginPath(); ctx.moveTo(0.55, 1.15); ctx.lineTo(1.0, 1.15); ctx.lineTo(1.08, 1.55); ctx.stroke();
    ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.ellipse(1.15, 1.6, 0.1, 0.045, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.moveTo(0.42, 0.55); ctx.lineTo(0.72, 0.55); ctx.lineTo(0.78, 1.2); ctx.lineTo(0.42, 1.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(coat, -0.15); ctx.lineWidth = 0.11;
    ctx.beginPath(); ctx.moveTo(0.6, 0.62); ctx.lineTo(0.66, 1.0); ctx.lineTo(0.62, 1.22); ctx.stroke(); // arm on the wheel
    const scarfColour = HATS[Math.floor(r() * HATS.length)];
    ctx.fillStyle = scarfColour; ctx.fillRect(0.46, 0.5, 0.26, 0.08);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0.6, 0.36, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0.74, 0.38, 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.arc(0.67, 0.34, 0.016, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = HAIR[Math.floor(r() * HAIR.length)];
    ctx.beginPath(); ctx.arc(0.58, 0.34, 0.155, Math.PI * 0.95, Math.PI * 2.02); ctx.lineTo(0.54, 0.41); ctx.closePath(); ctx.fill();
  }, { grainy: true, res: 1.3 });
}
export function chairWheel() {
  const d = CHAIR.r * 2 + 0.1;
  return piece(d, d, (ctx) => {
    const c = d / 2;
    ctx.strokeStyle = '#26241f'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.arc(c, c, CHAIR.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8d8a82'; ctx.lineWidth = 0.02;
    ctx.beginPath(); ctx.arc(c, c, CHAIR.r - 0.07, 0, Math.PI * 2); ctx.stroke(); // push rim
    ctx.strokeStyle = 'rgba(60, 58, 52, .8)'; ctx.lineWidth = 0.014;
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(a) * CHAIR.r, c + Math.sin(a) * CHAIR.r); ctx.stroke(); }
  }, { grainy: false, res: 1.3 });
}
export const STROLLER = { w: 2.3, h: 2.0 };
export function strollerWalker(seed, frame = 'a') {
  return piece(STROLLER.w, STROLLER.h, (ctx) => {
    const r = seeded(seed);
    const cx = 0.55, feet = STROLLER.h;
    walker(ctx, r, frame, cx, feet, { hand: [cx + 0.46, feet - 0.95], kind: ['long', 'bun', 'plain'][Math.floor(r() * 3)] });
    const pram = ['#2f4f6e', '#3f6b5b', '#8e3b2f', '#5a4b6e'][Math.floor(r() * 4)];
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2b2a28'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(cx + 0.46, feet - 0.95); ctx.lineTo(1.2, feet - 0.62); ctx.stroke(); // handle
    ctx.beginPath(); ctx.moveTo(1.25, feet - 0.4); ctx.lineTo(1.32, feet - 0.12); ctx.moveTo(1.9, feet - 0.4); ctx.lineTo(1.84, feet - 0.12); ctx.stroke();
    ctx.fillStyle = pram;
    ctx.beginPath(); ctx.moveTo(1.15, feet - 0.66); ctx.lineTo(2.0, feet - 0.66); ctx.quadraticCurveTo(2.02, feet - 0.32, 1.7, feet - 0.32); ctx.lineTo(1.25, feet - 0.32); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1.6, feet - 0.66); ctx.quadraticCurveTo(1.68, feet - 1.1, 2.0, feet - 0.9); ctx.lineTo(2.0, feet - 0.66); ctx.closePath(); ctx.fill(); // hood
    ctx.fillStyle = '#f2e8d4'; ctx.beginPath(); ctx.arc(1.82, feet - 0.72, 0.08, 0, Math.PI * 2); ctx.fill(); // the baby
    ctx.fillStyle = '#26241f';
    for (const x of [1.32, 1.84]) { ctx.beginPath(); ctx.arc(x, feet - 0.1, 0.09, 0, Math.PI * 2); ctx.fill(); }
  }, { grainy: true, res: 1.3 });
}

// ---- Street furniture for the start (Dec 14): a BIXI station, and a bench
// with someone reading the paper, a few pigeons at their feet.
export const BIXI = { w: 5.4, h: 2.2 };
export function bixiStation() {
  return piece(BIXI.w, BIXI.h, (ctx) => {
    const g = BIXI.h;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the pay kiosk, with its little solar panel
    rect(ctx, 0.15, g - 1.75, 0.42, 1.75, '#d5d0c4');
    rect(ctx, 0.15, g - 1.75, 0.42, 0.16, '#c0392f');
    rect(ctx, 0.22, g - 1.4, 0.28, 0.32, '#3b3936');
    ctx.fillStyle = '#2f3a4a'; ctx.beginPath(); ctx.moveTo(0.05, g - 1.82); ctx.lineTo(0.7, g - 2.05); ctx.lineTo(0.78, g - 1.95); ctx.lineTo(0.12, g - 1.72); ctx.closePath(); ctx.fill();
    rect(ctx, 0.4, g - 1.95, 0.04, 0.2, '#8d8a82');
    // the docks and the bikes in them
    rect(ctx, 0.7, g - 0.12, BIXI.w - 0.8, 0.12, '#8d8a82');
    for (let k = 0; k < 4; k++) {
      const x = 1.0 + k * 1.1;
      rect(ctx, x + 0.65, g - 0.7, 0.1, 0.6, '#5a5a58');
      ctx.strokeStyle = '#2a2826'; ctx.lineWidth = 0.05;
      for (const wx of [x + 0.12, x + 0.86]) { ctx.beginPath(); ctx.arc(wx, g - 0.32, 0.26, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = '#e6e2d8'; ctx.lineWidth = 0.08; // the white-and-red frame
      ctx.beginPath(); ctx.moveTo(x + 0.12, g - 0.32); ctx.lineTo(x + 0.42, g - 0.32); ctx.lineTo(x + 0.72, g - 0.62); ctx.lineTo(x + 0.86, g - 0.32); ctx.moveTo(x + 0.42, g - 0.32); ctx.lineTo(x + 0.32, g - 0.68); ctx.stroke();
      rect(ctx, x + 0.62, g - 0.82, 0.3, 0.16, '#c0392f'); // the front basket
      rect(ctx, x + 0.22, g - 0.74, 0.22, 0.05, '#2a2826'); // seat
    }
  }, { grainy: true, res: 1.2 });
}
export const BENCH = { w: 2.6, h: 2.0 };
export function benchReader(seed) {
  return piece(BENCH.w, BENCH.h, (ctx) => {
    const r = seeded(seed);
    const g = BENCH.h, coat = COATS[Math.floor(r() * COATS.length)], skin = SKINS[Math.floor(r() * SKINS.length)];
    ctx.lineCap = 'round';
    // the bench: green slats on iron legs
    for (const y of [g - 0.95, g - 0.8, g - 0.65]) rect(ctx, 0.1, y, 2.2, 0.09, '#3f6b5b');
    rect(ctx, 0.1, g - 0.5, 2.2, 0.08, '#3f6b5b');
    for (const x of [0.25, 2.05]) { rect(ctx, x, g - 1.0, 0.08, 1.0, COLOURS.iron); }
    // someone sitting with the paper open
    const hx = 1.1, sy = g - 0.5;
    ctx.strokeStyle = '#2b2a2e'; ctx.lineWidth = 0.13;
    ctx.beginPath(); ctx.moveTo(hx, sy); ctx.lineTo(hx + 0.42, sy); ctx.lineTo(hx + 0.46, g - 0.05); ctx.stroke();
    ctx.fillStyle = '#1f1d1a'; ctx.beginPath(); ctx.ellipse(hx + 0.52, g - 0.04, 0.1, 0.045, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(hx - 0.12, sy + 0.03); ctx.lineTo(hx + 0.18, sy + 0.03); ctx.lineTo(hx + 0.14, sy - 0.62); ctx.lineTo(hx - 0.14, sy - 0.62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx + 0.02, sy - 0.8, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = HAIR[Math.floor(r() * HAIR.length)]; ctx.beginPath(); ctx.arc(hx, sy - 0.82, 0.155, Math.PI * 0.95, Math.PI * 2.02); ctx.fill();
    // the newspaper, held up, folded
    ctx.fillStyle = '#efeadf'; ctx.beginPath(); ctx.moveTo(hx + 0.2, sy - 0.78); ctx.lineTo(hx + 0.62, sy - 0.85); ctx.lineTo(hx + 0.6, sy - 0.32); ctx.lineTo(hx + 0.2, sy - 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(60, 55, 48, .5)'; for (let y = sy - 0.75; y < sy - 0.38; y += 0.07) ctx.fillRect(hx + 0.26, y, 0.3, 0.02);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx + 0.22, sy - 0.48, 0.045, 0, Math.PI * 2); ctx.fill();
    // pigeons
    for (const [px, dir] of [[0.45, 1], [2.2, -1]]) {
      ctx.save(); ctx.translate(px, g - 0.02); ctx.scale(dir, 1);
      ctx.fillStyle = '#8a8d94'; ctx.beginPath(); ctx.ellipse(0, -0.12, 0.14, 0.08, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6c7078'; ctx.beginPath(); ctx.arc(0.12, -0.22, 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5f8a7c'; ctx.fillRect(0.08, -0.19, 0.06, 0.04); // the green neck
      ctx.fillStyle = '#c97a5a'; ctx.fillRect(0.0, -0.05, 0.015, 0.05); ctx.fillRect(0.04, -0.05, 0.015, 0.05);
      ctx.restore();
    }
  }, { grainy: true, res: 1.3 });
}

// A bit of foam left on the water behind the boat (Dec 14: the wake is now
// foam that stays where it was made and spreads and fades, instead of a
// streak towed along).
export function foam(seed) {
  const r = seeded(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 96; canvas.height = 40;
  const ctx = canvas.getContext('2d');
  ctx.scale(96, 96);
  ctx.fillStyle = 'rgba(250, 248, 238, .95)';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0.2 + r() * 0.6, 0.2 + r() * 0.07, 0.08 + r() * 0.12, 0.022 + r() * 0.02, (r() - 0.5) * 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(250, 248, 238, .6)';
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(0.1 + r() * 0.8, 0.15 + r() * 0.2, 0.012 + r() * 0.012, 0, Math.PI * 2); ctx.fill(); }
  return canvas;
}

// A short stroke of foam, tapered at both ends: the arms of the V-shaped
// wake are drawn with these, laid end to end.
export function foamStroke(seed) {
  const r = seeded(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 24;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(250, 248, 238, .95)';
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.quadraticCurveTo(40, 4 + r() * 3, 124, 11);
  ctx.quadraticCurveTo(40, 19 - r() * 3, 4, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(250, 248, 238, .7)';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(20 + r() * 90, 8 + r() * 8, 1.5 + r() * 2, 0, Math.PI * 2); ctx.fill(); }
  return canvas;
}
