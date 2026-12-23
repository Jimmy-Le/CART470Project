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

// Picture pixels per screen pixel: as dense as the street is drawn
// (paperCity.js, 1.5 at least), so the sheet is as sharp as the live map.
// Before Dec 22: the screen's own density, softened when it was scaled up.
const sheetDensity = () => Math.min(2, Math.max(window.devicePixelRatio || 1, 1.5));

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
  const dpr = sheetDensity();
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

// ---------------------------------------------------------------------------
// The live picture (Dec 15). The two pictures above were made once, from the
// French map in the Today era, so the fold did not match a map shown in
// English, in another era or with another level of names. Now, when the
// compass's Crédits link is used, the map is photographed as it is on the
// screen: its SVG is copied with every style it shows written onto it, its
// fonts and textures built in, and drawn into the same sheet foldSheet()
// makes. The pictures above stay as the fallback (and for the boat's print).
const STYLE_PROPS = [
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray',
  'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'paint-order', 'visibility',
  'font-family', 'font-size', 'font-style', 'font-weight', 'font-variant', 'letter-spacing', 'word-spacing',
  'text-anchor', 'dominant-baseline', 'color', 'shape-rendering', 'image-rendering',
  'text-transform', 'font-variant-caps', 'font-feature-settings', 'font-kerning', 'font-stretch',
  // not inherited: written only when they differ from their initial value
  'opacity', 'transform', 'transform-origin', 'transform-box', 'filter', 'mask', 'clip-path',
  'mix-blend-mode', 'isolation', 'stop-color', 'stop-opacity', 'vector-effect',
];
const INITIAL = {
  opacity: '1', transform: 'none', filter: 'none', mask: 'none', 'clip-path': 'none',
  'mix-blend-mode': 'normal', isolation: 'auto', 'stop-color': 'rgb(0, 0, 0)', 'stop-opacity': '1',
  'vector-effect': 'none', 'transform-origin': null, 'transform-box': null,
};
const localUrl = (value) => value.replace(/url\("?[^"#)]*#([^")]+)"?\)/g, 'url(#$1)');
const toDataUrl = (url) => fetch(url).then((r) => r.blob()).then((blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
}));

// The page's @font-face rules with their files built in, and every picture
// the map's SVG uses, as data: URLs (a picture made from an SVG cannot load
// anything itself). Fetched once, ahead of time.
let assets = null;
export function prepareCapture(svg) {
  if (assets) return assets;
  const faces = [];
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; } // another site's sheet
    for (const rule of rules) {
      if (rule.type === CSSRule.FONT_FACE_RULE) {
        faces.push({ css: rule.cssText, base: sheet.href || location.href, family: rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim() });
      }
    }
  }
  const fonts = Promise.all(faces.map(async ({ css, base, family }) => {
    const urls = [...css.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]);
    let out = css;
    for (const url of urls) {
      if (url.startsWith('data:')) continue;
      try { out = out.replace(url, await toDataUrl(new URL(url, base).href)); } catch { /* leave it */ }
    }
    return { family, css: out };
  }));
  const hrefs = [...new Set([...(svg?.querySelectorAll('image') ?? [])].map((el) => el.getAttribute('href') || el.getAttribute('xlink:href')).filter(Boolean))];
  const images = Promise.all(hrefs.map(async (href) => [href, await toDataUrl(new URL(href, location.href).href).catch(() => null)]))
    .then((pairs) => new Map(pairs));
  assets = Promise.all([fonts, images]).then(([fontFaces, imageMap]) => ({ fontFaces, imageMap }));
  assets.catch(() => { assets = null; });
  return assets;
}

