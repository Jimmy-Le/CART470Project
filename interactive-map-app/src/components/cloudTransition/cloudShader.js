const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }
`;

const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;
uniform vec4 flow;
uniform float warp, density;
uniform vec3 warm, cool;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
    mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}

float fbm(vec2 p) {
  mat2 turn = mat2(.8, -.6, .6, .8);
  float value = .55 * noise(p);
  p = turn * p * 2.04 + 5.2;
  value += .25 * noise(p);
  p = turn * p * 2.04 + 5.2;
  value += .13 * noise(p);
  return value + .07 * noise(turn * p * 2.04 + 5.2);
}

float lobe(vec2 p, vec2 offset, vec2 radius) {
  return length((p - offset) / radius);
}

vec4 puff(vec2 p, vec2 center, vec2 extent, float age, float seed, float strength) {
  vec2 local = (p - center) / (extent * (.84 + .16 * density));
  // Skip noise work outside the cloud's feathered silhouette.
  if (abs(local.x) > 1.55 || abs(local.y) > 1.55) return vec4(0.);

  vec2 q = local * 2.1 + seed;
  vec2 drift = vec2(age * .38, -age * .24);
  vec2 ripple = vec2(noise(q + drift), noise(q.yx - drift + 8.));
  vec2 shape = local + (ripple - .5) * warp * .28;
  float contour = lobe(shape, vec2(-.35, -.06), vec2(.62, .51));
  contour = min(contour, lobe(shape, vec2(-.03, .23), vec2(.59, .72)));
  contour = min(contour, lobe(shape, vec2(.40, .00), vec2(.56, .59)));
  float grain = fbm(q * 1.18 + drift + warp * ripple * .45);
  float edge = contour + (grain - .49) * .29;
  float opacity = (1. - smoothstep(.65, 1.14, edge)) * strength;
  float light = smoothstep(-.70, .62, local.y + (grain - .48) * .95);
  vec3 pigment = mix(cool, warm, .25 + .75 * light);
  return vec4(pigment * opacity, opacity);
}

vec4 inFront(vec4 front, vec4 back) {
  return front + (1. - front.a) * back;
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float x = flow.y > 0. ? uv.x : 1. - uv.x;
  vec2 p = vec2(x, uv.y);
  float travel = flow.x - .5;
  // Keep every cloud offscreen at the ends, even at the slowest drift setting.
  travel *= 1. + (flow.z - 1.) * (1. - 2. * abs(travel));
  float age = flow.w;

  vec4 distant = puff(p, vec2(.49 + travel * 2.20, .83 + travel * .10),
    vec2(.25, .20), age * .62, 7., .64);
  vec4 upper = puff(p, vec2(.72 + travel * 2.71, .68 + travel * .25 + sin(age * 1.6) * .018),
    vec2(.28, .25), age, 14., .91);
  vec4 below = puff(p, vec2(.89 + travel * 2.92, .22 + travel * .34 + sin(age * 1.4) * .024),
    vec2(.31, .24), age * 1.22, 25., .90);
  vec4 middle = puff(p, vec2(.47 + travel * 2.48, .43 + travel * .34 + sin(age * 1.9 + 1.) * .022),
    vec2(.26, .22), age * 1.15, 38., .91);
  vec4 near = puff(p, vec2(.18 + travel * 2.76, .07 + travel * .50 + sin(age * 1.35) * .034),
    vec2(.36, .30), age * 1.32, 49., .98);
  vec4 clouds = inFront(near, inFront(middle, inFront(below, inFront(upper, distant))));

  // Mist fills just the remaining gaps at the swap; the painted clouds stay in front.
  if (flow.x > .38 && flow.x < .63) {
    float wisps = noise(p * vec2(4.8, 5.5) + vec2(-travel * 4., age * .12));
    float arrival = .392 + x * .057 + wisps * .025;
    float departure = .552 + x * .052 + wisps * .020;
    float mist = smoothstep(arrival, .5, flow.x) * (1. - smoothstep(.5, departure, flow.x));
    vec3 mistColor = mix(cool, warm, .67 + wisps * .27);
    clouds = inFront(clouds, vec4(mistColor * mist, mist));
  }
  float ends = smoothstep(0., .065, flow.x) * (1. - smoothstep(.935, 1., flow.x));
  gl_FragColor = vec4(clouds.rgb / max(clouds.a, .001), clouds.a * ends);
}
`;

export function createCloudShader(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(['size', 'flow', 'warp', 'density', 'warm', 'cool']
    .map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.size, width, height);
    },
    configure(settings) {
      gl.uniform1f(uniforms.warp, settings.warp);
      gl.uniform1f(uniforms.density, settings.density);
      gl.uniform3fv(uniforms.warm, parseColor(settings.warm));
      gl.uniform3fv(uniforms.cool, parseColor(settings.cool));
    },
    draw(progress, direction, elapsed, speed) {
      gl.uniform4f(uniforms.flow, progress, direction, speed, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function parseColor(hex) {
  return [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
}

