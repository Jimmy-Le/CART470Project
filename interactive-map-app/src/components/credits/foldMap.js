// The map as a sheet of paper, for the fold between the map page and the
// credits (Dec 8). Two pictures of the map page itself, without its frame and
// compass, rendered from the real map at its opening view:
//   fold-map.webp       the map's own view (its 1400 × 900 viewBox), sharp
//   fold-map-wide.webp  the same map with as much again all around, softer,
//                       for screens wider or taller than the map
// Both are placed exactly as the map page places its viewBox (SVG "meet":
// fitted and centred), so the picture lines up with the live map and the
// change from one to the other cannot be seen.
// If the map is restyled, render these again (see the README's Credits part).
import centerUrl from './fold-map.webp';
import wideUrl from './fold-map-wide.webp';

export const MAP_W = 1400, MAP_H = 900; // the map's viewBox (StylizedMapPreview.jsx)
const WIDE = { x: -700, y: -450, w: 2800, h: 1800 }; // what the wide picture covers
const SHEET = 1.556; // the paper's proportions (the fold is worked out for them)

// How the map page fits its viewBox to a screen.
function mapFit(width, height) {
  const s = Math.min(width / MAP_W, height / MAP_H);
  return { s, x: (width - MAP_W * s) / 2, y: (height - MAP_H * s) / 2 };
}

// Where the two pictures go on a screen (CSS px), to sit on the live map.
export function coverBoxes(width, height) {
  const { s, x, y } = mapFit(width, height);
  const box = (l, t, w, h) => ({ left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` });
  return {
    wide: box(x + WIDE.x * s, y + WIDE.y * s, WIDE.w * s, WIDE.h * s),
    center: box(x, y, MAP_W * s, MAP_H * s),
  };
}
export const FOLD_URLS = { center: centerUrl, wide: wideUrl };

// Both pictures, loaded once (the map page starts this early, so they are
// ready when its Crédits link is used).
let loading = null;
export function loadFoldImages() {
  if (!loading) {
    const one = (src) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
    loading = Promise.all([one(centerUrl), one(wideUrl)]).then(([center, wide]) => ({ center, wide }));
    loading.catch(() => { loading = null; });
  }
  return loading;
}

// The sheet for this screen: a paper in the sheet's proportions that covers
// the screen and shows, where the screen is, exactly what the map page shows.
// fit: the sheet's height over the screen's height (1 when the screen is
// wider than the sheet; more when the sheet runs past the top and bottom).
export function foldSheet(images, width, height) {
  const { s } = mapFit(width, height);
  const vw = width / s, vh = height / s; // the screen, in map units
  let sw, sh;
  if (vw / vh > SHEET) { sw = vw; sh = vw / SHEET; } else { sh = vh; sw = vh * SHEET; }
  const keep = Math.min(1, WIDE.w / sw, WIDE.h / sh); // not past the wide picture
  sw *= keep; sh *= keep;
  const u0 = MAP_W / 2 - sw / 2, v0 = MAP_H / 2 - sh / 2;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.min(4096, Math.round(width * dpr * (sw / vw)));
  const ch = Math.round(cw / SHEET);
  const f = cw / sw; // px per map unit
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(images.wide, (WIDE.x - u0) * f, (WIDE.y - v0) * f, WIDE.w * f, WIDE.h * f);
  ctx.drawImage(images.center, -u0 * f, -v0 * f, MAP_W * f, MAP_H * f);
  return { canvas, fit: sh / vh };
}
