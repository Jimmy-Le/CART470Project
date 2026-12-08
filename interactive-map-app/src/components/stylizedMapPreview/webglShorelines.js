import { inkAt } from './WatercolorShorelines.jsx';

const FLOATS_PER_SEGMENT = 4;

// Each instance draws one round-capped segment from the existing engraving.
const vertexSource = `#version 300 es
layout(location = 0) in vec4 segment;
uniform vec2 origin;
uniform vec2 size;
uniform float scale;
uniform float extent;
flat out float segmentLength;
out vec2 localPosition;
const vec2 corners[6] = vec2[6](
  vec2(0., -1.), vec2(1., -1.), vec2(0., 1.),
  vec2(0., 1.), vec2(1., -1.), vec2(1., 1.)
);
void main() {
  vec2 start = (segment.xy - origin) * scale;
  vec2 delta = (segment.zw - segment.xy) * scale;
  segmentLength = length(delta);
  vec2 direction = delta / max(segmentLength, .0001);
  vec2 side = vec2(-direction.y, direction.x);
  vec2 corner = corners[gl_VertexID];
  localPosition = vec2(mix(-extent, segmentLength + extent, corner.x), corner.y * extent);
  vec2 pixel = start + direction * localPosition.x + side * localPosition.y;
  vec2 clip = 2. * pixel / size - 1.;
  gl_Position = vec4(clip.x, -clip.y, 0., 1.);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec3 inkColor;
uniform float opacity;
uniform float radius;
uniform float feather;
flat in float segmentLength;
in vec2 localPosition;
out vec4 color;
void main() {
  vec2 offset = localPosition - vec2(clamp(localPosition.x, 0., segmentLength), 0.);
  float coverage = 1. - smoothstep(radius - feather, radius + feather, length(offset));
  float alpha = opacity * coverage;
  color = vec4(inkColor * alpha, alpha);
}`;

export default function createWebGLShorelines(canvas, lines) {
  const gl = canvas.getContext('webgl2', {
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
    depth: false,
    antialias: false,
  });
  if (!gl) return null;
  const batchTiles = new URLSearchParams(window.location.search).get('shorelineBatch') === 'merged';

  const program = linkProgram(gl);
  const buffer = gl.createBuffer();
  const segments = [];
  const bands = lines.map(({ distance, paths }) => ({
    distance,
    tiles: paths.map(path => appendTile(path, segments)),
  }));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(segments), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribDivisor(0, 1);
  gl.enable(gl.BLEND);
  // Overlapping round caps must have the same strength as a single stroke.
  gl.blendEquation(gl.MAX);
  const uniforms = Object.fromEntries(
    ['origin', 'size', 'scale', 'extent', 'inkColor', 'opacity', 'radius', 'feather']
      .map(name => [name, gl.getUniformLocation(program, name)]),
  );
  let previousInk;

  function draw(viewport, zoom, dx, dy) {
    const { left, top, width, height, scale, ratioX, ratioY, pen, ink } = viewport;
    const pixelsPerUnit = scale * zoom;
    const x = (left - dx) / zoom;
    const y = (top - dy) / zoom;
    const right = x + width / pixelsPerUnit;
    const bottom = y + height / pixelsPerUnit;
    const radius = pen / 2;
    const feather = .5 / Math.min(ratioX, ratioY);
    const extent = radius + feather;
    const padding = extent / pixelsPerUnit;

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.origin, x, y);
    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.scale, pixelsPerUnit);
    gl.uniform1f(uniforms.radius, radius);
    gl.uniform1f(uniforms.feather, feather);
    gl.uniform1f(uniforms.extent, extent);
    if (ink !== previousInk) {
      const swatch = document.createElement('canvas').getContext('2d');
      swatch.fillStyle = ink;
      swatch.fillRect(0, 0, 1, 1);
      const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data;
      gl.uniform3f(uniforms.inkColor, r / 255, g / 255, b / 255);
      previousInk = ink;
    }

    for (const { distance, tiles } of bands) {
      const opacity = inkAt(distance * pixelsPerUnit, zoom);
      if (!opacity) continue;
      gl.uniform1f(uniforms.opacity, opacity);
      let runStart = 0;
      let runCount = 0;
      for (const { start, count, bounds: [l, t, r, b] } of tiles) {
        if (!count || r < x - padding || l > right + padding ||
            b < y - padding || t > bottom + padding) continue;

        // A single draw can cover adjacent tiles with the same ink, without
        // drawing any of the invisible tiles between disjoint ranges.
        if (batchTiles && runCount && start === runStart + runCount * FLOATS_PER_SEGMENT) {
          runCount += count;
        } else {
          if (runCount) drawRun(runStart, runCount);
          runStart = start;
          runCount = count;
        }
      }
      if (runCount) drawRun(runStart, runCount);
    }
  }

  function drawRun(start, count) {
    gl.vertexAttribPointer(0, FLOATS_PER_SEGMENT, gl.FLOAT, false, 0, start * Float32Array.BYTES_PER_ELEMENT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
  }

  return {
    draw,
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function appendTile(path, segments) {
  const start = segments.length;
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  let x = 0, y = 0;
  // The generated data contains only absolute moves and relative lines.
  if (/[^Ml0-9.+,\s-]/.test(path)) throw new Error('Unsupported engraving path');
  for (const [, command, points] of path.matchAll(/([Ml])([^Ml]+)/g)) {
    const numbers = points.match(/[-+]?(?:\d*\.\d+|\d+)/g).map(Number);
    for (let i = 0; i < numbers.length; i += 2) {
      const nextX = command === 'M' ? numbers[i] : x + numbers[i];
      const nextY = command === 'M' ? numbers[i + 1] : y + numbers[i + 1];
      if (command === 'l' && (x !== nextX || y !== nextY)) {
        segments.push(x, y, nextX, nextY);
      }
      x = nextX;
      y = nextY;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  return { start, count: (segments.length - start) / FLOATS_PER_SEGMENT, bounds: [left, top, right, bottom] };
}

function linkProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      throw new Error(error || 'Could not compile the shoreline shader');
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  const error = gl.getProgramInfoLog(program);
  gl.deleteProgram(program);
  throw new Error(error || 'Could not link the shoreline shader');
}
