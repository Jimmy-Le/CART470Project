// Engraved building shapes for the built-up parts of Montréal and Île Jésus
// in today's era, in the same ink as the trees (treeShapes.js): small
// upright houses drawn in elevation, as old charts mark towns.
// Each returns { fill, lines } like drawBroadleaf: `fill` is the paper
// silhouette (hides what is behind), `lines` the ink.
import { fmt } from './treeShapes.js';

const box = (x0, y0, x1, y1) => `M${fmt([x0, y0])} H${x1.toFixed(2)} V${y1.toFixed(2)} H${x0.toFixed(2)}Z`;

// A house with a pitched roof.
export function drawHouse(x, y, s, rng) {
  const w = s * (.82 + rng() * .2);
  const h = s * (.5 + rng() * .12);
  const roof = s * (.36 + rng() * .1);
  const [l, r, top] = [x - w / 2, x + w / 2, y - h];
  const outline = `M${fmt([l, y])} L${fmt([l, top])} L${fmt([x, top - roof])} L${fmt([r, top])} L${fmt([r, y])}Z`;
  let lines = outline + ` M${fmt([x + w * .12, y])} v${(-h * .48).toFixed(2)}`;
  if (rng() < .45) lines += ` M${fmt([x + w * .24, top - roof * .5])} v${(-roof * .45).toFixed(2)}`;
  return { fill: outline, lines };
}

// A Montréal "plex": flat roof under a cornice, with the outside stair.
export function drawPlex(x, y, s, rng) {
  const w = s * (.78 + rng() * .18);
  const h = s * (.78 + rng() * .16);
  const [l, r, top] = [x - w / 2, x + w / 2, y - h];
  const outline = box(l, top, r, y);
  const lines = outline
    + ` M${fmt([l - s * .07, top])} H${(r + s * .07).toFixed(2)}`
    + ` M${fmt([l + w * .12, y])} L${fmt([l + w * .52, y - h * .52])}`;
  return { fill: outline, lines };
}

// A tower block, for the centre of town.
export function drawTower(x, y, s, rng) {
  const w = s * (.52 + rng() * .14);
  const h = s * (1.5 + rng() * .9);
  const [l, r, top] = [x - w / 2, x + w / 2, y - h];
  const outline = box(l, top, r, y);
  let lines = outline;
  const floors = 3 + Math.floor(rng() * 2);
  for (let i = 1; i <= floors; i++) lines += ` M${fmt([l, top + h * i / (floors + 1)])} H${r.toFixed(2)}`;
  return { fill: outline, lines };
}
