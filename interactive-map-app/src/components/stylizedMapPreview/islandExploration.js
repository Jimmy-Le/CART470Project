import { groupOutline, prepareGroupShorelines } from './explorationOutline.js';

export const EXPLORATION_RULES = {
  smallWidth: 15,
  smallArea: 240,
  neighbourDistance: 44,
  groupSpan: 132,
  mixedIslandSpan: 48,
  mixedGap: 16,
  revealFraction: 0.8,
  maxDepth: 3,
};

// Overrides use stable map IDs and apply at overview, before automatic grouping.
const MANUAL_GROUPS = [
  {
    name: 'Îles de Boucherville',
    ids: ['tourte-blanche', 'saint-jean', 'pinard', 'raisins', 'lafontaine', 'dufault',
      'montbrun', 'sainte-marguerite', 'grosbois', 'commune', 'charron'],
    // Give this compact chain one overview callout. Island shapes stay selectable.
    hideLandmarkLabels: true,
  },
  {
    name: 'Îles voisines de l’île Bizard',
    // Use the local chains if a continuous outline traps unrelated land.
    outlineParts: [
      ['roussin', 'bigras', 'ronde', 'verte', 'pariseau'],
      ['mercier', 'menard', 'jasmin', 'barwick'],
    ],
    hideLandmarkLabels: true,
    labelPlacement: { nearIds: ['roussin', 'mercier'], direction: [-1, -.12] },
  },
  {
    name: 'Chenal entre l’île Jésus et Montréal',
    ids: ['roxboro', 'tremblay', 'chats', 'paton', 'perry', 'visitation',
      'lapierre', 'gagne', 'pierre', 'moulin-saint-francois', 'migneron', 'mitan'],
    corridor: {
      cellSize: .65, padding: 2.8, bridgeHalfWidth: 8, seamArea: 12,
      maxWaterGap: 175, searchMargin: 22, coastClearance: .27, cornerSmoothing: .4,
    },
    frameFraction: 0.76,
    // Direction in projected units (east is +x, north is -y).
    labelPlacement: { nearIds: ['mitan', 'migneron'], direction: [0.76, -0.65] },
  },
  {
    name: 'Îles près de Cadieux et des Tourtes',
    ids: ['cadieux', 'todd', 'tourtes'],
    labelPlacement: { nearIds: ['cadieux', 'todd'], direction: [-.86, -.5] },
  },
  {
    name: 'Îles du chenal au nord de l’île Perrot',
    ids: ['wight', 'hiam', 'sunset', 'avelle', 'hog', 'plaines', 'claude', 'lamontagne', 'bellevue'],
    subgroups: [{ name: 'Îles Wight et Hiam', ids: ['wight', 'hiam'] }],
  },
];

