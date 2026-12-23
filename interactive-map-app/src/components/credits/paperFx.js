import * as THREE from 'three';

// The light of the paper street (Dec 18), after the scene is drawn: what
// makes a 2D cut-paper street feel like a little model you are looking at,
// as in the HD-2D games (Octopath Traveler).
//
// - Depth of field: the street where the names hang is sharp; the back row,
//   the far landmarks and the sky soften with distance, and so does the
//   water right in front, like a photograph of a model.
// - Bloom: what is meant to shine (the sun, its glitter on the river, the
//   glints on window glass, and in the evening lamps and lit windows) is
//   drawn a second time into a small picture, blurred, and laid over the
//   street, so it glows softly. Only those things: the objects on the glow
//   layer (GLOW_LAYER), not every light-coloured surface.
// - Vignette and grain: the corners a little darker and warmer, as in an
//   old print, and a faint moving grain.
//
// The scene is drawn into a texture (with its depth), then one pass puts it
// all together on the screen. On a phone a lighter version: no depth of
// field, a smaller glow.

export const GLOW_LAYER = 1;

const fullscreen = new THREE.PlaneGeometry(2, 2);
const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// One direction of a 9-tap Gaussian blur.
const blurShader = /* glsl */`
  uniform sampler2D tInput; uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tInput, vUv) * 0.2270270270;
    c += texture2D(tInput, vUv + uStep * 1.3846153846) * 0.3162162162;
    c += texture2D(tInput, vUv - uStep * 1.3846153846) * 0.3162162162;
    c += texture2D(tInput, vUv + uStep * 3.2307692308) * 0.0702702703;
    c += texture2D(tInput, vUv - uStep * 3.2307692308) * 0.0702702703;
    gl_FragColor = c;
  }
`;

const compositeShader = /* glsl */`
  uniform sampler2D tColor; uniform sampler2D tDepth;
  uniform sampler2D tGlowA; uniform sampler2D tGlowB;
  uniform vec2 uResolution; uniform float uNear; uniform float uFar;
  uniform float uFocus; uniform float uFarBlur; uniform float uNearBlur;
  uniform float uAmount; uniform float uGlow; uniform float uTime;
  uniform vec3 uVignette; uniform float uVignetteAmount; uniform float uDof;
  uniform vec3 uGain; uniform vec3 uLift; uniform float uSat; uniform float uContrast;
  varying vec2 vUv;

  float linearDepth(vec2 uv) {
    float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
    return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  }
  // How blurred a point at this distance is, 0..1 (thin lens, 1/d).
  float coc(float d) {
    float farC = clamp((1.0 / (uFocus + 4.0) - 1.0 / d) * uFarBlur, 0.0, 1.0);
    float nearC = clamp((1.0 / d - 1.0 / (uFocus - 9.0)) * uNearBlur, 0.0, 1.0);
    return max(farC, nearC);
  }
  vec3 toSRGB(vec3 c) {
    c = max(c, 0.0);
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec3 colour = texture2D(tColor, vUv).rgb;
    #ifdef DOF
      float d = linearDepth(vUv);
      float c = coc(d) * uAmount * uDof;
      if (c > 0.02) {
        // A disc of 16 taps, turned a little at every pixel (no pattern).
        float radius = c * 5.0; // pixels at full blur (times the pixel ratio, in uResolution)
        float a0 = hash(gl_FragCoord.xy) * 6.2831853;
        vec3 sum = colour; float weight = 1.0;
        for (int i = 0; i < 16; i++) {
          float fi = float(i);
          float r = sqrt((fi + 0.5) / 16.0);
          float a = a0 + fi * 2.39996323;
          vec2 uv = vUv + vec2(cos(a), sin(a)) * r * radius / uResolution * (uResolution.y / 900.0);
          float ds = linearDepth(uv);
          // Background blur takes only from what is as far or further, so
          // the sharp street does not smear into the blurred houses behind.
          float w = d > uFocus ? step(d * 0.82, ds) : 1.0;
          sum += texture2D(tColor, uv).rgb * w; weight += w;
        }
        colour = sum / weight;
      }
    #endif
    // The glow, laid over (screen blend, so it brightens without washing out).
    vec3 glow = (texture2D(tGlowA, vUv).rgb * 0.6 + texture2D(tGlowB, vUv).rgb * 0.9) * uGlow * uAmount;
    colour = 1.0 - (1.0 - colour) * (1.0 - glow);
    // Already in the screen's colours (see the targets); then the print.
    vec3 srgb = clamp(colour, 0.0, 1.0);
    // The colour of the hour (a grade, as on film): saturation, contrast,
    // a tint on the lights (gain) and on the darks (lift).
    float luma = dot(srgb, vec3(0.299, 0.587, 0.114));
    srgb = mix(vec3(luma), srgb, uSat);
    srgb = (srgb - 0.5) * uContrast + 0.5;
    srgb = srgb * uGain + uLift * (1.0 - srgb);
    vec2 q = vUv - 0.5; q.x *= uResolution.x / uResolution.y * 0.82;
    float v = smoothstep(0.5, 1.08, length(q)) * uVignetteAmount * uAmount;
    srgb = mix(srgb, srgb * uVignette, v);
    srgb += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.018 * uAmount;
    gl_FragColor = vec4(srgb, 1.0);
  }
`;

