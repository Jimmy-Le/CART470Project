// Render selectable island connections using the map's existing projected anchors.
import { useLayoutEffect, useMemo, useRef } from 'react';
import './islandConnectionLayer.css';

const CURVATURE_CANDIDATES = [0.16, -0.16, 0.24, -0.24, 0.08, -0.08, 0];
const SAMPLE_COUNT = 16;
const ENDPOINT_TRIM = 0.12;
const MAX_CLEARANCE = 14; // SVG map units.

const DIRECTION_GROUP_DEGREES = 30;
const DEPARTURE_GAP_DEGREES = 36;
const DESTINATION_CLEARANCE = 24; // SVG map units.
const SEARCH_WIDTH = CURVATURE_CANDIDATES.length;

export default function IslandConnectionLayer({ connections, islands = [], activeConnectionID: requestedID = null, onSelect = null }) {
  const layerRef = useRef(null);
  // LOD can replace record objects while keeping their anchor coordinates.
  const routeKey = JSON.stringify(collectRoutes(connections, islands));
  const connectionLines = useMemo(() => layoutRoutes(JSON.parse(routeKey)), [routeKey]);
  const activeConnectionID = connectionLines.some(line => line.connectionID === requestedID) ? requestedID : null;
  const endpointMarkers = createEndpointMarkers(connectionLines, activeConnectionID);

  // Keep labels and endpoint dots screen-sized without changing the camera.
  useLayoutEffect(function trackDecorationScale() {
    const layer = layerRef.current;
    const camera = layer.parentElement;
    const svg = layer.ownerSVGElement;

    // This runs on every camera frame. It used to call getScreenCTM() each
    // time, which forced the browser to lay out the whole map in the middle
    // of the frame (about 11 ms per frame while zooming). Now the fitted
    // viewport scale is measured only on resize, and the camera zoom is read
    // from the transform the camera code just wrote; nothing is written when
    // the zoom has not changed (a pan).
    // Original: screenScale = camera.getScreenCTM() and zoom = screenScale /
    // svg.getScreenCTM(), measured on every mutation.
    let viewportScale = 0;
    let lastZoom = NaN;
    function measureViewport() {
      const matrix = svg.getScreenCTM();
      viewportScale = matrix ? Math.hypot(matrix.a, matrix.b) : 0;
      lastZoom = NaN;
    }
    function cameraZoom() {
      const match = /scale\(\s*([-\d.e+]+)/.exec(camera.style.transform);
      const zoom = match ? parseFloat(match[1]) : 1;
      return zoom > 0 ? zoom : 1;
    }
    function updateDecorationScale() {
      if (!(viewportScale > 0)) return;
      const zoom = cameraZoom();
      if (zoom === lastZoom) return;
      lastZoom = zoom;
      layer.style.setProperty('--connection-inverse-scale', String(1 / (zoom * viewportScale)));
      layer.style.setProperty('--connection-zoom-steps', String(Math.max(0, Math.log2(zoom))));
    }

    measureViewport();
    updateDecorationScale();
    const cameraObserver = new MutationObserver(updateDecorationScale);
    cameraObserver.observe(camera, { attributes: true, attributeFilter: ['style'] });
    const resizeObserver = new ResizeObserver(() => {
      measureViewport();
      updateDecorationScale();
    });
    resizeObserver.observe(svg);

    return function stopTrackingScale() {
      cameraObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  function renderConnection(connection) {
    const isActive = connection.connectionID === activeConnectionID;
    let stateClass = 'is-default';
    if (activeConnectionID !== null) {
      stateClass = isActive ? 'is-active' : 'is-inactive';
    }

    return (
      <g key={connection.connectionID}
        className={`smp-connection ${stateClass}`}
        data-connection-id={connection.connectionID}
        aria-label={connection.name || undefined}>
        {/* Paper-coloured band under the line, shown in the Liens view so the
            line stands out from the map. */}
        <path className="smp-connection-halo" d={connection.path} />
        <path className="smp-connection-curve" d={connection.path} />
        {/* Wide invisible stroke, so a line can be tapped (Liens view). */}
        {onSelect && (
          <path className="smp-connection-hit" d={connection.path}
            onClick={event => {
              event.stopPropagation();
              onSelect(connection.connectionID);
            }} />
        )}
        {isActive && connection.name && (
          <g aria-hidden="true" pointerEvents="none"
            transform={`translate(${connection.label.x} ${connection.label.y}) rotate(${connection.label.angle})`}>
            <g className="smp-connection-label-scale">
              <text className="smp-connection-label" textAnchor="middle">{connection.name}</text>
            </g>
          </g>
        )}
      </g>
    );
  }

  function renderEndpointMarker(marker) {
    let stateClass = 'is-default';
    if (activeConnectionID !== null) {
      stateClass = marker.isActive ? 'is-active' : 'is-inactive';
    }
    return <circle key={marker.mapID}
      className={`smp-connection-endpoint ${stateClass}`}
      data-endpoint-island={marker.mapID}
      cx={marker.anchor[0]} cy={marker.anchor[1]} />;
  }

  // Paint the active connection last, above the other curves.
  const renderedConnections = [];
  let activeConnection = null;
  for (const connection of connectionLines) {
    if (connection.connectionID === activeConnectionID) {
      activeConnection = connection;
    } else {
      renderedConnections.push(renderConnection(connection));
    }
  }
  if (activeConnection) {
    renderedConnections.push(renderConnection(activeConnection));
  }

  return <g ref={layerRef} className="smp-connections" role="group" aria-label="Island connections">
    {renderedConnections}
    {/* Shared islands get one marker, still beneath the map's island labels. */}
    <g className="smp-connection-endpoints" aria-hidden="true" pointerEvents="none">
      {endpointMarkers.map(renderEndpointMarker)}
    </g>
  </g>;
}

// Match stable map IDs, not database IDs or island names.
function findIslandByID(islands, mapID) {
  for (const island of islands) {
    if (island.id === mapID) return island;
  }
  return undefined;
}

// Bend perpendicular to the straight line, by a small fraction of its length.
function calculateControlPoint(source, target, curvature) {
  const dx = target[0] - source[0];
  const dy = target[1] - source[1];
  const distance = Math.hypot(dx, dy);
  const bend = distance * curvature;
  return {
    x: (source[0] + target[0]) / 2 - (dy / distance) * bend,
    y: (source[1] + target[1]) / 2 + (dx / distance) * bend,
  };
}

function createCurvedPath(source, control, target) {
  return `M ${source[0]} ${source[1]} Q ${control.x} ${control.y} ${target[0]} ${target[1]}`;
}

// The quadratic midpoint and its tangent give the label a simple curve alignment.
function calculateLabelPosition(source, control, target) {
  let angle = Math.atan2(target[1] - source[1], target[0] - source[0]) * 180 / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  return {
    x: 0.25 * source[0] + 0.5 * control.x + 0.25 * target[0],
    y: 0.25 * source[1] + 0.5 * control.y + 0.25 * target[1],
    angle: angle,
  };
}

function collectRoutes(connections, islands) {
  const lines = [];
  if (!Array.isArray(connections) || !Array.isArray(islands)) return lines;
  const seen = new Set();
  for (const connection of connections) {
    if (typeof connection?.connectionID !== 'string' || !connection.connectionID.trim()) continue;
    if (seen.has(connection.connectionID)) continue;
    const sourceIsland = findIslandByID(islands, connection.sourceMapID);
    const targetIsland = findIslandByID(islands, connection.targetMapID);
    if (!sourceIsland || !targetIsland) continue;
    const source = sourceIsland.anchor;
    const target = targetIsland.anchor;
    if (!source || !target) continue;
    if (source[0] === target[0] && source[1] === target[1]) continue;

    const name = typeof connection.name === 'string' ? connection.name.trim() : '';
    seen.add(connection.connectionID);
    lines.push({
      connectionID: connection.connectionID,
      sourceMapID: connection.sourceMapID,
      targetMapID: connection.targetMapID,
      name: name,
      source: source,
      target: target,
    });
  }
  return lines.sort((first, second) => {
    if (first.connectionID < second.connectionID) return -1;
    return first.connectionID === second.connectionID ? 0 : 1;
  });
}

// Keep several partial layouts so the first route can also change sides.
function layoutRoutes(routes) {
  let layouts = [{ candidates: [], score: 0 }];
  for (const route of routes) {
    const alternatives = CURVATURE_CANDIDATES.map(curvature => buildCandidate(route, curvature));
    const nextLayouts = [];
    for (const layout of layouts) {
      for (const candidate of alternatives) {
        let score = layout.score + candidate.preference;
        for (const previous of layout.candidates) {
          score += scorePair(candidate, previous);
        }
        nextLayouts.push({ candidates: [...layout.candidates, candidate], score });
      }
    }
    nextLayouts.sort((first, second) => first.score - second.score);
    layouts = nextLayouts.slice(0, SEARCH_WIDTH);
  }

  return layouts[0].candidates.map(({ route, control }) => ({
    ...route,
    path: createCurvedPath(route.source, control, route.target),
    label: calculateLabelPosition(route.source, control, route.target),
  }));
}

function buildCandidate(route, curvature) {
  const { source, target } = route;
  const control = calculateControlPoint(source, target, curvature);
  return {
    route,
    control,
    length: Math.hypot(target[0] - source[0], target[1] - source[1]),
    direction: Math.atan2(target[1] - source[1], target[0] - source[0]),
    departure: Math.atan2(control.y - source[1], control.x - source[0]),
    samples: sampleCurve(source, control, target),
    fullSamples: sampleCurve(source, control, target, 0),
    preference: (curvature === CURVATURE_CANDIDATES[0] ? 0 : 0.1) +
      4 * (Math.abs(curvature) - Math.abs(CURVATURE_CANDIDATES[0])) ** 2,
  };
}

function scorePair(first, second) {
  const clearance = Math.min(MAX_CLEARANCE, 0.12 * Math.min(first.length, second.length));
  let score = crowdingScore(first.samples, second.samples, clearance);
  score += destinationPenalty(first, second.route) + destinationPenalty(second, first.route);

  // Similar bearings form a local fan. Use the actual tangent at the source.
  if (first.route.sourceMapID === second.route.sourceMapID &&
      angleGap(first.direction, second.direction) <= DIRECTION_GROUP_DEGREES) {
    const departureGap = angleGap(first.departure, second.departure);
    score += 3 * shortfall(departureGap, DEPARTURE_GAP_DEGREES);
  }
  return score;
}

function angleGap(first, second) {
  const difference = first - second;
  return Math.abs(Math.atan2(Math.sin(difference), Math.cos(difference))) * 180 / Math.PI;
}

function destinationPenalty(candidate, otherRoute) {
  const { route, fullSamples } = candidate;
  if (otherRoute.targetMapID === route.targetMapID ||
      otherRoute.targetMapID === route.sourceMapID) return 0;
  let nearest = DESTINATION_CLEARANCE;
  for (let index = 1; index < fullSamples.length; index++) {
    nearest = Math.min(nearest,
      distanceToSegment(otherRoute.target, fullSamples[index - 1], fullSamples[index]));
  }
  return 6 * shortfall(nearest, DESTINATION_CLEARANCE);
}

function shortfall(distance, desired) {
  return Math.max(0, 1 - distance / desired) ** 2;
}

function sampleCurve(source, control, target, trim = ENDPOINT_TRIM) {
  const samples = [];
  // Ignore convergence close to the anchors, including shared destinations.
  for (let index = 0; index <= SAMPLE_COUNT; index++) {
    const t = trim + (1 - 2 * trim) * index / SAMPLE_COUNT;
    const u = 1 - t;
    samples.push([
      u * u * source[0] + 2 * u * t * control.x + t * t * target[0],
      u * u * source[1] + 2 * u * t * control.y + t * t * target[1],
    ]);
  }
  return samples;
}

function crowdingScore(first, second, clearance) {
  let score = 0;
  for (const point of first) {
    let nearest = clearance;
    for (let index = 1; index < second.length; index++) {
      nearest = Math.min(nearest, distanceToSegment(point, second[index - 1], second[index]));
    }
    score += (1 - nearest / clearance) ** 2;
  }
  // Penalize crossings even when neither curve has a sample at the crossing.
  for (let i = 1; i < first.length; i++) {
    for (let j = 1; j < second.length; j++) {
      const a = first[i - 1], b = first[i], c = second[j - 1], d = second[j];
      if (sideOf(a, b, c) * sideOf(a, b, d) < 0 &&
          sideOf(c, d, a) * sideOf(c, d, b) < 0) score += 4;
    }
  }
  return score;
}

function sideOf(start, end, point) {
  return (end[0] - start[0]) * (point[1] - start[1]) -
    (end[1] - start[1]) * (point[0] - start[0]);
}

function distanceToSegment(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const projected = ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / (dx * dx + dy * dy);
  const t = Math.max(0, Math.min(1, projected));
  return Math.hypot(point[0] - start[0] - t * dx, point[1] - start[1] - t * dy);
}

// A shared endpoint is active when any selected connection touches that island.
function createEndpointMarkers(connectionLines, activeConnectionID) {
  const markers = new Map();
  for (const connection of connectionLines) {
    const endpoints = [
      { mapID: connection.sourceMapID, anchor: connection.source },
      { mapID: connection.targetMapID, anchor: connection.target },
    ];
    for (const endpoint of endpoints) {
      if (!markers.has(endpoint.mapID)) {
        markers.set(endpoint.mapID, {
          mapID: endpoint.mapID,
          anchor: endpoint.anchor,
          isActive: false,
        });
      }
      if (connection.connectionID === activeConnectionID) {
        markers.get(endpoint.mapID).isActive = true;
      }
    }
  }
  return [...markers.values()];
}