export function buildExploration(records, width, height, water) {
  const islands = records.filter(island => island.anchor && !island.inert)
    .map(island => ({ ...island, area: projectedArea(island.path) }))
    .sort((a, b) => a.anchor[0] - b.anchor[0] || a.id.localeCompare(b.id));

  const shorelines = prepareGroupShorelines(records);
  const shoreById = new Map(shorelines.map(shore => [shore.id, shore]));
  const shoreGaps = new Map();

  function gapBetween(a, b) {
    const key = [a.id, b.id].sort().join('|');
    if (!shoreGaps.has(key)) {
      shoreGaps.set(key, shorelineGap(shoreById.get(a.id), shoreById.get(b.id)));
    }
    return shoreGaps.get(key);
  }

  function buildLevel(pool, zoom, depth, overrides = []) {
    const remaining = new Set(pool);
    const groups = [];
    function addGroup(members, largerMembers, options = {}) {
      const bounds = boundsOf(members);
      const frameScale = 0.62 / (options.frameFraction ?? 0.62);
      const cameraBounds = {
        x: bounds.x + bounds.width * (1 - frameScale) / 2,
        y: bounds.y + bounds.height * (1 - frameScale) / 2,
        width: bounds.width * frameScale,
        height: bounds.height * frameScale,
      };
      const focusZoom = Math.min(2048, 0.62 * Math.min(width / cameraBounds.width, height / cameraBounds.height));
      const revealZoom = Math.max(zoom * 1.35, focusZoom * EXPLORATION_RULES.revealFraction);
      const smallerMembers = members.filter(island => !largerMembers.includes(island) ||
        options.subgroups?.some(group => group.ids.includes(island.id)));
      const children = depth < EXPLORATION_RULES.maxDepth && focusZoom > zoom * 1.35
        ? buildLevel(smallerMembers, focusZoom, depth + 1, options.subgroups) : [];
      const ids = members.map(island => island.id);
      const largest = members.reduce((best, island) => island.area > best.area ? island : best);
      const corridor = options.corridor && water ? { ...options.corridor, water } : undefined;
      const outline = options.outline ?? makeOutline(members, corridor);
      // Separate short runs rather than drawing a fictitious bridge across land.
      const outlineSegments = !outline && options.outlineParts
        ? options.outlineParts.flatMap(part => {
          const run = members.filter(island => part.includes(island.id));
          if (!run.length) return [];
          const connected = makeOutline(run);
          return connected ? [connected] : run.map(island => makeOutline([island])).filter(Boolean);
        })
        : [];
      const labelPlacement = options.labelPlacement && {
        direction: options.labelPlacement.direction,
        anchors: labelAnchors(options.labelPlacement, members, shoreById),
      };
      groups.push({
        id: [...ids].sort().join('|'), ids, members, bounds, cameraBounds, children,
        directlySelectableIds: members.map(island => island.id),
        landmarkIds: largerMembers.map(island => island.id),
        visibleLabelIds: options.hideLandmarkLabels ? [] : largerMembers.map(island => island.id),
        depth, revealZoom, focusZoom,
        outline, outlineSegments, labelPlacement, highlightWater: Boolean(corridor),
        name: options.name ?? largest.name,
      });
      members.forEach(island => remaining.delete(island));
    }

    function makeOutline(members, corridor) {
      const ordered = [...members].sort((a, b) => b.area - a.area || a.id.localeCompare(b.id));
      return groupOutline(ordered, boundsOf(members), shorelines, zoom, corridor);
    }

    for (const override of overrides) {
      const ids = override.ids ?? override.outlineParts.flat();
      const members = pool.filter(island => ids.includes(island.id) && remaining.has(island));
      if (members.length < 2) continue;
      const landmarks = members.filter(island => !isSmall(island, zoom));
      addGroup(members, landmarks, override);
    }

    const small = [...remaining].filter(island => isSmall(island, zoom));
    const independent = [...remaining].filter(island => !isSmall(island, zoom));
    for (const seed of small) {
      if (!remaining.has(seed)) continue;
      const members = [seed];
      // Limit both neighbour distances and total span to avoid long chains.
      for (const other of small) {
        if (other === seed || !remaining.has(other)) continue;
        if (!members.some(island => distance(island.anchor, other.anchor) * zoom <= EXPLORATION_RULES.neighbourDistance)) continue;
        const extent = boundsOf([...members, other]);
        if (Math.max(extent.width, extent.height) * zoom <= EXPLORATION_RULES.groupSpan) members.push(other);
      }
      const landmarks = [];
      const nearby = independent.filter(island => remaining.has(island))
        .filter(island => Math.max(island.bounds.right - island.bounds.left,
          island.bounds.bottom - island.bounds.top) * zoom <= EXPLORATION_RULES.mixedIslandSpan)
        .map(island => ({
          island,
          gap: Math.min(...members.filter(member =>
            boxGap(member.bounds, island.bounds) * zoom <= EXPLORATION_RULES.mixedGap)
            .map(member => gapBetween(member, island))),
        }))
        .filter(({ gap }) => gap * zoom <= EXPLORATION_RULES.mixedGap)
        .sort((a, b) => a.gap - b.gap || a.island.id.localeCompare(b.island.id));
      let outline;
      for (const { island } of nearby) {
        const next = [...members, island];
        const extent = boundsOf(next);
        if (Math.max(extent.width, extent.height) * zoom > EXPLORATION_RULES.groupSpan) continue;
        const candidate = groupOutline(next, extent, shorelines, zoom);
        if (!candidate) continue;
        members.push(island);
        landmarks.push(island);
        outline = candidate;
      }
      if (members.length > 1) addGroup(members, landmarks, { outline });
    }
    return groups;
  }

  return buildLevel(islands, 1, 2, MANUAL_GROUPS);
}

function labelAnchors({ nearIds, direction }, members, shoreById) {
  const along = ([x, y]) => x * direction[0] + y * direction[1];
  return members.filter(island => nearIds.includes(island.id)).map(island =>
    shoreById.get(island.id).rings.flat().reduce(
      (tip, point) => along(point) > along(tip) ? point : tip, island.anchor))
    .sort((a, b) => along(b) - along(a));
}

export function visibleExplorationGroups(groups, zoom, view) {
  return groups.flatMap(group => {
    if (!inView(group.bounds, view, 0) || !group.members.some(island => inView(boundsOf([island]), view, 0))) return [];
    return zoom >= group.revealZoom ? visibleExplorationGroups(group.children, zoom, view) : [group];
  });
}

