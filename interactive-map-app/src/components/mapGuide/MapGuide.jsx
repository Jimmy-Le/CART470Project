import { useRef, useState } from 'react';
import MapGuideIcon from './MapGuideIcon';
import './mapGuide.css';

export default function MapGuide({ selectionCount = 0 }) {
  const [expanded, setExpanded] = useState(true);
  const [lastSelection, setLastSelection] = useState(selectionCount);
  const openButton = useRef(null);
  const dismissButton = useRef(null);

  if (selectionCount !== lastSelection) {
    setLastSelection(selectionCount);
    setExpanded(false);
  }

  function toggleGuide() {
    const nextButton = expanded ? openButton : dismissButton;
    setExpanded(!expanded);
    requestAnimationFrame(() => nextButton.current?.focus({ preventScroll: true }));
  }

  return (
    <aside className="mg-guide" aria-label="Map guide" data-expanded={expanded}>
      <div className="mg-copy" inert={!expanded}>
        <div className="mg-print">
          <h2><GuideLettering text="A Guide to the Islands" /></h2>
          <p><GuideLettering text="Select an island to begin your exploration." /></p>
          <p><GuideLettering text="Select a connection to discover its meaning." /></p>
          <p><GuideLettering text="Open the island folio to read more." /></p>
          <button ref={dismissButton} onClick={toggleGuide}>Dismiss guide</button>
        </div>
      </div>
      <button className="mg-emblem" aria-label="Open map guide" inert={expanded}
        ref={openButton} onClick={toggleGuide}><MapGuideIcon /></button>
    </aside>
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
