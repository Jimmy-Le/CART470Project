import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

import IslandPreview from "./components/IslandPreview.jsx";
import IslandComponent from "./components/IslandComponent.jsx";
import IslandList from "./components/IslandList.jsx";

//getting my connections stuff
import Canvas from "./components/connectionLines.jsx";
import IslandInformation from "./components/ComponentIslandInformation.jsx";
import ZoomButtons from "./components/ComponentZoomButtons.jsx";
import HomePage from "./pages/HomePage.jsx";
import IslandsPage from "./pages/IslandsPage.jsx";
import IslandsPageBase from "./pages/IslandsPageBase.jsx";
import Admin from "./pages/Admin.jsx";
import Opening from "./pages/Opening.jsx";
import ExperimentMap from "./components/click_experiment/ExperimentMap.jsx";
import StylizedMapPage from "./components/stylizedMapPreview/page/StylizedMapPage.jsx";

//for the disappearing components stuff

/***
 * To add a new "Page"
 * add a new route, inside the <Routes> tag
 * Template:
 * <Route path="/[PATHNAME]" element={<[PAGECOMPONENT] />} />
 *
 * In App.jsx, add the new path to the navigation bar if you wish.
 */

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/real-map" element={<StylizedMapPage />} />
        <Route
          path="/credits/edit"
          element={
            <iframe
              title="Credits editor"
              src={import.meta.env.BASE_URL + "credits/editor.html"}
              style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                border: 0,
              }}
            />
          }
        />
        <Route
          path="/credits"
          element={
            <iframe
              title="Hochelaga Archipelago credits"
              src={import.meta.env.BASE_URL + "credits/index.html"}
              style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                border: 0,
              }}
            />
          }
        />
        <Route path="/intro" element={<Opening />} />
        <Route path="/" element={<Opening />} />
        <Route path="/islands" element={<IslandsPageBase />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/Lines" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