export function groupsForDisplayTier(groups, tier, view, activeId) {
  if (tier === 1) return [];
  const visible = [];
  function visit(group, nested = false) {
    // A parent group stays in II while its smaller subgroups appear in III.
    const tiny = nested || (!group.children.length && group.members.every(({ bounds, area }) =>
      area <= 100 && Math.max(bounds.right - bounds.left, bounds.bottom - bounds.top) <= 22));
    if (group.id !== activeId && tier === (tiny ? 3 : 2) &&
        inView(group.bounds, view, 0) && group.members.some(island => inView(boundsOf([island]), view, 0))) {
      visible.push(group);
    }
    group.children.forEach(child => visit(child, true));
  }
  groups.forEach(group => visit(group));
  return visible;
}

export function isLargeDisplayIsland({ id, bounds }) {
  // Beauregard is isolated at the chart's northeast tip and gets its own callout.
  return id === 'beauregard' || Math.min(bounds.right - bounds.left, bounds.bottom - bounds.top) >= 22;
}

// Manual navigation keeps only the visited ancestors that still frame the view.
export function currentExplorationPath(camera, view) {
  const path = camera?.region?.explorationPath ?? [];
  if (!camera?.manual) return path;
  const firstOutside = path.findIndex(group => camera.zoom < group.revealZoom * .8 ||
    !inView(group.bounds, view, .35));
  return firstOutside < 0 ? path : path.slice(0, firstOutside);
}

export function pathToGroup(groups, id, path = []) {
  for (const group of groups) {
    const next = [...path, group];
    if (group.id === id) return next;
    const descendant = pathToGroup(group.children, id, next);
    if (descendant) return descendant;
  }
  return null;
}

export function showExplorationLabel(island, zoom, view, activeGroup) {
  if (!island.anchor || !inView(boundsOf([island]), view, .18)) return false;
  if (activeGroup?.ids.includes(island.id) || !island.inert) return true;
  const { left, right, top, bottom } = island.bounds;
  return Math.min(right - left, bottom - top) * zoom >= EXPLORATION_RULES.smallWidth;
}

function inView(bounds, [x, y, halfWidth, halfHeight], margin) {
  return bounds.x <= x + halfWidth * (1 + margin) && bounds.x + bounds.width >= x - halfWidth * (1 + margin) &&
    bounds.y <= y + halfHeight * (1 + margin) && bounds.y + bounds.height >= y - halfHeight * (1 + margin);
}

function isSmall({ bounds: b, area }, zoom) {
  return Math.min(b.right - b.left, b.bottom - b.top) * zoom < EXPLORATION_RULES.smallWidth ||
    area * zoom * zoom < EXPLORATION_RULES.smallArea;
}

function boundsOf(islands) {
  const x = Math.min(...islands.map(island => island.bounds.left));
  const y = Math.min(...islands.map(island => island.bounds.top));
  return {
    x, y, width: Math.max(...islands.map(island => island.bounds.right)) - x,
    height: Math.max(...islands.map(island => island.bounds.bottom)) - y,
  };
}

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function boxGap(a, b) {
  return Math.hypot(Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom));
}

// Bounds are the cheap proximity filter. Measure actual shore segments for
// the few nearby larger islands that might be added to the group.
function shorelineGap(a, b) {
  let best = Infinity;
  const side = (start, end, point) => (end[0] - start[0]) * (point[1] - start[1]) -
    (end[1] - start[1]) * (point[0] - start[0]);
  for (const one of a.rings) {
    for (const two of b.rings) {
      for (let i = 0; i < one.length; i++) {
        const previousA = one[(i + one.length - 1) % one.length];
        for (let j = 0; j < two.length; j++) {
          const previousB = two[(j + two.length - 1) % two.length];
          const p = one[i], q = two[j];
          if (side(previousA, p, previousB) * side(previousA, p, q) < 0 &&
              side(previousB, q, previousA) * side(previousB, q, p) < 0) return 0;
          best = Math.min(best, pointSegmentDistance(p, previousB, q),
            pointSegmentDistance(q, previousA, p));
        }
      }
    }
  }
  return best;
}

function pointSegmentDistance(point, start, end) {
  const dx = end[0] - start[0], dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1,
    ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared)) : 0;
  return Math.hypot(point[0] - start[0] - t * dx, point[1] - start[1] - t * dy);
}

function projectedArea(path) {
  let area = 0;
  for (const ring of path.split(/Z/i)) {
    const points = [...ring.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)];
    if (points.length < 3) continue;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      area += points[j][1] * points[i][2] - points[i][1] * points[j][2];
    }
  }
  return Math.abs(area) / 2;
}

