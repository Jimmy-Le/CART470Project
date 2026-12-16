import { Component, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import StylizedMapPreview from "../StylizedMapPreview.jsx";
import { useMapTransition } from "../../mapTransition/mapTransitionContext.js";
import { getIntroLanguage } from "../../opening/introLanguage.js";
import { useRootMark } from "../../../rootMark.js";

// Set false to show the page title and footer around the map.
const PRESENTATION_ONLY = true;

export default function StylizedMapPage() {
  const { phase, mapReady } = useMapTransition();
  const locked = phase !== "idle";
  const page = useRef(null);
  const arrivedUnderCover = useRef(false);
  // #root fills the screen (stylizedMapPreview.css, #root.has-smp-presentation).
  useRootMark(PRESENTATION_ONLY ? 'has-smp-presentation' : null);

  useLayoutEffect(() => {
    if (locked) {
      arrivedUnderCover.current = true;
      if (page.current?.querySelector('.smp-camera, .smp-empty')) mapReady();
    } else if (arrivedUnderCover.current) {
      arrivedUnderCover.current = false;
      page.current?.focus({ preventScroll: true });
    }
  }, [locked, mapReady]);

  return <main ref={page} tabIndex={-1} inert={locked} data-map-transition={locked ? phase : undefined}
    className={`smp-page ${PRESENTATION_ONLY ? 'smp-page--presentation' : ''}`}>
    {!PRESENTATION_ONLY && <header className="smp-page-header">
      <div><p className="smp-subtitle">Hochelaga Archipelago</p>
        <h1>An atlas of islands</h1>
        <p>Land, water, and the shapes of a shared landscape.</p></div>
      <Link to="/">Back to the main map</Link>
    </header>}
    <MapLoadBoundary onError={() => mapReady(true)}>
      <StylizedMapPreview presentationOnly={PRESENTATION_ONLY} />
    </MapLoadBoundary>
    {!PRESENTATION_ONLY && <footer className="smp-page-footer">
      <p>Visual study using local geographic outlines. Small islands remain at their true relative scale. Some source matches are provisional.</p>
      <p>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL. Island references: supplied official toponym records.</p>
    </footer>}
  </main>;
}

class MapLoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const french = getIntroLanguage() === 'fr';
    return <div className="map-transition-error" role="alert">
      <p>{french ? 'La carte n’a pas pu s’ouvrir.' : 'The map could not open.'}</p>
      <Link to="/intro">{french ? 'Retour à l’introduction' : 'Return to the introduction'}</Link>
    </div>;
  }
}
