/**
 * Applies the coastline repairs defined in coastlinePlan.js.
 * Ensures that islands and water share consistent boundaries
 * to prevent visible gaps at different levels of detail (LOD).
 * The original GeoJSON data remains unchanged.
 */

import { geometryPath, polygons } from './mapGeometry.js';
import savedPlan from './coastlinePlan.js';

// OSM coordinates have seven decimals; the preview contains floating-point noise.
const coordinateKey = point => point.map(n => n.toFixed(7)).join(',');
const MAX_COAST_DISTANCE = .3;
const MAX_ARC_POINTS = 128;
const extents = new WeakMap();

function area(ring) {
  return Math.abs(ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0)) / 2;
}

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1,
    ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

function extent(points) {
  if (extents.has(points)) return extents.get(points);
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  include(box, points);
  extents.set(points, box);
  return box;
}

function crosses(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(a, b, c) * side(a, b, d) < -1e-12 && side(c, d, a) * side(c, d, b) < -1e-12;
}

function conflicts(a, b, clearance = 0, self = false) {
  const x = extent(a), y = extent(b);
  if (x.maxX + clearance < y.minX || y.maxX + clearance < x.minX ||
    x.maxY + clearance < y.minY || y.maxY + clearance < x.minY) return false;
  for (let i = 1; i < a.length; i++) for (let j = self ? i + 2 : 1; j < b.length; j++) {
    const p = a[i - 1], q = a[i], r = b[j - 1], s = b[j];
    if (Math.max(p[0], q[0]) + clearance < Math.min(r[0], s[0]) ||
      Math.max(r[0], s[0]) + clearance < Math.min(p[0], q[0]) ||
      Math.max(p[1], q[1]) + clearance < Math.min(r[1], s[1]) ||
      Math.max(r[1], s[1]) + clearance < Math.min(p[1], q[1])) continue;
    if (crosses(p, q, r, s)) return true;
    if (clearance && Math.min(segmentDistance(p, r, s), segmentDistance(q, r, s),
      segmentDistance(r, p, q), segmentDistance(s, p, q)) <= clearance) return true;
  }
  return false;
}

function sameCoastline(a, b) {
  const ratio = area(a) / area(b);
  const close = (points, ring) => points.every(p => ring.some((q, i) =>
    segmentDistance(p, q, ring[(i + 1) % ring.length]) <= MAX_COAST_DISTANCE));
  return ratio >= .9 && ratio <= 1.1 && close(a, b) && close(b, a);
}

function walk(coast, start, end, direction) {
  const indices = [start];
  for (let i = start; i !== end;) {
    i = (i + direction + coast.points.length) % coast.points.length;
    indices.push(i);
  }
  return indices;
}

function followsSegment(coast, start, end, direction, a, b) {
  // Exact shared endpoints plus the entire intervening source arc are required.
  for (let i = start; i !== end;) {
    i = (i + direction + coast.points.length) % coast.points.length;
    if (segmentDistance(coast.projected[i], a, b) > MAX_COAST_DISTANCE) return false;
  }
  return true;
}

function joinPaths(paths) {
  return paths.map((path, i) => i ? path.slice(path.indexOf('L')) : path).join('');
}

function include(bounds, points) {
  for (const [x, y] of points) {
    bounds.minX = Math.min(bounds.minX, x); bounds.maxX = Math.max(bounds.maxX, x);
    bounds.minY = Math.min(bounds.minY, y); bounds.maxY = Math.max(bounds.maxY, y);
  }
}

function signature(waterFeatures, islandFeatures, project) {
  const source = JSON.stringify([1, MAX_COAST_DISTANCE, MAX_ARC_POINTS, project([-74, 45]), project([-73, 46]),
    islandFeatures.map(f => [f.properties?.projectIslandId, f.geometry]), waterFeatures.map(f => [f.id, f.geometry])]);
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
  return `${source.length}:${hash >>> 0}`;
}

const coastKey = coast => `${coast.id}:${coast.polygonIndex}:${coast.ringIndex}`;
const ringKey = (water, polygon, ring) => `${water}:${polygon}:${ring}`;

