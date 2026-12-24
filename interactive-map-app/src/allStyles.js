// Every stylesheet of the site, in the order the pages used to bring them in
// (Dec 15). The pages now load their code only when needed (main.jsx), but
// their styles stay together in the main stylesheet, in the same order, so
// the cascade, and so every page's look, is exactly what it was.
import "./index.css";
import "./App.css";
import "./presentation-theme.css";
import "leaflet/dist/leaflet.css";
import "./components/water/placement/placement.css";
import "./components/water/CoastShape.css";
import "./components/water/WaterMap.css";
import "./components/admin/admin.css";
// maplibre-gl.css: only for the old MapLibre intro, archived Dec 17 (archive/intro-maplibre).
import "./components/opening/Opening.css";
import "./components/credits/credits.css";
import "./components/click_experiment/ExperimentMap.css";
import "./components/stylizedMapPreview/riverNames.css";
import "./components/stylizedMapPreview/mapOrnaments.css";
import "./components/stylizedMapPreview/chartMarginalia.css";
import "./components/stylizedMapPreview/islandFolio.css";
import "./components/stylizedMapPreview/stylizedMapPreview.css";
import "./components/stylizedMapPreview/islandConnectionLayer.css";
import "./components/stylizedMapPreview/mapGuide.css";
import "./components/cloudTransition/png/pngCloudTransition.css";
import "./components/mapTransition/mapTransition.css";
