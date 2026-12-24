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
  useCallback,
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
import MapOrnamentLayer, { ornamentObstacles } from "./MapOrnamentLayer.jsx";
// Landmark drawings and names that island names keep clear of, built once
// per projection (the same list each render, so the labels' memo holds).
const obstacleCache = new WeakMap();
// A count in Roman numerals, as on the dial (I to V) and the plates (Pl. I).
function toRoman(n) {
  let out = "";
  for (const [value, letters] of [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) {
    while (n >= value) { out += letters; n -= value; }
  }
  return out;
}
const NO_OBSTACLES = [];
function obstaclesFor(project) {
  if (!obstacleCache.has(project)) obstacleCache.set(project, ornamentObstacles(project));
  return obstacleCache.get(project);
}
import IslandDecorLayer from "./IslandDecorLayer.jsx";
import { DEFAULT_ERA, ERAS } from "./eras.js";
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
import { linksOf } from "./folioContent.js";
import { islandName, localizedRecords } from "./islandNames.js";
import IslandLinksCard from "./IslandLinksCard.jsx";
import { play } from "../siteSound.js";

//language variable
const lang = "FR";

// Vite reads these files as text, so turn them into objects first.
// Parsed on first use, when the map first renders, not when this file loads:
// the other pages fetch the map's code ahead of time (main.jsx), and parsing
// 6.5 MB there would stall them for nothing (Dec 15). Parsed once, so the
// objects are the same on every render, as before.
// Original: three JSON.parse calls here, at load.
let bundledData = null;
function bundledMapData() {
  return bundledData ??= {
    islands: JSON.parse(islandSource),
    water: JSON.parse(waterSource),
    extra: JSON.parse(extraIslandSource),
  };
}
const WIDTH = 1400;
const HEIGHT = 900;

// TEST SWITCH. true: every extra island looks and behaves like the clickable
// ones (same style, same label rules, clickable), to try the "all islands
// clickable" chart. Set to false for the class presentation: islands without
// a backend record then show a quieter outline and name and are not clickable.
const PREVIEW_EXTRAS_AS_CLICKABLE = true;

// Temporary visual check: set false to restore all island names and lines.
const SHOW_ONLY_MAJOR_ISLAND_NAMES = false;

// How far the drawn coast may be from the real one, in map units, at a zoom.
// Fine from the overview on (Dec 22), so zooming in never swaps the coastline
// under the eye: a wheel zoom keeps the level it started with, and the coarse
// one, right at zoom 1, was 2 to 4 px off by the time the zoom stopped and the
// finer coast took its place. The coarse levels saved little (9,500 points at
// 0.5, 8,700 at 0.125, 13,200 at 0.03).
// Original: labelDetailAt below, for the drawing too.
function detailAt(zoom) {
  return zoom <= 32 ? 0.03 : 0;
}
// The names keep the levels they were placed with, so none of them moves.
function labelDetailAt(zoom) {
  return zoom <= 2 ? 0.5 : zoom <= 8 ? 0.125 : zoom <= 32 ? 0.03 : 0;
}

export default function StylizedMapPreview({
  islands: islandsProp,
  water: waterProp,
  className = "",
  showLabels = true,
  presentationOnly = false,
}) {
  const { islands: islandData, water: waterData, extra: extraIslandData } = bundledMapData();
  const islands = islandsProp ?? islandData;
  const water = waterProp ?? waterData;
  const [folioState, setFolioState] = useState("closed");
  const folioOpen = folioState !== "closed";
  // Paper sounds as the folio opens and goes (Dec 22).
  useEffect(() => {
    if (folioState === "open") play("page", { pan: 0.35 });
    else if (folioState === "closing") play("slide", { pan: 0.35 });
  }, [folioState]);
  const landFillId = `island-fill-${useId().replaceAll(":", "")}`;
  // The folio opens by itself when the camera arrives at an island that has
  // something to read (see the effect after selectedHasStory), and again
  // when the selected island is clicked. Original: an "Explorer l'île"
  // ribbon opened it.
  const linksButtonRef = useRef(null);
  function closeFolio() {
    setFolioState("closing");
  }
  function finishClosing() {
    setFolioState("closed");
    requestAnimationFrame(() =>
      linksButtonRef.current?.focus({ preventScroll: true }),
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
  // Every island is named on the map (level V). Dec 15 (Liz): the compass's
  // ring of numerals I-V became the island search (ChartMarginalia.jsx).
  // Original: a detailTier state, set on that ring, kept in sessionStorage
  // ("atlas-tier"), starting at II.
  const detailTier = 5;
  // The era, kept for this visit (sessionStorage, Dec 15), so the map is the
  // same when it unfolds again from the credits page; a new visit still
  // opens on today. Original: useState(DEFAULT_ERA).
  // The chart's era, turned on the compass's outer ring (eras.js).
  const [era, setEraState] = useState(() => {
    try { return ERAS.some((entry) => entry.id === sessionStorage.getItem("atlas-era")) ? sessionStorage.getItem("atlas-era") : DEFAULT_ERA; }
    catch { return DEFAULT_ERA; }
  });
  const setEra = useCallback((next) => {
    setEraState(next);
    try { sessionStorage.setItem("atlas-era", next); } catch { /* storage unavailable */ }
  }, []);
  // The title cartouche belongs to the overview: hidden by the first zoom,
  // drag or click, shown again once the map is back at the overview.
  const [guideDismissed, setGuideDismissed] = useState(false);

  // Store connection data returned by findIslandConnections.js
  const [connections, setConnections] = useState([]);
  // The interface language ("FR" or "EN"): switched by the cartouche on the
  // dial (ChartMarginalia.jsx) or the folio's FR / EN buttons, and kept in
  // this browser. The map's words, the folio, the Liens card and the
  // connections drawn all follow it.
  // Before Dec 7: linkLang, the folio's language, for the connections only.
  // Original: always lang ("FR").
  const [uiLang, setUiLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem("atlas-lang");
      if (saved === "FR" || saved === "EN") return saved;
    } catch { /* storage unavailable */ }
    return lang === "EN" ? "EN" : "FR";
  });
  const setUiLang = useCallback((code) => {
    setUiLangState(code);
    try { window.localStorage.setItem("atlas-lang", code); } catch { /* storage unavailable */ }
  }, []);
  // Liens view: the camera shows the selected island with its linked
  // islands, and a card lists the links. activeID: the highlighted link.
  const [linksView, setLinksView] = useState({ open: false, activeID: null });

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
          uiLang,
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
  }, [selectedId, databaseIslands, loading, uiLang]);
  // Choosing another island (or none) leaves the Liens view.
  useEffect(() => {
    setLinksView({ open: false, activeID: null });
  }, [selectedId]);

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
      // Original: renderedDetail < 0.5, the overview's level then.
      if (renderedDetail < detailAt(1)) setReturnDetail(renderedDetail);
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
  // The compass's Crédits link asks for the opening view before the map
  // folds into the credits page's boat (ChartMarginalia.jsx, Dec 8).
  const homeRef = useRef(null);
  useEffect(() => {
    homeRef.current = () => {
      setFolioState("closed");
      setLinksView({ open: false, activeID: null });
      navigation.resetCamera();
    };
  });
  useEffect(() => {
    const home = () => homeRef.current?.();
    window.addEventListener("smp:home", home);
    return () => window.removeEventListener("smp:home", home);
  }, []);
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
    // The bundled data is parsed once, so it never changes (bundledMapData).
  }, [islands, water, islandData, waterData, extraIslandData]);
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
    // Original: [0.5, 0.125, 0.03, 0] (0.03 is the one drawn first now).
    const levels = [0.03, 0.5, 0.125, 0];
    const requestIdle = window.requestIdleCallback
      ? (callback) => window.requestIdleCallback(callback, { timeout: 3000 })
      : (callback) => setTimeout(callback, 300);
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    let handle = requestIdle(function warmNextLevel() {
      const tolerance = levels.shift();
      if (tolerance === undefined) return;
      const level = geometryAt(tolerance);
      // The names in the interface language are their own list (Dec 18).
      warmLabelShores(localizedRecords(labelRecordsFor(level), uiLang));
      handle = requestIdle(warmNextLevel);
    });
    return () => cancelIdle(handle);
    // geometryAt only reads `geometry` and `islands`, which are covered here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry, islands, clickableExtraKey, uiLang]);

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
        // Written when first drawn: the names' levels never need them.
        // Original: waterPaths: geometry.waterGeometry.pathsAt(tolerance).
        get waterPaths() {
          return (this.water ??= geometry.waterGeometry.pathsAt(tolerance));
        },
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
  // Which islands' shapes the names are placed around (labelDetailAt).
  // Original: the drawn level, `map`.
  const labelMap = geometryAt(labelDetailAt(zoomLevel));
  const previousMap =
    fadeOutline && returnDetail !== null ? geometryAt(returnDetail) : null;
  // Same array while the level of detail stays, so StylizedIslandLayer can
  // skip re-rendering its paths on every settled zoom.
  const clickableIslands = useMemo(
    () => (map ? [...map.records, ...extraIslands.clickable] : []),
    [map, extraIslands],
  );
  // Islands the compass search can find (ChartMarginalia.jsx, SearchRing):
  // every clickable island, by id and name. The same list for every level
  // of detail, so the compass is not re-rendered when the detail changes.
  const searchKey = clickableIslands.map((record) => record.id).join("|");
  // Names in the interface language; the other language's name is kept as
  // alt, so "Perrot" and "Île Perrot" both find it in either (Dec 18).
  // Original: the French map name only.
  const searchIslands = useMemo(
    () => clickableIslands.map((record) => {
      const name = islandName(record.name, uiLang);
      const alt = islandName(record.name, uiLang === "EN" ? "FR" : "EN");
      return { id: record.id, name, alt: alt === name ? "" : alt };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchKey, uiLang],
  );
  // Chosen in the search: fly to the island, as when it is clicked. Stable,
  // so the memoised compass keeps it (the latest map state is read at call time).
  const searchRef = useRef(null);
  const searchIsland = useCallback((id) => searchRef.current?.(id), []);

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
  // Open the folio once per arrival at an island with a story.
  const autoOpenedRef = useRef(null);
  useEffect(() => {
    if (!selectedId) {
      autoOpenedRef.current = null;
      return;
    }
    if (phase !== "visible" || !selectedHasStory || autoOpenedRef.current === selectedId) return;
    autoOpenedRef.current = selectedId;
    setFolioState("open");
  }, [selectedId, phase, selectedHasStory]);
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
  // What island names move away from (IslandLabelLayer): the landmarks and
  // their names, drawn only with the textured map.
  const labelObstacles = texturedWater ? obstaclesFor(geometry.project) : NO_OBSTACLES;
  // Centre and half-size of the settled view in map units: drawings appear in
  // a wave from here (revealWave.js). The chart is fitted inside the SVG box,
  // so a wide screen shows more of it left and right (and a tall one above
  // and below). Original: always WIDTH / 2 wide.
  const fitWide = svgAspect > WIDTH / HEIGHT;
  const view = [(WIDTH / 2 - (camera?.dx ?? 0)) / zoom, (HEIGHT / 2 - (camera?.dy ?? 0)) / zoom,
    (fitWide ? HEIGHT * svgAspect : WIDTH) / 2 / zoom, (fitWide ? HEIGHT : WIDTH / svgAspect) / 2 / zoom];
  function selectIsland(id, bounds) {
    // Clicking the island that is already selected opens its folio again.
    if (id === selectedId) {
      if (selectedHasStory && !folioOpen) {
        setLinksView({ open: false, activeID: null });
        setFolioState("open");
      }
      return;
    }
    setFolioState("closed");
    navigation.focusIsland(id, bounds);
  }
  function resetCamera() {
    setFolioState("closed");
    setLinksView({ open: false, activeID: null });
    navigation.resetCamera();
  }

  // ---- Liens view ----
  const islandRecords = map ? [...map.records, ...extraIslands.clickable, ...extraIslands.inert] : [];
  const recordFor = (id) => islandRecords.find((record) => record.id === id);
  const selectedLinks = linksOf(selectedRecord, uiLang, databaseIslands);
  // Links whose line can be drawn: the target island is on this map.
  const drawableLinks = selectedLinks.filter((link) => link.onMap && recordFor(link.targetMapID));
  // Map-unit box around some islands, in the {x, y, width, height} form
  // the camera takes.
  function boxAround(ids) {
    const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const id of ids) {
      const bounds = recordFor(id)?.bounds;
      if (!bounds) continue;
      box.left = Math.min(box.left, bounds.left);
      box.top = Math.min(box.top, bounds.top);
      box.right = Math.max(box.right, bounds.right);
      box.bottom = Math.max(box.bottom, bounds.bottom);
    }
    return { x: box.left, y: box.top, width: box.right - box.left, height: box.bottom - box.top };
  }
  // Show the island with all its linked islands, and optionally highlight one.
  searchRef.current = (id) => {
    const box = boxAround([id]);
    if (Number.isFinite(box.width) && box.width > 0) selectIsland(id, box);
  };
  function showLinks(activeID = null) {
    if (!selectedId || !drawableLinks.length) return;
    if (folioOpen) closeFolio();
    setLinksView({ open: true, activeID });
    const box = boxAround([selectedId, ...drawableLinks.map((link) => link.targetMapID)]);
    // Leave room for the card on the left: frame a slightly wider area.
    navigation.frameSelection(selectedId, { ...box, x: box.x - box.width * .18, width: box.width * 1.18 }, .78);
  }
  // Back to the island, with its folio open again.
  function closeLinks() {
    setLinksView({ open: false, activeID: null });
    navigation.frameSelection(selectedId, boxAround([selectedId]));
    if (selectedHasStory) setFolioState("open");
  }
  function visitLinked(link) {
    const box = boxAround([link.targetMapID]);
    setLinksView({ open: false, activeID: null });
    navigation.focusIsland(link.targetMapID, box);
  }
  return (
    <figure
      onPointerDownCapture={(e) => {
        e.currentTarget.dataset.pointerInput = "";
      }}
      onKeyDownCapture={(e) => {
        delete e.currentTarget.dataset.pointerInput;
        // Esc in a photograph seen large closes only that (PhotoStack.jsx).
        if (e.key === "Escape" && folioOpen && !e.target.closest?.("[data-photo-viewer]")) {
          e.stopPropagation();
          closeFolio();
        }
      }}
      // smp-moving: the camera is leaving or flying to an island; the island
      // woods fade out for it (mapOrnaments.css), as redrawing ~1,600 trees
      // every frame made switching islands stutter (Dec 7).
      data-major-names-only={SHOW_ONLY_MAJOR_ISLAND_NAMES || undefined}
      className={`smp-map ${phase === "sinking" || phase === "hidden" ? "smp-moving" : ""} ${folioOpen ? "smp-reading" : ""} ${linksView.open ? "smp-linking" : ""} ${presentationOnly ? "smp-map--presentation" : ""} ${className}`}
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
          <StylizedIslandLayer islands={localizedRecords(clickableIslands, uiLang)} onSelect={selectIsland} />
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
                The old islands alone cover the coarser outlines.
                Dec 15: no second water layer here any more. Its clip (a mask)
                was new at every landing, and on some graphics cards its first
                frames came out black: the whole water flashed black on the
                return to the overview (also before the performance changes).
                Without it the landing looks the same.
                Original: <StylizedWaterLayer paths={previousMap.waterPaths}
                textured={texturedWater} /> before the islands. */}
            {previousMap.records.map(island => <path key={island.id} d={island.path}
              fillRule="evenodd" className="smp-land" style={{ pointerEvents: 'none' }} vectorEffect="non-scaling-stroke" />)}
          </g>}
          {/* Village marks and names, above the water (and the outline blend). */}
          {texturedWater && <LandOrnamentLayer controllerRef={placesRef} zoom={zoom} part="places" />}

          {/* Liens view: a pale wash over the map under the lines, so the lines
              and the linked islands' names (drawn above) stand out. */}
          {linksView.open && (
            <rect className="smp-links-wash" x={-WIDTH * 4} y={-HEIGHT * 4}
              width={WIDTH * 9} height={HEIGHT * 9} pointerEvents="none" />
          )}
          {/* Original: islands={map.records}, which left out the extra islands, so
              a connection to one of them was never drawn. */}
          {/* Drawn in the Liens view only: while an island is previewed, the
              "Voir les liens" ribbon leads to them. Original: always drawn. */}
          {linksView.open && (
          <IslandConnectionLayer connections={connections} islands={clickableIslands}
            activeConnectionID={linksView.activeID}
            onSelect={(id) => setLinksView({ open: true, activeID: id })} />
          )}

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
            // Names in the interface language (Dec 18). Original: the French
            // map names in both languages.
            records={localizedRecords(labelRecordsFor(labelMap), uiLang)}
            waterGeometry={geometry.waterGeometry}
            getOutlineRecords={() => labelRecordsFor(geometryAt(0))}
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
            detailTier={detailTier}
            // In the Liens view, the linked islands are named whatever the level.
            alwaysShow={linksView.open ? drawableLinks.map((link) => link.targetMapID).join("|") : ""}
            // ...and only they (with the island itself) are named there.
            // Original: every other name stayed too.
            lang={uiLang}
            onlyShow={linksView.open ? [selectedId, ...drawableLinks.map((link) => link.targetMapID)].join("|") : ""}
            // Names move off the landmarks showing in this era (or, with no
            // free spot, get a wider halo). Original: no such props.
            obstacles={labelObstacles}
            era={era}
            // Names of islands partly in view follow the view. Original: no view.
            view={view}
          />
        </g>
      </svg>

      {presentationOnly && <MemoChartMargins searchIslands={searchIslands} onSearchIsland={searchIsland}
        era={era} onEra={setEra} lang={uiLang} onLang={setUiLang} />}
      <MapGuide dismissed={guideDismissed} lang={uiLang} />
      {/* One ribbon under the map, in the style of the original "Explorer l'île"
          ribbon: show this island's links. With the folio open it sits in the
          middle of the map's visible part. (The folio now opens by itself.) */}
      {selectedId && phase === "visible" && !linksView.open && drawableLinks.length > 0 && (
        <button
          type="button"
          ref={linksButtonRef}
          className="smp-explore smp-links-ribbon"
          aria-label={(uiLang === "EN" ? "Show links" : "Voir les liens") + ` (${drawableLinks.length})`}
          onClick={() => showLinks()}
        >
          {/* The count in Roman numerals, set a little smaller (smp-ribbon-count).
              Original: the count in Arabic figures. */}
          {(() => {
            const words = (uiLang === "EN" ? "Show links" : "Voir les liens") + " · ";
            return Array.from(words + toRoman(drawableLinks.length), (ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={i >= words.length ? "smp-ribbon-count" : undefined}
                style={{ "--delay": Math.round(200 * Math.abs(Math.sin(i * 17.91))) + "ms" }}
              >
                {ch}
              </span>
            ));
          })()}
        </button>
      )}
      {linksView.open && phase === "visible" && selectedRecord && (
        <IslandLinksCard
          islandName={islandName(recordFor(selectedId)?.name, uiLang)}
          links={selectedLinks}
          lang={uiLang}
          activeID={linksView.activeID}
          onActivate={(id) => setLinksView({ open: true, activeID: id })}
          onVisit={visitLinked}
          onBack={closeLinks}
        />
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
            onLanguageChange={setUiLang}
            uiLang={uiLang}
            onShowLinks={showLinks}
          />
        </IslandDataContext.Provider>
      )}
    </figure>
  );
}
