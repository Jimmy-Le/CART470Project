// The way in from the map (Dec 8): the map lifts off the screen as a sheet
// of paper and folds itself into the paper boat, which drops onto the river.
// Played backwards, it is the way back: the boat rises, unfolds, and the
// sheet settles over the screen exactly where the map will be (foldMap.js).
//
// The folds are real hinge folds of one sheet, in the order of a paper hat:
//   A  fold in half, right half behind           (landscape → portrait)
//   B  fold in half, top half behind
//   C  the top corners down to the centre line, front and back
//   E  the brims up, front and back
// The last steps of a real paper boat (open the hat, flatten, pull apart)
// stretch the paper, so they are not folded: the hat spins as it flies down
// and, edge-on, it is swapped for the boat. Then the boat drops into the
// water with a small splash.
//
// Each piece of the sheet (4 layers × 4 regions) is a flat polygon of the
// original sheet; every frame its corners are carried through the folds done
// so far (each a rotation about a crease line). The back of the paper shows
// the print faintly, as through thin paper.
import * as THREE from 'three';
import { snowflake } from './paperArt.js';

export const FOLD_SECONDS = 4.75;
const W = 1.556, H = 1; // the sheet, in the chart's proportions
const HX = W / 2; // width once folded in half
const C = -HX / 2; // the folded sheet's centre line
const B = -HX / 2; // the brim crease (corner folds at 45° end here)
const T = { lift: [0, 0.7], A: [0.6, 1.25], B: [1.2, 1.85], C: [1.8, 2.45], E: [2.4, 2.95], fly: [2.9, 3.75], drop: [3.75, 4.75] };

