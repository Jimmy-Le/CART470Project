/**
 * Renders interactive islands using SVG paths.
 * Handles island selection and interaction events.
 *
 * Island geometries are prepared before rendering,
 * and visual styles are defined in stylizedMapPreview.css.
 */

import { useLayoutEffect, useMemo, useRef } from 'react';
import { coastPieces } from './coastStrokes.js';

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
    // Each island is a group carrying the .smp-land styles (fill, coast pen,
    // hover, focus, transitions), which its two parts inherit: the land
    // (fill only) and the coast, cut into short pieces (coastStrokes.js).
    // Original (before Dec 15): one <path className="smp-land"> per island,
    // with the same attributes, drawing both. getBBox() of the group is the
    // land's box, as before.
    return (
      <g className="smp-islands" fillRule="evenodd">
        {islands.map(island => (
          <g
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
          >
            <path className="smp-region-hover-outline" d={island.path} vectorEffect="non-scaling-stroke" aria-hidden="true" />
            <path className="smp-land-shape" d={island.path} />
            <g className="smp-coast">
              {coastPieces(island).map((piece, i) => (
                <path key={i} d={piece} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          </g>
        ))}
      </g>
    );
  }, [islands]);
}
