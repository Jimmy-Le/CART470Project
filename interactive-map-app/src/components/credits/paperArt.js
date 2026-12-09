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
export function plex(seed, shop = null) {
  const r = seeded(seed);
  const floors = r() < 0.55 ? 3 : 2;
  const w = 5.2 + r() * 1.8;
  const floorH = 1.85;
  const base = 0.5;
  const corniceH = 0.55;
  const h = base + floors * floorH + corniceH + 0.2;
  const brick = BRICKS[Math.floor(r() * BRICKS.length)];
  const stairsLeft = r() < 0.5;
  const arched = r() < 0.4;
  const door = DOORS[Math.floor(r() * DOORS.length)];
  const top = h - base - floors * floorH; // where the walls begin
  const art = piece(w, h, (ctx) => {
    // Facade, cornice and base.
    rect(ctx, 0, top, w, h - top, brick);
    rect(ctx, -0.1, top - corniceH, w + 0.2, corniceH, shade(brick, -0.45));
    for (let x = 0.15; x < w - 0.1; x += 0.36) rect(ctx, x, top - 0.16, 0.18, 0.16, shade(brick, -0.25));
    rect(ctx, 0, h - base, w, base, shade(brick, -0.2));
    // Windows and doors on every floor.
    const bay = w / 3;
    for (let f = 0; f < floors; f++) {
      const y = top + f * floorH + 0.35;
      for (let b = 0; b < 3; b++) {
        if (shop && f === floors - 1) continue; // the shop front is drawn below
        const isDoor = f === floors - 1 && b === (stairsLeft ? 0 : 2);
        const upperDoor = f === floors - 2 && b === (stairsLeft ? 0 : 2);
        const x = b * bay + bay * 0.28;
        const ww = bay * 0.44, wh = isDoor || upperDoor ? floorH - 0.35 : floorH * 0.55;
        // Stone lintel, then the opening (lit or dark).
        rect(ctx, x - 0.08, y - 0.14, ww + 0.16, 0.14, shade(brick, 0.35));
        const lit = r() < 0.5;
        ctx.fillStyle = isDoor || upperDoor ? door : lit ? COLOURS.glass : COLOURS.glassDark;
        if (arched && !isDoor && !upperDoor) {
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
        if (!isDoor && !upperDoor) {
          // Window bars, cut so the light shows through.
          rect(ctx, x + ww / 2 - 0.03, y + 0.05, 0.06, wh - 0.05, COLOURS.cream);
          rect(ctx, x, y + wh * 0.45, ww, 0.05, COLOURS.cream);
        }
      }
      // Balcony slab and railing on the upper floors.
      if (f < floors - 1) {
        const by = top + (f + 1) * floorH;
        rect(ctx, 0.05, by - 0.06, w - 0.1, 0.12, COLOURS.iron);
        rect(ctx, 0.05, by - 0.75, w - 0.1, 0.06, COLOURS.iron);
        for (let x = 0.1; x < w - 0.1; x += 0.18) rect(ctx, x, by - 0.75, 0.035, 0.7, COLOURS.iron);
      }
    }
    // The shop on the ground floor: big window, door, striped awning, sign.
    if (shop) {
      const y = top + (floors - 1) * floorH;
      const awning = AWNINGS[Math.floor(r() * AWNINGS.length)];
      const signY = y + 0.12;
      rect(ctx, 0.25, signY, w - 0.5, 0.42, shade(brick, -0.5));
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#f1e6c8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `italic 500 ${0.3 * PX}px 'Atlas Water Italic', Georgia, serif`;
      ctx.fillText(shop, (w / 2) * PX, (signY + 0.23) * PX);
      ctx.restore();
      // Awning, scalloped, in two colours.
      const ay = signY + 0.5;
      for (let x = 0.2, k = 0; x < w - 0.2; x += 0.42, k++) {
        ctx.fillStyle = k % 2 ? COLOURS.cream : awning;
        ctx.beginPath();
        ctx.moveTo(x, ay); ctx.lineTo(x + 0.42, ay); ctx.lineTo(x + 0.46, ay + 0.42);
        ctx.arc(x + 0.25, ay + 0.42, 0.21, 0, Math.PI);
        ctx.closePath(); ctx.fill();
      }
      const wy = ay + 0.62, wh = h - base - wy - 0.05;
      rect(ctx, 0.35, wy, w * 0.55, wh, COLOURS.glass);
      rect(ctx, 0.35 + w * 0.275 - 0.03, wy, 0.06, wh, COLOURS.cream);
      rect(ctx, w * 0.68, wy - 0.1, w * 0.2, wh + 0.1, DOORS[Math.floor(r() * DOORS.length)]);
      rect(ctx, w * 0.7, wy, w * 0.16, wh * 0.45, COLOURS.glass);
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
  });
  // roof: height of the roof line above the bottom (for snow at the end).
  return { ...art, floors, floorH, base, top, stairsLeft, shop, roof: h - (top - corniceH) };
}

export function tree(seed, height = 4.2) {
  const r = seeded(seed);
  const leaf = LEAVES[Math.floor(r() * LEAVES.length)];
  const w = height * 0.72;
  return piece(w, height, (ctx) => {
    ctx.fillStyle = '#5b4a3a';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 0.12, height);
    ctx.lineTo(w / 2 - 0.06, height * 0.45);
    ctx.lineTo(w / 2 + 0.06, height * 0.45);
    ctx.lineTo(w / 2 + 0.12, height);
    ctx.fill();
    ctx.fillStyle = leaf;
    const blobs = 7 + Math.floor(r() * 5);
    for (let b = 0; b < blobs; b++) {
      const a = r() * Math.PI * 2, d = r() * w * 0.24;
      ctx.beginPath();
      ctx.arc(w / 2 + Math.cos(a) * d, height * 0.38 + Math.sin(a) * d * 0.9, w * (0.18 + r() * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
    // A few leaves cut out, and a lighter side.
    ctx.fillStyle = shade(leaf, 0.18);
    ctx.beginPath(); ctx.arc(w * 0.38, height * 0.3, w * 0.16, 0, Math.PI * 2); ctx.fill();
    cut(ctx, () => {
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        ctx.ellipse(w * (0.2 + r() * 0.6), height * (0.18 + r() * 0.4), 0.05, 0.1, r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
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
    ctx.fillStyle = COLOURS.far;
    for (let x = 0; x < 6.4; x += 0.8) { ctx.fillRect(x, 1.2, 0.72, 4.8); ctx.beginPath(); ctx.arc(x + 0.36, 1.2, 0.36, Math.PI, 0); ctx.fill(); }
    ctx.fillRect(6.4, 0.2, 1.6, 5.8);
  },
};
const LANDMARK_SIZE = { habitat: [5.6, 4.8], biosphere: [4.8, 4.6], clock: [3, 6], bridge: [14, 6], stadium: [7, 6], skyline: [11, 7], silo: [8, 6] };
export const LANDMARK_NAMES = Object.keys(LANDMARKS);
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
export function card(name, role) {
  const nameW = measure(name, `48px ${NAME_FONT}`) / 100;
  const roleW = role ? measure(role, `italic 500 32px ${ROLE_FONT}`) / 100 : 0;
  const w = Math.max(1.8, nameW, roleW) + 0.6;
  const h = role ? 1.25 : 0.95;
  return piece(w, h + 0.32, (ctx) => {
    rect(ctx, 0, 0.32, w, h, COLOURS.cream);
    rect(ctx, 0.08, 0.4, w - 0.16, h - 0.16, '#f7f2e6');
    // Text in pixels (fonts below 1px are not drawn reliably).
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLOURS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${0.48 * PX}px ${NAME_FONT}`;
    ctx.fillText(name, (w / 2) * PX, (0.32 + (role ? 0.62 : 0.66)) * PX);
    if (role) {
      ctx.fillStyle = '#6a5b49';
      ctx.font = `italic 500 ${0.32 * PX}px ${ROLE_FONT}`;
      ctx.fillText(role, (w / 2) * PX, (0.32 + 1.0) * PX);
    }
    ctx.restore();
    // The peg.
    rect(ctx, w / 2 - 0.08, 0, 0.16, 0.5, COLOURS.wood);
    rect(ctx, w / 2 - 0.08, 0.2, 0.16, 0.04, shade(COLOURS.wood, -0.35));
  });
}

// A Montréal street sign: white letters on blue, on its post.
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
    const sail = { l: poly([[-0.78, -0.64], [0, -1.87], [0, -0.64]]), r: poly([[0, -1.87], [0.78, -0.64], [0, -0.64]]) };
    const hull = poly([[-1.78, -0.9], [-1.5, -0.62], [1.5, -0.62], [1.78, -0.9], [1.12, 0.3], [-1.12, 0.3]]);
    const flankL = poly([[-1.78, -0.9], [-1.5, -0.62], [-0.78, -0.62], [-1.12, 0.3]]);
    const flankR = poly([[1.78, -0.9], [1.5, -0.62], [0.78, -0.62], [1.12, 0.3]]);
    const brim = poly([[-1.5, -0.62], [1.5, -0.62], [1.42, -0.44], [-1.42, -0.44]]);
    // Faces, back to front.
    ctx.fillStyle = PAPER.deep; ctx.fill(poly([[0, -1.87], [0.12, -1.62], [0.86, -0.64], [0.78, -0.64]])); // far side of the sail, peeking
    ctx.fillStyle = PAPER.lit; ctx.fill(sail.l);
    ctx.fillStyle = PAPER.shade; ctx.fill(sail.r);
    ctx.fillStyle = PAPER.mid; ctx.fill(hull);
    ctx.fillStyle = PAPER.lit; ctx.fill(flankL);
    ctx.fillStyle = PAPER.shade; ctx.fill(flankR);
    ctx.fillStyle = PAPER.lit; ctx.fill(brim);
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
    ctx.strokeStyle = PAPER.edge; ctx.lineWidth = 0.02;
    ctx.stroke(new Path2D('M-0.78 -0.64 L0 -1.87 M-1.78 -0.9 L-1.5 -0.62 M1.5 -0.62 L1.78 -0.9 M-1.5 -0.6 L-0.8 -0.6'));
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
export function sky() {
  return piece(16, 9, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 9);
    g.addColorStop(0, '#e2dccb');
    g.addColorStop(0.6, '#efe9d8');
    g.addColorStop(1, '#f3e6cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 9);
    ctx.fillStyle = 'rgba(244, 220, 170, .55)';
    ctx.beginPath(); ctx.arc(11.5, 3.2, 0.9, 0, Math.PI * 2); ctx.fill();
  }, { grainy: true, res: 0.3 });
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
