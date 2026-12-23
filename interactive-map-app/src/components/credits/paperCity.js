import * as THREE from 'three';
import FoldIntro from './foldIntro.js';
import PaperFx, { GLOW_LAYER } from './paperFx.js';
import { CRAFT, HOUSE_SHEETS, TREE_SHEETS, freeScratch } from './paperLook.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PX, setDetail, setSheets, lantern, LANTERN, COLOURS, seeded, plex, tree, lamp, mountRoyal, landmark, church, card, pennant, sign, boat, gull, waves, sky, wheelRim, wheelBase, sailboat, shuttle, snowflake,
  REFINERY_CHIMNEYS, LIFT, liftSpan, puff, cloud, turtleBody, turtleHead, turtleLog, logWater, LOG_WATER, TURTLE_BODY, TURTLE_NECK, TURTLE_HEAD, TURTLE_LOG, maisonRonde, friendshipCentre, bagelShop, pavement, bollard, BOLLARD, bagelBuddy, bagelArm, bagelLeg, BAGEL, BUDDY, waterLap, foam, foamStroke, windowLights, glow, riverLights,
  person, dogWalker, cyclist, bikeWheel, PERSON, DOG_WALKER, BIKE, RONDE,
  wheelchair, chairWheel, CHAIR, strollerWalker, STROLLER, bixiStation, BIXI, benchReader, BENCH,
  sunDisc, sunGlitter, dappled } from './paperArt.js';

// The credits street (Dec 8, fifth version): a Montréal street cut out of
// paper, layer behind layer, seen from the side, with the paper boat on the
// water in front. Each piece is a flat plane at its own depth; one light
// throws each piece's shadow on the layers behind, and the camera follows
// the boat, so near layers slide past faster than far ones.
//
// Each credits section is a stretch of street: a blue street sign with the
// section's name, and the names hung on clotheslines between the balconies.
// Between the streets, Montréal landmarks stand behind the roofs. At the
// land acknowledgement Steven Gull leaves his perch on the street sign and
// lands on the boat, and rides it to the end. At the end the camera pulls back to the whole street.

// Names that are run up a flagpole above the roofs instead of hung on the
// line (Dec 16): the AI coding assistants. Their card on the line was too
// big and broke up the street.
const onFlag = (p) => /\b(AI|IA)\b|ChatGPT|Claude|Gemini/i.test(`${p.name} ${p.role ?? ''}`);
const FLAGPOLE = 10.4; // height of a flagpole above the sidewalk (the plexes are about 7)
const FLAG_Z = -11.4; // behind the front houses (-10), in front of the back row (-22)

