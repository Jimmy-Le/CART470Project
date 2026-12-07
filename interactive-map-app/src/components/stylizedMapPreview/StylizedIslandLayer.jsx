/**
 * Renders interactive islands using SVG paths.
 * Handles island selection and interaction events.
 *
 * Island geometries are prepared before rendering,
 * and visual styles are defined in stylizedMapPreview.css.
 */

import { useLayoutEffect, useMemo, useRef } from 'react';

export default function StylizedIslandLayer({ islands, onSelect }) {
  // The paths are rebuilt only when the island list changes (a new level of
  // detail), not on every settled zoom. onSelect is a new function on every
  // map render, so it is read from a ref at click time.
  // Original: the list was rebuilt on every render and called onSelect directly.
  const selectRef = useRef(onSelect);
  useLayoutEffect(() => { selectRef.current = onSelect; });
  return useMemo(() => {
    const select = (...args) => selectRef.current(...args);
    // Give each island its own path and ID so we can match it to backend data later.
    return (
      <g className="smp-islands" fillRule="evenodd">
        {islands.map(island => (
          <path
            key={island.id}
            role="button"
            tabIndex={0}
            aria-label={island.name}
            onClick={event => select(island.id, event.currentTarget.getBBox())}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select(island.id, event.currentTarget.getBBox());
              }
            }}
            data-island-id={island.id}
            className="smp-land"
            d={island.path}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    );
  }, [islands]);
}
