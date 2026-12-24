// The way in from the map: the map lifts off the screen as a sheet of paper
// and folds itself into the paper boat, which drops onto the river. Played
// backwards, it is the way back: the boat rises, unfolds, and the sheet
// settles over the screen exactly where the map will be (foldMap.js).
//
// Dec 22: rewritten as the real paper boat, step by step. Before, the front
// and back corners folded apart (a real sheet would tear there), the hat
// turned edge-on and was swapped for the boat, and the boat spun down
// through the paper waves. Now every step but the last is a rigid fold:
//   half     in half, the right half behind       (landscape to portrait)
//   half2    in half again, the top behind
//   corners  the top corners down to the middle, all layers together
//   tips     the ends of the brims tucked in
//   brims    the brims up, one in front, one behind: a hat
//   open     the hat pulled open at the middle until it lies flat the other
//            way, a square on its point (the sheet turns with it)
//   flaps    the bottom points up, one in front, one behind
//   open2    pulled open again the same way: a smaller square
//   pull     the two outer points drawn apart: the boat
// "pull" is where real paper bends as well as folds, so there the corners
// are led to the boat's own corners (paperArt.js, boat()).
//
// No two layers share a plane: each piece has its place in the pile at every
// step (levels), a hair apart, measured along its own face, so nothing cuts
// through anything while it turns. The boat then sails over the waves in
// front and comes down behind them.
import * as THREE from 'three';
import { snowflake, BOAT_CORNERS, BOAT_PRINT } from './paperArt.js';

const PACE = 0.78; // the steps below are timed at an easy pace; this quickens them all
export const FOLD_SECONDS = 7.2 * PACE;
const W = 1.556, H = 1; // the sheet, in the chart's proportions
const HX = W / 2; // width once folded in half
const C = -HX / 2; // the folded sheet's centre line, where the hat's point is
const a = HX / 2; // the hat: half its width, and its height
const b = H / 2 - a; // the brim's height
const EPS = 0.0009; // between two layers of the pile
const SF = 1.8 / a; // the size at which the folded boat is the boat's size
const Q = Math.SQRT1_2;
const T = {
  lift: [0, 0.7], half: [0.6, 1.2], half2: [1.15, 1.75], corners: [1.7, 2.3], tips: [2.25, 2.6], brims: [2.55, 3.1],
  open: [3.1, 3.75], flaps: [3.72, 4.2], open2: [4.2, 4.8], pull: [4.8, 5.5], fly: [5.4, 6.35], drop: [6.35, 7.2],
};
for (const step of Object.values(T)) { step[0] *= PACE; step[1] *= PACE; }
// What is heard, and when (seconds): the paper at each fold, then the water.
// Played by Credits.jsx; on the way back the folds are heard in reverse,
// without the splash.
export const FOLD_CUES = [
  [T.lift[0] + 0.08, 'slide', 0.7], [T.half[0], 'fold', 1], [T.half2[0], 'fold', 0.9], [T.corners[0], 'fold', 0.75],
  [T.tips[0], 'touch', 0.8], [T.brims[0], 'fold', 0.7], [T.open[0], 'slide', 0.9], [T.flaps[0], 'touch', 0.9],
  [T.open2[0], 'slide', 1], [T.pull[0], 'page', 0.9], [T.fly[0] + 0.1, 'slide', 0.45], [T.drop[0], 'splash', 1],
];

const clamp = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (x, y, k) => x + (y - x) * k;
const phase = ([from, to], t) => clamp((t - from) / (to - from));
const at = (when, t) => smooth(phase(when, t));

