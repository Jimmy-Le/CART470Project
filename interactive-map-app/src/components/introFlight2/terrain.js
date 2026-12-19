import * as THREE from 'three'
import { frame, xy } from './channels.js'

// Gentle relief under the chart (Dec 17): the land rises a little from each
// shore towards the inside of the islands and the mainland, with slow swells,
// and a soft rise under each paper hill. Water stays at 0. Heights are in km,
// exaggerated like the rest of the scene, and they are flattened together
// with the hills and landmarks before the landing (FLIGHT.flatten).
// Built once from the land mask: a distance-to-water field, smoothed.
// Dec 17, round 2: more uneven land (three octaves of swells) and the hills
// are now part of this relief (they were stacked paper discs, paper.js).
// hill: km of height for a hill of relative height 1 (hills.json).
export const RELIEF = { shore: 1.8, land: .24, swell: .17, hill: .75, max: 1.8, shade: 2.1 }
// Dec 17, round 3: about twice as high again (was land .1, swell .075, hill .34).
// shade: the slopes are lit as if 1.7x steeper, so the paper relief reads.

// The wide map (Dec 17): 3x the chart each way, the river and land beyond it
// (land-sdf-wide.png, chart-wide.jpg), so far views have relief everywhere.
export function wideFrame() {
  const c = frame(14 / 9)
  return { x: c.x, z: c.z, width: c.width * 3, height: c.height * 3 }
}
// Where each landmark's model stands and how far it reaches (km). The port's
// terminal and the generating station's powerhouse stand off their landmark
// points (paper.js).
export function landmarkPads(atlas) {
  const out = []
  for (const p of atlas.places || []) {
    const [x, z] = xy(p.ll)
    if (p.kind === 'port') out.push({ at: [x + .4 * Math.sin(1.1), z + .4 * Math.cos(1.1)], r: .92 })
    else if (p.kind === 'marcotte') out.push({ at: [x, z], r: .52 })
    else if (p.kind === 'centrale') out.push({ at: [-.205, -7.248], r: .16 })
    else if (p.kind === 'biosphere') out.push({ at: [x, z], r: .16 })
  }
  return out
}
export function makeTerrain(maskImage, atlas) {
  const W = 1260, H = 810, b = wideFrame() // the mask covers the wide map
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(maskImage, 0, 0, W, H)
  const px = ctx.getImageData(0, 0, W, H).data
  const cell = b.width / W // km per cell
  const BIG = 1e9, d = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) d[i] = px[i * 4] > 127 ? BIG : 0
  // Chamfer distance to water (land cells only), two passes.
  const a = 1, c = Math.SQRT2
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!d[i]) continue
    let v = d[i]
    if (x > 0) v = Math.min(v, d[i - 1] + a)
    if (y > 0) { v = Math.min(v, d[i - W] + a); if (x > 0) v = Math.min(v, d[i - W - 1] + c); if (x < W - 1) v = Math.min(v, d[i - W + 1] + c) }
    d[i] = v
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!d[i]) continue
    let v = d[i]
    if (x < W - 1) v = Math.min(v, d[i + 1] + a)
    if (y < H - 1) { v = Math.min(v, d[i + W] + a); if (x < W - 1) v = Math.min(v, d[i + W + 1] + c); if (x > 0) v = Math.min(v, d[i + W - 1] + c) }
    d[i] = v
  }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)
  // Smooth value noise in -1..1 on a hashed integer lattice.
  const hash = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return (n - Math.floor(n)) * 2 - 1 }
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j)
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
  }
  let h = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!d[i]) continue
    const km = Math.min(d[i], 400) * cell
    const wx = b.x + ((x + .5) / W - .5) * b.width, wz = b.z + ((y + .5) / H - .5) * b.height
    const inland = smooth(km / RELIEF.shore)
    // Irregular swells (value noise; sine waves read as stripes from above).
    const swell = noise(wx / 4.2, wz / 4.2) + .55 * noise(wx / 1.9 + 7.3, wz / 1.9 - 3.1) + .3 * noise(wx / .95 - 2.2, wz / .95 + 5.6)
    let v = RELIEF.land * inland + RELIEF.swell * swell * smooth(km / 2)
    for (const hill of atlas.hills) {
      // A rounded summit with a little irregularity, tapering at the shores.
      const [hx, hz] = xy(hill.ll), dx = wx - hx, dz = wz - hz
      const wob = 1 + .18 * noise(dx / .8 + 11, dz / .8 - 4)
      const r = Math.hypot(dx, dz * 1.15) / (hill.radius * 1.25 * wob)
      v += RELIEF.hill * hill.height * Math.exp(-r * r * 1.6) * smooth(km / .8)
    }
    // Fade to flat at the chart's edges (the paper beyond it stays flat).
    const edge = Math.min(x, y, W - 1 - x, H - 1 - y) / 40
    h[i] = Math.max(0, v) * smooth(edge)
  }
  // Two light box blurs, so the shore ramps and swells are soft.
  const tmp = new Float32Array(W * H)
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0
      for (let k = -2; k <= 2; k++) { const xx = x + k; if (xx >= 0 && xx < W) { s += h[y * W + xx]; n++ } }
      tmp[y * W + x] = s / n
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0
      for (let k = -2; k <= 2; k++) { const yy = y + k; if (yy >= 0 && yy < H) { s += tmp[yy * W + x]; n++ } }
      h[y * W + x] = s / n
    }
  }
  // Level ground under the landmarks (Dec 19): the paper models have flat
  // bases, and on the swells their corners floated or sank into the land.
  // Each pad brings the land within r km of its centre to the height at the
  // centre, easing back to the relief over the next EASE km.
  const EASE = .35
  for (const pad of landmarkPads(atlas)) {
    const [cx, cz] = pad.at
    const gx = ((cx - b.x) / b.width + .5) * W - .5, gy = ((cz - b.z) / b.height + .5) * H - .5
    const level = h[Math.max(0, Math.min(H - 1, Math.round(gy))) * W + Math.max(0, Math.min(W - 1, Math.round(gx)))]
    const reach = Math.ceil((pad.r + EASE) / cell) + 1
    for (let y = Math.max(0, Math.floor(gy) - reach); y <= Math.min(H - 1, Math.ceil(gy) + reach); y++)
      for (let x = Math.max(0, Math.floor(gx) - reach); x <= Math.min(W - 1, Math.ceil(gx) + reach); x++) {
        const i = y * W + x
        if (!d[i]) continue
        const km = Math.hypot(x - gx, y - gy) * cell
        const w = 1 - smooth((km - pad.r) / EASE)
        h[i] += (level - h[i]) * w
      }
  }
  // Water stays exactly at 0 after the blur (no bumps in the river).
  for (let i = 0; i < W * H; i++) if (!d[i]) h[i] = 0
  // Texture rows bottom-up, so it reads with the same uv as the chart
  // (TextureLoader flips images; a DataTexture is not flipped). Half floats,
  // not bytes: 8-bit steps showed as terraces in the shading.
  const halves = new Uint16Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    halves[(H - 1 - y) * W + x] = THREE.DataUtils.toHalfFloat(Math.min(1, h[y * W + x] / RELIEF.max))
  const texture = new THREE.DataTexture(halves, W, H, THREE.RedFormat, THREE.HalfFloatType)
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  function heightAt(wx, wz) {
    const fx = ((wx - b.x) / b.width + .5) * W - .5, fy = ((wz - b.z) / b.height + .5) * H - .5
    const x0 = Math.max(0, Math.min(W - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(H - 2, Math.floor(fy)))
    const u = Math.max(0, Math.min(1, fx - x0)), v = Math.max(0, Math.min(1, fy - y0))
    const q = (x, y) => h[y * W + x]
    return (q(x0, y0) * (1 - u) + q(x0 + 1, y0) * u) * (1 - v) + (q(x0, y0 + 1) * (1 - u) + q(x0 + 1, y0 + 1) * u) * v
  }
  return { texture, heightAt, texel: [1 / W, 1 / H], scale: RELIEF.max, shade: RELIEF.shade, dispose() { texture.dispose() } }
}
