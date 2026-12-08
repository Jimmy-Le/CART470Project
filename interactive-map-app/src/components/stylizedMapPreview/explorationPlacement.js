export function explorationChrome({ width, height }) {
  const narrow = width <= 600;
  const dial = narrow
    ? Math.min(196 * 1.08 * 1.22, width - 110)
    : Math.min(300, Math.max(220, width * .21)) * 1.08 * 1.22;
  const guide = {
    x: Math.min(88, Math.max(16, width * .045)),
    y: Math.min(56, Math.max(16, height * .05)),
    width: Math.min(width - 32, 420, Math.max(280, width * .23)),
  };
  return { dial, guide, languageWidth: narrow ? 84 : 150 };
}

// Convert the visible interface margins to the label layer's units.
export function explorationMargins({ view, viewport, chrome, guideVisible }, zoom) {
  const [cx, cy, halfWidth, halfHeight] = view;
  const { width, height } = viewport;
  const scale = width / (2 * halfWidth * zoom);
  const left = (cx - halfWidth) * zoom, top = (cy - halfHeight) * zoom;
  const { dial, guide, languageWidth } = chrome;
  const rectangles = [
    [width - dial, height - dial, dial, dial],
    [width - dial * .93 - 18 - languageWidth, height - 30, languageWidth, 30],
  ];
  if (guideVisible) rectangles.push([guide.x, guide.y, guide.width, guide.width * 300 / 440]);
  return rectangles.map(([x, y, w, h]) => ({
    x: left + (x + w / 2) / scale, y: top + (y + h / 2) / scale,
    half: w / (2 * scale), hh: h / (2 * scale),
  }));
}

const MARKER_REACH = [24, 34, 48, 65, 82, 105, 130, 155];
const MARKER_TURNS = [0, -12, 12, -24, 24, -36, 36, -48, 48];

export function placeExplorationGroups(groups, zoom, view, measure, { isFree, isCrowded, leaderIsClear, overview, lang }) {
  const placed = [];
  const [cx, cy, halfWidth, halfHeight] = view;
  const left = (cx - halfWidth) * zoom, right = (cx + halfWidth) * zoom;
  const top = (cy - halfHeight) * zoom, bottom = (cy + halfHeight) * zoom;
  // Give a configured shoreline callout first choice of nearby open space.
  const ordered = [...groups].sort((a, b) => Number(!!b.labelPlacement) - Number(!!a.labelPlacement));
  for (const group of ordered) {
    // Width includes the original star, the space before the name, and padding.
    const half = Math.ceil((measure(zoneLabel(group, lang)) + 26) / 2);
    const clear = ({ px, py }) => px - half - 10 >= left && px + half + 10 <= right &&
      py - 20 >= top && py + 20 <= bottom && isFree(px, py, half) &&
      !placed.some(other => Math.abs(px - other.x * zoom) < half + other.half + 6 &&
        Math.abs(py - other.y * zoom) < 28);
    const memberIds = new Set(group.ids);
    let spot;
    let shortCrossing;
    const candidates = markerCandidates(group, half, zoom).map(candidate => ({
      ...candidate,
      score: candidate.score + (isCrowded(candidate.px, candidate.py, half) ? 32 : 0),
    })).sort((a, b) => a.score - b.score);
    for (const candidate of candidates) {
      if (!clear(candidate)) continue;
      const result = leaderIsClear({ ...candidate, half }, memberIds, placed);
      if (result === 'clear') {
        spot = shortCrossing && candidate.reach > shortCrossing.reach + 36 ? shortCrossing : candidate;
        break;
      }
      if (!overview && !shortCrossing && result === 'land' && candidate.reach <= 48) {
        shortCrossing = candidate;
      }
    }
    spot ??= shortCrossing;
    if (spot) placed.push({ ...group, ...spot, x: spot.px / zoom, y: spot.py / zoom, half });
  }
  return placed;
}

function markerCandidates(group, half, zoom) {
  const preferred = group.labelPlacement;
  const anchors = preferred?.anchors.length ? preferred.anchors : group.members.map(island => island.anchor);
  const angles = preferred
    ? MARKER_TURNS.map(turn => Math.atan2(preferred.direction[1], preferred.direction[0]) + turn * Math.PI / 180)
    : Array.from({ length: 16 }, (_, i) => i * Math.PI / 8);
  const candidates = [];
  anchors.forEach((anchor, index) => angles.forEach((angle, angleIndex) => {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    // The overview label stays beyond the preferred tip, even when it sidesteps a coast.
    if (preferred && dx * preferred.direction[0] + dy * preferred.direction[1] < .65) return;
    for (const reach of MARKER_REACH) {
      const star = [anchor[0] * zoom + dx * reach, anchor[1] * zoom + dy * reach];
      // A steep leader can enter beneath the star with the text on either side.
      const sideAway = dx < 0 ? 1 : -1;
      const sides = 12 * Math.abs(dy) > 10 * Math.abs(dx) ? [sideAway, -sideAway] : [sideAway];
      for (const side of sides) {
        const starX = side * (half - 9);
        const leader = [[star[0] - dx * 9, star[1] - dy * 9], anchor.map(value => value * zoom)];
        const score = reach + (preferred ? index * 18 + Math.abs(MARKER_TURNS[angleIndex]) * .6 : 0)
          + (side !== sideAway ? 6 : 0);
        candidates.push({ px: star[0] - starX, py: star[1], starX, leader, reach, score });
      }
    }
  }));
  return candidates;
}

export function zoneLabel(group, lang = "FR") {
  return lang === "EN" ? `Detail · ${group.ids.length} islands` : `Détail · ${group.ids.length} îles`;
}
