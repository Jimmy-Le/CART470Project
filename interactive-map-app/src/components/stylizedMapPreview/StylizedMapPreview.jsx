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

import {
  memo,
  useId,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import islandSource from "./data/hochelaga-target-islands-filtered.geojson?raw";
import waterSource from "./data/hochelaga-water-preview-v2.geojson?raw";
// Islands from Liz's sheet shown by shape and name only (not clickable).
// Kept apart from the islands above so coastlinePlan.js stays valid.
import extraIslandSource from "./data/hochelaga-extra-islands.geojson?raw";
import { fitProjection, mapProjection, mapRecords } from "./mapGeometry.js";
import { prepareBaseMapWater } from "./baseMapCoastlines.js";
import StylizedIslandLayer from "./StylizedIslandLayer.jsx";
import StylizedWaterLayer from "./StylizedWaterLayer.jsx";
import WatercolorShorelines from "./WatercolorShorelines.jsx";
import LandOrnamentLayer from "./LandOrnamentLayer.jsx";
import RiverNames from "./RiverNames.jsx";
import MapOrnamentLayer from "./MapOrnamentLayer.jsx";
import IslandDecorLayer from "./IslandDecorLayer.jsx";
import { DEFAULT_ERA } from "./eras.js";
import { ChartMargins } from "./ChartMarginalia.jsx";
// The compass and margins do not depend on the camera; memo keeps them from
// re-rendering at the end of every zoom (about 7 ms each time).
const MemoChartMargins = memo(ChartMargins);
import MapPaperLayer from "./MapPaperLayer.jsx";
import IslandFolio from "./IslandFolio.jsx";
import IslandLabelLayer, { warmLabelShores } from "./IslandLabelLayer.jsx";
import useMapCamera from "./useMapCamera.js";
import { createWaterCulling } from "./mapCulling.js";
import "./stylizedMapPreview.css";
import findIslandConnections from "./findIslandConnections.js";
import IslandConnectionLayer from "./IslandConnectionLayer.jsx";
import MapGuide from "./MapGuide.jsx";
import { useDatabase } from "../Database.jsx";
import { IslandDataContext } from "../islandDataContext.js";
import { storyLanguage } from "./islandCatalog.js";

//language variable
const lang = "FR";

// Vite reads these files as text, so turn them into objects first.
const islandData = JSON.parse(islandSource);
const waterData = JSON.parse(waterSource);
const extraIslandData = JSON.parse(extraIslandSource);
const WIDTH = 1400;
const HEIGHT = 900;

// TEST SWITCH. true: every extra island looks and behaves like the clickable
// ones (same style, same label rules, clickable), to try the "all islands
// clickable" chart. Set to false for the class presentation: islands without
// a backend record then show a quieter outline and name and are not clickable.
const PREVIEW_EXTRAS_AS_CLICKABLE = true;

function detailAt(zoom) {
  return zoom <= 2 ? 0.5 : zoom <= 8 ? 0.125 : zoom <= 32 ? 0.03 : 0;
}

export default function StylizedMapPreview({
  islands = islandData,
  water = waterData,
  className = "",
  showLabels = true,
  presentationOnly = false,
}) {
  const [folioState, setFolioState] = useState("closed");
  const folioOpen = folioState !== "closed";
  const landFillId = `island-fill-${useId().replaceAll(":", "")}`;
  const exploreRef = useRef(null);
  const [exploreLeaving, setExploreLeaving] = useState(false);
  function openFolio() {
    if (exploreLeaving) return;
    setExploreLeaving(true);
    setFolioState("open");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      setExploreLeaving(false);
  }
  function closeFolio() {
    setFolioState("closing");
  }
  function finishClosing() {
    setFolioState("closed");
    requestAnimationFrame(() =>
      exploreRef.current?.focus({ preventScroll: true }),
    );
  }

  /**
   * For the database connection :)
   */

  const database = useDatabase();
  const { islands: databaseIslands, loading } = database;

  /**
   * Load island connections from the backend when the selected island changes.
   * The connections are stored in the `connections` state variable.
   * The `findIslandConnections` function is called to retrieve the connections.
   * If no island is selected, the connections are cleared.
   * If an error occurs during the fetch, it is logged to the console.
   */

  // Store the ID of the currently selected island
  const [selectedId, setSelectedId] = useState(null);
  // Level of detail for island names, set on the compass's outer ring
  // (I = principal islands ... V = every island). Starts at II.
  const [detailTier, setDetailTier] = useState(2);
  // The chart's era, turned on the compass's outer ring (eras.js).
  const [era, setEra] = useState(DEFAULT_ERA);
  // The title cartouche belongs to the overview: hidden by the first zoom,
  // drag or click, shown again once the map is back at the overview.
  const [guideDismissed, setGuideDismissed] = useState(false);

  // Store connection data returned by findIslandConnections.js
  const [connections, setConnections] = useState([]);

  // Reload connections when the selection or database data changes.
  useEffect(() => {
    let cancelled = false;

    // Clear the previous island's connections.
    setConnections([]);

    // Wait until the database is ready and an island is selected.
    if (loading || !selectedId || !Array.isArray(databaseIslands)) {
      return;
    }

    async function loadConnections() {
      try {
        const result = await findIslandConnections(
          selectedId,
          databaseIslands,
          lang,
        );

        if (!cancelled) {
          setConnections(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load connections:", error);
        }
      }
    }

    loadConnections();

    // Ignore outdated results when the selection or database data changes.
    return () => {
      cancelled = true;
    };
  }, [selectedId, databaseIslands, loading]);

  const [flightDetail, setFlightDetail] = useState(null);
  // While a click flight zooms out (back to the overview, or to a larger
  // island), the drawings and names fade out from the start of the flight
  // instead of after landing, where their fade used to pile onto the return
  // of the island names and the coastline swap (the hitch when leaving).
  const [leaving, setLeaving] = useState(null);
  const settledZoomRef = useRef(1);
  // Map-unit box [x0, y0, x1, y1] of the selected island's title, once the
  // camera has settled: the trees under it are drawn lighter so the title
  // reads clearly (IslandDecorLayer, MapOrnamentLayer).
  const [titleBox, setTitleBox] = useState(null);
  // Width / height of the SVG box, for the visible area (see `view`).
  const [svgAspect, setSvgAspect] = useState(WIDTH / HEIGHT);
  const [returnDetail, setReturnDetail] = useState(null);
  const [fadeOutline, setFadeOutline] = useState(false);
  const paperRef = useRef(null);
  const shoreRef = useRef(null);
  const landRef = useRef(null);
  const placesRef = useRef(null);
  const labelLayerRef = useRef(null);
  const waterCullingRef = useRef(null);
  function finishReturn() {
    setReturnDetail(null);
    setFadeOutline(false);
  }
  const navigation = useMapCamera({
    width: WIDTH,
    height: HEIGHT,
    hasMap: Boolean(islands.features.length),
    onSelectionChange: setSelectedId,
    onNavigationStart(targetZoom, gesture) {
      setGuideDismissed(true);
      setLeaving(gesture?.flight && (targetZoom ?? 1) < settledZoomRef.current
        ? { zoom: targetZoom ?? 1, id: gesture.id } : null);
      setFlightDetail(targetZoom == null ? null : detailAt(targetZoom));
      // Original: showAll() for every navigation, which stuttered drags when zoomed in.
      if (gesture?.nearby) waterCullingRef.current?.expand();
      else waterCullingRef.current?.showAll();
      finishReturn();
    },
    onOverviewReturn() {
      if (renderedDetail < 0.5) setReturnDetail(renderedDetail);
    },
    onClickMoveEnd() {
      setFadeOutline(true);
    },
    onCameraFrame(zoom) {
      paperRef.current?.updateZoom(zoom);
      // Engraved waterlines follow the live zoom; they are never hidden.
      shoreRef.current?.updateZoom(zoom);
      // Mainland decoration fades out as the camera nears the islands.
      landRef.current?.updateZoom(zoom);
      placesRef.current?.updateZoom(zoom);
      labelLayerRef.current?.updateCameraScale(zoom, navigation.focusZoom);
    },
  });
  const { camera, svgRef, cameraRef, phase, arrival, focusZoom } = navigation;
  // A null camera only follows a return to the overview (click on open
  // water) or the first load, so bring the cartouche back once it settles.
  useEffect(() => {
    if (!camera && phase === "visible") setGuideDismissed(false);
  }, [camera, phase]);
  // The flight has landed: the camera zoom is the target zoom again.
  useEffect(() => {
    if (phase === "visible") setLeaving(null);
  }, [camera, phase]);
  useEffect(() => {
    if (!selectedId || phase !== "visible") {
      setTitleBox(null);
      return;
    }
    // After the title's arrival animation, measure it once.
    const timer = setTimeout(() => {
      const title = svgRef.current?.querySelector(".smp-labels .smp-island-title.selected");
      const matrix = cameraRef.current?.getScreenCTM()?.inverse();
      if (!title || !matrix) return;
      // The letters' own boxes: the title's container is much wider than
      // the name itself.
      const letters = [...title.children].map(letter => letter.getBoundingClientRect()).filter(b => b.width);
      if (!letters.length) return;
      const pad = 4;
      const r = { left: Math.min(...letters.map(b => b.left)) - pad, top: Math.min(...letters.map(b => b.top)) - pad,
        right: Math.max(...letters.map(b => b.right)) + pad, bottom: Math.max(...letters.map(b => b.bottom)) + pad };
      const corners = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]
        .map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
      const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
      setTitleBox([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    }, 700);
    return () => clearTimeout(timer);
  }, [selectedId, phase, camera, svgRef, cameraRef]);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSvgAspect(Math.round(width / height * 100) / 100);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [svgRef]);
  const zoomLevel = camera?.zoom ?? 1;
  settledZoomRef.current = zoomLevel;
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paperRef.current?.updateZoom(zoomLevel);
    }
  }, [zoomLevel]);
  // This offline asset belongs to the bundled geography and its fitted projection.
  const texturedWater = islands === islandData && water === waterData;
  const detail = detailAt(zoomLevel);
  // Reuse each detail level instead of rebuilding paths while navigating.
  const geometry = useMemo(() => {
    if (!islands.features.length) return null;
    const bundled = islands === islandData && water === waterData;
    // The bundled chart uses the fixed projection that the offline assets were
    // generated with, so adding islands never moves the map.
    const project = bundled
      ? mapProjection(WIDTH, HEIGHT)
      : fitProjection(islands.features, WIDTH, HEIGHT);
    const waterGeometry = prepareBaseMapWater(
      water.features,
      islands.features,
      project,
    );
    // Without the saved coastline plan, every coast is checked live in the
    // browser, which gets slow as islands are added. Warn during development.
    if (import.meta.env.DEV && bundled && !waterGeometry.usesPlan) {
      console.warn(
        "[map] coastlinePlan.js is out of date: coastlines are being checked live. " +
          "Run `node generateCoastlinePlan.mjs` in stylizedMapPreview/ after changing the islands or water.",
      );
    }
    return {
      project,
      // The extra islands are holes in the water that are never simplified, so
      // their outlines stay at full detail too and line up at every zoom.
      extraRecords: bundled
        ? mapRecords(extraIslandData.features, project, 0)
        : [],
      // Shared coastlines follow island LOD; other water boundaries stay full detail.
      waterGeometry,
      waterBounds: waterGeometry.bounds,
      cache: new Map(),
    };
  }, [islands, water]);
  // An extra island becomes clickable as soon as the backend has a record for
  // it (matching mapID); until then it shows only its shape and a quiet name.
  const clickableExtraKey = useMemo(() => {
    if (!geometry) return "";
    if (PREVIEW_EXTRAS_AS_CLICKABLE) return geometry.extraRecords.map((record) => record.id).join("|");
    if (!Array.isArray(databaseIslands)) return "";
    const known = new Set(databaseIslands.map((island) => island.mapID).filter(Boolean));
    return geometry.extraRecords.filter((record) => known.has(record.id))
      .map((record) => record.id).join("|");
  }, [geometry, databaseIslands]);
  const extraIslands = useMemo(() => {
    const clickable = new Set(clickableExtraKey.split("|").filter(Boolean));
    const records = geometry?.extraRecords ?? [];
    return {
      clickable: records.filter((record) => clickable.has(record.id)),
      inert: records.filter((record) => !clickable.has(record.id))
        .map((record) => ({ ...record, inert: true })),
    };
  }, [geometry, clickableExtraKey]);
  // Build the finer levels of detail while the browser is idle, so the first
  // click on a small island does not stall while every coastline is
  // simplified, serialised and indexed at once.
  useEffect(() => {
    if (!geometry) return;
    const levels = [0.5, 0.125, 0.03, 0];
    const requestIdle = window.requestIdleCallback
      ? (callback) => window.requestIdleCallback(callback, { timeout: 3000 })
      : (callback) => setTimeout(callback, 300);
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    let handle = requestIdle(function warmNextLevel() {
      const tolerance = levels.shift();
      if (tolerance === undefined) return;
      const level = geometryAt(tolerance);
      warmLabelShores(labelRecordsFor(level));
      handle = requestIdle(warmNextLevel);
    });
    return () => cancelIdle(handle);
    // geometryAt only reads `geometry` and `islands`, which are covered here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry, islands, clickableExtraKey]);

  function geometryAt(tolerance) {
    if (!geometry) return null;
    if (!geometry.cache.has(tolerance)) {
      const records = mapRecords(islands.features, geometry.project, tolerance).map(
        (record) => {
          const path = geometry.waterGeometry.islandPathAt(
            record.id,
            tolerance,
          );
          return path ? { ...record, path } : record;
        },
      );
      geometry.cache.set(tolerance, {
        records,
        // Label lists per set of clickable extra islands (see labelRecordsFor).
        labelSets: new Map(),
        waterPaths: geometry.waterGeometry.pathsAt(tolerance),
      });
    }
    return geometry.cache.get(tolerance);
  }
  // Names of every island are placed together so they avoid each other. One
  // list per level and per clickable set: the label layer caches by array.
  function labelRecordsFor(level) {
    if (!level.labelSets.has(clickableExtraKey)) {
      level.labelSets.set(clickableExtraKey,
        [...level.records, ...extraIslands.clickable, ...extraIslands.inert]);
    }
    return level.labelSets.get(clickableExtraKey);
  }
  const renderedDetail =
    returnDetail !== null && !fadeOutline
      ? returnDetail
      : Math.min(detail, flightDetail ?? detail);
  const map = geometryAt(renderedDetail);
  const previousMap =
    fadeOutline && returnDetail !== null ? geometryAt(returnDetail) : null;
  // Same array while the level of detail stays, so StylizedIslandLayer can
  // skip re-rendering its paths on every settled zoom.
  const clickableIslands = useMemo(
    () => (map ? [...map.records, ...extraIslands.clickable] : []),
    [map, extraIslands],
  );

  useLayoutEffect(() => {
    if (!geometry) return;
    const culling = createWaterCulling(
      svgRef.current,
      cameraRef.current,
      geometry.waterBounds,
    );
    waterCullingRef.current = culling;
    return () => {
      culling.destroy();
      waterCullingRef.current = null;
    };
  }, [geometry, svgRef, cameraRef]);
  useLayoutEffect(() => {
    // Keep complete water layers throughout gestures and outline transitions.
    waterCullingRef.current?.setPaused(
      phase !== "visible" || returnDetail !== null,
    );
  }, [camera, phase, returnDetail, folioOpen, geometry]);

  // Every island can be selected and zoomed to, but "Explorer l'île" is only
  // offered once the island has something to read (a description or a
  // connection, in an enabled language). Original: offered for every
  // selected island, which could open a folio saying "Île non-disponible".
  const selectedRecord = Array.isArray(databaseIslands)
    ? databaseIslands.find((island) => island?.mapID === selectedId)
    : undefined;
  const selectedHasStory = !loading && Boolean(storyLanguage(selectedRecord));
  const feature =
    folioOpen &&
    (islands.features.find((f) => f.properties.projectIslandId === selectedId) ??
      (islands === islandData
        ? extraIslandData.features.find((f) => f.properties.projectIslandId === selectedId)
        : undefined));
  if (!map)
    return <div className="smp-map smp-empty">No map data available.</div>;

  const zoom = camera?.zoom ?? 1;
  // What the drawings and names follow (see `leaving`).
  const ornamentZoom = leaving ? Math.min(zoom, leaving.zoom) : zoom;
  const ornamentSelected = leaving ? leaving.id : selectedId;
  // Centre and half-size of the settled view in map units: drawings appear in
  // a wave from here (revealWave.js). The chart is fitted inside the SVG box,
  // so a wide screen shows more of it left and right (and a tall one above
  // and below). Original: always WIDTH / 2 wide.
  const fitWide = svgAspect > WIDTH / HEIGHT;
  const view = [(WIDTH / 2 - (camera?.dx ?? 0)) / zoom, (HEIGHT / 2 - (camera?.dy ?? 0)) / zoom,
    (fitWide ? HEIGHT * svgAspect : WIDTH) / 2 / zoom, (fitWide ? HEIGHT : WIDTH / svgAspect) / 2 / zoom];
  function selectIsland(id, bounds) {
    setFolioState("closed");
    navigation.focusIsland(id, bounds);
  }
  function resetCamera() {
    setFolioState("closed");
    navigation.resetCamera();
  }
  return (
    <figure
      onPointerDownCapture={(e) => {
        e.currentTarget.dataset.pointerInput = "";
      }}
      onKeyDownCapture={(e) => {
        delete e.currentTarget.dataset.pointerInput;
        if (e.key === "Escape" && folioOpen) {
          e.stopPropagation();
          closeFolio();
        }
      }}
      className={`smp-map ${folioOpen ? "smp-reading" : ""} ${presentationOnly ? "smp-map--presentation" : ""} ${className}`}
    >
      <svg
        ref={svgRef}
        onClickCapture={navigation.captureClick}
        onClick={(event) => {
          if (!event.target.closest("[data-island-id]")) resetCamera();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") resetCamera();
        }}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="group"
        aria-label="Map of the Hochelaga Archipelago"
        data-era={era}
        style={{ "--smp-land-fill": `url(#${landFillId})` }}
      >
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
        <g
          ref={cameraRef}
          className="smp-camera"
          style={navigation.cameraStyle}
        >
          {/* Woods, fields, hills and roads on the mainland, under the water. */}
          {texturedWater && <LandOrnamentLayer controllerRef={landRef} zoom={zoom} part="land" />}
          <StylizedWaterLayer paths={map.waterPaths} textured={texturedWater} />
          {/* Fixed engraved waterlines; they zoom with the map and are never hidden. */}
          {texturedWater && <WatercolorShorelines controllerRef={shoreRef} zoom={zoom} />}


          {/* Original: islands={map.records}. Extra islands with a backend record join them. */}
          <StylizedIslandLayer islands={clickableIslands} onSelect={selectIsland} />
          {/* Islands without content yet: shape and name, not clickable (Liz, Q12). */}
          <g className="smp-extra-islands" fillRule="evenodd" aria-hidden="true" pointerEvents="none">
            {extraIslands.inert.map((island) => (
              <path key={island.id} d={island.path} className="smp-land smp-land--inert"
                data-extra-island-id={island.id} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          {previousMap && <g className="smp-outline-blend" aria-hidden="true" pointerEvents="none"
            onAnimationEnd={event => { if (event.target === event.currentTarget) finishReturn(); }}>
            {/* No opaque background here: it would hide the mainland woods and
                roads for a moment and make the return to the overview flash.
                The old water and islands alone cover the coarser outlines. */}
            <StylizedWaterLayer paths={previousMap.waterPaths} textured={texturedWater} />
            {previousMap.records.map(island => <path key={island.id} d={island.path}
              fillRule="evenodd" className="smp-land" style={{ pointerEvents: 'none' }} vectorEffect="non-scaling-stroke" />)}
          </g>}
          {/* Village marks and names, above the water (and the outline blend). */}
          {texturedWater && <LandOrnamentLayer controllerRef={placesRef} zoom={zoom} part="places" />}

          {/* Original: islands={map.records}, which left out the extra islands, so
              a connection to one of them was never drawn. */}
          <IslandConnectionLayer connections={connections} islands={clickableIslands} />

          {/* Decorative woods and reeds on every island (generateIslandDecor.mjs). */}
          {texturedWater && <IslandDecorLayer zoom={ornamentZoom} view={view} era={era} titleBox={titleBox} />}

          {texturedWater &&
            <MapOrnamentLayer project={geometry.project} zoom={ornamentZoom} islands={map.records}
              features={islands.features} selectedId={ornamentSelected} view={view} era={era} titleBox={titleBox} />}

          <MapPaperLayer
            controllerRef={paperRef}
            width={WIDTH}
            height={HEIGHT}
          />

          {texturedWater && showLabels && (
            <RiverNames project={geometry.project} zoom={ornamentZoom} />
          )}
          <IslandLabelLayer
            ref={labelLayerRef}
            records={labelRecordsFor(map)}
            zoom={zoom}
            region={camera?.region}
            onRegion={navigation.focusRegion}
            onSelect={selectIsland}
            selectedId={selectedId}
            focusZoom={focusZoom}
            phase={phase}
            arrival={arrival}
            showLabels={showLabels}
            // Without the compass (not presentationOnly) every name can show, as before.
            detailTier={presentationOnly ? detailTier : 5}
          />
        </g>
      </svg>

      {presentationOnly && <MemoChartMargins detailTier={detailTier} onDetailTier={setDetailTier}
        era={era} onEra={setEra} />}
      <MapGuide dismissed={guideDismissed} />
      {((selectedId && selectedHasStory && phase === "visible" && !folioOpen) ||
        exploreLeaving) && (
        <button
          type="button"
          ref={exploreRef}
          className={"smp-explore" + (exploreLeaving ? " is-leaving" : "")}
          aria-label="Explorer l’île"
          onClick={openFolio}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setExploreLeaving(false);
          }}
        >
          {Array.from("Explorer l’île", (ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{
                "--delay":
                  Math.round(200 * Math.abs(Math.sin(i * 17.91))) + "ms",
              }}
            >
              {ch}
            </span>
          ))}
        </button>
      )}
      {feature && (
        // Share the island records the map already loaded, instead of
        // fetching them again every time the folio opens.
        <IslandDataContext.Provider value={database}>
          <IslandFolio
            feature={feature}
            islands={islands}
            water={water}
            closing={folioState === "closing"}
            onClosed={finishClosing}
            onClose={closeFolio}
          />
        </IslandDataContext.Provider>
      )}
    </figure>
  );
}