// Copy an element with the styles it shows written onto it. scale: picture
// pixels per screen pixel (for strokes that do not scale with the map).
function copyStyled(source, target, parent, scale, families) {
  const cs = getComputedStyle(source);
  if (cs.display === 'none') return null;
  const values = {};
  let style = '';
  // A pen that keeps its screen width is always rescaled to the picture,
  // even when its width is inherited (the coast pieces inherit theirs from
  // the island, StylizedIslandLayer.jsx). Before Dec 15 it was skipped when
  // equal to the parent's.
  const fixedPen = cs.getPropertyValue('vector-effect') === 'non-scaling-stroke';
  for (const prop of STYLE_PROPS) {
    let value = cs.getPropertyValue(prop);
    values[prop] = value;
    if (prop === 'stroke-width' && fixedPen) {
      style += `stroke-width:${parseFloat(value) * scale}px;`;
      continue;
    }
    if (prop in INITIAL) {
      if (prop === 'transform-origin' || prop === 'transform-box') { if (values.transform === 'none' || values.transform === undefined) continue; }
      else if (value === INITIAL[prop]) continue;
    } else if (parent && parent[prop] === value) continue;
    if (prop === 'font-family') value.split(',').forEach((name) => families.add(name.replace(/["']/g, '').trim()));
    style += `${prop}:${localUrl(value)};`;
  }
  target.setAttribute('style', style);
  target.removeAttribute('class');
  // Capitals set by CSS (the hill names): written into the text itself as
  // well, in case the picture ignores text-transform. Before (Dec 15, first
  // try) the hill names came out in small letters and looked smaller.
  const caps = values['text-transform'];
  if (caps === 'uppercase' || caps === 'lowercase') {
    for (const node of target.childNodes) {
      if (node.nodeType === 3) node.nodeValue = caps === 'uppercase' ? node.nodeValue.toUpperCase() : node.nodeValue.toLowerCase();
    }
  }
  const kids = source.children, copies = target.children;
  for (let i = kids.length - 1; i >= 0; i--) {
    if (copyStyled(kids[i], copies[i], values, scale, families) === null) copies[i].remove();
  }
  return values;
}

// The current picture, if it was taken for a screen of this size.
let live = null;
export function liveSheet(width, height) {
  return live && live.width === width && live.height === height ? live : null;
}

// Photograph the map's SVG into the sheet for this screen (as foldSheet()).
// Resolves to { canvas, fit, url, box } (url: the picture as a blob URL, box:
// where it lies on the screen, CSS px), or rejects if it cannot be made.
export async function captureFold(svg, width, height) {
  const { fontFaces, imageMap } = await prepareCapture(svg);
  const { s, x, y } = mapFit(width, height);
  const vw = width / s, vh = height / s;
  let sw, sh;
  if (vw / vh > SHEET) { sw = vw; sh = vw / SHEET; } else { sh = vh; sw = vh * SHEET; }
  const keep = Math.min(1, WIDE.w / sw, WIDE.h / sh);
  sw *= keep; sh *= keep;
  const u0 = MAP_W / 2 - sw / 2, v0 = MAP_H / 2 - sh / 2;
  const dpr = sheetDensity();
  const cw = Math.min(4096, Math.round(width * dpr * (sw / vw)));
  const ch = Math.round(cw / SHEET);
  const scale = cw / (sw * s); // picture pixels per screen pixel

  const copy = svg.cloneNode(true);
  const families = new Set();
  copyStyled(svg, copy, null, scale, families);
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  copy.setAttribute('viewBox', `${u0} ${v0} ${sw} ${sh}`);
  copy.setAttribute('width', cw);
  copy.setAttribute('height', ch);
  copy.setAttribute('preserveAspectRatio', 'none');
  for (const image of copy.querySelectorAll('image')) {
    const href = image.getAttribute('href') || image.getAttribute('xlink:href');
    const data = imageMap.get(href);
    if (data) { image.setAttribute('href', data); image.removeAttribute('xlink:href'); }
  }
  // The page's colour behind the map, inside the picture, so the paper grain
  // (soft-light) blends with it as it does on the page.
  const back = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  Object.entries({ x: u0, y: v0, width: sw, height: sh, style: `fill:${getComputedStyle(svg.parentElement).backgroundColor || '#CBC5B4'}` })
    .forEach(([k, v]) => back.setAttribute(k, v));
  copy.insertBefore(back, copy.firstChild);
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  // Only the fonts the map is using (all of them would be a megabyte).
  style.textContent = fontFaces.filter((face) => families.has(face.family)).map((face) => face.css).join('\n');
  copy.insertBefore(style, copy.firstChild);
  const text = new XMLSerializer().serializeToString(copy);

  const svgUrl = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = svgUrl;
    await image.decode();
    await new Promise((resolve) => { requestAnimationFrame(resolve); setTimeout(resolve, 60); }); // let its fonts settle
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = getComputedStyle(svg.parentElement).backgroundColor || '#CBC5B4';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(image, 0, 0, cw, ch);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (live?.url) URL.revokeObjectURL(live.url);
    live = {
      canvas, fit: sh / vh, width, height,
      url: blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/jpeg', 0.92),
      box: { left: `${x + u0 * s}px`, top: `${y + v0 * s}px`, width: `${sw * s}px`, height: `${sh * s}px` },
    };
    return live;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
