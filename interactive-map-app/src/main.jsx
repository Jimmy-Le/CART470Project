import { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./allStyles.js";
import MapTransition from "./components/mapTransition/MapTransition.jsx";

//for the disappearing components stuff

/***
 * To add a new "Page"
 * add a new route, inside the <Routes> tag
 * Template:
 * <Route path="/[PATHNAME]" element={<[PAGECOMPONENT] />} />
 * with the page made by page() below, so it loads only when needed.
 *
 * In App.jsx, add the new path to the navigation bar if you wish.
 */

// Each page loads its own code (Dec 15, performance). Before, every page
// carried all of them: the opening downloaded and parsed the map's 6.5 MB of
// coastlines, three.js (credits) and the admin page before showing anything.
// Once a page is up and the browser is idle, the pages a visitor goes to next
// are fetched in the background, so moving on is as quick as before.
// Original: plain imports of every page here.
const loaded = new Set();
function page(load, next = () => []) {
  let Loaded = null;
  let request = null;
  const preload = () => (request ??= load().then(module => (Loaded = module.default)));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded })));
  function Page(props) {
    // Chosen once per visit of the page, so it is never mounted twice.
    const [Component] = useState(() => Loaded ?? Lazy);
    // Runs once the page itself is on screen (not while it is loading).
    useEffect(() => preloadLater(next()), []);
    return <Component {...props} />;
  }
  Page.preload = preload;
  return Page;
}

// Soon after a page is up, when the browser has a moment (or after 1.5 s at
// the latest: the opening's animation keeps it busy), fetch the next pages
// one after the other (each only once). Fetching them costs the page little:
// the map's data is only parsed when the map is shown.
let preloadTimer = 0;
function preloadLater(pages) {
  clearTimeout(preloadTimer);
  preloadTimer = setTimeout(() => {
    const idle = window.requestIdleCallback
      ? callback => window.requestIdleCallback(callback, { timeout: 1500 })
      : callback => setTimeout(callback, 200);
    const step = ([first, ...rest]) => {
      if (!first) return;
      if (loaded.has(first)) return step(rest);
      loaded.add(first);
      idle(() => first.preload().catch(() => {}).finally(() => step(rest)));
    };
    step(pages);
  }, 1200);
}

const StylizedMapPage = page(() => import("./components/stylizedMapPreview/page/StylizedMapPage.jsx"), () => [Credits, Opening]);
const Credits = page(() => import("./pages/Credits.jsx"), () => [StylizedMapPage, Opening]);
// The intro (Dec 17): IntroFlight, a 3D flight over the chart
// (src/components/introFlight2, made with GPT-6.3 Astra). The MapLibre intro
// before it is in archive/intro-maplibre (its README says how to restore it).
const Opening = page(() => import("./pages/Opening.flight2.jsx"), () => [StylizedMapPage, Credits]);
const IslandsPageBase = page(() => import("./pages/IslandsPageBase.jsx"));
const Admin = page(() => import("./pages/Admin.jsx"));
const HomePage = page(() => import("./pages/HomePage.jsx"));

// The page asked for is shown once its code is in, as before when all the code
// came at once. Rendering earlier would start the cloud transition's large
// pictures downloading alongside the page's code and slow it down.
const firstPages = {
  "/real-map": StylizedMapPage, "/map": StylizedMapPage, "/credits": Credits, "/intro": Opening, "/": Opening,
  "/islands": IslandsPageBase, "/admin": Admin, "/lines": HomePage,
};
const firstPage = firstPages[location.pathname.replace(/\/+$/, "").toLowerCase() || "/"];

const render = () => createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <MapTransition>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/map" element={<StylizedMapPage />} />
            <Route path="/real-map" element={<StylizedMapPage />} />
            {/* The credits are edited on the admin page now (Credits tab, Dec 8). */}
            <Route path="/credits/edit" element={<Navigate to="/admin" replace />} />
            {/* The credits voyage on the map itself (Dec 8). Before: an iframe of
                public/credits/index.html, kept in public/archive/. */}
            <Route path="/credits" element={<Credits />} />
            <Route path="/intro" element={<Opening />} />
            <Route path="/" element={<Opening />} />
            <Route path="/islands" element={<IslandsPageBase />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/Lines" element={<HomePage />} />
          </Routes>
        </Suspense>
      </MapTransition>
    </BrowserRouter>
  </StrictMode>,
);

if (firstPage) firstPage.preload().then(render, render);
else render();
