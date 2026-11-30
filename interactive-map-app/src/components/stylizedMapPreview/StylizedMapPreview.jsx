/**
 * Main component of the stylized interactive map.
 *
 * Coordinates map layers, geometry processing, LOD,
 * camera movement, and island selection.
 *
 * Connects the water, island, shoreline, label,
 * and paper texture layers into a complete map.
 * Also manages the opening and closing of IslandFolio.
 */

import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import islandSource from './data/hochelaga-target-islands-filtered.geojson?raw';
import waterSource from './data/hochelaga-water-preview-v2.geojson?raw';
import { fitProjection, mapRecords } from './mapGeometry.js';
import { prepareBaseMapWater } from './baseMapCoastlines.js';
import StylizedIslandLayer from './StylizedIslandLayer.jsx';
import StylizedWaterLayer from './StylizedWaterLayer.jsx';
import WatercolorShorelines from './WatercolorShorelines.jsx';
import IslandFolio from './IslandFolio.jsx';
import IslandLabelLayer from './IslandLabelLayer.jsx';
import useMapCamera from './useMapCamera.js';
import { createWaterCulling } from './mapCulling.js';
import { createPaperMotion } from './paperMotion.js';
import './stylizedMapPreview.css';

// Vite reads these files as text, so turn them into objects first.
const islandData = JSON.parse(islandSource);
const waterData = JSON.parse(waterSource);
const WIDTH = 1400;
const HEIGHT = 900;