// The four layers after the two halvings, front to back, and how a point of
// the folded sheet maps back onto the flat sheet for each.
const LAYERS = { BL: [1, 1], BR: [-1, 1], TR: [-1, -1], TL: [1, -1] };
const FRONT = ['BL', 'BR'];
// Where each layer's parts lie in the pile, counted outward from the hat's
// pocket: [main, corner, tip, brim].
const PILE = { BR: [0.5, 3.5, 6.5, 9.5], BL: [1.5, 2.5, 7.5, 8.5], TR: [0.5, 4.5, 2.5, 5.5], TL: [1.5, 5.5, 3.5, 4.5] };
const FLAT = { BL: 1.5, BR: 0.5, TR: -0.5, TL: -1.5 }; // after the halvings, toward the viewer
const TIPS = { BL: 2.5, BR: 3.5, TL: -2.5, TR: -3.5 };
const PILE_TOP = 10;

// The left half's pieces, from the hat's point O, cut along every crease to
// come. K, M: on the centre line; N: middle of the slanted edge; L: the
// hat's corner. The right half is the mirror image.
const O = [0, 0], K = [0, -a / 2], M = [0, -a], N = [-a / 2, -a / 2], L = [-a, -a];
const flipCorner = ([x, y]) => [y, x], flipBrim = ([x, y]) => [x, -2 * a - y];
const PARTS = [
  ['main', 'upper', [O, K, N]], ['main', 'lower', [K, M, N]], ['main', 'flap', [M, L, N]],
  ['corner', 'upper', [O, K, N].map(flipCorner)], ['corner', 'lower', [K, M, N].map(flipCorner)], ['corner', 'flap', [M, L, N].map(flipCorner)],
  ['brim', 'lower', [M, [-b, -a + b], [0, -a + b]].map(flipBrim)],
  ['brim', 'flap', [M, L, [-a + b, -a + b], [-b, -a + b]].map(flipBrim)],
  ['tip', 'flap', [L, [-a, -a - b], [-a + b, -a - b]]],
];
// The edges of each part, in the order of its corners, and the step that
// creases them ('rim': the paper's own edge or a halving; '': never).
const EDGES = {
  'main upper': ['open', '', 'corners'], 'main lower': ['open', 'flaps', ''], 'main flap': ['brims', 'corners', 'flaps'],
  'corner upper': ['rim', '', 'corners'], 'corner lower': ['rim', 'flaps', ''], 'corner flap': ['rim', 'corners', 'flaps'],
  'brim lower': ['flaps', 'rim', 'open'], 'brim flap': ['brims', 'tips', 'rim', 'flaps'], 'tip flap': ['rim', 'rim', 'tips'],
};
const TRIANGLES = { upper: [O, K, N], lower: [K, M, N], flap: [M, N, L] };

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = view.xyz;
    gl_Position = projectionMatrix * view;
  }`;
const FRAGMENT = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 paper;
  uniform float worn; // how far the light has gone the way of the street's
  uniform float tone; // this face's share of light on the finished boat
  uniform float relief; // the light on the folds, none while it lies flat
  varying vec2 vUv;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 light = normalize(vec3(-0.55, 0.6, 0.62));
    vec3 print = texture2D(map, vUv, -0.4).rgb; // a sharper mipmap: the names stay crisp
    vec3 colour = gl_FrontFacing ? print : mix(paper, print, 0.22);
    // Turned away from the sun a face is in shade, as on the street.
    float lit = max(0.0, n.z < 0.0 ? dot(-n, light) : dot(n, light));
    colour *= mix(1.0, 0.62 + 0.62 * lit, relief);
    colour *= mix(vec3(1.0), vec3(0.85, 0.83, 0.775) * tone, worn);
    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export default class FoldIntro {
  // sheet: { canvas, fit } from foldMap.js foldSheet().
  constructor(city, sheet) {
    this.city = city;
    this.fit = sheet.fit;
    this.reverse = false; // set for the way back (no splash then)
    const map = new THREE.CanvasTexture(sheet.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    this.map = map;
    this.material = new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, paper: { value: new THREE.Color('#efe6d2') }, worn: { value: 0 }, relief: { value: 0 }, tone: { value: 1 } },
      vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    // One material for each of the boat's tones, sharing everything else.
    this.tones = Object.fromEntries([1, 0.92, 0.8].map((tone) => {
      const m = this.material.clone();
      m.uniforms = { ...this.material.uniforms, tone: { value: tone } };
      return [tone, m];
    }));
    // The creases and edges, fine lines that come as each fold is made.
    this.lineMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    this.outer = new THREE.Group(); // where the sheet is, how big, its turn
    this.inner = new THREE.Group(); // keeps the folded part centred
    this.outer.add(this.inner);
    city.scene.add(this.outer);

    this.pieces = [];
    for (const [layer, [mx, my]] of Object.entries(LAYERS)) {
      for (const right of [false, true]) {
        for (const [part, group, half] of PARTS) {
          const poly = half.map(([x, y]) => [C + (right ? -x : x), y]);
          let flat = poly.map(([x, y]) => [mx * x, my * y]);
          // Wind every piece the same way, so its printed side faces front.
          const area = flat.reduce((s, [x, y], i) => { const [x2, y2] = flat[(i + 1) % flat.length]; return s + x * y2 - x2 * y; }, 0);
          if (area < 0) flat = flat.reverse();
          const base = flat.map(([x, y]) => new THREE.Vector3(x, y, 0));
          const index = [];
          for (let i = 1; i < base.length - 1; i++) index.push(0, i, i + 1);
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base.length * 3), 3));
          geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(base.flatMap((p) => [p.x / W + 0.5, p.y / H + 0.5])), 2));
          geometry.setIndex(index);
          // Seen from its finished side (after the half turn) the right half
          // is on the left, toward the sun.
          const mesh = new THREE.Mesh(geometry, this.tones[group === 'lower' ? 0.92 : right ? 1 : 0.8]);
          mesh.castShadow = true;
          mesh.frustumCulled = false;
          this.inner.add(mesh);
          // Its edges, in the order its corners now have.
          let edges = EDGES[`${part} ${group}`];
          if (area < 0) edges = [...edges.slice(0, -1).reverse(), edges[edges.length - 1]];
          const lines = new THREE.BufferGeometry();
          lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3));
          lines.setAttribute('color', new THREE.BufferAttribute(new Float32Array(edges.length * 8), 4));
          const outline = new THREE.LineSegments(lines, this.lineMaterial);
          outline.frustumCulled = false;
          this.inner.add(outline);
          this.pieces.push({ ...this.plan({ layer, right, part, group, base, mesh }), edges, outline });
        }
      }
    }

    // The hat's far side ends up as the side of the boat we see. While it is
    // out of sight it takes the print the boat will have, laid out as the
    // island and its rivers across the sail and the hull (BOAT_PRINT); the
    // folds would otherwise leave mostly blank land there.
    for (const piece of this.pieces) {
      const uv = piece.mesh.geometry.attributes.uv;
      piece.flatPrint = uv.array.slice();
      if (piece.out > 0) continue;
      const { x, y, w, h, box } = BOAT_PRINT;
      piece.boatPrint = new Float32Array(this.pulled(piece, 1).flatMap((p) => [
        x + ((-p.x * SF - box[0]) / box[2]) * w, 1 - (y + ((-p.y * SF - box[1]) / box[3]) * h),
      ]));
    }
    this.printed = false;

    // A splash when the boat lands.
    const drops = 16;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(drops * 3), 3));
    this.splash = new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.22, map: new THREE.CanvasTexture(snowflake()), transparent: true, depthWrite: false, color: '#f4f6f0',
    }));
    this.splash.visible = false;
    this.dropDirs = Array.from({ length: drops }, (_, i) => {
      const angle = Math.PI * (0.15 + 0.7 * (i / (drops - 1)));
      const speed = 2.2 + ((i * 7) % 5) * 0.35;
      return [Math.cos(angle) * speed, Math.sin(angle) * speed];
    });
    city.scene.add(this.splash);
    this.finished = false;
  }

  // Work out once, for a piece: the folds it takes part in up to the hat,
  // its place in the pile after each, and where it lies on the hat.
  plan(piece) {
    const { layer, right, part } = piece;
    const front = FRONT.includes(layer);
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), zero = new THREE.Vector3();
    const side = right ? 1 : -1;
    const folds = [];
    const [main, corner, tip, brim] = PILE[layer], out = front ? 1 : -1;
    // level: toward the viewer (+z), in layers.
    if (layer === 'BR' || layer === 'TR') folds.push({ point: zero, axis: Y, toward: -1, when: T.half, level: -0.5 });
    else folds.push({ when: T.half, level: 0.5 });
    if (!front) folds.push({ point: zero, axis: X, toward: -1, when: T.half2, level: FLAT[layer] });
    else folds.push({ when: T.half2, level: FLAT[layer] });
    if (part === 'corner') folds.push({ point: new THREE.Vector3(C, 0, 0), axis: new THREE.Vector3(side * Q, -Q, 0), toward: 1, when: T.corners, level: corner });
    if (part === 'tip') folds.push({ point: new THREE.Vector3(C + side * a, -a, 0), axis: new THREE.Vector3(-side * Q, -Q, 0), toward: out, when: T.tips, level: TIPS[layer] });
    if (part === 'brim' || part === 'tip') folds.push({ point: new THREE.Vector3(0, -a, 0), axis: X, toward: out, when: T.brims, level: out * (part === 'tip' ? tip : brim) });
    // Which way each fold turns the piece, and which way its printed side
    // then faces, worked out with every earlier fold done.
    folds.forEach((fold, k) => {
      if (fold.axis) {
        const centre = piece.base.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(piece.base.length);
        const before = this.carry(centre, folds.slice(0, k), null);
        const tried = rotateAbout(before.clone(), fold.point, fold.axis, 0.2);
        fold.sign = Math.sign(tried.z - before.z) === fold.toward ? 1 : -1;
      }
      const done = piece.base.slice(0, 3).map((p) => this.carry(p.clone(), folds.slice(0, k + 1), null));
      fold.along = fold.level * Math.sign(normalOf(done).z); // along its own face
    });
    // On the hat: which of its four faces the piece belongs to, and where.
    // The corners all lie on the front.
    const isFront = part === 'corner' || front;
    const depth = { main, corner, tip, brim }[part];
    const hat = piece.base.map((p) => { const q = this.carry(p.clone(), folds, null); return [q.x - C, q.y]; });
    const tri = TRIANGLES[piece.group].map(([x, y]) => [right ? -x : x, y]);
    return { ...piece, folds, side, out: isFront ? 1 : -1, depth, hat, weights: hat.map((p) => barycentric(p, tri)) };
  }

  // Carry a point through folds; t = null means every fold done.
  carry(p, folds, t) {
    for (const fold of folds) {
      if (!fold.axis) continue;
      const k = t == null ? 1 : at(fold.when, t);
      if (k > 0) rotateAbout(p, fold.point, fold.axis, fold.sign * k * Math.PI);
    }
    return p;
  }

  // The sheet up to the hat.
  folded(piece, t) {
    const points = piece.base.map((p) => this.carry(p.clone(), piece.folds, t));
    let along = 0;
    for (const fold of piece.folds) along = mix(along, fold.along, at(fold.when, t));
    const n = normalOf(points);
    return points.map((p) => p.addScaledVector(n, along * EPS).sub(new THREE.Vector3(C, 0, 0)));
  }

  // The hat pulled open. Its four faces are rigid triangles that meet at
  // the point O with 45 degrees each; k is how far the front and back
  // middles are apart (0: the hat, 1: flat the other way). flap: how far
  // the bottom points are folded up.
  opened(piece, k, flap) {
    const { side, out } = piece;
    const phi = k * Math.PI / 4, theta = Math.acos(clamp(Q / Math.cos(phi)));
    const l = new THREE.Vector3(side * Math.sin(theta), -Math.cos(theta), 0);
    const m = new THREE.Vector3(0, -Math.cos(phi), out * Math.sin(phi));
    const n = new THREE.Vector3().crossVectors(l, m).normalize().multiplyScalar(-side * out);
    return piece.hat.map(([x, y]) => {
      let px = x, py = y, up = piece.depth * EPS;
      if (piece.group === 'flap' && flap > 0) {
        // About the crease M–N, outward; the pile comes to lie upside down
        // on the pile below it.
        const angle = flap * Math.PI;
        const d = (-side * x + y + a) * -Q; // distance below the crease
        const lift = mix(piece.depth, piece.depth - 2 * PILE_TOP, flap) * EPS;
        const inPlane = d * (1 - Math.cos(angle)) - lift * Math.sin(angle);
        px -= side * Q * inPlane; py += Q * inPlane;
        up = d * Math.sin(angle) + lift * Math.cos(angle);
      }
      const v = (side * px) / Q, u = -py - Q * v;
      return new THREE.Vector3().addScaledVector(m, u).addScaledVector(l, v).addScaledVector(n, up);
    });
  }

  // The outer points drawn apart, from the small square to the boat.
  pulled(piece, k) {
    const { side, out } = piece;
    const bulge = Math.sin(Math.PI * k);
    const B = BOAT_CORNERS, to = ([x, y]) => [(side * x) / SF, y / SF];
    const v2 = (from, end) => [mix(from[0], end[0], k), mix(from[1], end[1], k)];
    const mm = v2([0, -a], to(B.middle)), kk = v2([0, -a / 2], to(B.keel)), oo = v2([0, 0], to(B.sail));
    // The hull's sides turn about the middle, nearly rigid.
    const around = (from, end) => {
      const e = to(end), c = to(B.middle);
      const r0 = Math.hypot(from[0], from[1] + a), r1 = Math.hypot(e[0] - c[0], e[1] - c[1]);
      const a0 = Math.atan2(from[1] + a, from[0]);
      let a1 = Math.atan2(e[1] - c[1], e[0] - c[0]);
      if (side < 0 && a1 < 0) a1 += Math.PI * 2; // the way round over the bow
      const angle = mix(a0, a1, k), r = mix(r0, r1, k);
      return [mm[0] + Math.cos(angle) * r, mm[1] + Math.sin(angle) * r];
    };
    const nn = around([(side * a) / 2, -a / 2], B.foot), ll = around([0, 0], B.bow);
    const z = { m: 0.13 * bulge, n: 0.05 * bulge, k: 0.03 * bulge };
    const corners = {
      upper: [[...oo, 0], [...kk, z.k], [...nn, z.n]], lower: [[...kk, z.k], [...mm, z.m], [...nn, z.n]], flap: [[...mm, z.m], [...nn, z.n], [...ll, 0]],
    }[piece.group];
    const depth = piece.group === 'flap' ? 2 * PILE_TOP - piece.depth : piece.group === 'lower' ? mix(piece.depth, 2 * PILE_TOP - piece.depth, k) : piece.depth;
    return piece.weights.map((w) => new THREE.Vector3(
      w[0] * corners[0][0] + w[1] * corners[1][0] + w[2] * corners[2][0],
      w[0] * corners[0][1] + w[1] * corners[1][1] + w[2] * corners[2][1],
      out * (w[0] * corners[0][2] + w[1] * corners[1][2] + w[2] * corners[2][2] + depth * EPS),
    ));
  }

  // The drawn boat, k of the way in. Its paper is premultiplied, so its
  // colours fade with its opacity (as the screen encodes them), or it would
  // flash halfway.
  showBoat(k) {
    this.city.boat.traverse((o) => {
      if (!o.material?.map || o.userData.own) return;
      o.material.opacity = k;
      o.material.color.setScalar(k ** 2.2);
      o.material.emissiveIntensity = k ** 1.2;
    });
  }

  // t: seconds since the fold began (or ≥ FOLD_SECONDS when skipped/done).
  update(t) {
    const city = this.city;
    const boat = city.boat;
    if (t >= FOLD_SECONDS) {
      this.finished = true;
      this.outer.visible = false;
      this.splash.visible = false;
      boat.visible = true;
      boat.scale.setScalar(1);
      this.showBoat(1);
      return true;
    }
    const open = at(T.open, t), flaps = at(T.flaps, t), open2 = at(T.open2, t), pull = at(T.pull, t);
    const fly = phase(T.fly, t);
    const u = this.material.uniforms;
    this.outer.visible = fly < 0.36;
    const printed = t > T.open[0];
    if (printed !== this.printed) {
      this.printed = printed;
      for (const piece of this.pieces) {
        if (!piece.boatPrint) continue;
        piece.mesh.geometry.attributes.uv.array.set(printed ? piece.boatPrint : piece.flatPrint);
        piece.mesh.geometry.attributes.uv.needsUpdate = true;
      }
    }
    if (this.outer.visible) {
      for (const piece of this.pieces) {
        const points = pull > 0 ? this.pulled(piece, pull) : t > T.open[0] ? this.opened(piece, open - open2, flaps) : this.folded(piece, t);
        const pos = piece.mesh.geometry.attributes.position;
        points.forEach((p, i) => pos.setXYZ(i, p.x, p.y, p.z));
        pos.needsUpdate = true;
        const line = piece.outline.geometry.attributes.position, ink = piece.outline.geometry.attributes.color;
        piece.edges.forEach((step, i) => {
          const p = points[i], next = points[(i + 1) % points.length];
          line.setXYZ(i * 2, p.x, p.y, p.z); line.setXYZ(i * 2 + 1, next.x, next.y, next.z);
          // Of the middle's creases the boat keeps only the two to its feet.
          const stays = piece.group !== 'lower' || step === 'flaps' ? 1 : 1 - pull;
          const k = step === '' ? 0 : 0.5 * stays * at(step === 'rim' ? T.half : T[step], t);
          ink.setXYZW(i * 2, 0.2, 0.12, 0.07, k); ink.setXYZW(i * 2 + 1, 0.2, 0.12, 0.07, k);
        });
        line.needsUpdate = ink.needsUpdate = true;
      }
      this.lineMaterial.opacity = 1 - phase([0.04, 0.2], fly);
    }
    // Keep the folded part in the middle of the picture as it gets smaller.
    let cy = 0.25 * at(T.half2, t);
    cy = mix(cy, a / 2, at(T.brims, t));
    cy = mix(cy, a * Q, open); cy = mix(cy, (a * Q) / 2, flaps); cy = mix(cy, a / 2, open2); cy = mix(cy, 0, pull);
    this.inner.position.set(C * (1 - at(T.half, t)), cy, 0);

    // Framing: the sheet first covers the screen, then lifts off it.
    const camera = city.camera;
    const dir = camera.getWorldDirection(new THREE.Vector3());
    const depth = 14;
    const pos = camera.position.clone().addScaledVector(dir, depth);
    const visH = 2 * depth * Math.tan((camera.fov / 2) * Math.PI / 180);
    const cover = visH * this.fit * 1.002; // the sheet lies exactly over the screen
    const held = Math.min(visH * 0.62, (visH * camera.aspect * 0.95) / W);
    const lift = at(T.lift, t);
    let scale = mix(cover, held, lift);
    scale *= 1 + 0.5 * smooth(phase([T.half[0], T.flaps[1]], t)); // nearer as it gets smaller
    scale = mix(scale, SF * 1.12, pull);
    pos.y += Math.sin(t * 1.6) * 0.06 * lift * (1 - pull);
    u.relief.value = lift;
    u.worn.value = pull;

    // Over the waves, and down behind them. The hull keeps above every
    // sheet of water in front of the boat's place until it is past them.
    const place = boat.position.clone(); // set by the city this frame
    if (fly > 0) {
      const ACROSS = 0.7, clear = place.y + 1.45;
      const go = smooth(clamp(fly / ACROSS));
      const y0 = pos.y;
      pos.x = mix(pos.x, place.x, go); pos.z = mix(pos.z, place.z, go);
      const fall = clamp((fly - ACROSS * 0.86) / (1 - ACROSS * 0.86));
      pos.y = mix(y0, clear, go) + Math.sin(Math.PI * clamp(fly / ACROSS)) * 0.35;
      pos.y = mix(pos.y, place.y, fall * fall);
      scale = mix(scale, SF, go);
    }
    this.outer.position.copy(pos);
    this.outer.scale.setScalar(scale);
    // The turn that goes with the two openings: half a turn in all.
    this.outer.rotation.set(-0.12 * Math.sin(Math.PI * lift), (open + open2) * Math.PI / 2, 0);
    // The drawn boat comes in softly over the folded one, which has the same
    // corners and stays whole behind it until it is covered.
    const drawn = fly > 0.02, shown = smooth(phase([0.02, 0.34], fly));
    const roll = -0.07 * Math.sin(Math.PI * fly);
    this.outer.rotation.z = -roll; // seen from behind, after the half turn
    boat.visible = drawn;
    boat.scale.setScalar(1);
    this.showBoat(drawn ? shown : 1);
    if (drawn && t < T.drop[0]) {
      boat.scale.setScalar(scale / SF);
      boat.position.copy(pos);
      boat.position.z += 0.16 * (1 - smooth(phase([0.4, 0.8], fly)));
      boat.rotation.z = roll;
    }

    // Into the water: it arrives falling, the water takes it a little under,
    // and it bobs back on a damped spring, rocking as it settles; the bob
    // fades to exactly nothing by the end, so the river's own rocking
    // carries on from there without a jump.
    const dropT = Math.max(0, t - T.drop[0]);
    const span = T.drop[1] - T.drop[0];
    if (dropT > 0) {
      const fade = 1 - smooth(clamp((dropT - (span - 0.3)) / 0.3));
      boat.position.y = place.y - 0.2 * Math.exp(-3.2 * dropT) * Math.sin(7.6 * dropT) * fade;
      boat.rotation.z += 0.05 * Math.exp(-3 * dropT) * Math.sin(6.5 * dropT) * fade;
      // Splash: drops thrown up and out from the hull, falling back.
      const s = dropT / 0.6;
      this.splash.visible = !this.reverse && s < 1;
      if (this.splash.visible) {
        const p = this.splash.geometry.attributes.position;
        this.dropDirs.forEach(([vx, vy], i) => {
          const way = i % 2 ? 1 : -1;
          p.setXYZ(i, place.x + way * (1.3 + Math.abs(vx) * dropT), place.y + vy * 0.8 * dropT - 4.9 * dropT * dropT, place.z + 0.6);
        });
        p.needsUpdate = true;
        this.splash.material.opacity = 1 - s * s;
      }
    } else this.splash.visible = false;
    return false;
  }

  dispose() {
    this.map.dispose();
    this.material.dispose();
    Object.values(this.tones).forEach((m) => m.dispose());
    this.lineMaterial.dispose();
    this.splash.material.map?.dispose();
  }
}

const q = new THREE.Quaternion();
function rotateAbout(p, point, axis, angle) {
  q.setFromAxisAngle(axis, angle);
  return p.sub(point).applyQuaternion(q).add(point);
}
function normalOf([p0, p1, p2]) {
  return new THREE.Vector3().subVectors(p1, p0).cross(new THREE.Vector3().subVectors(p2, p0)).normalize();
}
function barycentric([x, y], [[x0, y0], [x1, y1], [x2, y2]]) {
  const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  const w0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d, w1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
  return [w0, w1, 1 - w0 - w1];
}
