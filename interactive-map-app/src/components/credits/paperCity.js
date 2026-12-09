import * as THREE from 'three';
import FoldIntro from './foldIntro.js';
import { PX, setDetail, COLOURS, seeded, plex, tree, lamp, mountRoyal, landmark, card, sign, boat, gull, waves, sky, wheelRim, wheelBase, ship, snowflake } from './paperArt.js';

// The credits street (Dec 8, fifth version): a Montréal street cut out of
// paper, layer behind layer, seen from the side, with the paper boat on the
// water in front. Each piece is a flat plane at its own depth; one light
// throws each piece's shadow on the layers behind, and the camera follows
// the boat, so near layers slide past faster than far ones.
//
// Each credits section is a stretch of street: a blue street sign with the
// section's name, and the names hung on clotheslines between the balconies.
// Between the streets, Montréal landmarks stand behind the roofs. At the
// last section Steven Gull leaves his perch on the street sign and lands on
// the boat. At the end the camera pulls back to the whole street.

const Z = {
  sky: -90, mountain: -62, far: -40, back: -22, quay: -10.6, front: -10, line: -9.3, trees: -8.4, sign: -7.6,
  waterBack: -4.2, boat: -2, waterMid: -0.6, waterFront: 1.6,
};
const QUAY_TOP = 0.9; // street level, where the buildings stand
const SEGMENT = 34; // length of one stretch of street
const TILE = 24; // width of one strip of paper waves (seamless)

