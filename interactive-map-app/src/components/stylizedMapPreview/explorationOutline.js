export const GROUP_OUTLINE = {
  cellSize: 0.8,          // In fitted map units at the group's parent zoom.
  padding: 3,
  bridgeHalfWidth: 2.2,
  maxWaterGap: 39,
  cornerSmoothing: 0.24,
};

export function prepareGroupShorelines(islands) {
  return islands.map(({ id, bounds, path }) => ({
    id, bounds, rings: pathRings(path),
  }));
}

function pathRings(path) {
  return path.split('Z').map(ring => [...ring.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)]
    .map(([, x, y]) => [Number(x), Number(y)])).filter(ring => ring.length > 2);
}

// Buffer the projected land shapes on a local grid and bridge short water gaps.
export function groupOutline(members, bounds, shorelines, zoom, corridor) {
  const { cellSize, padding, bridgeHalfWidth, maxWaterGap, cornerSmoothing } = corridor ?? GROUP_OUTLINE;
  const spacing = cellSize / zoom;
  const margin = Math.ceil((padding + (corridor?.searchMargin ?? maxWaterGap)) / cellSize) + 2;
  const left = bounds.x - margin * spacing;
  const top = bounds.y - margin * spacing;
  const width = Math.ceil(bounds.width / spacing) + 2 * margin;
  const height = Math.ceil(bounds.height / spacing) + 2 * margin;
  const size = width * height;
  const occupied = new Uint8Array(size);
  const obstacles = new Uint8Array(size);
  const islandObstacles = corridor ? new Uint8Array(size) : obstacles;
  const memberIds = new Set(members.map(island => island.id));
  const shoreById = new Map(shorelines.map(shore => [shore.id, shore]));
  const raster = shore => rasterize(shore, left, top, spacing, width, height);
  if (corridor) {
    // Mainland and unnamed islands are absent from the labelled shore records.
    // Use the rendered water polygons to keep the long bridges in the channel.
    obstacles.fill(1);
    corridor.water.paths.forEach((path, index) => {
      const { minX, minY, maxX, maxY } = corridor.water.bounds[index];
      if (maxX < left || minX > left + width * spacing ||
          maxY < top || minY > top + height * spacing) return;
      const bounds = { left: minX, top: minY, right: maxX, bottom: maxY };
      for (const cell of raster({ bounds, rings: pathRings(path) })) obstacles[cell] = 0;
    });
  }
  for (const shore of shorelines) {
    if (memberIds.has(shore.id)) continue;
    for (const cell of raster(shore)) {
      obstacles[cell] = 1;
      islandObstacles[cell] = 1;
    }
    if (corridor) markShoreCells(shore.rings, islandObstacles, left, top, spacing, width, height, corridor.coastClearance);
  }
  if (corridor) {
    islandObstacles.forEach((blocked, cell) => {
      if (blocked) obstacles[cell] = 1;
    });
  }
  const patches = [];
  for (const island of members) {
    // Very small islands can fall between grid centers. Keep their anchor seed.
    const cells = raster(shoreById.get(island.id));
    if (!cells.length) {
      const [x, y] = island.anchor;
      cells.push(Math.floor((y - top) / spacing) * width + Math.floor((x - left) / spacing));
    }
    if (corridor) {
      // At a tight shore, give protected unrelated land priority at grid resolution.
      const clearCells = cells.filter(cell => !islandObstacles[cell]);
      if (!clearCells.length) return null;
      for (const cell of clearCells) obstacles[cell] = 0;
      patches.push(clearCells);
    } else {
      patches.push(cells);
    }
  }
  const paint = (cells, radius) => {
    const reach = Math.ceil(radius);
    for (const cell of cells) {
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          if (dx * dx + dy * dy > radius * radius) continue;
          const column = cell % width + dx;
          const row = Math.floor(cell / width) + dy;
          if (column < 1 || column >= width - 1 || row < 1 || row >= height - 1) continue;
          const target = row * width + column;
          if (!obstacles[target]) occupied[target] = 1;
        }
      }
    }
  };
  const memberCells = patches.flat();
  paint(patches.shift(), padding / cellSize);
  while (patches.length) {
    const bridge = findBridge(occupied, obstacles, patches, width, Math.ceil(maxWaterGap / cellSize));
    if (!bridge) return null;
    paint(bridge.cells, bridgeHalfWidth / cellSize);
    paint(patches.splice(bridge.patch, 1)[0], padding / cellSize);
  }
  const loops = traceEdges(occupied, width, height);
  const outer = loops.filter(loop => signedArea(loop) > 0);
  if (!outer.length || (!corridor && outer.length !== 1)) return null;
  // The water mask can strand padding pixels on the opposite bank. Keep the
  // main contour only if the coverage check below still contains every member.
  const boundary = corridor
    ? outer.reduce((largest, loop) => signedArea(loop) > signedArea(largest) ? loop : largest)
    : outer[0];

  // An unrelated island trapped inside a hole would still read as part of
  // the group if we drew only its outer stroke.
  for (const hole of loops.filter(loop => signedArea(loop) < 0)) {
    if (corridor && !pointInLoop(boundary, ...hole[0])) continue;
    const xs = hole.map(point => point[0]);
    const ys = hole.map(point => point[1]);
    const rasterSeam = corridor && -signedArea(hole) * spacing ** 2 <= corridor.seamArea;
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      for (let x = Math.min(...xs); x < Math.max(...xs); x++) {
        const cell = y * width + x;
        if (!obstacles[cell] || !pointInLoop(hole, x + .5, y + .5)) continue;
        // Close small gaps in the water mask while protecting unrelated island cells.
        if (!rasterSeam || islandObstacles[cell]) return null;
        obstacles[cell] = 0;
      }
    }
  }
  // Check the rendered curve as well as the grid contour. If smoothing eats
  // into a member shore or another island, retry with less corner rounding.
  for (const smoothing of [cornerSmoothing, cornerSmoothing / 2, 0]) {
    const { path, ring } = smoothOutline(boundary, left, top, spacing, smoothing, Boolean(corridor));
    const shape = {
      bounds: { left, top, right: left + width * spacing, bottom: top + height * spacing },
      rings: [ring],
    };
    const coverage = new Set(raster(shape));
    if (memberCells.every(cell => coverage.has(cell)) &&
      [...coverage].every(cell => !obstacles[cell])) return path;
  }
  return null;
}