// The wind: 0..1, gusting now and then (several slow waves together).
const wind = (time) => Math.max(0, Math.min(1, 0.45 + 0.3 * Math.sin(time * 0.37) + 0.2 * Math.sin(time * 1.13 + 1.7) + 0.12 * Math.sin(time * 2.9)));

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
// One texture per piece of art, shared by every copy of it on the street
// (Dec 18; before, each copy uploaded its own, so a longer street with more
// sections used more and more video memory for the same few buildings).
const textures = new WeakMap();
function sharedTexture(art) {
  let map = textures.get(art);
  if (!map) { map = texture(art); textures.set(art, map); }
  return map;
}
// The sheets that stand in front of a piece (paperArt.js, piece(): crops),
// as children of its mesh, so they share its place, size and mirroring.
// gaps: how far each stands in front of the piece.
function addSheets(mesh, art, gaps, shadow = () => true) {
  (art.sheets ?? []).forEach((s, i) => {
    const sheet = cutout(s, { shadow: shadow(i) });
    sheet.geometry.translate(s.x, art.h - s.y - s.h, 0);
    sheet.position.z = gaps[i];
    sheet.material.color = mesh.material.color; // the same tint
    mesh.add(sheet);
  });
  return mesh;
}
// A piece that folds up out of the street like a page of a pop-up book
// (Dec 22): a concertina of four panels, flat on the sidewalk, that opens
// upward. The panels stay short, so nothing reaches back into the houses or
// out over the river as it rises. Bent in the shader, in world coordinates;
// the shadow bends with it. set(k): 0 folded flat, 1 standing, a little over
// 1: past upright, the creases giving the other way.
const PANELS = 4;
function concertina(object, base, top) {
  const u = { uFoldC: { value: 1 }, uFoldS: { value: 0 }, uFoldBase: { value: base }, uFoldH: { value: (top - base) / PANELS } };
  const bend = (material, key) => {
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      before?.call(material, shader, renderer);
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uFoldC, uFoldS, uFoldBase, uFoldH;
          vec3 foldUp(vec3 w) {
            float d = max(0.0, w.y - uFoldBase), i = floor(d / uFoldH), r = d - i * uFoldH;
            if (mod(i, 2.0) > 0.5) r = uFoldH - r;
            return vec3(w.x, w.y - d + d * uFoldC, w.z + r * uFoldS);
          }`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          {
            float i = floor(max(0.0, (modelMatrix * vec4(position, 1.0)).y - uFoldBase - 0.001) / uFoldH);
            float way = mod(i, 2.0) > 0.5 ? -1.0 : 1.0;
            objectNormal = vec3(objectNormal.x, objectNormal.y * uFoldC - objectNormal.z * way * uFoldS, objectNormal.z * uFoldC + objectNormal.y * way * uFoldS);
          }`)
        .replace('#include <project_vertex>', `
          vec4 mvPosition = viewMatrix * vec4(foldUp((modelMatrix * vec4(transformed, 1.0)).xyz), 1.0);
          gl_Position = projectionMatrix * mvPosition;`)
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          #ifdef USE_SHADOWMAP
            worldPosition.xyz = foldUp(worldPosition.xyz);
          #endif`);
    };
    material.customProgramCacheKey = () => `concertina-${key}`;
  };
  const visit = (o) => {
    if (o.userData.rigid) return;
    if (o.isMesh) {
      bend(o.material, o.material.map ? 'paper' : 'plain');
      o.customDepthMaterial ??= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      bend(o.customDepthMaterial, o.customDepthMaterial.map ? 'depth-map' : 'depth');
      o.frustumCulled = false;
    }
    o.children.forEach(visit);
  };
  visit(object);
  return { set(k) { const angle = (1 - k) * 1.5; u.uFoldC.value = Math.cos(angle); u.uFoldS.value = Math.sin(angle); } };
}
function cutout(art, { shadow = true, receive = true } = {}) {
  const map = sharedTexture(art);
  const material = paperMaterial(map);
  const geometry = new THREE.PlaneGeometry(art.w, art.h);
  geometry.translate(art.w / 2, art.h / 2, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = shadow;
  mesh.receiveShadow = receive;
  if (shadow) mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
  return mesh;
}

// The day along the voyage (Dec 18): morning at the opening, noon in the
// middle, the low gold of late afternoon by the last street, then the
// evening that was already there. u: 0 (opening) to 1 (last street).
// dir: where the sun is, seen from the street (x right, y up, z toward us):
// always high on the upper left, near where it was before (-26, 22, 28),
// so the shadows of people, trees and houses fall the way they always did
// (second try, Dec 18: a low sun and one from the right made long, odd
// shadows, and the boat's shadow showed on the water behind it).
// lit: how much brighter the sunny side is than the shade.
// grade: the colour of the hour, laid over the whole picture (paperFx.js):
// gain (per channel), lift (into the darks), saturation, contrast. That is
// what tells morning from evening, more than the light itself.
// Dec 19: the morning and the turning day are gone (the morning grade
// looked worse than before); the whole voyage is one plain early
// afternoon, and the evening comes at the end as before. Earlier keys,
// for the record: morning u 0 (grade gain [0.96,1,1.05], lift
// [0.02,0.035,0.055], sat 0.9), noon u 0.45 (neutral), u 0.8 gold (gain
// [1.06,1,0.9]), u 1 dusk (gain [1.09,0.98,0.86]).
const DAY = [
  { u: 0, dir: [-22, 24, 28], sun: '#fff0d8', amb: '#efebe6', ambI: 1.1, lit: 0.42, bg: '#e4dfd0', fog: '#e9e4d6', sky: '#fffcf4', disc: [28, 33], glitter: 0.6, shafts: 0,
    grade: { gain: [1.015, 1.0, 0.975], lift: [0.008, 0.004, 0.0], sat: 1.02, contrast: 1.01 } },
];
// Dec 22: the papercraft light. The sun stands where it did (a lower one
// made long, odd shadows), but does more of the work, so the shadows the
// sheets throw on each other are deeper; the sunny side stays as bright.
if (CRAFT) Object.assign(DAY[0], { ambI: 0.8, lit: 0.8 });
const NIGHT = { amb: '#b9c3e6', ambI: 0.62, sunI: 0.1, bg: '#5d6684', fog: '#6d7590', sky: '#68708f' };
const colourA = new THREE.Color(), colourB = new THREE.Color();
function dayAt(u) {
  const i = Math.max(0, DAY.findIndex((k) => k.u >= u) - 1);
  const a = DAY[i], b = DAY[Math.min(DAY.length - 1, i + 1)];
  const t0 = b.u > a.u ? Math.max(0, Math.min(1, (u - a.u) / (b.u - a.u))) : 0;
  const t = t0 * t0 * (3 - 2 * t0);
  const mix = (x, y) => x + (y - x) * t;
  const col = (x, y) => colourA.set(x).lerp(colourB.set(y), t).getHex();
  return {
    dir: a.dir.map((v, k) => mix(v, b.dir[k])), disc: a.disc.map((v, k) => mix(v, b.disc[k])),
    sun: col(a.sun, b.sun), amb: col(a.amb, b.amb), bg: col(a.bg, b.bg), fog: col(a.fog, b.fog), sky: col(a.sky, b.sky),
    ambI: mix(a.ambI, b.ambI), lit: mix(a.lit, b.lit), glitter: mix(a.glitter, b.glitter), shafts: mix(a.shafts, b.shafts),
    grade: {
      gain: a.grade.gain.map((v, k) => mix(v, b.grade.gain[k])), lift: a.grade.lift.map((v, k) => mix(v, b.grade.lift[k])),
      sat: mix(a.grade.sat, b.grade.sat), contrast: mix(a.grade.contrast, b.grade.contrast),
    },
  };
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
    // (Dec 22: the houses' extra sheets take memory too, so a little less on
    // the densest screens.)
    setDetail(Math.round(Math.max(110, Math.min(phone || CRAFT ? 200 : 260, perUnit * ratio * 1.3))));
    setSheets(!phone);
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
    this.ambient = new THREE.AmbientLight('#fffaf0', 1.22);
    this.scene.add(this.ambient);
    this.sun = new THREE.DirectionalLight('#fff1d8', 0.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096);
    Object.assign(this.sun.shadow.camera, { left: -30, right: 30, top: 18, bottom: -8, near: 1, far: 140 });
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    this.chart = chart;
    // The light after the scene (Dec 18): depth of field, glow, vignette.
    this.fx = new PaperFx(this.renderer, { phone });
    this.build(sections, gullLines, width, height);
    // Coming from the map: the map folds into the boat (foldIntro.js).
    if (sheet) this.intro = new FoldIntro(this, sheet);
    this.prepare();
    freeScratch();
  }

  build(sections, gullLines, width, height) {
    const scene = this.scene;
    const r = seeded(17);
    // Stops: the opening, one per section, the ending.
    this.stops = [];
    let x = 0;
    this.stops.push(x + 10);
    x += SEGMENT * 0.9;
    const perLine = this.phone ? 2 : 3;
    const lineGap = this.phone ? 0.6 : 1.2;
    // How much street the camera shows at a stop (at the lines), less a
    // margin: a section wider than that gets more than one stop, so every
    // name is seen (Dec 18). The camera looks a little ahead of the boat.
    const aspect = Math.min(1.7, width / height);
    const portraitView = width / height < 0.9;
    const lineDistance = (portraitView ? 34 : 22) - Z.line;
    const view = 2 * Math.tan((30 / 2) * Math.PI / 180) * lineDistance * aspect * 0.9;
    const lead = portraitView ? 0.6 : 4;
    this.stopSections = [null]; // which section each stop shows (null: opening, ending)
    const stations = sections.map((section, k) => {
      // The names, laid out here first so the street is as long as they
      // need (Dec 18; before: 34 units plus 9 for each line after two,
      // which long names or many people outgrew, running into the next
      // street and past the edges of the screen).
      const people = section.people.filter((p) => !onFlag(p));
      const flagged = section.people.filter(onFlag);
      const groups = [];
      for (let i = 0; i < people.length; i += perLine) groups.push(people.slice(i, i + perLine));
      if (!groups.length && !flagged.length) groups.push([]);
      let n = k * 5;
      const lineArts = groups.map((group) => group.map((p) => { n += 1; return card(p.name, p.role, (n * 3 + k) % 5, n * 1.37 + 2); }));
      const widths = lineArts.map((arts) => arts.reduce((sum, a) => sum + a.w, 0) + (arts.length + 1) * 0.5);
      const signArt = sign(section.number, section.label);
      // From the street sign (before the lines) to the flags (after them).
      const before = signArt.w + 0.8, after = flagged.length ? 1.4 + Math.max(...flagged.map((p) => pennant(p.name, p.role).w)) + 0.5 : 0;
      // The lines side by side; when they are too long for one screen, on
      // two rows, one strung higher than the other (Dec 18), the upper row
      // starting half a line later, so the names read in order, low and
      // high, as the boat goes. Still too long: more stops (below).
      // On a tall (portrait) screen there is room for a third row.
      const single = widths.reduce((sum, w) => sum + w, 0) + Math.max(0, lineArts.length - 1) * lineGap;
      const maxRows = portraitView ? 3 : 2;
      const rows = Math.max(1, Math.min(maxRows, lineArts.length, Math.ceil((before + single + after) / view)));
      const rowOf = lineArts.map((_, li) => li % rows);
      const lineX = [];
      const ends = Array.from({ length: rows }, (_, row) => (row ? (row * widths[0]) / rows + lineGap : 0));
      widths.forEach((w, li) => { const row = rowOf[li]; lineX.push(ends[row]); ends[row] += w + lineGap; });
      const total = Math.max(0, ...ends.map((e) => e - lineGap));
      const content = before + total + after;
      const length = Math.max(SEGMENT + Math.max(0, lineArts.length - 2) * 9, content + 12);
      const centre = x + length / 2;
      x += length;
      // Stops: one at the centre if it all fits on the screen; otherwise
      // several, from the street sign to the last name.
      const slot = this.stops.length;
      const left = centre - total / 2 - before;
      // Neighbouring stops overlap by at least the widest card, so each
      // card is whole on one of them.
      const widest = Math.max(0, ...lineArts.flat().map((a) => a.w)) + 1;
      const chunks = content <= view ? 1 : 1 + Math.ceil((content - view) / Math.max(1, view - widest));
      const views = chunks === 1 ? [centre]
        : Array.from({ length: chunks }, (_, i) => left + view / 2 - lead + (i * (content - view)) / (chunks - 1));
      for (const at of views) { this.stops.push(at); this.stopSections.push(k); }
      return { section, centre, length, lines: lineArts.length, k, slot, views, view, lead, lineArts, widths, total, signArt, rowOf, lineX };
    });
    // The first stop that shows a point of the street (for the reveals).
    const slotFor = (station, px) => {
      if (station.views.length === 1) return station.slot;
      const i = station.views.findIndex((at) => px <= at + station.lead + station.view / 2);
      return station.slot + (i < 0 ? station.views.length - 1 : i);
    };
    x += SEGMENT * 0.5;
    this.stops.push(x + 6);
    this.stopSections.push(null);
    const end = x + SEGMENT;
    this.length = end;

    // Sky, attached to the camera so it never ends.
    const skyArt = sky({ sun: false });
    this.skyMaterial = new THREE.MeshBasicMaterial({ map: texture(skyArt), fog: false });
    const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(skyArt.w, skyArt.h), this.skyMaterial);
    skyMesh.geometry.translate(skyArt.w / 2, skyArt.h / 2, 0);
    skyMesh.geometry.translate(-8, -4.5, 0);
    skyMesh.scale.setScalar(16);
    skyMesh.position.set(0, 10, -160);
    this.camera.add(skyMesh);
    // The sun (Dec 18), crossing the sky as the day goes on (update()).
    const sunMap = new THREE.CanvasTexture(sunDisc());
    sunMap.colorSpace = THREE.SRGBColorSpace;
    // A pale paper disc, as the painted sun before it (Dec 18, second try:
    // the first, bright and glowing, drew the eye away from the names). It
    // stays in the right half of the sky, away from the cards.
    this.sunMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ map: sunMap, transparent: true, depthWrite: false, fog: false, opacity: 0.5 }));
    this.sunMesh.position.set(24, 32, -150);
    this.camera.add(this.sunMesh);

    // Mont Royal and its cross, far behind, in the middle of the journey.
    // Far layers are drawn larger, so they rise above the roofs in front.
    const mountain = place(cutout(mountRoyal(60), { receive: false }), end * 0.38 - 75, 0, Z.mountain);
    mountain.scale.set(2.5, 3.1, 1);
    scene.add(mountain);
    const hills = place(cutout(mountRoyal(50), { receive: false }), end * 0.9 - 60, -1, Z.mountain - 6);
    hills.scale.set(2.4, 2.2, 1);
    scene.add(hills);

    // The quay: a strip of pale stone the buildings stand on.
    // Dec 18: paved, with a granite curb at the water's edge (pavement()).
    // Original: plain colour '#dcd2b9'. The curb sits where the water's
    // far edge meets the quay as seen from the camera (about 0.55 below
    // the street).
    const paveArt = pavement(TILE, 3, 0.4);
    const paveMap = texture(paveArt);
    paveMap.wrapS = THREE.RepeatWrapping;
    paveMap.repeat.set((end + 120) / TILE, 1);
    const quay = new THREE.Mesh(new THREE.PlaneGeometry(end + 120, 3), new THREE.MeshLambertMaterial({ map: paveMap }));
    quay.position.set(end / 2, QUAY_TOP - 1.5, Z.quay);
    quay.receiveShadow = true;
    scene.add(quay);
    const kerb = new THREE.Mesh(new THREE.PlaneGeometry(end + 120, 0.18), new THREE.MeshLambertMaterial({ color: '#a89f88' }));
    kerb.position.set(end / 2, QUAY_TOP - 0.05, Z.quay + 0.05);
    scene.add(kerb);

    // Plexes: a few drawn once and reused (some mirrored), in two rows.
    // Three of them with a little shop on the ground floor.
    // Dec 14 (Liz): fewer repeats of the bagel shop and the dépanneur;
    // Ivirtivik, the Inuit centre in Verdun, has a front on the street.
    const shops = ['Ivirtivik', 'Dépanneur', 'Boulangerie', 'Fleuriste'];
    // Dec 18: as many kinds of front as the street needs, so a longer
    // street (more sections) gets more kinds rather than the same ones
    // again: about one for every front house, up to 34 (20 on a phone, for
    // its memory), then they come round again, mirrored and tinted. The
    // first 16 are the ones from before; the shops stay among them.
    const frontKinds = Math.max(16, Math.min(this.phone ? 20 : 34, Math.ceil((end + 50) / 6.4)));
    const variants = Array.from({ length: frontKinds }, (_, i) => plex(i * 7.31 + 1.2, i < 12 && i % 3 === 1 ? shops[(i - 1) / 3] : null, 'board', 1, true));
    // Dec 18: the back row has its own plexes (drawn coarser, it is further
    // away), so its roofs never echo the front row's; no shops there.
    const backVariants = Array.from({ length: 14 }, (_, i) => plex(i * 5.83 + 91.7, null, 'board', 0.62));
    // Dec 14: many kinds of trees, mixed along the street.
    const KINDS_OF_TREE = ['maple', 'birch', 'maple', 'spruce', 'poplar', 'linden', 'maple', 'birch', 'linden', 'maple', 'poplar', 'maple'];
    const trees = KINDS_OF_TREE.map((kind, i) => tree(i * 3.7 + 0.4, kind === 'poplar' ? 5.4 : kind === 'spruce' ? 4.6 : 3.7 + (i % 3) * 0.55, kind));
    const lampArt = lamp();
    const lightMaps = new Map();
    this.lights = [];
    // Each row deals its plexes like cards from a shuffled deck, so all of
    // them come round before any comes again, never the same twice in a
    // row (Dec 18; before: picked at random, so the same front could stand
    // side by side). Each copy is also tinted a little differently, as
    // painted brick and stone weather, so even a repeat is not a copy.
    const deck = (list) => {
      let pile = [], last = null;
      return () => {
        if (!pile.length) {
          pile = list.slice();
          for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; }
          if (pile[pile.length - 1] === last) pile.unshift(pile.pop());
        }
        last = pile.pop();
        return last;
      };
    };
    const tints = ['#ffffff', '#fbf4ea', '#f4efe9', '#fff6ee', '#f1f1ee', '#fbefe6', '#eef0ee'];
    const row = (z, startX, endX, scale, gapMax, keepFree, laneChance = 0) => {
      const placed = [];
      const next = deck(z === Z.back ? backVariants : variants);
      let px = startX;
      while (px < endX) {
        const art = next();
        const w = art.w * scale;
        const free = keepFree.find((f) => px + w > f[0] && px < f[1]);
        if (free) { px = free[1] + 0.2; continue; }
        const mesh = cutout(art);
        mesh.material.color.set(tints[Math.floor(r() * tints.length)]);
        const mirror = !art.shop && r() < 0.5; // a shop sign must read the right way
        mesh.scale.set(mirror ? -scale : scale, scale, 1);
        const depth = r();
        place(mesh, mirror ? px + w : px, (z === Z.back ? this.backY : QUAY_TOP) - 0.02, art.sheets ? z + HOUSE_SHEETS.set + depth * 0.1 : z + depth * 0.3);
        addSheets(mesh, art, [HOUSE_SHEETS.mid, HOUSE_SHEETS.front]);
        scene.add(mesh);
        // Its windows, lit in the evening at the end (one building after
        // another, as people come home).
        if (!lightMaps.has(art)) {
          const map = new THREE.CanvasTexture(windowLights(art, lightMaps.size * 3.7 + 1).canvas);
          map.colorSpace = THREE.SRGBColorSpace;
          lightMaps.set(art, map);
        }
        const lit = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ map: lightMaps.get(art), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
        lit.position.copy(mesh.position); lit.position.z += art.lightsOver ? HOUSE_SHEETS.front + 0.03 : 0.03;
        lit.scale.copy(mesh.scale);
        lit.visible = false;
        scene.add(lit);
        this.lights.push({ mesh: lit, at: 0.05 + r() * 0.65 });
        placed.push({ x: px, w, art, scale, mirror });
        px += w + r() * gapMax + (r() < laneChance ? 1.6 + r() * 1.6 : 0);
      }
      return placed;
    };
    // Landmarks stand in the gaps of the back row: one behind each street
    // and one between streets, however many sections there are (Dec 14;
    // before: only after the first four). The list goes round again when
    // there are more streets than landmarks.
    // [name, scale, base y, part of the back row left open (from, to)]
    const FAR = {
      clock: [2.4, 2.6, [0.3, 0.7]], habitat: [2.3, 2.6, [0, 1]], skyline: [1.8, 2.6, [0.15, 0.85]],
      biosphere: [2.4, 2.6, [0, 1]], stadium: [2.5, 2.6, [0.1, 0.9]], silo: [2.0, 2.6, [0.1, 0.9]],
      refinery: [1.75, 2.6, [0.1, 0.95]], port: [1.6, 2.6, [0.1, 0.9]], station: [1.5, 2.6, [0.05, 0.95]],
      liftBridge: [1.25, 2.6, [0.28, 0.72]], bridge: [2.1, 0.4, null],
    };
    const ROUND = ['habitat', 'liftBridge', 'skyline', 'refinery', 'biosphere', 'port', 'stadium', 'station', 'silo'];
    const landmarkPlan = [['clock', this.stops[0] + 14]];
    // Dec 18: each landmark once. When there are more places than
    // landmarks, a far parish church of its own (church(), every one
    // different) stands in every other place, and the rest is left to the
    // back row of plexes. Original: the list went round again, so with
    // more than four or five sections Habitat 67, the Stadium... came back.
    let spare = 0;
    const slots = [];
    stations.forEach((s) => { slots.push(s.centre, s.centre + s.length / 2 + 4); });
    slots.forEach((at, i) => {
      if (i < ROUND.length) landmarkPlan.push([ROUND[i], at]);
      else if ((i - ROUND.length) % 2 === 0) landmarkPlan.push([`church:${spare++}`, at]);
    });
    landmarkPlan.push(['bridge', end - SEGMENT * 0.35]);
    const backFree = [];
    this.backY = 2.6;
    // Haze: far pieces glow a little with the sky's light, so they sit back
    // behind the street instead of standing out as solid as it (Dec 14).
    const haze = new THREE.Color('#3b372e');
    this.smoke = [];
    this.lifts = [];
    this.noisy = []; // where the industry hums (for the sound)
    landmarkPlan.forEach(([name, at], i) => {
      if (!Number.isFinite(at)) return;
      const isChurch = name.startsWith('church:');
      const [scale, y, open] = isChurch ? [1.7, 2.6, [0, 1]] : FAR[name];
      const art = isChurch ? church(Number(name.slice(7)) * 13.7 + 5.1) : landmark(name);
      const mesh = cutout(art, { receive: false });
      mesh.material.emissive = haze;
      mesh.scale.setScalar(scale);
      const lx = at - (art.w * scale) / 2;
      const z = Z.far - (i % 3) * 0.5; // a little apart, so overlapping ones never flicker
      place(mesh, lx, y, z);
      scene.add(mesh);
      if (open) backFree.push([lx + art.w * scale * open[0] - 0.5, lx + art.w * scale * open[1] + 0.5]);
      // Sheet units (y down from the top) to the world.
      const world = (ux, uy) => [lx + ux * scale, y + (art.h - uy) * scale];
      if (name === 'refinery' || name === 'port') this.noisy.push(at);
      if (name === 'refinery') {
        for (const [cx, top, cw] of REFINERY_CHIMNEYS.filter((_, c) => c % 2 === 1 || c === 4)) {
          const [sx, sy] = world(cx + cw / 2, top);
          this.smoke.push({ x: sx, y: sy, z: z + 0.1, scale });
        }
      }
      if (name === 'liftBridge') {
        const spanArt = liftSpan();
        const span = cutout(spanArt, { receive: false });
        span.material.emissive = haze;
        span.scale.setScalar(scale);
        const [sx, sy] = world(LIFT.from, LIFT.deckBottom);
        place(span, sx, sy, z + 0.05);
        scene.add(span);
        this.lifts.push({ mesh: span, y: sy, rise: LIFT.rise * scale, phase: i * 7 });
      }
    });
    // Smoke from the refinery chimneys: puffs that rise, drift with the
    // wind, swell and fade, then start again.
    const puffArts = [puff(3), puff(5), puff(8)];
    // Straight (not premultiplied) alpha, so the soft edges blend cleanly
    // with the opacity that fades them.
    const puffMaps = puffArts.map((art) => {
      const map = new THREE.CanvasTexture(art.canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      return map;
    });
    this.puffs = [];
    this.smoke.forEach((source, s) => {
      for (let k = 0; k < 8; k++) {
        const art = puffArts[(s + k) % puffArts.length];
        const material = new THREE.MeshBasicMaterial({ map: puffMaps[(s + k) % puffMaps.length], transparent: true, depthWrite: false, opacity: 0 });
        const geometry = new THREE.PlaneGeometry(art.w, art.h);
        geometry.translate(0, art.h / 2, 0);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.renderOrder = 1;
        scene.add(mesh);
        this.puffs.push({ mesh, source, offset: k / 8 + s * 0.13, speed: 0.07 + (s % 3) * 0.012 });
      }
    });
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
    row(Z.back, -20, end + 30, 1.2, 1.6, backFree);
    // Street-level landmarks in the front row (Dec 14, from Liz's notes):
    // the Café de la Maison ronde near the start, and the Native Friendship
    // Centre after the land acknowledgement (or the second street).
    const isLand = (s) => /land|territ|autochton|indig/i.test(`${s.section.label} ${s.section.title || ''}`);
    this.landStation = stations.find(isLand) ?? null;
    const centreAt = this.landStation ?? stations[1] ?? stations[0];
    const specials = [];
    const ronde = maisonRonde();
    specials.push({ art: ronde, x: this.stops[0] + 8.5 });
    if (centreAt) {
      const friend = friendshipCentre();
      specials.push({ art: friend, x: centreAt.centre + centreAt.length / 2 - 7.5 });
    }
    // St-Viateur Bagel (Dec 18), once, at the end of a street in the middle
    // of the voyage (not the first street, nor the Friendship Centre's).
    const bagelStreets = stations.filter((st, i) => i > 0 && st !== centreAt);
    const bagelAt = bagelStreets[Math.floor((bagelStreets.length - 1) / 2)] ?? (stations.length === 1 ? null : stations[stations.length - 1]);
    let bagelX = null;
    if (bagelAt && bagelAt !== centreAt) {
      bagelX = bagelAt.centre + bagelAt.length / 2 - 8.4;
      specials.push({ art: bagelShop(), x: bagelX, lit: true });
    }
    const frontFree = [];
    for (const s of specials) {
      scene.add(place(cutout(s.art), s.x, QUAY_TOP - 0.02, Z.front + 0.1));
      frontFree.push([s.x - 0.15, s.x + s.art.w + 0.15]);
      // Its windows (and the bakery's oven) light up in the evening too.
      if (s.lit) {
        const map = new THREE.CanvasTexture(windowLights(s.art, 9.1).canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        const lit = new THREE.Mesh(new THREE.PlaneGeometry(s.art.w, s.art.h), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
        lit.geometry.translate(s.art.w / 2, s.art.h / 2, 0);
        lit.position.set(s.x, QUAY_TOP - 0.02, Z.front + 0.13);
        lit.visible = false;
        scene.add(lit);
        this.lights.push({ mesh: lit, at: 0.1 });
      }
    }
    // The little bagel waving on the sidewalk in front of the bakery
    // (Dec 18): its body, legs and arms are separate pieces on pivots in one
    // group; update() moves the waving arm.
    this.buddy = null;
    if (bagelX != null) {
      const group = new THREE.Group();
      group.position.set(bagelX + BAGEL.buddyX + BUDDY.w / 2, QUAY_TOP - 0.04, Z.trees + 0.15);
      const dancer = new THREE.Group(); // everything that hops and sways
      group.add(dancer);
      const body = cutout(bagelBuddy());
      body.geometry.translate(-BUDDY.w / 2, 0, 0);
      body.position.set(0, 0.26, 0.02);
      dancer.add(body);
      const legArt = bagelLeg();
      const legs = [-0.15, 0.15].map((hx, i) => {
        const leg = cutout(legArt);
        leg.geometry.translate(-legArt.w / 2 + 0.03, -legArt.h, 0);
        const hip = new THREE.Group();
        hip.position.set(hx, 0.34, 0.0);
        if (i === 0) hip.scale.x = -1;
        hip.add(leg);
        dancer.add(hip);
        return hip;
      });
      const armArt = bagelArm();
      const ringY = 0.26 + BUDDY.h - BUDDY.ring[1];
      const arms = [-1, 1].map((side) => {
        const arm = cutout(armArt);
        arm.geometry.translate(-armArt.w / 2, -0.02, 0);
        const shoulder = new THREE.Group();
        shoulder.position.set(side * (BUDDY.rx - 0.04), ringY + 0.02, side > 0 ? 0.03 : -0.01);
        shoulder.scale.x = side;
        shoulder.add(arm);
        dancer.add(shoulder);
        return shoulder;
      });
      scene.add(group);
      this.buddy = { group, dancer, legs, arms };
    }
    // Square Cabot: trees around the little café.
    const parkTrees = [tree(51.3, 4.6, 'linden'), tree(57.9, 5.0, 'maple')];
    // The leaves' own sheet throws no shadow: the back one's already has the
    // sun coming through it (dappledDepth).
    const treeSheets = (mesh, art) => addSheets(mesh, art, [TREE_SHEETS.mid, TREE_SHEETS.front], (i) => i === 1);
    [[parkTrees[0], -2.2], [parkTrees[1], 4.9]].forEach(([art, dx]) => {
      scene.add(treeSheets(place(cutout(art), this.stops[0] + 8.5 + dx, QUAY_TOP - 0.05, Z.front + (art.sheets ? TREE_SHEETS.set : 0.05)), art));
    });
    frontFree[0][0] -= 2.4; frontFree[0][1] += 1.6;
    // The front row has a lane here and there, so the street behind shows.
    const front = row(Z.front, -20, end + 30, 1, 0.25, frontFree, 0.22);
    // Dec 18: shafts of sunlight in the lanes between the front houses were
    // tried here and taken out: their tops showed in the open sky, beams
    // coming from nowhere.

    const dapples = new Map();
    const dappledDepth = (art) => {
      if (!dapples.has(art)) {
        const map = new THREE.CanvasTexture(dappled(art, dapples.size * 5.3 + 2).canvas);
        dapples.set(art, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 }));
      }
      return dapples.get(art);
    };
    // Trees and lamps along the sidewalk, not in front of the names.
    const lampSpots = [];
    // Dec 18: from the names' real width (before: 9.5 a line, a guess that
    // long names outgrew, so trees stood in front of them).
    const busy = stations.map((s) => [s.centre - s.total / 2 - 1, s.centre + s.total / 2 + 1]);
    for (let tx = -15; tx < end + 25; tx += 3 + r() * 5) {
      if (busy.some(([a, b]) => tx > a - 8 && tx < b)) continue; // nor in front of the street sign
      if (frontFree.some(([a, b]) => tx > a - 3.2 && tx < b)) continue; // keep the landmark fronts clear
      const art = r() < 0.75 ? trees[Math.floor(r() * trees.length)] : lampArt;
      const lz = Z.trees + r() * 0.4;
      const treeMesh = treeSheets(place(cutout(art), tx, QUAY_TOP - 0.05, lz + (art.sheets ? TREE_SHEETS.set : 0)), art);
      // Its shadow with the sun coming through the leaves (Dec 18).
      if (art !== lampArt) treeMesh.customDepthMaterial = dappledDepth(art);
      scene.add(treeMesh);
      if (art === lampArt) lampSpots.push([tx + 0.45, QUAY_TOP - 0.05 + 4.2 - 0.62, lz + 0.05]);
    }

    // ---- People on the sidewalk (Dec 14): walkers both ways, someone with
    // a dog, cyclists whose wheels turn, and two people waiting at the
    // café's window. Each walker has two frames (the steps), swapped as it
    // goes; the scene moves them along and wraps them round the street.
    this.people = [];
    this.peopleTextures = [];
    const frames = (make) => {
      const arts = [make('a'), make('b')];
      const maps = arts.map((a) => texture(a));
      this.peopleTextures.push(...maps);
      return { arts, maps };
    };
    const addMover = (f, w, { speed, x, z, size, bike = null }) => {
      const mesh = cutout(f.arts[0], { receive: false });
      mesh.material.map.dispose();
      mesh.material.map = f.maps[0]; mesh.customDepthMaterial.map = f.maps[0];
      mesh.geometry.translate(-w / 2, 0, 0);
      const group = new THREE.Group();
      group.add(mesh);
      const wheels = [];
      // bike: { art, sheet: {w, h}, spots: [[x, y]...] (sheet units), r, z }
      if (bike) {
        for (const [sx, sy] of bike.spots) {
          const wh = cutout(bike.art, { receive: false });
          wh.geometry.translate(-bike.art.w / 2, -bike.art.h / 2, 0);
          wh.position.set(sx - bike.sheet.w / 2, bike.sheet.h - sy, bike.z ?? -0.02);
          group.add(wh);
          wheels.push(wh);
        }
      }
      group.position.set(x, QUAY_TOP - 0.03, z);
      scene.add(group);
      this.people.push({ group, mesh, maps: f.maps, wheels, wheelR: bike?.r ?? 1, speed, x, size, step: bike?.step ?? (Math.abs(speed) > 1.5 ? 1.7 : 2.6 + r() * 0.8) });
    };
    const span = end + 40;
    // All sorts of people: young and old, a child with a school bag, a
    // runner, someone in a hijab, a bearded man, long hair, a backpack.
    const KINDS = ['plain', 'elder', 'hijab', 'kid', 'beard', 'jogger', 'long', 'backpack', 'bun', 'hijab', 'elder', 'long', 'kid', 'beard', 'bun'];
    KINDS.forEach((kind, k) => {
      const seed = k * 2.71 + 3;
      const dir = k % 2 ? -1 : 1;
      const speed = kind === 'jogger' ? 2.2 : kind === 'elder' ? 0.55 : kind === 'kid' ? 0.95 : 0.75 + r() * 0.4;
      const size = kind === 'kid' ? 0.64 + r() * 0.08 : 0.9 + r() * 0.16;
      addMover(frames((fr) => person(seed, fr, { kind })), PERSON.w, { speed: dir * speed, x: -20 + (k / KINDS.length) * span + r() * 6, z: -7.9 + (k % 3) * 0.07, size });
    });
    // A wheelchair user (the big wheel turns), and a parent with a stroller.
    const chairArt = wheelchair(8.8);
    // (one frame: it rolls, it does not step)
    addMover({ arts: [chairArt, chairArt], maps: [texture(chairArt), null].map((m, i, a) => m ?? a[0]) }, CHAIR.w,
      { speed: -0.8, x: span * 0.38, z: -7.82, size: 0.95, bike: { art: chairWheel(), sheet: CHAIR, spots: [CHAIR.wheel], r: CHAIR.r, z: 0.02, step: 0 } });
    addMover(frames((fr) => strollerWalker(6.4, fr)), STROLLER.w, { speed: 0.7, x: span * 0.62, z: -7.8, size: 0.95 });
    for (let k = 0; k < 2; k++) {
      addMover(frames((fr) => dogWalker(k * 5.3 + 4, fr)), DOG_WALKER.w, { speed: (k ? -1 : 1) * 0.85, x: 30 + k * span * 0.5, z: -7.75, size: 0.95 });
    }
    const wheelArt = bikeWheel();
    for (let k = 0; k < 3; k++) {
      addMover(frames((fr) => cyclist(k * 3.9 + 2, fr)), BIKE.w, { speed: (k === 1 ? -1 : 1) * (2.6 + r() * 0.8), x: (k / 3) * span, z: -7.7 - k * 0.05, size: 0.95,
        bike: { art: wheelArt, sheet: BIKE, spots: [BIKE.back, BIKE.front], r: BIKE.r, step: 1.4 } });
    }
    this.peopleSpan = span;
    // Two people waiting at the café's order window, facing it.
    const cafe = specials[0];
    // At the start: a BIXI station on the sidewalk, and a bench where
    // someone reads the paper by the café, pigeons at their feet.
    scene.add(place(cutout(bixiStation(), { receive: false }), this.stops[0] - 0.8, QUAY_TOP - 0.03, Z.trees + 0.3));
    scene.add(place(cutout(benchReader(4.2), { receive: false }), cafe.x + RONDE.w + 0.4, QUAY_TOP - 0.03, Z.trees + 0.3));
    [[RONDE.windowX + 0.35, 11.3, false], [RONDE.windowX + 1.25, 12.9, true]].forEach(([dx, seed, cup]) => {
      const art = person(seed, 'stand', { cup });
      const mesh = cutout(art, { receive: false });
      mesh.geometry.translate(-PERSON.w / 2, 0, 0);
      mesh.scale.set(-0.98, 0.98, 1); // facing left, to the window
      scene.add(place(mesh, cafe.x + dx, QUAY_TOP + 0.05, Z.front + 0.35));
    });

    // The lamps' glow, and the city's light on the river, for the evening.
    const glowMap = new THREE.CanvasTexture(glow());
    glowMap.colorSpace = THREE.SRGBColorSpace;
    this.glows = lampSpots.map(([gx, gy, gz]) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
      mesh.position.set(gx, gy, gz);
      mesh.visible = false;
      mesh.layers.enable(GLOW_LAYER);
      scene.add(mesh);
      return mesh;
    });
    const riverArt = riverLights(TILE);
    const riverMap = new THREE.CanvasTexture(riverArt.canvas);
    riverMap.colorSpace = THREE.SRGBColorSpace;
    riverMap.wrapS = THREE.RepeatWrapping;
    const RL = Math.ceil((end + 200) / TILE) * TILE;
    riverMap.repeat.set(RL / TILE, 1);
    this.riverGlow = [[-7.3, -0.5, 1.0], [-4.1, -0.55, 0.7]].map(([rz, ry, k]) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(RL, riverArt.h), new THREE.MeshBasicMaterial({ map: riverMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
      mesh.geometry.translate(RL / 2, riverArt.h / 2, 0);
      mesh.position.set(-100, ry, rz);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, k };
    });
    // Sparkles of sun on the river (Dec 18, second try): fixed on the
    // water along the whole street, each twinkling where it is (two sheets
    // that take turns). The first version was a patch under the sun that
    // went along with the camera, so it seemed to follow the boat.
    const glitterArt = sunGlitter(TILE);
    this.glitter = [[-4.05, -0.62, 1, 0], [-4.0, -0.7, 1, 1.7], [-0.5, -1.05, 0.5, 0.9]].map(([gz, gy, k, phase], i) => {
      const map = new THREE.CanvasTexture(sunGlitter(TILE, 57 + i * 13).canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = THREE.RepeatWrapping;
      map.repeat.set(RL / TILE, 1);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(RL, glitterArt.h), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
      mesh.geometry.translate(RL / 2, glitterArt.h / 2, 0);
      mesh.position.set(-100, gy, gz);
      scene.add(mesh);
      return { mesh, k, phase, map };
    });

    // ---- The credits: a street sign and clotheslines at each station.
    this.cards = [];
    this.reveal = [];
    this.flags = [];
    stations.forEach((station) => {
      const { section, centre } = station;
      const flagged = section.people.filter(onFlag);
      // Each name on its own kind of paper, and each comes onto the line its
      // own way (unrolling, dropping onto it, flipping round, popping up).
      // The cards were drawn when the street was laid out (stations above).
      const { lineArts, widths, total, rowOf, lineX } = station;
      const lines = lineArts;
      const left = centre - total / 2;
      let lx = left;
      lineArts.forEach((arts, li) => {
        const width = widths[li];
        lx = left + lineX[li];
        const row = rowOf[li], inRow = rowOf.slice(0, li).filter((r) => r === row).length;
        // Upper rows (Dec 18): strung over the shop fronts, below the roofs
        // (on a tall screen a third one, over the roofs, like bunting).
        const height = row ? (inRow % 2 ? 0.4 : 0) + (row === 1 ? 7.4 : 10.3) + QUAY_TOP
          : (li % 2 ? 4.9 : 4.4) + QUAY_TOP + (this.phone && !rowOf.includes(1) ? (li % 2) * 1.6 : 0);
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
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height - QUAY_TOP + 0.3, 0.12, 1, 24), new THREE.MeshLambertMaterial({ color: COLOURS.iron }));
          post.position.set(at(t)[0], (height + QUAY_TOP) / 2 + 0.1, Z.line - 0.05);
          post.castShadow = true;
          group.add(post);
        }
        let cx = lx + 0.5;
        // The stop from which this line is in view (Dec 18: a long section
        // has several stops). Original: station.k + 1 for every line.
        const lineSlot = slotFor(station, lx + width);
        arts.forEach((art, ci) => {
          const t = (cx + art.w / 2 - lx) / width;
          const [px, py] = at(t);
          const mesh = cutout(art);
          // In a grid, so the paper can bend in the wind (update()). Same
          // place as before: hung from its peg, the top edge at the line.
          mesh.geometry.dispose();
          mesh.geometry = new THREE.PlaneGeometry(art.w, art.h, 8, 4);
          mesh.geometry.translate(0, -art.h / 2 + 0.05, 0);
          const pivot = new THREE.Group();
          pivot.userData.rigid = true; // the cards come once the line stands
          pivot.position.set(px, py + 0.02, Z.line + 0.04);
          pivot.add(mesh);
          group.add(pivot);
          const anim = ['unroll', 'drop', 'flip', 'pop'][(this.cards.length * 3 + station.k) % 4];
          this.cards.push({ pivot, anim, baseY: pivot.position.y, phase: r() * 6, speed: 0.9 + r() * 0.5, revealAt: lineSlot - 0.32 + (lineSlot === station.slot ? li * 0.05 : 0) + ci * 0.06,
            mesh, rest: mesh.geometry.attributes.position.array.slice(), w: art.w, h: art.h });
          cx += art.w + 0.5;
        });
        // Hidden until the boat comes, then it springs up from the sidewalk
        // (grows from its foot: the reveal loop in update()).
        const fold = new THREE.Group();
        fold.position.set(0, QUAY_TOP, Z.line);
        group.position.set(0, -QUAY_TOP, -Z.line);
        fold.add(group);
        scene.add(fold);
        this.reveal.push({ object: fold, at: lineSlot - 0.5 + (lineSlot === station.slot ? li * 0.05 : 0), page: CRAFT && concertina(fold, QUAY_TOP, height + 0.3) });
      });
      // A flagpole after the lines, taller than the roofs, for the names
      // that go up a flag (onFlag), one flag above the other. The pole
      // springs up with the lines; the flags are run up it when the boat
      // comes (update()), and wave a little.
      if (flagged.length) {
        const poleX = (lines.length ? left + total : centre) + 1.4;
        const pole = new THREE.Group();
        const iron = new THREE.MeshLambertMaterial({ color: COLOURS.iron });
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, FLAGPOLE, 8, 24), iron);
        shaft.position.set(poleX, QUAY_TOP + FLAGPOLE / 2, 0);
        shaft.castShadow = true;
        pole.add(shaft);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshLambertMaterial({ color: '#b08a4a' }));
        knob.position.set(poleX, QUAY_TOP + FLAGPOLE + 0.08, 0);
        pole.add(knob);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.34), iron);
        foot.position.set(poleX, QUAY_TOP + 0.15, 0);
        pole.add(foot);
        // The halyard, the rope the flags are run up on.
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, FLAGPOLE - 0.4, 4, 24), new THREE.MeshLambertMaterial({ color: '#8a7a62' }));
        rope.position.set(poleX + 0.09, QUAY_TOP + FLAGPOLE / 2 + 0.1, 0);
        pole.add(rope);
        const fold = new THREE.Group();
        // Behind the front row of houses (Dec 16): only the top of the pole
        // and the flag show over the roofs. Was in front, at the lines.
        fold.position.set(0, QUAY_TOP, FLAG_Z);
        pole.position.set(0, -QUAY_TOP, 0);
        fold.add(pole);
        scene.add(fold);
        const poleSlot = slotFor(station, poleX);
        this.reveal.push({ object: fold, at: poleSlot - 0.5, page: CRAFT && concertina(fold, QUAY_TOP, QUAY_TOP + FLAGPOLE + 0.2) });
        let top = QUAY_TOP + FLAGPOLE - 0.25;
        flagged.forEach((p, i) => {
          const art = pennant(p.name, p.role);
          const map = texture(art);
          // In strips, so it can wave.
          const geometry = new THREE.PlaneGeometry(art.w, art.h, 16, 1);
          geometry.translate(art.w / 2, -art.h / 2, 0);
          const mesh = new THREE.Mesh(geometry, paperMaterial(map));
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
          mesh.position.set(poleX + 0.05, QUAY_TOP + 1.4, FLAG_Z + 0.03);
          mesh.visible = false;
          scene.add(mesh);
          this.flags.push({ mesh, rest: geometry.attributes.position.array.slice(), w: art.w,
            low: QUAY_TOP + 1.2 + art.h, high: top, shown: poleSlot - 0.42, at: poleSlot - 0.32 + i * 0.08, phase: r() * 6 });
          top -= art.h + 0.25;
        });
      }
      // The street sign, before the lines.
      const { signArt } = station;
      const signMesh = place(cutout(signArt), centre - total / 2 - signArt.w - 0.8, QUAY_TOP - 0.05, Z.sign);
      signMesh.geometry.dispose();
      signMesh.geometry = new THREE.PlaneGeometry(signArt.w, signArt.h, 1, 24);
      signMesh.geometry.translate(signArt.w / 2, signArt.h / 2, 0);
      scene.add(signMesh);
      station.sign = { x: signMesh.position.x + signArt.w / 2, top: QUAY_TOP - 0.05 + signArt.h };
      this.reveal.push({ object: signMesh, at: station.slot - 0.58, page: CRAFT && concertina(signMesh, QUAY_TOP - 0.05, QUAY_TOP - 0.05 + signArt.h) });
    });
    this.stations = stations;

    // ---- Bollards and a chain along the edge of the quay (Dec 18): low
    // cast-iron posts, as on the quays of the Vieux-Port, a chain sagging
    // between them, in front of the walkers; open by the street signs and
    // by the bagel.
    {
      const postArt = bollard();
      const open = [...stations.map((st) => [st.sign.x - 1.3, st.sign.x + 1.3])];
      if (this.buddy) { const bx = this.buddy.group.position.x; open.push([bx - 1.1, bx + 1.1]); }
      const z = -7.56, base = QUAY_TOP - 0.05, ringY = base + BOLLARD.h - BOLLARD.ring;
      const posts = [];
      for (let x = -20; x < end + 30; x += 2.4) {
        if (open.some(([a, b]) => x > a && x < b)) { posts.push(null); continue; }
        const post = cutout(postArt, { receive: false });
        post.geometry.translate(-BOLLARD.w / 2, 0, 0);
        scene.add(place(post, x, base, z));
        posts.push(x);
      }
      const links = [];
      for (let i = 0; i < posts.length - 1; i++) {
        const a = posts[i], b = posts[i + 1];
        if (a == null || b == null) continue;
        const pts = Array.from({ length: 9 }, (_, k) => {
          const t = k / 8;
          return new THREE.Vector3(a + (b - a) * t, ringY - 0.13 * 4 * t * (1 - t), z + 0.01);
        });
        links.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.017, 4));
      }
      if (links.length) {
        const chain = new THREE.Mesh(mergeGeometries(links), new THREE.MeshLambertMaterial({ color: '#2f2a25' }));
        links.forEach((g) => g.dispose());
        chain.castShadow = true;
        scene.add(chain);
      }
    }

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
      // Dec 18: the water catches no shadows (the boat's showed as two dark
      // smudges by its hull). Original: z < Z.boat, the sheets behind the boat.
      mesh.receiveShadow = false;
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
    // The map keeps its own colours (Dec 22): the light is of the print, not
    // laid over it. Dimmed in the evening (update()).
    this.boatLight = new THREE.Color(this.chart ? '#968f84' : '#4a4337');
    hull.material.emissive = this.boatLight.clone();
    if (this.chart) hull.material.emissiveMap = hull.material.map;
    this.hull = hull;
    hull.receiveShadow = false;
    hull.castShadow = false; // its shadow on the water read as a dark shape
    addSheets(hull, boatArt, [0.09], () => false);
    for (const sheet of hull.children) {
      sheet.geometry.translate(-boatArt.w / 2, -boatArt.waterline, 0);
      sheet.material.emissive = hull.material.emissive;
      if (this.chart) sheet.material.emissiveMap = sheet.material.map;
      sheet.receiveShadow = false;
    }
    this.boat.add(hull);

    // A paper lantern on the bow (Dec 22), lit as the evening comes: the boat
    // carries its own light to the end. Its glow, and its light on the water.
    {
      const group = new THREE.Group();
      group.position.set(1.5, 0.72, 0.05);
      const body = cutout(lantern(), { shadow: false, receive: false });
      body.geometry.translate(-LANTERN.foot, 0, 0);
      body.material.emissive = new THREE.Color('#ffc27a');
      body.material.emissiveMap = body.material.map;
      const light = (w, h, y, z) => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
        mesh.position.set(LANTERN.x - LANTERN.foot, y, z);
        group.add(mesh);
        return mesh;
      };
      const halo = light(5.4, 5.4, LANTERN.y, -0.06);
      halo.layers.enable(GLOW_LAYER);
      const water = light(1.5, 2.2, -1.5, 0.5);
      group.add(body);
      group.traverse((o) => { o.userData.own = true; }); // not part of the fold (foldIntro.js)
      group.visible = false;
      this.boat.add(group);
      this.lantern = { group, body, halo, water };
    }

    // Dec 14: lower in the water (was 0.32), so the hull sits in the waves
    // instead of on top of them; a sheet of water in front of it hides the
    // waterline and carries its reflection; foam trails behind when it moves.
    this.boatY = 0.13;
    this.boat.position.set(this.stops[0], this.boatY, Z.boat);
    scene.add(this.boat);
    const lapArt = waterLap(COLOURS.river[1]); // the colour of the water behind the boat at that height
    this.lap = cutout(lapArt, { shadow: false, receive: false });
    this.lap.geometry.translate(-lapArt.w / 2, -lapArt.h, 0);
    scene.add(this.lap);
    // The wake (Dec 14): a V of foam opening behind the stern. Every little
    // way the boat goes, two strokes of foam are laid on the water, one for
    // each arm; each stays where it was laid and moves out to its side (the
    // far arm away from us, the near one towards us), so together they draw
    // the two arms of the V; they fade as they spread. A little churned
    // foam right at the stern too.
    const strokeMaps = [1, 2, 3].map((s) => { const m = new THREE.CanvasTexture(foamStroke(s)); m.colorSpace = THREE.SRGBColorSpace; return m; });
    const blobMaps = [1, 2].map((s) => { const m = new THREE.CanvasTexture(foam(s)); m.colorSpace = THREE.SRGBColorSpace; return m; });
    this.foam = Array.from({ length: 110 }, (_, i) => {
      const blob = i % 6 === 0;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, blob ? 40 / 96 : 24 / 128),
        new THREE.MeshBasicMaterial({ map: blob ? blobMaps[i % 2] : strokeMaps[i % 3], transparent: true, depthWrite: false, opacity: 0 }));
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, blob, born: -1 };
    });
    this.foamStrokes = this.foam.filter((f) => !f.blob);
    this.foamBlobs = this.foam.filter((f) => f.blob);
    this.foamNext = 0; this.blobNext = 0;
    this.foamAt = null;
    this.sailTip = new THREE.Vector3(0, boatArt.tip - 0.02, 0.12);

    // Sailboats and the river shuttle going up the river behind, slowly, the
    // other way.
    const RIVER_Y = 0.25; // where the wave in front of them cuts them off
    this.ships = [[() => sailboat(0), 0, 0.86], [shuttle, 0.2, 0.84], [() => sailboat(1), 0.42, 0.78], [() => sailboat(2), 0.62, 0.9], [shuttle, 0.8, 0.84]].map(([make, offset, size], i) => {
      const art = make();
      const mesh = addSheets(cutout(art), art, [0.08]);
      // Mirrored: they go left (upriver).
      mesh.scale.set(-size, size, 1);
      const y = RIVER_Y - art.water * size;
      scene.add(place(mesh, 0, y, -6.6));
      return { mesh, offset, w: art.w * size, y, sails: art.h > 4, phase: i * 1.7 };
    });

    // Two map turtles on a log (Turtle Island), at the land acknowledgement
    // if there is one, else at the first street. Each head slides back in
    // under its shell when the boat comes close, and comes out again,
    // slowly, once it has passed.
    const turtleAt = this.landStation ?? stations[0];
    this.turtles = [];
    if (turtleAt) {
      // On a phone the view is narrow: a smaller raft, closer to the boat's stop.
      const S = this.phone ? 0.68 : 1.05;
      const raft = new THREE.Group();
      const logArt = turtleLog();
      const log = cutout(logArt, { receive: false });
      raft.add(log);
      const bodyArt = turtleBody(), headArt = turtleHead();
      const bodyMap = texture(bodyArt), headMap = texture(headArt);
      const tone = new THREE.Color('#1c1a15');
      const make = ({ x, y, z, scale, tilt, delay }) => {
        const group = new THREE.Group();
        const body = cutout(bodyArt, { receive: false });
        body.material.map.dispose(); body.material.map = bodyMap; body.customDepthMaterial.map = bodyMap;
        body.material.emissive = tone;
        addSheets(body, bodyArt, [0.1, 0.15], () => false);
        body.children.forEach((sheet) => { sheet.material.emissive = tone; sheet.receiveShadow = false; });
        const head = cutout(headArt, { receive: false });
        head.material.map.dispose(); head.material.map = headMap; head.customDepthMaterial.map = headMap;
        head.material.emissive = tone;
        // Head origin at the root of its neck.
        head.geometry.translate(-TURTLE_HEAD.x, -(TURTLE_HEAD.h - TURTLE_HEAD.y), 0);
        const socket = new THREE.Vector3(TURTLE_NECK.x + 0.12, TURTLE_BODY.h - TURTLE_NECK.y, -0.02);
        head.position.copy(socket);
        group.add(body, head);
        group.position.set(x, y, z);
        group.scale.setScalar(scale);
        group.rotation.z = tilt;
        raft.add(group);
        this.turtles.push({ head, socket, out: 1, delay, phase: delay * 9, hiddenAt: -Infinity });
        return group;
      };
      // Sheet units to the raft: the log's top at y = h - top.
      const logTop = TURTLE_LOG.h - TURTLE_LOG.top;
      const feet = TURTLE_BODY.h - 1.06;
      make({ x: 0.85, y: logTop - feet + 0.02, z: 0.02, scale: 1, tilt: 0, delay: 0.15 });
      make({ x: 1.25, y: logTop + 0.62, z: bodyArt.sheets ? 0.22 : 0.05, scale: 0.66, tilt: -0.07, delay: 0 });
      const tx = turtleAt.centre + (this.phone ? 2.7 : 7.8); // a little way off from the boat's stop
      raft.scale.setScalar(S);
      // The log's middle rides on the water line.
      const ty = 0.3 - (TURTLE_LOG.h - 0.64) * S;
      raft.position.set(tx, ty, -3.3);
      scene.add(raft);
      // The water in front of the log, on its lower half.
      const water = cutout(logWater(COLOURS.river[1]), { shadow: false, receive: false });
      water.geometry.translate(-LOG_WATER.w / 2, LOG_WATER.line - LOG_WATER.h, 0);
      water.scale.setScalar(S);
      water.position.set(tx + 2.15 * S, ty + (TURTLE_LOG.h - 0.66) * S, -3.05);
      scene.add(water);
      this.raftWater = { mesh: water, y: water.position.y };
      this.raft = { group: raft, x: tx + 2.1 * S, y: ty, reach: this.phone ? 2.5 : 3.8, half: TURTLE_LOG.w * S / 2 };
    }

    // Paper clouds over the street, in two layers: low flat ones far away
    // drifting slowly, round cumulus nearer, a little faster; each rises and
    // sinks a touch as it goes.
    this.clouds = [];
    const addCloud = (art, { z, y, s, x, speed, tone }) => {
      const mesh = cutout(art, { shadow: false, receive: false });
      mesh.material.emissive = new THREE.Color(tone); // paper lit from behind by the sky: lighter than the sky itself
      mesh.scale.setScalar(s);
      scene.add(place(mesh, 0, y, z));
      this.clouds.push({ mesh, x, y, speed, tone, phase: r() * 6 });
    };
    for (let k = 0; k < 6; k++) {
      addCloud(cloud(k * 5.1 + 2, { flat: true }), { z: -118 - r() * 8, y: 15 + r() * 6, s: 2.6 + r() * 1.2, x: (k / 6) * (end + 160) - 50 + r() * 20, speed: 0.07 + r() * 0.04, tone: '#6a6455' });
    }
    for (let k = 0; k < 7; k++) {
      addCloud(cloud(k * 3.3 + 1), { z: -76 - r() * 8, y: 17 + r() * 8, s: 2.0 + r() * 1.3, x: (k / 7) * (end + 160) - 40 + r() * 14, speed: 0.13 + r() * 0.1, tone: '#77715f' });
    }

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
    // His body and near wing are sheets in front (Dec 22), each with a
    // picture for every pose: 'stand-0', 'stand-1'...
    for (const [k, art] of Object.entries(this.gullFrames)) (art.sheets ?? []).forEach((s, i) => { this.gullTextures[`${k}-${i}`] = texture(s); });
    const gullMesh = cutout(this.gullFrames.stand);
    // Origin at the feet (bottom middle of every frame).
    gullMesh.geometry.translate(-this.gullFrames.stand.w / 2, 0, 0);
    addSheets(gullMesh, this.gullFrames.stand, [0.07, 0.14], () => false);
    gullMesh.children.forEach((sheet) => { sheet.geometry.translate(-this.gullFrames.stand.w / 2, 0, 0); sheet.receiveShadow = false; });
    this.gull = new THREE.Group();
    this.gull.add(gullMesh);
    this.gullMesh = gullMesh;
    this.gullSize = 0.8;
    // His own touch of light, so his white stays white (like the boat's paper).
    gullMesh.material.emissive = new THREE.Color('#2a2620');
    gullMesh.children.forEach((sheet) => { sheet.material.emissive = gullMesh.material.emissive; });
    scene.add(this.gull);
    // Dec 15: he waits on the land acknowledgement's street sign (or the
    // third street if there is none) and rides the boat from there to the
    // end. Before: on the last sign, so most people never met him; the first
    // sign was tried and was too early. Original: stations[stations.length - 1].
    const last = this.landStation ?? stations[Math.min(2, stations.length - 1)];
    // Where he can be: on that street sign, on the sail, or away in the
    // sky (off to the upper left) while the sign is still folded down.
    this.gullHome = last ? new THREE.Vector3(last.sign.x + 0.2, last.sign.top + 0.02, Z.sign + 0.05) : new THREE.Vector3(0, -50, 0);
    this.gullAway = this.gullHome.clone().add(new THREE.Vector3(-16, 11, 0));
    this.gullState = {
      on: gullLines?.length && last ? true : false,
      boardAt: last ? last.slot - 0.08 : Infinity, // the boat has stopped below: fly down to it
      signAt: last ? last.slot - 0.58 + 0.1 : Infinity, // the sign is (nearly) standing
      where: 'away', // where he is, or is flying to
      from: this.gullAway.clone(), start: -1, length: 1, landed: -1, face: 1,
    };
    this.gull.visible = false;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.fx?.setSize(width, height);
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
    // At the end it pulls back around the boat (Dec 22; before, it drifted
    // back up the street and left the boat out of the picture): a little
    // right of the middle, clear of the card; in the middle on a tall screen.
    const halfView = (far - Z.boat) * Math.tan((30 / 2) * Math.PI / 180) * (this.width / this.height);
    const camX = bx + lead + ((portrait ? 0 : -0.3 * halfView) - lead) * ease;
    const camY = (portrait ? 4.6 : 4.4) + ease * (portrait ? 6 : 5);
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(camX, camY + 0.6 + ease * 1.5, -10);
    this.scene.fog.near = 60 + ease * 40;
    this.scene.fog.far = 190 + ease * 100;
    // The sun's place in the sky for this part of the day (Dec 18; was
    // fixed at the upper left: camX - 26, 22, 18).
    const lastStreet = Math.max(1, last - 1);
    const day = dayAt(Math.max(0, Math.min(1, p / lastStreet)));
    this.sun.position.set(camX + day.dir[0], day.dir[1], -10 + day.dir[2]);
    this.sun.target.position.set(camX, 0, -10);
    const span = 30 + ease * 60;
    Object.assign(this.sun.shadow.camera, { left: -span, right: span, top: 18 + ease * 20, bottom: -10 });
    this.sun.shadow.camera.updateProjectionMatrix();

    // Boat rocking on the waves.
    const rock = calm ? 0 : Math.sin(time * 1.6) * 0.035;
    const lift = calm ? 0 : Math.sin(time * 1.25 + 0.4) * 0.07;
    this.boat.position.set(bx, this.boatY + lift, Z.boat);
    this.boat.rotation.z = rock;
    // The water against the hull follows it (not its rocking), a hair above
    // the waterline; the wake shows while it moves.
    this.lap.position.set(bx, this.boatY + lift + 0.3 + 0.12, Z.boat + 0.4); // the river comes a third of the way up the hull
    const speed = this.lastBx == null || calm ? 0 : Math.abs(bx - this.lastBx) / Math.max(1e-3, Math.min(0.1, time - (this.lastTime ?? time)) || 1 / 60);
    this.lastBx = bx;
    // Lay the wake's foam every little way the boat goes, behind it
    // whichever way it sails; the V opens at a fixed angle, so each stroke
    // moves out as fast as the boat was going when it was laid.
    if (!calm) {
      if (this.foamAt == null) this.foamAt = bx;
      const dir = Math.sign(bx - this.foamAt) || 1;
      while (Math.abs(bx - this.foamAt) > 0.16 && speed > 0.5) {
        this.foamAt += dir * 0.16;
        const rate = Math.min(1.4, speed * 0.32);
        for (const side of [1, -1]) {
          const f = this.foamStrokes[this.foamNext++ % this.foamStrokes.length];
          Object.assign(f, { born: time, side, dir, rate, x: this.foamAt - dir * 1.5, y: this.boatY + 0.31, life: 1.5 + Math.random() * 0.4, len: 0.42 + Math.random() * 0.2 });
        }
        if (Math.random() < 0.5) {
          const f = this.foamBlobs[this.blobNext++ % this.foamBlobs.length];
          Object.assign(f, { born: time, side: 0, dir, rate: 0, x: this.foamAt - dir * (1.45 + Math.random() * 0.3), y: this.boatY + 0.3 + (Math.random() - 0.5) * 0.06, life: 0.7 + Math.random() * 0.4, len: 0.5 + Math.random() * 0.3 });
        }
      }
      if (speed <= 0.5) this.foamAt = bx;
    }
    for (const f of this.foam) {
      const age = f.born < 0 ? Infinity : time - f.born;
      if (calm || age > f.life) { f.mesh.visible = false; continue; }
      const u = age / f.life;
      const out = f.rate * age; // how far out to its side
      f.mesh.visible = true;
      // The arms open out across the river, not up and down: the far arm
      // goes back into it (further from us), the near one comes towards us,
      // both lying on the water's surface; the camera's perspective alone
      // draws the V (the far arm a touch higher and smaller, as it should).
      const far = f.side > 0;
      const dz = f.side ? (far ? -Math.min(1.4, out * 2.0) : Math.min(0.8, out * 1.1)) : 0;
      f.mesh.position.set(f.x - age * 0.1, f.y + Math.sin(time * 1.25 + f.x) * 0.025, Z.boat + 0.42 + dz);
      const s = f.len * (f.side ? 1 : 0.7 + u * 0.6);
      f.mesh.scale.set(s, s, 1);
      f.mesh.rotation.z = 0;
      // Fainter as each arm reaches the next sheet of waves (so it never
      // lies across a crest), and gone where it meets something on the
      // water: the turtles' log, a ship going by.
      let fade = f.side ? 1 - (far ? (-dz / 1.4) : (dz / 0.8)) ** 2 * 0.85 : 1;
      const fx = f.mesh.position.x;
      const soft = (gap) => Math.max(0, Math.min(1, gap / 0.7)); // fades out over the last 0.7 before it
      if (this.raft) fade *= soft(Math.abs(fx - this.raft.x) - this.raft.half);
      if (far) for (const sh of this.ships) { const right = sh.mesh.position.x, left = right - sh.w; fade *= soft(fx < left ? left - fx : fx > right ? fx - right : 0); }
      f.mesh.material.opacity = Math.min(1, age / 0.12) * (1 - u) ** 1.2 * 0.8 * Math.max(0, fade);
    }
    for (const w of this.waves) {
      if (!calm) w.map.offset.x = ((time * w.flow) / TILE) % 1;
      const bob = calm ? 0 : Math.sin(time * 0.8 + w.phase) * 0.05;
      w.mesh.position.y = w.y + bob;
      w.under.position.y = w.y - 15 + 0.02 + bob;
    }


    // The little bagel dances and waves (Dec 18): it hops from foot to
    // foot on the beat, sways, the lifted leg kicking out, and waves with
    // its right arm; the left one swings a little at its side.
    if (this.buddy) {
      const { dancer, legs, arms } = this.buddy;
      const beat = calm ? 0 : time * Math.PI * 2 * 1.1;
      const step = Math.sin(beat);
      dancer.position.y = calm ? 0 : Math.abs(step) * 0.09;
      dancer.rotation.z = calm ? 0 : step * 0.12;
      legs[0].rotation.z = -(calm ? 0 : Math.max(0, step) * 0.5);
      legs[1].rotation.z = calm ? 0 : Math.max(0, -step) * 0.5;
      arms[1].rotation.z = calm ? -0.4 : -0.35 + Math.sin(time * 9) * 0.4;
      arms[0].rotation.z = calm ? 2.8 : 2.8 + Math.sin(beat) * 0.18;
    }
    // The wheel turns; ships go by; snow at the end.
    if (this.wheel && !calm) this.wheel.rotation.z = -time * 0.06;
    for (const s of this.ships) {
      const span = this.length + 60;
      const sx = ((((s.offset * span) - time * 0.55) % span) + span) % span - 30;
      s.mesh.position.x = sx;
      s.mesh.position.y = s.y + (calm ? 0 : Math.sin(time * 1.1 + s.phase) * 0.04);
      s.mesh.rotation.z = calm ? 0 : Math.sin(time * 0.9 + s.phase) * (s.sails ? 0.022 : 0.006);
    }
    // The Seaway span goes up for a ship now and then, and comes down.
    for (const l of this.lifts) {
      const c = calm ? 0 : ((time + l.phase) % 44) / 44;
      const up = c < 0.3 ? 0 : c < 0.42 ? (c - 0.3) / 0.12 : c < 0.7 ? 1 : c < 0.82 ? 1 - (c - 0.7) / 0.12 : 0;
      l.mesh.position.y = l.y + l.rise * up * up * (3 - 2 * up);
    }
    // Refinery smoke.
    for (const s of this.puffs) {
      const u = calm ? (s.offset % 1) : (time * s.speed + s.offset) % 1;
      const k = s.source.scale;
      s.mesh.position.set(s.source.x + u * 3.2 * k, s.source.y + 0.1 + u * 3.4 * k, s.source.z + u * 0.2);
      s.mesh.scale.setScalar(k * (0.3 + u * 0.85));
      s.mesh.material.opacity = Math.min(1, u / 0.06) * (1 - u) ** 1.6 * 0.9;
    }
    // People walking and cycling along the sidewalk.
    for (const pp of this.people) {
      const dir = Math.sign(pp.speed);
      const travel = calm ? 0 : time * pp.speed;
      const x = ((((pp.x + travel + 20) % this.peopleSpan) + this.peopleSpan) % this.peopleSpan) - 20;
      const f = calm ? 0 : Math.floor(Math.abs(travel) * pp.step) % 2;
      const map = pp.maps[f];
      if (pp.mesh.material.map !== map) { pp.mesh.material.map = map; pp.mesh.customDepthMaterial.map = map; }
      pp.group.position.x = x;
      pp.group.position.y = QUAY_TOP - 0.03 + (pp.wheels.length || calm ? 0 : Math.abs(Math.sin(Math.abs(travel) * pp.step * Math.PI)) * 0.035);
      pp.group.scale.set(dir * pp.size, pp.size, 1);
      for (const wh of pp.wheels) wh.rotation.z = -Math.abs(travel) / pp.wheelR;
    }
    // Clouds drift slowly with the wind.
    for (const c of this.clouds) {
      const span = this.length + 200;
      c.mesh.position.x = ((((c.x + (calm ? 0 : time * c.speed)) % span) + span) % span) - 60;
      c.mesh.position.y = c.y + (calm ? 0 : Math.sin(time * 0.08 + c.phase) * 0.4);
    }
    // The turtles: heads in while the boat is close, out again after it
    // has gone by (a little later, and slowly, as if checking first).
    if (this.raft) {
      const near = Math.abs(bx - this.raft.x) < this.raft.reach || time - (this.pokedAt ?? -Infinity) < 2.2;
      const dt = calm ? 1 : Math.min(0.1, Math.max(0, time - (this.turtleTime ?? time)));
      this.turtleTime = time;
      for (const tu of this.turtles) {
        if (near) tu.hiddenAt = time;
        const wait = time - tu.hiddenAt;
        let target = near ? 0 : wait < 1.4 + tu.delay * 4 ? 0 : wait < 2.6 + tu.delay * 4 ? 0.35 : 1; // peek, then come out
        if (calm) tu.out = near ? 0 : 1;
        else if (target < tu.out) tu.out = Math.max(target, tu.out - dt * (3.2 + tu.delay * 4)); // quick in
        else tu.out = Math.min(target, tu.out + dt * 0.7); // slow out
        const e = tu.out * tu.out * (3 - 2 * tu.out);
        const bob = calm ? 0 : Math.sin(time * 0.9 + tu.phase) * 0.06 * e - (Math.sin(time * 0.23 + tu.phase) > 0.85 ? 0.12 * e : 0);
        tu.head.position.set(tu.socket.x + (1 - e) * 0.88, tu.socket.y - (1 - e) * 0.05, tu.socket.z);
        tu.head.rotation.z = bob - (1 - e) * 0.05;
      }
      this.raft.group.position.y = this.raft.y + (calm ? 0 : Math.sin(time * 0.8 - 3.3) * 0.05);
      this.raft.group.rotation.z = calm ? 0 : Math.sin(time * 0.6) * 0.012;
      // The water rises and falls less than the log, so it dips and lifts in it.
      this.raftWater.mesh.position.y = this.raftWater.y + (calm ? 0 : Math.sin(time * 0.8 - 2.6) * 0.02);
      this.raftWater.mesh.scale.x = this.raft.half * 2 / TURTLE_LOG.w * (1 + (calm ? 0 : 0.012 * Math.sin(time * 1.1)));
    }
    // Evening at the end: the light goes blue and low, windows light up one
    // building after another, the lamps come on, the river carries the light.
    const night = Math.max(0, Math.min(1, (p - (last - 1) - 0.12) / 0.6));
    // The daylight (Dec 18): each frame, the light of this hour, then the
    // evening laid over it. The sunny side stays as bright as before; the
    // shade gets the sky's cooler, dimmer light, so the paper stands out.
    // Original: ambient 1.22 (warm white), sun 0.5, the same all day.
    {
      const n = night * night * (3 - 2 * night);
      const d = day.dir, facing = Math.max(0.35, d[2] / Math.hypot(d[0], d[1], d[2])); // the paper faces us
      this.ambient.intensity = day.ambI + (NIGHT.ambI - day.ambI) * n;
      this.ambient.color.set(day.amb).lerp(colourB.set(NIGHT.amb), n);
      this.sun.intensity = (day.lit / facing) * (1 - n) + NIGHT.sunI * n;
      this.sun.color.set(day.sun);
      this.scene.background.set(day.bg).lerp(colourB.set(NIGHT.bg), n);
      this.scene.fog.color.set(day.fog).lerp(colourB.set(NIGHT.fog), n);
      this.skyMaterial.color.set(day.sky).lerp(colourB.set(NIGHT.sky), n);
      // The sun crosses the sky, sets behind the evening.
      this.sunMesh.position.set(day.disc[0], day.disc[1] - n * 14, -150);
      this.sunMesh.material.opacity = 0.5 * (1 - n);
      this.sunMesh.visible = n < 0.99;
      this.sunMesh.material.color.set('#ffffff').lerp(colourB.set(day.sun), 0.4); // only a hint of the hour's colour
      const daylight = 1 - n;
      // The sparkles twinkle in place, the sheets taking turns; they drift
      // with the current like the waves under them.
      for (const g of this.glitter) {
        const twinkle = calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.1 + g.phase * 3.1);
        g.mesh.material.opacity = day.glitter * daylight * g.k * 0.45 * twinkle;
        if (!calm) g.map.offset.x = (time * 0.012 * (1 + g.phase * 0.2)) % 1;
        g.mesh.visible = g.mesh.material.opacity > 0.01;
      }
    }
    if (night !== this.lastNight) {
      this.lastNight = night;
      const n = night * night * (3 - 2 * night);
      for (const c of this.clouds) c.mesh.material.emissive.set(c.tone).multiplyScalar(1 - 0.75 * n);
      this.hull.material.emissive.copy(this.boatLight).multiplyScalar(1 - 0.12 * n); // by its lantern's light
      for (const l of this.lights) {
        const o = Math.max(0, Math.min(1, (night - l.at) / 0.18));
        l.mesh.visible = o > 0.001;
        l.mesh.material.opacity = o * 0.95;
      }
      for (const g of this.glows) { g.visible = n > 0.05; g.material.opacity = Math.max(0, (n - 0.15) / 0.85) * 0.9; }
      for (const g of this.riverGlow) { g.mesh.visible = n > 0.2; g.mesh.material.opacity = Math.max(0, (n - 0.3) / 0.7) * g.k; }
    }
    {
      const { group, body, halo, water } = this.lantern;
      const up = Math.max(0, Math.min(1, (night - 0.12) / 0.3)), k = up * up * (3 - 2 * up);
      const flicker = calm ? 1 : 1 + 0.05 * Math.sin(time * 7.3) + 0.04 * Math.sin(time * 11.9 + 1);
      group.visible = up > 0.01 && !this.leaving;
      group.scale.y = Math.max(0.01, k);
      body.material.emissiveIntensity = 0.6 * k * flicker;
      halo.material.opacity = 0.36 * k * flicker;
      water.material.opacity = 0.42 * k * flicker;
    }
    for (const g of this.riverGlow) if (g.mesh.visible && !calm) g.mesh.material.map.offset.x = ((time * 0.05) / TILE) % 1;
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
    // Dec 15: signs and clotheslines spring up out of the sidewalk, growing
    // from their foot with a little overshoot, like a pop-up shooting up and
    // settling. Before, they lay flat and turned up on their bottom edge,
    // but lying flat they reached back through the houses (and the sign
    // through the clotheslines), so they cut through them as they rose.
    for (const item of this.reveal) {
      const f = Math.max(0, Math.min(1, (p - item.at) / 0.2));
      const u = f - 1;
      const s = calm ? (f > 0 ? 1 : 0) : 1 + 2.6 * u * u * u + 1.6 * u * u; // ease out, ~8% past full height
      item.object.visible = s > 0.002;
      item.object.rotation.x = 0;
      if (item.page) item.page.set(s); // Dec 22: folds up in panels
      else item.object.scale.y = Math.max(0.002, s);
    }
    for (const c of this.cards) {
      const dur = c.anim === 'drop' ? 0.2 : c.anim === 'unroll' ? 0.12 : 0.15;
      let s = Math.max(0, Math.min(1, (p - c.revealAt) / dur));
      if (calm) s = s > 0 ? 1 : 0;
      const e = 1 - (1 - s) ** 3;
      const pv = c.pivot;
      pv.visible = s > 0;
      let swing = 0;
      pv.scale.set(1, 1, 1); pv.rotation.y = 0; pv.position.y = c.baseY;
      if (c.anim === 'unroll') pv.scale.y = Math.max(0.001, s);
      else if (c.anim === 'pop') { const k = s < 1 ? 1 + 2.4 * (s - 1) ** 3 + 1.4 * (s - 1) ** 2 : 1; pv.scale.set(Math.max(0.001, k), Math.max(0.001, k), 1); }
      else if (c.anim === 'flip') pv.rotation.y = (1 - e) * Math.PI * 0.5;
      else if (c.anim === 'drop') { pv.position.y = c.baseY + (1 - e) * 2.4; swing = (1 - s) * 0.35 * Math.sin(s * 14); }
      // Swinging on the peg, harder in the gusts, and the paper itself
      // bending: ripples run across it and its bottom edge lifts, more the
      // further from the peg (Dec 16).
      const gust = wind(time + c.phase * 0.3);
      pv.rotation.z = (calm ? 0 : Math.sin(time * c.speed + c.phase) * (0.025 + 0.025 * gust) - 0.012 * gust) + swing; // Dec 16: was (0.04 + 0.06 * gust) - 0.03 * gust, too much
      if (pv.visible && !calm) {
        const pos = c.mesh.geometry.attributes.position;
        const a = pos.array, rest = c.rest;
        for (let i = 0; i < a.length; i += 3) {
          const down = Math.max(0, (0.05 - rest[i + 1]) / c.h); // 0 at the peg's edge, 1 at the bottom
          const ripple = Math.sin(rest[i] * 2.2 + time * (2.6 + c.speed) + c.phase) + 0.4 * Math.sin(rest[i] * 4.7 - time * 4.3 + c.phase);
          a[i + 2] = (ripple * (0.03 + 0.035 * gust) + 0.06 * gust) * down ** 1.3; // was 0.05 + 0.07, 0.12
          a[i + 1] = rest[i + 1] + 0.025 * gust * down * down; // was 0.05
        }
        pos.needsUpdate = true;
        c.mesh.geometry.computeVertexNormals();
        c.bent = true;
      } else if (c.bent) {
        c.mesh.geometry.attributes.position.array.set(c.rest);
        c.mesh.geometry.attributes.position.needsUpdate = true;
        c.mesh.geometry.computeVertexNormals();
        c.bent = false;
      }
    }

    // Flags: run up their pole when the boat comes (easing out at the top),
    // and wave.
    for (const f of this.flags) {
      f.mesh.visible = p > f.shown;
      let s = Math.max(0, Math.min(1, (p - f.at) / 0.3));
      if (calm) s = s > 0 ? 1 : 0;
      const e = s < 1 ? 1 - (1 - s) ** 3 : 1;
      f.mesh.position.y = f.low + (f.high - f.low) * e;
      const pos = f.mesh.geometry.attributes.position;
      const a = pos.array, rest = f.rest;
      // Waves running out from the pole to the fly, stronger in the gusts,
      // the fly end lifting and falling; the normals follow, so the folds
      // catch the light.
      const gust = wind(time);
      for (let i = 0; i < a.length; i += 3) {
        const along = rest[i] / f.w; // 0 at the pole, 1 at the fly
        const wave = calm ? 0 : Math.sin(rest[i] * 2.6 - time * (3 + gust) + f.phase) + 0.35 * Math.sin(rest[i] * 5.3 - time * 5.1 + f.phase * 2);
        a[i] = rest[i] * (calm ? 1 : 1 - 0.04 * (1 - gust) * along);
        a[i + 2] = wave * (0.12 + 0.14 * gust) * along;
        a[i + 1] = rest[i + 1] - (calm ? 0 : (0.6 - 0.45 * gust + 0.25 * wave) * 0.12 * along * along);
      }
      pos.needsUpdate = true;
      f.mesh.geometry.computeVertexNormals();
    }

    // Steven Gull.
    if (this.gullState.on) this.updateGull(p, time, calm);
    // The fold from the map, over everything until it is done.
    if (this.intro) this.intro.update(introTime ?? Infinity);
    // The light (paperFx.js): off while the map folds into the boat, then
    // eases in. The names' plane is in focus; less blur as the camera pulls
    // back at the end.
    // Dec 22: also off on the way back. It stayed on after a finished fold,
    // and the depth of field then blurred the map, held close to the camera.
    const fxWant = this.leaving || (this.intro && !this.intro.finished) ? 0 : 1;
    const fxGap = Math.max(0, time - (this.fxTime ?? time)), fxBefore = this.fx.amount;
    const fxStep = calm ? 1 : Math.min(1, fxGap * 1.5);
    this.fxTime = time;
    this.fx.amount += (fxWant - this.fx.amount) * fxStep;
    // On the way back it goes in a third of a second, before the sheet shows.
    if (fxWant === 0) this.fx.amount = this.leaving && !calm ? Math.max(0, fxBefore - fxGap * 3) : 0;
    // The colour of the hour, fading out into the evening (which has its
    // own colours already).
    const nn = night * night * (3 - 2 * night);
    this.fx.render(this.scene, this.camera, { focus: camZ - Z.line, time, glow: 0.7 - 0.5 * night, dof: 1 - 0.6 * ease, grade: day.grade, gradeAmount: 1 - nn });
  }

  // Upload every texture and build every shader now, while the page is
  // still covered, so nothing stalls the first time it shows (the boat
  // appearing at the end of the fold used to hitch).
  prepare() {
    const r = this.renderer;
    this.scene.traverse((o) => { if (o.material?.map) r.initTexture(o.material.map); });
    Object.values(this.gullTextures || {}).forEach((t) => r.initTexture(t));
    (this.peopleTextures || []).forEach((t) => r.initTexture(t));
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
      this.gullMesh.children.forEach((sheet, i) => { sheet.material.map = this.gullTextures[`${pose}-${i}`]; });
    }
    // The art faces left; g.face 1 = facing right. He keeps the side he
    // landed on, so he does not flip when his feet touch the sail.
    this.gullMesh.scale.set(-g.face * size, size * squash, 1);
  }

  // The turtles: tapped, they pull their heads in (and say a line, in the
  // page); their screen point, for the speech bubble.
  hitsTurtles(x, y) {
    if (!this.raft) return false;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1), this.camera);
    const box = new THREE.Box3().setFromObject(this.raft.group).expandByScalar(0.15);
    return ray.ray.intersectsBox(box);
  }
  pokeTurtles() { this.pokedAt = this.lastTime ?? 0; }
  turtleScreen() {
    if (!this.raft) return null;
    const box = new THREE.Box3().setFromObject(this.raft.group);
    const v = new THREE.Vector3((box.min.x + box.max.x) / 2 - 0.4, box.max.y + 0.15, box.max.z).project(this.camera);
    if (v.x < -1 || v.x > 1 || v.y < -1 || v.y > 1) return null;
    return [(v.x + 1) / 2 * this.width, (1 - v.y) / 2 * this.height];
  }

  // For the sound: how near the camera is to the refinery or the port (0-1),
  // and how far into the evening.
  industryNear() {
    const x = this.camera.position.x;
    return this.noisy.reduce((m, at) => Math.max(m, 1 - Math.min(1, Math.abs(x - at) / 26)), 0);
  }
  nightAmount() { return this.lastNight ?? 0; }
  // Which of the signs and lines have begun to unfold with the boat at p.
  unfolded(p) { return this.reveal.reduce((n, item) => n + (item.page && p > item.at ? 1 : 0), 0); }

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
    (this.peopleTextures || []).forEach((t) => t.dispose());
    this.intro?.dispose();
    this.fx?.dispose();
    this.renderer.dispose();
  }
}

export { PX };
