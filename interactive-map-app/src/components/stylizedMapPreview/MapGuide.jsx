import { useLayoutEffect, useRef, useState } from 'react';
import MapGuideIcon from './MapGuideIcon.jsx';
import './mapGuide.css';

export default function MapGuide({ selectionCount = 0, hidden }) {
  const [expanded, setExpanded] = useState(true);
  const [lastSelection, setLastSelection] = useState(selectionCount);
  const guideRef = useRef(null);
  const [placement, setPlacement] = useState(null);
  useLayoutEffect(() => {
    const svg = guideRef.current.ownerSVGElement;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const bounds = svg.parentElement.getBoundingClientRect();
    const { mgLeft, mgTop } = readGuideOffsets(guideRef.current);
    const point = new DOMPoint(bounds.left + mgLeft, bounds.top + mgTop)
      .matrixTransform(matrix.inverse());
    setPlacement({ x: point.x, y: point.y, scale: 1 / Math.hypot(matrix.a, matrix.b) });
  }, []);
  const openButton = useRef(null);
  const dismissButton = useRef(null);

  if (selectionCount !== lastSelection) {
    setLastSelection(selectionCount);
    setExpanded(false);
  }

  function toggleGuide(event) {
    event.stopPropagation();
    const nextButton = expanded ? openButton : dismissButton;
    setExpanded(!expanded);
    requestAnimationFrame(() => nextButton.current?.focus({ preventScroll: true }));
  }

  return (
    <g ref={guideRef} className="mg-placement" display={hidden ? "none" : undefined}
      transform={placement && `translate(${placement.x} ${placement.y}) scale(${placement.scale})`}>
      <foreignObject width="370" height="280" pointerEvents="none" visibility={placement ? undefined : "hidden"}>
        <aside className="mg-guide" aria-label="Map guide" data-expanded={expanded}>
          <div className="mg-copy" inert={!expanded}>
            <div className="mg-print">
              <h2><GuideLettering text="A Guide to the Islands" /></h2>
              <p><GuideLettering text="Select an island to begin your exploration." /></p>
              <p><GuideLettering text="The routes on the map illustrate relationships between islands." /></p>
              <p><GuideLettering text="Open the island folio to read more." /></p>
              <button ref={dismissButton} onPointerDownCapture={stopGuideEvent} onKeyDown={stopGuideEvent} onClick={toggleGuide}>Dismiss guide</button>
            </div>
          </div>
          <button className="mg-emblem" aria-label="Open map guide" inert={expanded}
            ref={openButton} onPointerDownCapture={stopGuideEvent} onKeyDown={stopGuideEvent} onClick={toggleGuide}><MapGuideIcon /></button>
        </aside>
      </foreignObject>
    </g>
  );
}


// Keep words together when a line wraps, but reveal each letter separately.
function GuideLettering({ text }) {
  let index = 0;
  const length = [...text].length;
  return <span aria-label={text} role="img">{text.split(' ').map((word, wordIndex) => {
    const letters = [...word].map(letter => {
      const style = {
        '--mg-delay': (index === 0 ? 0 : Math.round(240 * Math.abs(Math.sin(index * 17.91 + length)))) + 'ms',
      };
      index++;
      return <span key={index} className="mg-letter" style={style}>{letter}</span>;
    });
    index++;
    return <span key={wordIndex} aria-hidden="true">{wordIndex > 0 && ' '}<span className="mg-word">{letters}</span></span>;
  })}</span>;
}


function readGuideOffsets(element) {
  const style = getComputedStyle(element);
  return {
    mgLeft: parseFloat(style.getPropertyValue('--mg-left')),
    mgTop: parseFloat(style.getPropertyValue('--mg-top')),
  };
}

function stopGuideEvent(event) {
  event.stopPropagation();
}