// Protect every grid square touched by an unrelated coastline, including the
// stretches between cell centers that the scanline fill cannot detect.
function markShoreCells(rings, obstacles, left, top, spacing, width, height, clearance) {
  const radius = spacing / 2 + clearance;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j], [bx, by] = ring[i];
      const minX = Math.max(1, Math.ceil((Math.min(ax, bx) - radius - left) / spacing - .5));
      const maxX = Math.min(width - 2, Math.floor((Math.max(ax, bx) + radius - left) / spacing - .5));
      const minY = Math.max(1, Math.ceil((Math.min(ay, by) - radius - top) / spacing - .5));
      const maxY = Math.min(height - 2, Math.floor((Math.max(ay, by) + radius - top) / spacing - .5));
      const dx = bx - ax, dy = by - ay;
      const reach = radius * (Math.abs(dx) + Math.abs(dy));
      for (let y = minY; y <= maxY; y++) {
        const cy = top + (y + .5) * spacing;
        for (let x = minX; x <= maxX; x++) {
          const cx = left + (x + .5) * spacing;
          if (Math.abs(dx * (cy - ay) - dy * (cx - ax)) <= reach) obstacles[y * width + x] = 1;
        }
      }
    }
  }
}

// Even-odd scanline fill uses the same projected paths as the visible islands.
function rasterize({ bounds, rings }, left, top, spacing, width, height) {
  if (bounds.right < left || bounds.left > left + width * spacing ||
      bounds.bottom < top || bounds.top > top + height * spacing) return [];
  const cells = [];
  const firstRow = Math.max(0, Math.floor((bounds.top - top) / spacing));
  const lastRow = Math.min(height - 1, Math.floor((bounds.bottom - top) / spacing));
  const scanlines = Array.from({ length: Math.max(0, lastRow - firstRow + 1) }, () => []);
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j];
      const [bx, by] = ring[i];
      if (ay === by) continue;
      const start = Math.max(firstRow, Math.ceil((Math.min(ay, by) - top) / spacing - .5));
      const end = Math.min(lastRow, Math.ceil((Math.max(ay, by) - top) / spacing - .5) - 1);
      const slope = (bx - ax) / (by - ay);
      for (let row = start; row <= end; row++) {
        const y = top + (row + .5) * spacing;
        scanlines[row - firstRow].push(ax + (y - ay) * slope);
      }
    }
  }
  for (let row = firstRow; row <= lastRow; row++) {
    const crossings = scanlines[row - firstRow];
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const start = Math.max(2, Math.ceil((crossings[i] - left) / spacing - .5));
      const end = Math.min(width - 3, Math.floor((crossings[i + 1] - left) / spacing - .5));
      for (let x = start; x <= end; x++) cells.push(row * width + x);
    }
  }
  return cells;
}

