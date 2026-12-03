// Convert GeoJSON geometry into SVG path data for the islands.
// Some islands have more than one polygon. Treat both types the same way.

export function polygons(geometry) {
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}

// Fixed extent of the main chart (degrees). These are the exact bounds of the
// 23 islands the map was designed with, so the chart looks the same as before.
// They are fixed so that adding islands no longer moves or rescales the map:
// the engraved waterlines, watercolor texture, land ornaments and coastline
// plan are all generated offline with this projection and must stay aligned.
// To show a wider area, change these values once, then regenerate every
// asset in textureGenerate/ and generateCoastlinePlan.mjs.
export const MAP_BOUNDS = Object.freeze({
  west: -74.0009248,
  east: -73.4039926,
  south: 45.3453023,
  north: 45.7576752,
});

// The projection shared by the main map and every offline generator.
export function mapProjection(width = 1400, height = 900, padding = 90) {
  return boundsProjection(MAP_BOUNDS, width, height, padding);
}

// Fit the map around the given features and leave a little space around the edges.
// Still used for small charts such as the island close-up in the folio.
export function fitProjection(features, width, height, padding = 90) {
  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;

  for (const feature of features) {
    for (const polygon of polygons(feature.geometry)) {
      for (const ring of polygon) {
        for (const [lon, lat] of ring) {
          west = Math.min(west, lon);
          east = Math.max(east, lon);
          south = Math.min(south, lat);
          north = Math.max(north, lat);
        }
      }
    }
  }

  return boundsProjection({ west, east, south, north }, width, height, padding);
}

function boundsProjection({ west, east, south, north }, width, height, padding) {
  // Longitude needs a correction at this latitude to keep the map in proportion.
  const latitudeFactor = Math.cos((north + south) / 2 * Math.PI / 180);
  const spanX = (east - west) * latitudeFactor;
  const spanY = north - south;
  const scale = Math.min((width - 2 * padding) / spanX, (height - 2 * padding) / spanY);
  const left = (width - spanX * scale) / 2;
  const top = (height - spanY * scale) / 2;

  // Use this same function for the islands, water and names so they line up.
  return ([lon, lat]) => [
    left + (lon - west) * latitudeFactor * scale,
    top + (north - lat) * scale,
  ];
}

// Keep vertices whose distance to a replacement segment exceeds the map-space tolerance.
function simplifyRing(points, tolerance) {
  if (!tolerance || points.length < 6) return points;
  const last = points.length - 1;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[last] = 1;
  const segments = [[0, last]];
  while (segments.length) {
    const [a, b] = segments.pop();
    const [x, y] = points[a];
    const dx = points[b][0] - x, dy = points[b][1] - y;
    const length2 = dx * dx + dy * dy;
    let limit = tolerance * tolerance, pivot = -1;
    for (let i = a + 1; i < b; i++) {
      const px = points[i][0] - x, py = points[i][1] - y;
      const t = length2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / length2)) : 0;
      const distance = (px - t * dx) ** 2 + (py - t * dy) ** 2;
      if (distance > limit) { limit = distance; pivot = i; }
    }
    if (pivot >= 0) {
      keep[pivot] = 1;
      segments.push([a, pivot], [pivot, b]);
    }
  }
  const result = points.filter((_, i) => keep[i]);
  return result.length >= 4 ? result : points;
}

export function geometryPath(geometry, project, tolerance = 0) {
  return polygons(geometry).map(polygon => polygon.map(ring =>
    simplifyRing(ring.map(project), tolerance).map(([x, y], i) =>
      `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`
    ).join('') + 'Z'
  ).join('')).join('');
}

// Each island already has an ID, name and reference point in the GeoJSON.
export function mapRecords(features, project, tolerance = 0) {
  return features.map(feature => {
    const { projectIslandId, projectName, referenceLon, referenceLat } = feature.properties;
    const anchor = Number.isFinite(referenceLon) && Number.isFinite(referenceLat)
      ? project([referenceLon, referenceLat])
      : null;

    const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const polygon of polygons(feature.geometry)) {
      for (const point of polygon[0] ?? []) {
        const [x, y] = project(point);
        bounds.left = Math.min(bounds.left, x);
        bounds.right = Math.max(bounds.right, x);
        bounds.top = Math.min(bounds.top, y);
        bounds.bottom = Math.max(bounds.bottom, y);
      }
    }
    return {
      bounds,
      id: projectIslandId,
      name: projectName,
      path: geometryPath(feature.geometry, project, tolerance),
      anchor,
    };
  });
}
