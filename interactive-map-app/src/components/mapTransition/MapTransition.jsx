import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { cloudDefaults } from "../cloudTransition/png/cloudConfig.js";
import { createPngCloudTransition } from "../cloudTransition/png/PngCloudTransition.js";
import washUrl from "../stylizedMapPreview/textures/watercolor-wash.webp";
import paperUrl from "../stylizedMapPreview/textures/paper-grain.webp";
import { MapTransitionContext } from "./mapTransitionContext.js";
import "./mapTransition.css";

// Release the view even if remote tiles or an artwork decode never complete.
const READY_LIMIT_MS = 4800;
const stages = { enter: "covering", hold: "waiting", exit: "revealing" };

export default function MapTransition({ children }) {
  const [phase, setPhase] = useState("idle");
  const host = useRef(null);
  const cloud = useRef(null);
  const run = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const finish = useCallback((pending) => {
    if (run.current !== pending) return;
    run.current = null;
    disposeRun(pending);
    setPhase("idle");
  }, []);

  useEffect(() => {
    const overlay = createPngCloudTransition(host.current, {
      viewport: true,
      onPhaseChange(stage) {
        if (stages[stage] && run.current) setPhase(stages[stage]);
      },
    });
    cloud.current = overlay;
    return () => {
      overlay.destroy();
      cloud.current = null;
      if (run.current) disposeRun(run.current);
      run.current = null;
    };
  }, []);

  const launch = useCallback((pathname, audio) => {
    const overlay = cloud.current;
    if (run.current || !overlay) return false;

    const goingToMap = pathname === "/map";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = {
      origin: location.key,
      destination: { pathname, search: location.search },
      artwork: goingToMap ? prepareArtwork() : Promise.resolve(),
      audio,
    };
    run.current = pending;
    setPhase(goingToMap ? "opening" : "covering");

    if (audio) {
      const fadeMs = reduced ? Math.min(120, audio.fadeMs) : audio.fadeMs;
      audio.stop(fadeMs);
      pending.audioTimer = window.setTimeout(() => releaseAudio(pending), fadeMs);
    }

    function play() {
      overlay.play({
        direction: goingToMap ? 1 : -1,
        swap: () => new Promise(resolve => {
          pending.resolve = resolve;
          pending.readyTimer = window.setTimeout(resolve, READY_LIMIT_MS);
          navigate(pending.destination);
        }),
      }).catch(error => {
        if (run.current !== pending) return;
        console.error("Cloud transition failed.", error);
        if (!pending.resolve) navigate(pending.destination);
      }).finally(() => finish(pending));
    }

    if (goingToMap) {
      pending.leadTimer = window.setTimeout(play, reduced ? 160 : cloudDefaults.openingLeadMs);
    } else {
      play();
    }
    return true;
  }, [finish, location.key, location.search, navigate]);

  const start = useCallback(audio => launch("/map", audio), [launch]);
  const returnToOpening = useCallback(() => launch("/intro"), [launch]);

  const markReady = useCallback((pathname, failed = false) => {
    const pending = run.current;
    if (!pending?.resolve || pending.destination.pathname !== pathname || pending.paintRequested) return;
    pending.paintRequested = true;
    const artwork = failed ? Promise.resolve() : pending.artwork;
    artwork.then(() => {
      if (run.current !== pending) return;
      // Let the destination paint behind the fully opaque clouds before revealing it.
      pending.frame = requestAnimationFrame(() => {
        pending.frame = requestAnimationFrame(pending.resolve);
      });
    });
  }, []);

  const mapReady = useCallback(failed => markReady("/map", failed), [markReady]);
  const openingReady = useCallback(() => markReady("/intro"), [markReady]);

  useEffect(() => {
    const pending = run.current;
    if (!pending || location.key === pending.origin) return;
    const { pathname, search } = pending.destination;
    if (pending.resolve && location.pathname === pathname && location.search === search) return;
    finish(pending);
    cloud.current?.cancel();
  }, [finish, location]);

  return (
    <MapTransitionContext.Provider value={{ phase, start, mapReady, openingReady, returnToOpening }}>
      {children}
      <div ref={host} aria-hidden="true" />
    </MapTransitionContext.Provider>
  );
}

function prepareArtwork() {
  return Promise.allSettled([washUrl, paperUrl].map(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
  }));
}

function releaseAudio(pending) {
  clearTimeout(pending.audioTimer);
  pending.audio?.dispose();
  pending.audio = null;
}

function disposeRun(pending) {
  clearTimeout(pending.leadTimer);
  clearTimeout(pending.readyTimer);
  cancelAnimationFrame(pending.frame);
  pending.resolve?.();
  releaseAudio(pending);
}