// Join the nearest remaining shore through water, using the existing member
// buffer as the start. Search distance is bounded to protect open channels.
function findBridge(occupied, obstacles, patches, width, limit) {
  const targets = new Uint16Array(occupied.length);
  patches.forEach((cells, index) => cells.forEach(cell => { targets[cell] = index + 1; }));
  const previous = new Int32Array(occupied.length).fill(-1);
  const steps = new Uint16Array(occupied.length);
  const queue = [];
  for (let cell = 0; cell < occupied.length; cell++) {
    if (occupied[cell]) {
      previous[cell] = cell;
      queue.push(cell);
    }
  }
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head];
    if (targets[cell]) {
      const cells = [cell];
      let tail = cell;
      while (previous[tail] !== tail) {
        tail = previous[tail];
        cells.push(tail);
      }
      return { patch: targets[cell] - 1, cells };
    }
    if (steps[cell] >= limit) continue;
    for (const next of [cell - 1, cell + 1, cell - width, cell + width]) {
      if (previous[next] !== -1 || obstacles[next] ||
          next < 2 * width || next >= occupied.length - 2 * width ||
          next % width < 2 || next % width >= width - 2) continue;
      previous[next] = cell;
      steps[next] = steps[cell] + 1;
      queue.push(next);
    }
  }
  return null;
}

function traceEdges(cells, width, height) {
  const stride = width + 1;
  const edges = new Map();
  function add(start, end) {
    if (!edges.has(start)) edges.set(start, []);
    edges.get(start).push(end);
  }
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const cell = y * width + x;
      if (!cells[cell]) continue;
      const point = y * stride + x;
      if (!cells[cell - width]) add(point, point + 1);
      if (!cells[cell + 1]) add(point + 1, point + stride + 1);
      if (!cells[cell + width]) add(point + stride + 1, point + stride);
      if (!cells[cell - 1]) add(point + stride, point);
    }
  }
  const loops = [];
  while (edges.size) {
    const start = edges.keys().next().value;
    const loop = [];
    let point = start;
    let incoming = 0;
    do {
      loop.push([point % stride, Math.floor(point / stride)]);
      const options = edges.get(point);
      if (!options?.length) return [];
      // At diagonal contacts turn right first to keep distinct loops distinct.
      const right = { 1: stride, [stride]: -1, [-1]: -stride, [-stride]: 1 };
      const preferred = options.indexOf(point + right[incoming]);
      const [next] = options.splice(Math.max(0, preferred), 1);
      if (!options.length) edges.delete(point);
      incoming = next - point;
      point = next;
    } while (point !== start);
    loops.push(loop);
  }
  return loops;
}

function signedArea(points) {
  return points.reduce((area, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return area + x * ny - y * nx;
  }, 0) / 2;
}

function pointInLoop(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[j];
    const [bx, by] = points[i];
    if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) inside = !inside;
  }
  return inside;
}

function smoothOutline(loop, left, top, spacing, smoothing, insideOnly = false) {
  const points = loop.filter((point, i) => {
    const a = loop[(i + loop.length - 1) % loop.length];
    const b = loop[(i + 1) % loop.length];
    return a[0] !== b[0] && a[1] !== b[1];
  });
  const toWorld = ([x, y]) => [left + x * spacing, top + y * spacing]
    .map(value => Number(value.toFixed(3)));
  const toward = (point, neighbour, amount) => point.map((value, axis) =>
    value + (neighbour[axis] - value) * amount);
  const ring = [];
  const path = points.map((point, i) => {
    const previous = points[(i + points.length - 1) % points.length];
    const next = points[(i + 1) % points.length];
    // A concave rounding would reach outside the validated water corridor.
    const turn = (point[0] - previous[0]) * (next[1] - point[1]) -
      (point[1] - previous[1]) * (next[0] - point[0]);
    const amount = insideOnly && turn < 0 ? 0 : smoothing;
    const start = toWorld(toward(point, previous, amount));
    const end = toWorld(toward(point, next, amount));
    const corner = toWorld(point);
    const command = i === 0 ? 'M' : 'L';
    if (insideOnly && amount === 0) {
      ring.push(corner);
      return command + corner.join(' ');
    }
    // The edges between corners are straight. Sample only the short curves.
    ring.push(start);
    for (const t of [.25, .5, .75, 1]) {
      const u = 1 - t;
      ring.push(start.map((value, axis) => u * u * value + 2 * u * t * corner[axis] + t * t * end[axis]));
    }
    return command + start.join(' ') + 'Q' + corner.join(' ') + ' ' + end.join(' ');
  }).join('') + 'Z';
  return { path, ring };
}