export function prepareBaseMapWater(waterFeatures, islandFeatures, project, { usePlan = true } = {}) {
  const sourceSignature = signature(waterFeatures, islandFeatures, project);
  // Changed data or projection uses live checks until the plan is regenerated.
  const plan = usePlan && savedPlan?.signature === sourceSignature ? savedPlan : null;
  const plannedRings = new Map((plan?.rings ?? []).map(ring => [ringKey(ring.water, ring.polygonIndex, ring.ringIndex), ring]));
  const generatedRings = [];
  const vertices = new Map();
  const islandRings = islandFeatures.map(feature => polygons(feature.geometry).flatMap((polygon, polygonIndex) =>
    polygon.map((ring, ringIndex) => {
      const coast = {
        id: feature.properties?.projectIslandId, polygonIndex, ringIndex,
        points: ring.slice(0, -1), projected: ring.slice(0, -1).map(project), pins: new Set([0]),
        obstacles: new Set(), seams: new Set(),
      };
      if (!plan) coast.points.forEach((point, index) => {
        const key = coordinateKey(point);
        if (!vertices.has(key)) vertices.set(key, []);
        vertices.get(key).push({ coast, index });
      });
      return coast;
    })));
  const correspondences = [];
  const bounds = [];
  const coastsByKey = new Map(islandRings.flat().map(coast => [coastKey(coast), coast]));

  const features = waterFeatures.map(feature => {
    const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    bounds.push(box);
    const source = polygons(feature.geometry);
    const projectedPolygons = source.map(polygon => polygon.map(ring => ring.map(project)));
    return source.flatMap((polygon, polygonIndex) => polygon.map((ring, ringIndex) => {
      const projected = projectedPolygons[polygonIndex][ringIndex];
      const obstacles = projectedPolygons[polygonIndex].filter((_, index) => index !== ringIndex);
      include(box, projected);
      const planned = plannedRings.get(ringKey(feature.id, polygonIndex, ringIndex));
      if (plan && !planned) return { path: geometryPath({ type: 'Polygon', coordinates: [ring] }, project) };
      const shared = new Map();
      if (!plan) for (const key of new Set(ring.map(coordinateKey))) {
        for (const { coast } of vertices.get(key) ?? []) shared.set(coast, (shared.get(coast) ?? 0) + 1);
      }
      const whole = plan ? (planned.whole ? [[coastsByKey.get(planned.whole)]] : [])
        : ringIndex > 0 ? [...shared].filter(([coast, count]) =>
          coast.ringIndex === 0 && count >= 3 && sameCoastline(projected, coast.projected)) : [];
      if (whole.length === 1) {
        const coast = whole[0][0];
        if (!plan) for (const obstacle of obstacles) coast.obstacles.add(obstacle);
        include(box, coast.projected);
        correspondences.push({ island: coast.id, water: feature.id, polygonIndex, ringIndex, kind: 'whole' });
        generatedRings.push({ water: feature.id, polygonIndex, ringIndex, whole: coastKey(coast) });
        return { whole: coast };
      }

      const runs = [];
      if (plan) {
        for (const run of planned.runs) runs.push({
          ...run, coast: run.coast ? coastsByKey.get(run.coast) : null,
          points: ring.slice(run.waterStart, run.waterEnd + 1), source: projected.slice(run.waterStart, run.waterEnd + 1)
        });
      } else {
        const edges = ring.slice(0, -1).map((point, edge) => {
          const matches = [];
          for (const a of vertices.get(coordinateKey(point)) ?? []) {
            for (const b of vertices.get(coordinateKey(ring[edge + 1])) ?? []) {
              if (a.coast !== b.coast || a.index === b.index) continue;
              for (const direction of [1, -1]) {
                if (followsSegment(a.coast, a.index, b.index, direction, projected[edge], projected[edge + 1]) &&
                  !obstacles.some(obstacle => conflicts(walk(a.coast, a.index, b.index, direction)
                    .map(index => a.coast.projected[index]), obstacle))) {
                  matches.push({ coast: a.coast, start: a.index, end: b.index, direction });
                }
              }
            }
          }
          return {
            ...(matches.length === 1 ? matches[0] : { points: [point, ring[edge + 1]] }),
            source: [projected[edge], projected[edge + 1]], waterStart: edge, waterEnd: edge + 1
          };
        });
        for (const edge of edges) {
          const previous = runs.at(-1);
          if (previous && previous.coast === edge.coast && previous.direction === edge.direction &&
            (edge.coast ? previous.end === edge.start : true)) {
            if (edge.coast) previous.end = edge.end;
            else previous.points.push(edge.points[1]);
            previous.source.push(edge.source[1]);
            previous.waterEnd = edge.waterEnd;
          } else runs.push({ ...edge });
        }
      }
      if (!runs.some(run => run.coast)) return { path: geometryPath({ type: 'Polygon', coordinates: [ring] }, project) };
      generatedRings.push({
        water: feature.id, polygonIndex, ringIndex, runs: runs.map(run => ({
          coast: run.coast ? coastKey(run.coast) : null, start: run.start, end: run.end, direction: run.direction,
          waterStart: run.waterStart, waterEnd: run.waterEnd,
        }))
      });
      for (const run of runs) {
        if (!run.coast) {
          run.path = geometryPath({ type: 'Polygon', coordinates: [run.points] }, project).slice(0, -1);
          continue;
        }
        run.coast.pins.add(run.start); run.coast.pins.add(run.end);
        if (!plan) {
          for (const obstacle of obstacles) run.coast.obstacles.add(obstacle);
          for (const other of runs) if (other.coast !== run.coast) run.coast.seams.add(other.source);
        }
        include(box, walk(run.coast, run.start, run.end, run.direction).map(i => run.coast.projected[i]));
        correspondences.push({
          island: run.coast.id, water: feature.id, polygonIndex, ringIndex,
          kind: 'partial', start: run.start, end: run.end, direction: run.direction
        });
      }
      return { runs };
    }));
  });

  for (const box of bounds) {
    box.minX -= .005; box.minY -= .005; box.maxX += .005; box.maxY += .005;
  }
  for (const coast of islandRings.flat()) {
    // A local dock constraint should not keep a whole large coastline at full detail.
    if (coast.pins.size > 1) {
      for (let index = MAX_ARC_POINTS; index < coast.points.length; index += MAX_ARC_POINTS) coast.pins.add(index);
    }
    const pins = [...coast.pins].sort((a, b) => a - b);
    coast.chunks = pins.map((start, i) => {
      const end = pins[(i + 1) % pins.length];
      const indices = pins.length === 1
        ? [...coast.points.keys(), 0] : walk(coast, start, end, 1);
      return { coast, start, end, points: indices.map(j => coast.points[j]), cache: new Map() };
    });
  }

  function chunkPath(chunk, tolerance, reverse = false) {
    if (!chunk.cache.has(tolerance)) {
      let effectiveTolerance = plan ? plan.tolerances[`${coastKey(chunk.coast)}:${chunk.start}`]?.[tolerance] ?? 0 : tolerance;
      let forward = geometryPath({ type: 'Polygon', coordinates: [chunk.points] }, project, effectiveTolerance).slice(0, -1);
      if (tolerance && !plan) {
        const candidate = [...forward.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(match => [+match[1], +match[2]]);
        const original = chunk.points.map(project);
        // Keep detail around nearby land and joins instead of simplifying through it.
        if (conflicts(candidate, candidate, 0, true) ||
          [...chunk.coast.obstacles].some(obstacle => conflicts(original, obstacle, 2 * tolerance + .02)) ||
          [...chunk.coast.seams].some(seam => conflicts(candidate, seam))) {
          forward = geometryPath({ type: 'Polygon', coordinates: [chunk.points] }, project).slice(0, -1);
          effectiveTolerance = 0;
        }
      }
      // Reverse the same simplified vertices, rather than simplifying twice.
      const coordinates = forward.match(/[ML]([^MLZ]+)/g).map(command => command.slice(1)).reverse();
      const backward = coordinates.map((point, i) => `${i ? 'L' : 'M'}${point}`).join('');
      chunk.cache.set(tolerance, { forward, backward, effectiveTolerance });
    }
    return chunk.cache.get(tolerance)[reverse ? 'backward' : 'forward'];
  }
  function coastPath(coast, tolerance) {
    return joinPaths(coast.chunks.map(chunk => chunkPath(chunk, tolerance))) + 'Z';
  }
  function runPath(run, tolerance) {
    if (!run.coast) return run.path;
    const chunks = run.coast.chunks;
    const paths = [];
    let index = run.start;
    do {
      const chunk = chunks.find(chunk => run.direction === 1 ? chunk.start === index : chunk.end === index);
      paths.push(chunkPath(chunk, tolerance, run.direction === -1));
      index = run.direction === 1 ? chunk.end : chunk.start;
    } while (index !== run.end);
    return joinPaths(paths);
  }
  const islandPaths = new Map(islandFeatures.map((feature, i) => [feature.properties?.projectIslandId, islandRings[i]]));
  return {
    bounds,
    correspondences,
    usesPlan: Boolean(plan),
    createPlan() {
      const tolerances = {};
      for (const coast of islandRings.flat()) for (const chunk of coast.chunks) {
        tolerances[`${coastKey(coast)}:${chunk.start}`] = Object.fromEntries([...chunk.cache]
          .map(([tolerance, cached]) => [tolerance, cached.effectiveTolerance]));
      }
      return { signature: sourceSignature, rings: generatedRings, tolerances };
    },
    islandPathAt(id, tolerance) {
      return islandPaths.get(id)?.map(coast => coastPath(coast, tolerance)).join('');
    },
    pathsAt(tolerance) {
      return features.map(rings => rings.map(ring => ring.whole ? coastPath(ring.whole, tolerance)
        : ring.runs ? joinPaths(ring.runs.map(run => runPath(run, tolerance))) + 'Z' : ring.path).join(''));
    },
  };
}