export default class PaperFx {
  constructor(renderer, { phone }) {
    this.renderer = renderer;
    this.phone = phone;
    this.amount = 0; // eases in after the fold from the map
    // If the computer cannot keep up (frames slower than about 35 a second
    // for a few seconds), the depth of field, the costliest part, is
    // turned off for the rest of the visit.
    this.slow = 0; this.lite = false; this.lastTime = null;
    const params = { type: THREE.HalfFloatType, depthBuffer: true };
    this.target = new THREE.WebGLRenderTarget(2, 2, { ...params, samples: phone ? 0 : 4 });
    this.target.depthTexture = new THREE.DepthTexture(2, 2);
    this.target.depthTexture.type = THREE.UnsignedIntType;
    // The glow: drawn at half size, blurred there and at a quarter.
    this.glowA = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });
    this.glowA2 = this.glowA.clone();
    this.glowB = this.glowA.clone();
    this.glowB2 = this.glowA.clone();
    // Drawn in the screen's colours (sRGB), as straight onto the page: three.js
    // draws into a texture in linear colours otherwise, and the paper's soft,
    // premultiplied edges then turn dark (the two smudges by the boat's hull,
    // a dark rim round people and trees). Marking the targets this way makes
    // it encode as it does for the screen; the composite reads sRGB.
    for (const t of [this.target, this.glowA, this.glowA2, this.glowB, this.glowB2]) {
      t.texture.colorSpace = THREE.SRGBColorSpace;
      t.isXRRenderTarget = true;
    }
    this.blur = new THREE.ShaderMaterial({ uniforms: { tInput: { value: null }, uStep: { value: new THREE.Vector2() } }, vertexShader, fragmentShader: blurShader, depthTest: false, depthWrite: false });
    this.copy = new THREE.ShaderMaterial({ uniforms: { tInput: { value: null } }, vertexShader, fragmentShader: 'uniform sampler2D tInput; varying vec2 vUv; void main() { gl_FragColor = texture2D(tInput, vUv); }', depthTest: false, depthWrite: false });
    this.composite = new THREE.ShaderMaterial({
      defines: phone ? {} : { DOF: 1 },
      uniforms: {
        tColor: { value: this.target.texture }, tDepth: { value: this.target.depthTexture },
        tGlowA: { value: this.glowA.texture }, tGlowB: { value: this.glowB.texture },
        uResolution: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.5 }, uFar: { value: 400 },
        uFocus: { value: 31 }, uFarBlur: { value: 34 }, uNearBlur: { value: 28 },
        uAmount: { value: 0 }, uGlow: { value: 1 }, uTime: { value: 0 }, uDof: { value: 1 },
        uVignette: { value: new THREE.Color('#d2c2a6') }, uVignetteAmount: { value: 0.35 },
        uGain: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3() }, uSat: { value: 1 }, uContrast: { value: 1 },
      },
      vertexShader, fragmentShader: compositeShader, depthTest: false, depthWrite: false,
    });
    this.quad = new THREE.Mesh(fullscreen, this.composite);
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.glowBackground = new THREE.Color('#000000');
  }

  setSize(width, height) {
    const ratio = this.renderer.getPixelRatio();
    const w = Math.max(2, Math.round(width * ratio)), h = Math.max(2, Math.round(height * ratio));
    this.target.setSize(w, h);
    this.glowA.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.glowA2.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.glowB.setSize(Math.ceil(w / 4), Math.ceil(h / 4)); this.glowB2.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    this.composite.uniforms.uResolution.value.set(w, h);
  }

  pass(material, input, output, step) {
    if (material === this.blur) { material.uniforms.tInput.value = input.texture; material.uniforms.uStep.value.copy(step); }
    else material.uniforms.tInput.value = input.texture;
    this.quad.material = material;
    this.renderer.setRenderTarget(output);
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  // Draw the scene with the effects. focus: distance to the names' plane.
  render(scene, camera, { focus, time, glow = 1, dof = 1, grade = null, gradeAmount = 1 }) {
    const r = this.renderer;
    const u = this.composite.uniforms;
    // Off while the map folds into the boat; fades in over a second after.
    if (this.amount <= 0.001) { r.setRenderTarget(null); r.render(scene, camera); return; }
    r.setRenderTarget(this.target);
    r.render(scene, camera);
    // The glow layer alone, on black, at half size; blurred twice there,
    // copied to a quarter and blurred again (a wider, softer halo).
    const background = scene.background, fog = scene.fog;
    scene.background = this.glowBackground; scene.fog = null;
    camera.layers.set(GLOW_LAYER);
    const shadows = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false; // the shadows were drawn for the street just now
    r.setRenderTarget(this.glowA);
    r.render(scene, camera);
    r.shadowMap.autoUpdate = shadows;
    camera.layers.enableAll();
    scene.background = background; scene.fog = fog;
    const ha = this.glowA, a = new THREE.Vector2(1 / ha.width, 0), b = new THREE.Vector2(0, 1 / ha.height);
    this.pass(this.blur, this.glowA, this.glowA2, a.clone().multiplyScalar(1.5));
    this.pass(this.blur, this.glowA2, this.glowA, b.clone().multiplyScalar(1.5));
    this.pass(this.copy, this.glowA, this.glowB);
    const qa = new THREE.Vector2(1 / this.glowB.width, 0), qb = new THREE.Vector2(0, 1 / this.glowB.height);
    this.pass(this.blur, this.glowB, this.glowB2, qa.multiplyScalar(2));
    this.pass(this.blur, this.glowB2, this.glowB, qb.multiplyScalar(2));
    // The grade eases in with the rest, and out into the evening.
    const k = this.amount * gradeAmount;
    const g = grade ?? { gain: [1, 1, 1], lift: [0, 0, 0], sat: 1, contrast: 1 };
    u.uGain.value.set(1 + (g.gain[0] - 1) * k, 1 + (g.gain[1] - 1) * k, 1 + (g.gain[2] - 1) * k);
    u.uLift.value.set(g.lift[0] * k, g.lift[1] * k, g.lift[2] * k);
    u.uSat.value = 1 + (g.sat - 1) * k;
    u.uContrast.value = 1 + (g.contrast - 1) * k;
    u.uFocus.value = focus;
    u.uNear.value = camera.near; u.uFar.value = camera.far;
    u.uAmount.value = this.amount;
    u.uGlow.value = glow;
    if (this.lastTime != null) {
      const dt = time - this.lastTime;
      if (dt > 0 && dt < 0.5) this.slow = Math.max(0, this.slow + (dt > 1 / 35 ? 1 : -0.5));
      if (this.slow > 150) this.lite = true;
    }
    this.lastTime = time;
    u.uDof.value = this.lite ? 0 : dof;
    u.uTime.value = time;
    this.quad.material = this.composite;
    r.setRenderTarget(null);
    r.render(this.quadScene, this.quadCamera);
  }

  dispose() {
    for (const t of [this.target, this.glowA, this.glowA2, this.glowB, this.glowB2]) t.dispose();
    this.target.depthTexture?.dispose();
    for (const m of [this.blur, this.copy, this.composite]) m.dispose();
  }
}