function texture(art) {
  const t = new THREE.CanvasTexture(art.canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  // Premultiplied, so the soft edge pixels filter cleanly (no dark or pale
  // fringe around each cut-out).
  t.premultiplyAlpha = true;
  return t;
}

// A plane showing one paper piece, its bottom-left corner at (x, y, z).
// Edges: true blended alpha from the canvas's own antialiased edge, so the
// paper edges are smooth at any size (alpha-to-coverage only gives a few
// steps, which read as jaggies). Layers are at separate depths, so three.js
// can sort them back to front. The shadow keeps a cut-out of the same shape.
const premultipliedFog = (shader) => {
  // Emissive light only where the paper is (scaled by its alpha too).
  shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    totalEmissiveRadiance *= diffuseColor.a;`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', `
    #ifdef USE_FOG
      #ifdef FOG_EXP2
        float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
      #else
        float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
      #endif
      gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * gl_FragColor.a, fogFactor );
    #endif`);
};
function paperMaterial(map) {
  const material = new THREE.MeshLambertMaterial({
    map, side: THREE.DoubleSide, transparent: true, alphaTest: 0.004,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  material.onBeforeCompile = premultipliedFog;
  return material;
}
function cutout(art, { shadow = true, receive = true } = {}) {
  const map = texture(art);
  const material = paperMaterial(map);
  const geometry = new THREE.PlaneGeometry(art.w, art.h);
  geometry.translate(art.w / 2, art.h / 2, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = shadow;
  mesh.receiveShadow = receive;
  if (shadow) mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  return mesh;
}

function place(mesh, x, y, z) {
  mesh.position.set(x, y, z);
  return mesh;
}

export default class PaperCity {
  constructor(canvas, { sections, phone, gullLines, width = innerWidth, height = innerHeight, chart = null, sheet = null }) {
    this.canvas = canvas;
    this.phone = phone;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // On a 1x screen draw at 1.5x and let the browser scale down: the thin
    // posts and cords get smoother edges than antialiasing alone gives.
    const ratio = phone ? dpr : Math.min(2, Math.max(dpr, 1.5));
    this.renderer.setPixelRatio(ratio);
    // Paper drawn at the size the front row is shown on this screen (css px
    // per unit x pixel density), with some room, so it stays sharp.
    const portrait = width / height < 0.9;
    const frontDistance = (portrait ? 34 : 22) - Z.front;
    const perUnit = height / (2 * Math.tan((30 / 2) * Math.PI / 180) * frontDistance);
    setDetail(Math.round(Math.max(110, Math.min(phone ? 200 : 260, perUnit * ratio * 1.3))));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#e3dcc8');
    this.scene.fog = new THREE.Fog('#ebe5d3', 60, 190);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
    this.scene.add(this.camera);
    this.disposables = [];

    // Light: soft overall, and one low sun from the upper left that casts
    // the paper shadows.
    this.scene.add(new THREE.AmbientLight('#fffaf0', 1.22));
    this.sun = new THREE.DirectionalLight('#fff1d8', 0.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096);
    Object.assign(this.sun.shadow.camera, { left: -30, right: 30, top: 18, bottom: -8, near: 1, far: 140 });
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    this.chart = chart;
    this.build(sections, gullLines);
    // Coming from the map: the map folds into the boat (foldIntro.js).
    if (sheet) this.intro = new FoldIntro(this, sheet);
    this.prepare();
  }

  build(sections, gullLines) {
    const scene = this.scene;
    const r = seeded(17);
    // Stops: the opening, one per section, the ending.
    this.stops = [];
    let x = 0;
    this.stops.push(x + 10);
    x += SEGMENT * 0.9;
    const perLine = this.phone ? 2 : 3;
    const stations = sections.map((section, k) => {
      const lines = Math.max(1, Math.ceil(section.people.length / perLine));
      const length = SEGMENT + Math.max(0, lines - 2) * 9;
      const centre = x + length / 2;
      x += length;
      this.stops.push(centre);
      return { section, centre, length, lines, k };
    });
    x += SEGMENT * 0.5;
    this.stops.push(x + 6);
    const end = x + SEGMENT;
    this.length = end;

    // Sky, attached to the camera so it never ends.
    const skyArt = sky();
    const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(skyArt.w, skyArt.h), new THREE.MeshBasicMaterial({ map: texture(skyArt), fog: false }));
    skyMesh.geometry.translate(skyArt.w / 2, skyArt.h / 2, 0);
    skyMesh.geometry.translate(-8, -4.5, 0);
    skyMesh.scale.setScalar(16);
    skyMesh.position.set(0, 10, -160);
    this.camera.add(skyMesh);

    // Mont Royal and its cross, far behind, in the middle of the journey.
    // Far layers are drawn larger, so they rise above the roofs in front.
    const mountain = place(cutout(mountRoyal(60), { receive: false }), end * 0.38 - 75, 0, Z.mountain);
    mountain.scale.set(2.5, 3.1, 1);
    scene.add(mountain);
    const hills = place(cutout(mountRoyal(50), { receive: false }), end * 0.9 - 60, -1, Z.mountain - 6);
    hills.scale.set(2.4, 2.2, 1);
    scene.add(hills);

    // The quay: a strip of pale stone the buildings stand on.
    const quay = new THREE.Mesh(new THREE.PlaneGeometry(end + 120, 3), new THREE.MeshLambertMaterial({ color: '#dcd2b9' }));
    quay.position.set(end / 2, QUAY_TOP - 1.5, Z.quay);
    quay.receiveShadow = true;
    scene.add(quay);
    const kerb = new THREE.Mesh(new THREE.PlaneGeometry(end + 120, 0.18), new THREE.MeshLambertMaterial({ color: '#a89f88' }));
    kerb.position.set(end / 2, QUAY_TOP - 0.05, Z.quay + 0.05);
    scene.add(kerb);

    // Plexes: a few drawn once and reused (some mirrored), in two rows.
    // Three of them with a little shop on the ground floor.
    const shops = ['Dépanneur', 'Bagels', 'Boulangerie'];
    const variants = Array.from({ length: 10 }, (_, i) => plex(i * 7.31 + 1.2, i % 3 === 1 ? shops[(i - 1) / 3] : null));
    const trees = Array.from({ length: 6 }, (_, i) => tree(i * 3.7 + 0.4, 3.8 + (i % 3) * 0.5));
    const lampArt = lamp();
    const row = (z, startX, endX, scale, gapMax, keepFree, laneChance = 0) => {
      const placed = [];
      let px = startX;
      while (px < endX) {
        const art = variants[Math.floor(r() * variants.length)];
        const w = art.w * scale;
        const free = keepFree.find((f) => px + w > f[0] && px < f[1]);
        if (free) { px = free[1] + 0.2; continue; }
        const mesh = cutout(art);
        const mirror = !art.shop && r() < 0.5; // a shop sign must read the right way
        mesh.scale.set(mirror ? -scale : scale, scale, 1);
        place(mesh, mirror ? px + w : px, (z === Z.back ? this.backY : QUAY_TOP) - 0.02, z + r() * 0.3);
        scene.add(mesh);
        placed.push({ x: px, w, art, scale, mirror });
        px += w + r() * gapMax + (r() < laneChance ? 1.6 + r() * 1.6 : 0);
      }
      return placed;
    };
    // Landmarks stand in the gaps of the back row, between the streets.
    const landmarkPlan = [
      ['clock', this.stops[0] + 14, 1.15], ['habitat', stations[0]?.centre + stations[0]?.length / 2 + 4, 1.1],
      ['skyline', stations[1]?.centre + stations[1]?.length / 2 + 5, 1.15], ['biosphere', stations[2]?.centre + stations[2]?.length / 2 + 4, 1.15],
      ['stadium', stations[3]?.centre + stations[3]?.length / 2 + 4, 1.2], ['bridge', end - SEGMENT * 0.35, 1.0],
    ].filter(([, at]) => Number.isFinite(at));
    const backFree = [];
    this.backY = 2.6;
    for (const [name, at, s0] of landmarkPlan) {
      const art = landmark(name);
      const mesh = cutout(art, { receive: false });
      const scale = s0 * 2.1;
      mesh.scale.setScalar(scale);
      const lx = at - (art.w * scale) / 2;
      place(mesh, lx, name === 'bridge' ? 0.4 : 2.6, Z.far);
      scene.add(mesh);
      backFree.push([lx - 0.5, lx + art.w * scale + 0.5]);
    }
    // The back row stands higher up the slope, as a second line of roofs.
    // Ground under the back row (it stands higher up the slope).
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(end + 120, this.backY + 3), new THREE.MeshLambertMaterial({ color: '#cfc5ab' }));
    slope.position.set(end / 2, (this.backY - 3) / 2 + 0.2, Z.back - 0.4);
    slope.receiveShadow = true;
    scene.add(slope);
    // La Grande Roue at the Vieux-Port, near the end; its wheel turns.
    const wheelAt = end - SEGMENT * 0.95, wheelScale = 2.3;
    const legs = cutout(wheelBase(), { receive: false });
    legs.scale.setScalar(wheelScale);
    scene.add(place(legs, wheelAt - 2 * wheelScale, 2.6, Z.far + 1));
    const rimArt = wheelRim();
    this.wheel = cutout(rimArt, { receive: false });
    this.wheel.geometry.translate(-rimArt.w / 2, -rimArt.h / 2, 0);
    this.wheel.scale.setScalar(wheelScale);
    scene.add(place(this.wheel, wheelAt, 2.6 + (4.4 - 0.55) * wheelScale, Z.far + 0.9));
    backFree.push([wheelAt - 3.4 * wheelScale, wheelAt + 3.4 * wheelScale]);
    row(Z.back, -20, end + 30, 1.2, 1.6, backFree.filter((_, i) => landmarkPlan[i]?.[0] !== 'bridge'));
    // The front row has a lane here and there, so the street behind shows.
    const front = row(Z.front, -20, end + 30, 1, 0.25, [], 0.22);

    // Trees and lamps along the sidewalk, not in front of the names.
    const busy = stations.map((s) => [s.centre - (s.lines * (this.phone ? 4.5 : 9.5)) / 2 - 1, s.centre + (s.lines * (this.phone ? 4.5 : 9.5)) / 2 + 1]);
    for (let tx = -15; tx < end + 25; tx += 3 + r() * 5) {
      if (busy.some(([a, b]) => tx > a - 2 && tx < b)) continue;
      const art = r() < 0.75 ? trees[Math.floor(r() * trees.length)] : lampArt;
      scene.add(place(cutout(art), tx, QUAY_TOP - 0.05, Z.trees + r() * 0.4));
    }

    // ---- The credits: a street sign and clotheslines at each station.
    this.cards = [];
    this.reveal = [];
    stations.forEach((station) => {
      const { section, centre } = station;
      const people = section.people;
      const lines = [];
      for (let i = 0; i < people.length; i += perLine) lines.push(people.slice(i, i + perLine));
      if (!lines.length) lines.push([]);
      const lineGap = this.phone ? 0.6 : 1.2;
      const lineArts = lines.map((group) => group.map((p) => card(p.name, p.role)));
      const widths = lineArts.map((arts) => arts.reduce((s, a) => s + a.w, 0) + (arts.length + 1) * 0.5);
      const total = widths.reduce((s, w) => s + w, 0) + (lines.length - 1) * lineGap;
      let lx = centre - total / 2;
      lineArts.forEach((arts, li) => {
        const width = widths[li];
        const height = (li % 2 ? 4.9 : 4.4) + QUAY_TOP + (this.phone ? (li % 2) * 1.6 : 0);
        const sag = 0.35 + width * 0.03;
        const at = (t) => [lx + width * t, height - sag * 4 * t * (1 - t)];
        // The line itself, a thin cord, with a post at each end.
        const points = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(...at(i / 23), Z.line));
        const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.025, 5),
          new THREE.MeshLambertMaterial({ color: '#5b4f42' }));
        cord.castShadow = true;
        const group = new THREE.Group();
        group.add(cord);
        for (const t of [0, 1]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height - QUAY_TOP + 0.3, 0.12), new THREE.MeshLambertMaterial({ color: COLOURS.iron }));
          post.position.set(at(t)[0], (height + QUAY_TOP) / 2 + 0.1, Z.line - 0.05);
          post.castShadow = true;
          group.add(post);
        }
        let cx = lx + 0.5;
        arts.forEach((art, ci) => {
          const t = (cx + art.w / 2 - lx) / width;
          const [px, py] = at(t);
          const mesh = cutout(art);
          mesh.geometry.translate(-art.w / 2, -art.h + 0.05, 0);
          const pivot = new THREE.Group();
          pivot.position.set(px, py + 0.02, Z.line + 0.04);
          pivot.add(mesh);
          group.add(pivot);
          this.cards.push({ pivot, phase: r() * 6, speed: 0.9 + r() * 0.5, revealAt: station.k + 1 - 0.32 + li * 0.05 + ci * 0.05 });
          cx += art.w + 0.5;
        });
        // Folded flat on the ground until the boat comes, then it stands up
        // like a page of a pop-up book (it turns on its bottom edge).
        const fold = new THREE.Group();
        fold.position.set(0, QUAY_TOP, Z.line);
        group.position.set(0, -QUAY_TOP, -Z.line);
        fold.add(group);
        scene.add(fold);
        this.reveal.push({ object: fold, at: station.k + 1 - 0.5 + li * 0.05 });
        lx += width + lineGap;
      });
      // The street sign, before the lines.
      const signArt = sign(section.number, section.label);
      const signMesh = place(cutout(signArt), centre - total / 2 - signArt.w - 0.8, QUAY_TOP - 0.05, Z.sign);
      scene.add(signMesh);
      station.sign = { x: signMesh.position.x + signArt.w / 2, top: QUAY_TOP - 0.05 + signArt.h };
      this.reveal.push({ object: signMesh, at: station.k + 1 - 0.58 });
    });
    this.stations = stations;

    // ---- The river: four sheets of paper waves, misty by the quay and
    // deeper in front. Each sheet is one long plane with its wave texture
    // repeating, and the texture slides along, so the water flows.
    this.waves = [];
    const L = Math.ceil((end + 200) / TILE) * TILE;
    const sheet = ({ colour, y, z, height, amp, length, glints, foam, streaks, flow, seed }) => {
      const art = waves(TILE, { colour, height, amp, length, glints, foam, streaks, seed });
      const map = texture(art);
      map.wrapS = THREE.RepeatWrapping;
      map.repeat.set(L / TILE, 1);
      const geometry = new THREE.PlaneGeometry(L, height);
      geometry.translate(L / 2, height / 2, 0);
      const mesh = new THREE.Mesh(geometry, paperMaterial(map));
      mesh.receiveShadow = z < Z.boat; // only the sheets behind the boat catch its shadow
      mesh.position.set(-100, y, z);
      scene.add(mesh);
      // The water under the wavy edge, down past the bottom of the screen.
      const under = new THREE.Mesh(new THREE.PlaneGeometry(L, 30), new THREE.MeshLambertMaterial({ color: colour }));
      under.position.set(-100 + L / 2, y - 15 + 0.02, z - 0.02);
      under.receiveShadow = mesh.receiveShadow;
      scene.add(under);
      this.waves.push({ mesh, map, y, flow, phase: z, under });
    };
    const [far, back, mid, near] = COLOURS.river;
    sheet({ colour: far, y: -0.68, z: -7.4, height: 1.4, amp: 0.08, length: 3.2, glints: 0, streaks: 70, flow: 0.12, seed: 4 });
    sheet({ colour: back, y: -1.6, z: Z.waterBack, height: 2.2, amp: 0.16, length: 2.4, glints: 40, foam: 0.08, flow: 0.22, seed: 1 });
    sheet({ colour: mid, y: -1.6, z: Z.waterMid, height: 2.0, amp: 0.22, length: 2.0, glints: 55, foam: 0.18, flow: 0.4, seed: 2 });
    sheet({ colour: near, y: -2.6, z: Z.waterFront, height: 1.4, amp: 0.26, length: 2.6, glints: 60, foam: 0.3, flow: 0.65, seed: 3 });

    // ---- The boat and the gull.
    this.boat = new THREE.Group();
    const boatArt = boat(this.chart);
    const hull = cutout(boatArt);
    // Origin at the waterline, under the middle of the hull (paperArt boat()).
    hull.geometry.translate(-boatArt.w / 2, -boatArt.waterline, 0);
    // A touch of its own light, so the white paper stays white on the water.
    hull.material.emissive = new THREE.Color('#4a4337');
    hull.receiveShadow = false;
    hull.castShadow = false; // its shadow on the water read as a dark shape
    this.boat.add(hull);

    this.boat.position.set(this.stops[0], 0.32, Z.boat);
    scene.add(this.boat);
    this.sailTip = new THREE.Vector3(0, boatArt.tip - 0.02, 0.05);

    // Cargo ships going up the river behind, slowly, the other way.
    const shipArt = ship();
    this.ships = [0, 0.27, 0.55, 0.8].map((offset) => {
      const mesh = cutout(shipArt);
      // Mirrored: going left (upriver), the bridge is at the back.
      mesh.scale.set(-0.85, 0.85, 1);
      scene.add(place(mesh, 0, -0.75, -6.6));
      return { mesh, offset };
    });

    // Snow at the end: roofs whiten on the last street, flakes fall.
    const lastStart = stations.length ? stations[stations.length - 1].centre + stations[stations.length - 1].length / 2 - 6 : end - SEGMENT;
    this.snowCaps = new THREE.MeshLambertMaterial({ color: '#fbf8f1', transparent: true, opacity: 0 });
    for (const b of front) {
      if (b.x < lastStart - SEGMENT * 1.5) continue;
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 0.25, 0.22), this.snowCaps);
      cap.position.set(b.x + b.w / 2, QUAY_TOP - 0.02 + b.art.roof * b.scale + 0.08, Z.front + 0.35);
      scene.add(cap);
    }
    const flakes = this.phone ? 700 : 1400;
    const positions = new Float32Array(flakes * 3);
    this.flakeSpeed = new Float32Array(flakes);
    for (let i = 0; i < flakes; i++) {
      positions.set([(r() - 0.5) * 110, r() * 30 - 2, -12 + r() * 22], i * 3);
      this.flakeSpeed[i] = 0.6 + r() * 0.9;
    }
    const flakeGeometry = new THREE.BufferGeometry();
    flakeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const flakeTexture = new THREE.CanvasTexture(snowflake());
    this.snow = new THREE.Points(flakeGeometry, new THREE.PointsMaterial({
      size: 0.6, map: flakeTexture, transparent: true, opacity: 0, depthWrite: false, color: '#ffffff', fog: false,
    }));
    this.snow.visible = false;
    scene.add(this.snow);

    const poses = ['stand', 'fold', 'land', 'up', 'mid', 'down'];
    this.gullFrames = Object.fromEntries(poses.map((k) => [k, gull(k)]));
    this.gullTextures = Object.fromEntries(Object.entries(this.gullFrames).map(([k, art]) => [k, texture(art)]));
    const gullMesh = cutout(this.gullFrames.stand);
    // Origin at the feet (bottom middle of every frame).
    gullMesh.geometry.translate(-this.gullFrames.stand.w / 2, 0, 0);
    this.gull = new THREE.Group();
    this.gull.add(gullMesh);
    this.gullMesh = gullMesh;
    this.gullSize = 0.8;
    // His own touch of light, so his white stays white (like the boat's paper).
    gullMesh.material.emissive = new THREE.Color('#2a2620');
    scene.add(this.gull);
    const last = stations[stations.length - 1];
    // Where he can be: on the last street sign, on the sail, or away in the
    // sky (off to the upper left) while the sign is still folded down.
    this.gullHome = last ? new THREE.Vector3(last.sign.x + 0.2, last.sign.top + 0.02, Z.sign + 0.05) : new THREE.Vector3(0, -50, 0);
    this.gullAway = this.gullHome.clone().add(new THREE.Vector3(-16, 11, 0));
    this.gullState = {
      on: gullLines?.length && last ? true : false,
      boardAt: last ? last.k + 1 - 0.08 : Infinity, // the boat has stopped below: fly down to it
      signAt: last ? last.k + 1 - 0.58 + 0.1 : Infinity, // the sign is (nearly) standing
      where: 'away', // where he is, or is flying to
      from: this.gullAway.clone(), start: -1, length: 1, landed: -1, face: 1,
    };
    this.gull.visible = false;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  // Where the boat is for a progress p (0 = opening, 1 = first section...).
  boatX(p) {
    const s = this.stops;
    const i = Math.max(0, Math.min(s.length - 2, Math.floor(p)));
    const u = Math.max(0, Math.min(1, p - i));
    const t = Math.max(0, Math.min(1, (u - 0.14) / 0.72));
    return s[i] + (s[i + 1] - s[i]) * t * t * (3 - 2 * t);
  }

  update(p, time, { calm, introTime = null }) {
    const last = this.stops.length - 1;
    const bx = this.boatX(p);
    const portrait = this.width / this.height < 0.9;
    // Camera: a little ahead of the boat; pulling back at the end.
    const out = Math.max(0, Math.min(1, p - (last - 1)));
    const ease = out * out * (3 - 2 * out);
    const near = portrait ? 34 : 22;
    const far = portrait ? 90 : 46;
    const camZ = near + (far - near) * ease;
    const lead = portrait ? 0.6 : 4;
    const camX = bx + lead + (this.length * 0.6 - bx - lead) * ease * 0.7;
    const camY = (portrait ? 4.6 : 4.4) + ease * (portrait ? 6 : 5);
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(camX, camY + 0.6 + ease * 1.5, -10);
    this.scene.fog.near = 60 + ease * 40;
    this.scene.fog.far = 190 + ease * 100;
    this.sun.position.set(camX - 26, 22, 18);
    this.sun.target.position.set(camX, 0, -10);
    const span = 30 + ease * 60;
    Object.assign(this.sun.shadow.camera, { left: -span, right: span, top: 18 + ease * 20, bottom: -10 });
    this.sun.shadow.camera.updateProjectionMatrix();

    // Boat rocking on the waves.
    const rock = calm ? 0 : Math.sin(time * 1.6) * 0.035;
    const lift = calm ? 0 : Math.sin(time * 1.25 + 0.4) * 0.07;
    this.boat.position.set(bx, 0.32 + lift, Z.boat);
    this.boat.rotation.z = rock;
    for (const w of this.waves) {
      if (!calm) w.map.offset.x = ((time * w.flow) / TILE) % 1;
      const bob = calm ? 0 : Math.sin(time * 0.8 + w.phase) * 0.05;
      w.mesh.position.y = w.y + bob;
      w.under.position.y = w.y - 15 + 0.02 + bob;
    }


    // The wheel turns; ships go by; snow at the end.
    if (this.wheel && !calm) this.wheel.rotation.z = -time * 0.06;
    for (const s of this.ships) {
      const span = this.length + 60;
      const sx = ((((s.offset * span) - time * 0.55) % span) + span) % span - 30;
      s.mesh.position.x = sx;
    }
    const snow = Math.max(0, Math.min(1, (p - (last - 1) - 0.25) / 0.55));
    this.snowCaps.opacity = snow;
    this.snow.visible = snow > 0.01;
    if (this.snow.visible) {
      this.snow.material.opacity = 0.9 * snow;
      this.snow.position.set(camX, 0, 0);
      const pos = this.snow.geometry.attributes.position;
      const fall = calm ? 0 : Math.min(this.lastTime != null ? time - this.lastTime : 0, 0.1);
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - this.flakeSpeed[i] * fall;
        if (y < -2) y += 30;
        pos.setY(i, y);
        pos.setX(i, pos.getX(i) + Math.sin(time * 0.7 + i) * fall * 0.3);
      }
      pos.needsUpdate = true;
    }
    this.lastTime = time;

    // Names: hung when the boat comes near, swinging a little in the wind.
    for (const item of this.reveal) {
      const f = Math.max(0, Math.min(1, (p - item.at) / 0.2));
      const e = calm ? (f > 0 ? 1 : 0) : 1 - (1 - f) ** 3;
      item.object.visible = e > 0.001;
      item.object.rotation.x = -(1 - e) * Math.PI / 2;
    }
    for (const c of this.cards) {
      const shown = Math.max(0, Math.min(1, (p - c.revealAt) / 0.12));
      c.pivot.scale.y = shown < 1 ? Math.max(0.001, shown) : 1;
      c.pivot.rotation.z = calm ? 0 : Math.sin(time * c.speed + c.phase) * 0.05;
    }

    // Steven Gull.
    if (this.gullState.on) this.updateGull(p, time, calm);
    // The fold from the map, over everything until it is done.
    if (this.intro) this.intro.update(introTime ?? Infinity);
    this.renderer.render(this.scene, this.camera);
  }

  // Upload every texture and build every shader now, while the page is
  // still covered, so nothing stalls the first time it shows (the boat
  // appearing at the end of the fold used to hitch).
  prepare() {
    const r = this.renderer;
    this.scene.traverse((o) => { if (o.material?.map) r.initTexture(o.material.map); });
    Object.values(this.gullTextures || {}).forEach((t) => r.initTexture(t));
    const hidden = [];
    this.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
    r.compile(this.scene, this.camera);
    hidden.forEach((o) => { o.visible = false; });
  }

  // The way back to the map: the boat folds back into the sheet.
  startLeaving(sheet) {
    if (!this.intro) {
      this.intro = new FoldIntro(this, sheet);
      this.prepare();
    }
    this.intro.reverse = true;
    this.leaving = true;
  }

  // Where he should be for this progress, and the point itself.
  gullTarget(p) {
    const g = this.gullState;
    if (this.leaving) return 'away';
    if (p >= g.boardAt) return 'boat';
    if (p >= g.signAt) return 'sign';
    return 'away';
  }
  gullPoint(where) {
    if (where === 'boat') return this.boat.localToWorld(this.sailTip.clone());
    if (where === 'sign') return this.gullHome.clone();
    return this.gullAway.clone();
  }

  // Flight: from wherever he is, a curve up and over to the target (which
  // may be moving: the boat), slowing at the end; then a braking landing
  // (body tipped up, wings cupped, legs down), wings folding, a small bob.
  // Scrolling back sends him back the same way, from wherever he is.
  updateGull(p, time, calm) {
    const g = this.gullState;
    const clock = performance.now() / 1000; // by the clock, even if frames are slow
    const want = this.gullTarget(p);
    const size = this.gullSize;
    if (want !== g.where) {
      g.from = this.gull.visible ? this.gull.position.clone() : this.gullAway.clone();
      const to = this.gullPoint(want);
      g.length = Math.max(2.2, Math.min(3.4, 1.6 + g.from.distanceTo(to) * 0.08));
      g.face = to.x >= g.from.x ? 1 : -1;
      g.where = want;
      g.start = calm ? clock - g.length : clock;
      g.landed = -1;
    }
    const to = this.gullPoint(g.where);
    const t = Math.min(1, (clock - g.start) / g.length);
    let pose = 'stand', squash = 1;
    if (t < 1) {
      // Arc: rises over the midpoint, comes down onto the target.
      const lift = Math.min(4.5, 2.4 + g.from.distanceTo(to) * 0.1);
      const mid = new THREE.Vector3((g.from.x + to.x) / 2, Math.max(g.from.y, to.y) + lift, (g.from.z + to.z) / 2);
      const e = t < 0.15 ? (t / 0.15) ** 2 * 0.1 : 0.1 + 0.9 * (1 - (1 - (t - 0.15) / 0.85) ** 2.2);
      const a = g.from.clone().lerp(mid, e), b = mid.clone().lerp(to, e);
      this.gull.position.copy(a.lerp(b, e));
      if (g.where === 'away') {
        pose = ['up', 'mid', 'down', 'mid'][Math.floor(time * 9) % 4];
      } else if (t < 0.1) {
        pose = 'land'; // springs off with wings raised
      } else if (t < 0.7) {
        // Flapping, with a glide in the middle of the trip.
        pose = t > 0.38 && t < 0.52 ? 'mid' : ['up', 'mid', 'down', 'mid'][Math.floor(time * 9) % 4];
      } else if (t < 0.9) {
        pose = Math.floor(time * 5) % 2 ? 'land' : 'up'; // back-beats, braking
      } else pose = 'land';
      this.gull.visible = true;
    } else {
      this.gull.position.copy(to);
      if (g.where === 'away') {
        this.gull.visible = false;
      } else {
        this.gull.visible = true;
        if (g.landed < 0) g.landed = calm ? clock - 1 : clock;
        const since = clock - g.landed;
        // Touch down, fold the wings, settle.
        pose = since < 0.18 ? 'land' : since < 0.45 ? 'fold' : 'stand';
        if (since < 0.6 && !calm) squash = 1 - 0.09 * Math.sin(Math.min(1, since / 0.6) * Math.PI);
        // Riding the boat, he leans with it.
        if (g.where === 'boat') this.gull.rotation.z = this.boat.rotation.z;
      }
    }
    if (g.where !== 'boat' || t < 1) this.gull.rotation.z = 0;
    const map = this.gullTextures[pose];
    if (this.gullMesh.material.map !== map) {
      this.gullMesh.material.map = map;
      if (this.gullMesh.customDepthMaterial) this.gullMesh.customDepthMaterial.map = map;
    }
    // The art faces left; g.face 1 = facing right. He keeps the side he
    // landed on, so he does not flip when his feet touch the sail.
    this.gullMesh.scale.set(-g.face * size, size * squash, 1);
  }

  // Screen position (CSS px) of the gull's head, for his speech bubble.
  gullScreen() {
    if (!this.gullSettled()) return null;
    const v = this.gull.position.clone().add(new THREE.Vector3(0, 1.0, 0)).project(this.camera);
    return [(v.x + 1) / 2 * this.width, (1 - v.y) / 2 * this.height];
  }

  // Did a tap at (x, y) CSS px hit the gull?
  gullSettled() {
    const g = this.gullState;
    return g.on && g.where === 'boat' && g.landed >= 0;
  }
  hitsGull(x, y) {
    if (!this.gullSettled()) return false;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1), this.camera);
    const box = new THREE.Box3().setFromObject(this.gull).expandByScalar(0.3);
    return ray.ray.intersectsBox(box);
  }

  dispose() {
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
      o.customDepthMaterial?.dispose();
    });
    Object.values(this.gullTextures || {}).forEach((t) => t.dispose());
    this.intro?.dispose();
    this.renderer.dispose();
  }
}

export { PX };
