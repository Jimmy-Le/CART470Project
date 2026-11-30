/**
 * Renders additional watercolor effects around interactive islands.
 * Enhances the shorelines with soft, pale blooms and color transitions.
 *
 * Improves the visual distinction between interactive islands
 * and surrounding background geography.
 *
 * This is a decorative layer that does not modify island geometry.
 */

import { useId, useLayoutEffect, useRef } from 'react';
import { intersects, visibleWorldRect } from './mapCulling.js';

// A small screen-space accent complements the irregular baked wash. Repaired
// water paths clip every band; the unchanged island fill covers its inner half.
// No blur/filter, geometry displacement, pointer targets or React frame state.
export default function WatercolorShorelines({ islands, waterPaths,
  controllerRef, paused, cameraSnapshot }) {
  const prefix = `shore-${useId().replaceAll(':', '')}`;
  const layerRef = useRef(null);
  useLayoutEffect(() => {
    // Child layout effects run before the parent's refs are attached.
    const svg = layerRef.current.ownerSVGElement;
    const camera = layerRef.current.closest('.smp-camera');
    const groups = [...layerRef.current.children];
    const bounds = groups.map(group => {
      // A previously culled group has an empty bounding box while hidden.
      group.style.display = '';
      const box = group.getBBox();
      return { minX: box.x, minY: box.y, maxX: box.x + box.width, maxY: box.y + box.height };
    });
    let suspended = false;
    function showAll() { groups.forEach(group => { group.style.display = ''; }); }
    function update() {
      if (suspended || svg.classList.contains('smp-zooming')) { showAll(); return; }
      const rectangle = visibleWorldRect(svg, camera);
      groups.forEach((group, i) => { group.style.display = intersects(bounds[i], rectangle) ? '' : 'none'; });
    }
    function transition(event) {
      if ((event.target !== camera && event.target !== svg) || event.propertyName !== 'transform') return;
      if (event.type === 'transitionrun') showAll(); else update();
    }
    const controller = { showAll, setPaused(value) { suspended = value; update(); } };
    controllerRef.current = controller;
    const observer = new ResizeObserver(update);
    observer.observe(svg);
    observer.observe(svg.parentElement);
    for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.addEventListener(type, transition);
    window.addEventListener('scroll', update, true);
    update();
    return () => {
      observer.disconnect();
      for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) svg.removeEventListener(type, transition);
      window.removeEventListener('scroll', update, true);
      controllerRef.current = null;
    };
  }, [islands, waterPaths, controllerRef]);
  useLayoutEffect(() => { controllerRef.current?.setPaused(paused); },
    [paused, cameraSnapshot, islands, waterPaths, controllerRef]);

  // Smaller screen bands in overview protect narrow rivers. The committed
  // camera snapshot is already available; no frame subscription is added.
  const zoom = cameraSnapshot?.zoom ?? 1;
  const scale = .65 + .35 * Math.min(1, Math.max(0, Math.log2(zoom) / 3));
  return <g className="smp-shorelines" aria-hidden="true" pointerEvents="none"
    style={{ '--smp-shore-scale': scale }}>
    <defs>
      <clipPath id={`${prefix}-water`} clipPathUnits="userSpaceOnUse">
        {waterPaths.map((path, i) => <path key={i} d={path} clipRule="evenodd" />)}
      </clipPath>
      {islands.map(island => <path id={`${prefix}-${island.id}`} key={island.id} d={island.path}
        vectorEffect="non-scaling-stroke" />)}
    </defs>
    <g clipPath={`url(#${prefix}-water)`}>
      <g ref={layerRef} fill="none" strokeLinejoin="round" strokeLinecap="round">
        {islands.map(island => <g key={island.id} data-shore-island={island.id}>
          {['diffuse', 'outer', 'wash', 'bloom', 'chalk'].map(band =>
            <use key={band} href={`#${prefix}-${island.id}`} className={`smp-shore-${band}`} vectorEffect="non-scaling-stroke" />)}
        </g>)}
      </g>
    </g>
  </g>;
}