export default function StylizedMapPreview({
  islands = islandData,
  water = waterData,
  className = '',
  showLabels = true,
  presentationOnly = false,
}) {
  const [folioOpen, setFolioOpen] = useState(false);
  const landFillId = `island-fill-${useId().replaceAll(':', '')}`;
  const exploreRef = useRef(null);
  function closeFolio() {
    setFolioOpen(false);
    requestAnimationFrame(() => exploreRef.current?.focus({ preventScroll: true }));
  }
  const [selectedId, setSelectedId] = useState(null);
  const [returnDetail, setReturnDetail] = useState(null);
  const [fadeOutline, setFadeOutline] = useState(false);
  const labelLayerRef = useRef(null);
  const waterCullingRef = useRef(null);
  const shorelineRef = useRef(null);
  const paperRef = useRef(null);
  const paperMotionRef = useRef(null);
  function finishReturn() {
    setReturnDetail(null);
    setFadeOutline(false);
  }
  const navigation = useMapCamera({
    width: WIDTH, height: HEIGHT,
    hasMap: Boolean(islands.features.length),
    onSelectionChange: setSelectedId,
    onNavigationStart() {
      waterCullingRef.current?.showAll();
      shorelineRef.current?.showAll();
      finishReturn();
    },
    onOverviewReturn() {
      if (renderedDetail < .5) setReturnDetail(renderedDetail);
    },
    onCameraFrame(zoom) {
      labelLayerRef.current?.updateCameraScale(zoom, navigation.focusZoom);
      paperMotionRef.current?.update();
    },
  });
  const { camera, svgRef, cameraRef, phase, arrival, focusZoom } = navigation;
  const zoomLevel = camera?.zoom ?? 1;
  // This offline asset belongs to the bundled geography and its fitted projection.
  const texturedWater = islands === islandData && water === waterData;
  const detail = zoomLevel <= 2 ? .5 : zoomLevel <= 8 ? .125 : zoomLevel <= 32 ? .03 : 0;
  // Reuse each detail level instead of rebuilding paths while navigating.
  const geometry = useMemo(() => {
    if (!islands.features.length) return null;
    const project = fitProjection(islands.features, WIDTH, HEIGHT);
    const waterGeometry = prepareBaseMapWater(water.features, islands.features, project);
    return {
      project,
      // Shared coastlines follow island LOD; other water boundaries stay full detail.
      waterGeometry,
      waterBounds: waterGeometry.bounds,
      cache: new Map(),
    };
  }, [islands, water]);
  function geometryAt(tolerance) {
    if (!geometry) return null;
    if (!geometry.cache.has(tolerance)) {
      geometry.cache.set(tolerance, {
        records: mapRecords(islands.features, geometry.project, tolerance).map(record => {
          const path = geometry.waterGeometry.islandPathAt(record.id, tolerance);
          return path ? { ...record, path } : record;
        }),
        waterPaths: geometry.waterGeometry.pathsAt(tolerance),
      });
    }
    return geometry.cache.get(tolerance);
  }
  const renderedDetail = returnDetail !== null && !fadeOutline ? returnDetail : detail;
  const map = geometryAt(renderedDetail);
  const previousMap = fadeOutline && returnDetail !== null ? geometryAt(returnDetail) : null;

  useLayoutEffect(() => {
    if (!geometry) return;
    const motion = createPaperMotion(svgRef.current, cameraRef.current, paperRef.current);
    paperMotionRef.current = motion;
    return () => { motion.destroy(); paperMotionRef.current = null; };
  }, [geometry, svgRef, cameraRef]);
  useLayoutEffect(() => {
    if (!geometry) return;
    const culling = createWaterCulling(svgRef.current, cameraRef.current, geometry.waterBounds);
    waterCullingRef.current = culling;
    return () => { culling.destroy(); waterCullingRef.current = null; };
  }, [geometry, svgRef, cameraRef]);
  useLayoutEffect(() => {
    // Keep complete water layers throughout gestures and outline transitions.
    waterCullingRef.current?.setPaused(phase !== 'visible' || returnDetail !== null);
    paperMotionRef.current?.update();
  }, [camera, phase, returnDetail, folioOpen, geometry]);

  const feature = folioOpen && islands.features.find(f => f.properties.projectIslandId === selectedId);
  if (!map) return <div className="smp-map smp-empty">No map data available.</div>;

  const zoom = camera?.zoom ?? 1;
  function selectIsland(id, bounds) {
    setFolioOpen(false);
    navigation.focusIsland(id, bounds);
  }
  function resetCamera() {
    setFolioOpen(false);
    navigation.resetCamera();
  }
  return (
    <figure onKeyDownCapture={e => {
      if (e.key === 'Escape' && folioOpen) { e.stopPropagation(); closeFolio(); }
    }} className={`smp-map ${folioOpen ? 'smp-reading' : ''} ${presentationOnly ? 'smp-map--presentation' : ''} ${className}`}>
      <svg ref={svgRef} onClickCapture={navigation.captureClick} onClick={event => { if (!event.target.closest("[data-island-id]")) resetCamera(); }}
        onKeyDown={event => { if (event.key === "Escape") resetCamera(); }}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label="Map of the Hochelaga Archipelago"
        style={{ '--smp-land-fill': `url(#${landFillId})` }}>
        <defs>
          {/* A quiet tonal fill leaves the islands open for future illustrations. */}
          <linearGradient id={landFillId} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0" className="smp-land-light" />
            <stop offset=".55" className="smp-land-middle" />
            <stop offset="1" className="smp-land-shade" />
          </linearGradient>
        </defs>
        {/* Draw the water first, then put the islands on top. */}
        <rect className="smp-context" width={WIDTH} height={HEIGHT} />
        <g ref={cameraRef} onTransitionEnd={event => {
          if (returnDetail !== null && event.target === event.currentTarget && event.propertyName === 'transform') setFadeOutline(true);
        }} className="smp-camera" style={navigation.cameraStyle}>
          <StylizedWaterLayer paths={map.waterPaths} textured={texturedWater} />
          {texturedWater && <WatercolorShorelines islands={map.records} waterPaths={map.waterPaths}
            cameraSnapshot={camera} controllerRef={shorelineRef}
            paused={phase !== 'visible' || returnDetail !== null} />}
          <StylizedIslandLayer islands={map.records} onSelect={selectIsland} />
          {previousMap && <g className="smp-outline-blend" aria-hidden="true" pointerEvents="none"
            onAnimationEnd={event => { if (event.target === event.currentTarget) finishReturn(); }}>
            <rect className="smp-context" width={WIDTH} height={HEIGHT} />
            <StylizedWaterLayer paths={previousMap.waterPaths} textured={texturedWater} />
            {previousMap.records.map(island => <path key={island.id} d={island.path}
              fillRule="evenodd" className="smp-land" style={{ pointerEvents: 'none' }} vectorEffect="non-scaling-stroke" />)}
          </g>}
          <IslandLabelLayer ref={labelLayerRef} records={map.records} zoom={zoom}
            selectedId={selectedId} focusZoom={focusZoom} phase={phase}
            arrival={arrival} showLabels={showLabels} />
        </g>
      </svg>

      {/* Paper follows camera movement without inheriting geographic enlargement. */}
      <div ref={paperRef} className="smp-paper-grain" aria-hidden="true" />
      <a className="smp-map-credit" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
      {selectedId && phase === 'visible' && !folioOpen &&
        <button type="button" ref={exploreRef} className="smp-explore" onClick={() => setFolioOpen(true)}>
          Explorer l’île <span aria-hidden="true">↗</span>
        </button>}
      {feature && <IslandFolio feature={feature} islands={islands} water={water} onClose={closeFolio} />}
    </figure>
  );
}
