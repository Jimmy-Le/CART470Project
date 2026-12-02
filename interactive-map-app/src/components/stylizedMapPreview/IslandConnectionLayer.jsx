// Render selectable island connections using the map's existing projected anchors.
import { useLayoutEffect, useRef, useState } from 'react';
import './islandConnectionLayer.css';

// Turn this off to use the existing connections prop from findIslandConnections.js.
const USE_DEMO_CONNECTIONS = true;
const CURVATURE_STRENGTH = 0.16;

// Illustrative names and relationships only; these are not real backend records.
const DEMO_CONNECTIONS = [
  {
    connectionID: 'demo-montreal-jesus',
    sourceMapID: 'montreal',
    targetMapID: 'jesus',
    category: 'demo',
    name: 'Shared waterways',
  },
  {
    connectionID: 'demo-montreal-perrot',
    sourceMapID: 'montreal',
    targetMapID: 'perrot',
    category: 'demo',
    name: 'Island passage',
  },
  {
    connectionID: 'demo-montreal-deslauriers',
    sourceMapID: 'montreal',
    targetMapID: 'deslauriers',
    category: 'demo',
    name: 'River stories',
  },
];

export default function IslandConnectionLayer({ connections = [], islands = [] }) {
  const [activeConnectionID, setActiveConnectionID] = useState(null);
  const layerRef = useRef(null);
  const connectionData = USE_DEMO_CONNECTIONS ? DEMO_CONNECTIONS : connections;
  const connectionLines = createConnectionLines(connectionData, islands);
  const endpointMarkers = createEndpointMarkers(connectionLines, activeConnectionID);

  // Keep labels and endpoint dots screen-sized without changing the camera.
  useLayoutEffect(function trackDecorationScale() {
    const layer = layerRef.current;
    const camera = layer.parentElement;
    const svg = layer.ownerSVGElement;

    // The camera style changes on every animation frame. Reading getScreenCTM()
    // there forced the browser to recalculate style/layout of the whole map in
    // the middle of each frame. The fitted SVG scale only changes on resize, and
    // the camera zoom can be read straight from the transform the camera wrote.
    let viewportScale = 0;
    let lastInverse = '';
    let lastSteps = '';
    function measureViewport() {
      const matrix = svg.getScreenCTM();
      viewportScale = matrix ? Math.hypot(matrix.a, matrix.b) : 0;
    }
    function cameraZoom() {
      const match = /scale\(\s*([-+\d.eE]+)/.exec(camera.style.transform);
      const zoom = match ? Number(match[1]) : NaN;
      if (Number.isFinite(zoom) && zoom > 0) return zoom;
      const matrix = camera.getScreenCTM();
      return matrix && viewportScale ? Math.hypot(matrix.a, matrix.b) / viewportScale : 1;
    }
    function updateDecorationScale() {
      if (!viewportScale) measureViewport();
      if (!viewportScale) return;
      const zoom = cameraZoom();
      const screenScale = viewportScale * zoom;
      if (screenScale > 0) {
        const inverse = String(1 / screenScale);
        if (inverse !== lastInverse) {
          layer.style.setProperty('--connection-inverse-scale', inverse);
          lastInverse = inverse;
        }
        // Camera zoom independent of the fitted SVG viewport.
        const steps = String(Math.max(0, Math.log2(zoom)));
        if (steps !== lastSteps) {
          layer.style.setProperty('--connection-zoom-steps', steps);
          lastSteps = steps;
        }
      }
    }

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

  function toggleConnection(connectionID) {
    function nextSelection(previousID) {
      return previousID === connectionID ? null : connectionID;
    }
    setActiveConnectionID(nextSelection);
  }

  function renderConnection(connection) {
    const isActive = connection.connectionID === activeConnectionID;
    let stateClass = 'is-default';
    if (activeConnectionID !== null) {
      stateClass = isActive ? 'is-active' : 'is-inactive';
    }

    function handleClick(event) {
      // Stop only the click; pointer events must still reach the camera for drag.
      event.stopPropagation();
      toggleConnection(connection.connectionID);
    }

    function handleKeyDown(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        toggleConnection(connection.connectionID);
      }
    }

    return (
      <g key={connection.connectionID}
        className={`smp-connection ${stateClass}`}
        data-connection-id={connection.connectionID}
        role="button" tabIndex={0} aria-label={connection.name} aria-pressed={isActive}
        onClick={handleClick} onKeyDown={handleKeyDown}>
        <path className="smp-connection-curve" d={connection.path} />
        {/* A wider, invisible stroke makes the curve easier to click. */}
        <path className="smp-connection-hit" d={connection.path} />
        {isActive && (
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
function calculateControlPoint(source, target) {
  const dx = target[0] - source[0];
  const dy = target[1] - source[1];
  const distance = Math.hypot(dx, dy);
  const bend = distance * CURVATURE_STRENGTH;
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

function createConnectionLines(connections, islands) {
  const lines = [];
  for (const connection of connections) {
    const sourceIsland = findIslandByID(islands, connection.sourceMapID);
    const targetIsland = findIslandByID(islands, connection.targetMapID);
    if (!sourceIsland || !targetIsland) continue;
    const source = sourceIsland.anchor;
    const target = targetIsland.anchor;
    if (!source || !target) continue;
    if (source[0] === target[0] && source[1] === target[1]) continue;

    const control = calculateControlPoint(source, target);
    const name = connection.name || `${sourceIsland.name} — ${targetIsland.name}`;
    lines.push({
      connectionID: connection.connectionID,
      sourceMapID: connection.sourceMapID,
      targetMapID: connection.targetMapID,
      name: name,
      source: source,
      target: target,
      path: createCurvedPath(source, control, target),
      label: calculateLabelPosition(source, control, target),
    });
  }
  return lines;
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