const smooth = (t) => t * t * (3 - 2 * t);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const phase = ([a, b], t) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// Layers after folds A and B, front to back, and how a point of the folded
// sheet (fx, fy) maps back onto the flat sheet for each.
const LAYERS = { BL: [1, 1], BR: [-1, 1], TR: [-1, -1], TL: [1, -1] };
const FRONT = ['BL', 'BR'];
const REGIONS = {
  cornerL: [[-HX, 0], [C, 0], [-HX, B]],
  cornerR: [[C, 0], [0, 0], [0, B]],
  middle: [[C, 0], [0, B], [-HX, B]],
  brim: [[-HX, B], [0, B], [0, -H / 2], [-HX, -H / 2]],
};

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
  uniform float opacity;
  varying vec2 vUv;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 light = normalize(vec3(-0.45, 0.6, 0.7));
    vec3 print = texture2D(map, vUv).rgb;
    vec3 colour = gl_FrontFacing ? print : mix(paper, print, 0.22);
    colour *= 0.74 + 0.34 * abs(dot(n, light));
    gl_FragColor = vec4(colour, opacity);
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
      uniforms: { map: { value: map }, paper: { value: new THREE.Color('#efe6d2') }, opacity: { value: 1 } },
      vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide,
    });
    this.outer = new THREE.Group(); // where the sheet is, how big, its spin
    this.inner = new THREE.Group(); // keeps the folded part centred
    this.outer.add(this.inner);
    city.scene.add(this.outer);

    this.pieces = [];
    for (const [layer, [mx, my]] of Object.entries(LAYERS)) {
      for (const [region, poly] of Object.entries(REGIONS)) {
        let flat = poly.map(([fx, fy]) => [mx * fx, my * fy]);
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
        const mesh = new THREE.Mesh(geometry, this.material);
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        this.inner.add(mesh);
        this.pieces.push({ layer, region, base, mesh, folds: this.foldsFor(layer, region) });
      }
    }
    // Which way each fold turns each piece (toward the viewer or away),
    // worked out once with every earlier fold done.
    for (const piece of this.pieces) {
      piece.folds.forEach((fold, k) => {
        const centre = piece.base.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(piece.base.length);
        const before = this.carry(centre.clone(), piece.folds.slice(0, k), null);
        const tried = rotateAbout(before.clone(), fold.point, fold.axis, 0.2);
        fold.sign = Math.sign(tried.z - before.z) === fold.toward ? 1 : -1;
      });
    }

    // A splash when the boat lands.
    const drops = 16;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(drops * 3), 3));
    this.splash = new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.22, map: new THREE.CanvasTexture(snowflake()), transparent: true, depthWrite: false, color: '#f4f6f0',
    }));
    this.splash.visible = false;
    this.dropDirs = Array.from({ length: drops }, (_, i) => {
      const a = Math.PI * (0.15 + 0.7 * (i / (drops - 1)));
      const speed = 2.2 + ((i * 7) % 5) * 0.35;
      return [Math.cos(a) * speed, Math.sin(a) * speed];
    });
    city.scene.add(this.splash);
    this.finished = false;
  }

  // The folds a piece takes part in, in order. Each: a crease line (point,
  // direction), toward (+1) or away from (-1) the viewer, when, and how far
  // short of flat it stops (so layers lie just apart, like real paper).
  foldsFor(layer, region) {
    const front = FRONT.includes(layer);
    const list = [];
    const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), O = new THREE.Vector3();
    if (layer === 'BR' || layer === 'TR') list.push({ point: O, axis: Y, toward: -1, when: T.A, gap: 0.03 });
    if (layer === 'TL' || layer === 'TR') list.push({ point: O, axis: X, toward: -1, when: T.B, gap: 0.05 });
    // Outer layers stop a little further out than inner ones.
    const outer = layer === 'BR' || layer === 'TL';
    if (region === 'cornerL') list.push({ point: new THREE.Vector3(C, 0, 0), axis: new THREE.Vector3(-HX - C, B, 0).normalize(), toward: front ? 1 : -1, when: T.C, gap: outer ? 0.08 : 0.04 });
    if (region === 'cornerR') list.push({ point: new THREE.Vector3(C, 0, 0), axis: new THREE.Vector3(-C, B, 0).normalize(), toward: front ? 1 : -1, when: T.C, gap: outer ? 0.08 : 0.04 });
    if (region === 'brim') list.push({ point: new THREE.Vector3(0, B, 0), axis: X, toward: front ? 1 : -1, when: T.E, gap: outer ? 0.1 : 0.06 });
    return list;
  }

  // Carry a point through folds; t = null means every fold done.
  carry(p, folds, t) {
    for (const fold of folds) {
      const k = t == null ? 1 : ease(phase(fold.when, t));
      if (k <= 0) continue;
      rotateAbout(p, fold.point, fold.axis, (fold.sign ?? 1) * k * (Math.PI - fold.gap));
    }
    return p;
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
      boat.rotation.y = 0;
      return true;
    }
    for (const piece of this.pieces) {
      const pos = piece.mesh.geometry.attributes.position;
      piece.base.forEach((b, i) => {
        const p = this.carry(b.clone(), piece.folds, t);
        pos.setXYZ(i, p.x, p.y, p.z);
      });
      pos.needsUpdate = true;
    }
    // Keep the folded part centred as it halves, then on the hat.
    const a = ease(phase(T.A, t)), b = ease(phase(T.B, t)), e = ease(phase(T.E, t));
    this.inner.position.set(-C * a, 0.25 * b - 0.055 * e, 0);

    // Framing: the sheet first covers the screen, then lifts off it.
    const camera = city.camera;
    const dir = camera.getWorldDirection(new THREE.Vector3());
    const depth = 14;
    const centre = camera.position.clone().addScaledVector(dir, depth);
    const visH = 2 * depth * Math.tan((camera.fov / 2) * Math.PI / 180);
    const cover = visH * this.fit * 1.002; // the sheet lies exactly over the screen
    const held = Math.min(visH * 0.62, (visH * camera.aspect * 0.95) / W);
    const lift = ease(phase(T.lift, t));
    const folds = phase([T.A[0], T.E[1]], t);
    let scale = cover + (held - cover) * lift;
    scale *= 1 + 0.55 * ease(folds); // grows a little as it gets smaller
    const pos = centre.clone();
    pos.y += Math.sin(t * 1.6) * 0.06 * lift;
    let spin = 0;
    this.outer.rotation.set(-0.12 * Math.sin(Math.PI * lift), 0, 0);

    // Fly down to the boat's place, spinning; edge-on, become the boat.
    // Dec 15: it flies straight into the water. Before, it eased to a stop
    // just above the water and only then fell, so it hung in the air for a
    // moment. Now across and in size it eases as before, but its height
    // follows a throw: up a little, then down ever faster, reaching the
    // water at the end of the flight still falling, and the landing (below)
    // takes over from there.
    const fly = phase(T.fly, t), flyE = ease(fly);
    const boatScale = 3.56 / HX;
    const landing = new THREE.Vector3(boat.position.x, boat.position.y + 0.55, boat.position.z);
    if (fly > 0) {
      const startY = pos.y;
      pos.lerp(landing, flyE);
      // height: from where it was to the water, the drop gathering speed
      // (fly² at the end), plus a small rise at the start of the throw
      pos.y = startY + (landing.y - startY) * (0.55 * flyE + 0.45 * fly * fly) + Math.sin(Math.PI * fly) * 0.55;
      scale += (boatScale - scale) * flyE;
      spin = fly * Math.PI;
    }
    this.outer.position.copy(pos);
    this.outer.scale.setScalar(scale);
    this.outer.rotation.y = spin;
    const hat = fly < 0.5;
    this.outer.visible = hat;
    boat.visible = !hat;
    if (!hat) {
      boat.rotation.y = (fly - 1) * Math.PI;
      boat.position.copy(pos).add(new THREE.Vector3(0, -0.55, 0));
    }

    // Drop into the water: it falls (gravity) from just above, the water
    // takes it a little under, and it bobs back on a damped spring, rocking
    // as it settles; the bob fades to exactly nothing by the end, so the
    // river's own rocking carries on from there without a jump.
    const dropT = Math.max(0, t - T.drop[0]); // seconds into the drop
    const span = T.drop[1] - T.drop[0];
    if (dropT > 0) {
      boat.rotation.y = 0;
      const base = boat.position.y; // set by the city this frame
      // Dec 15: it arrives falling (see the flight above), so the water takes
      // it at once. Before: a fall of 0.45 from rest over 0.3 s.
      const fall = 0;
      let y, tilt = 0;
      {
        const u = dropT - fall;
        const fade = 1 - smooth(Math.max(0, (u - (span - fall - 0.3)) / 0.3)); // last 0.3 s: to rest
        y = -0.2 * Math.exp(-3.2 * u) * Math.sin(7.6 * u) * fade; // Dec 15: deeper, it lands with speed (was 0.14, 3.4, 8.2)
        tilt = 0.05 * Math.exp(-3 * u) * Math.sin(6.5 * u + 0.6) * fade;
      }
      boat.position.y = base + y;
      boat.rotation.z += tilt;
      // Splash: drops thrown up and out from the hull, falling back.
      const s = (dropT - fall) / 0.6;
      this.splash.visible = !this.reverse && s > 0 && s < 1;
      if (this.splash.visible) {
        const p = this.splash.geometry.attributes.position;
        const time = s * 0.6;
        this.dropDirs.forEach(([vx, vy], i) => {
          const side = i % 2 ? 1 : -1;
          p.setXYZ(i, boat.position.x + side * (1.3 + Math.abs(vx) * time), base + vy * 0.8 * time - 4.9 * time * time, boat.position.z + 0.6);
        });
        p.needsUpdate = true;
        this.splash.material.opacity = 1 - s * s;
      }
    }
    return false;
  }

  dispose() {
    this.map.dispose();
    this.material.dispose();
    this.splash.material.map?.dispose();
  }
}

const q = new THREE.Quaternion();
function rotateAbout(p, point, axis, angle) {
  q.setFromAxisAngle(axis, angle);
  return p.sub(point).applyQuaternion(q).add(point);
}
