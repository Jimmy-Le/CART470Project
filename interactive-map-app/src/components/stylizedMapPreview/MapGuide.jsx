/**
 * Title cartouche shown on the overview of the map.
 *
 * Like the title-piece of an old engraved chart, it names the map and gives a
 * single line of direction. It belongs to the overview only: the first zoom,
 * drag or island click fades it out, and it surfaces again whenever the map
 * returns to the overview (click on open water). StylizedMapPreview decides
 * this through `dismissed`.
 *
 * Purely decorative for pointer input: clicks pass through to the map.
 * Styles live in mapGuide.css.
 */

import { useState } from 'react';
import './mapGuide.css';

// The cartouche's words in each interface language (Dec 7; original: French
// only). The legend is the key to the compass dial (ChartMarginalia.jsx),
// outer ring to inner, set like the "explication" table of an old chart:
// term, dot leaders, meaning.
// Dec 14 (Liz): 'Crown' / 'Ring' renamed 'Outer Ring' / 'Middle Ring'
// (FR: 'Couronne' / 'Cercle' -> 'Cercle extérieur' / 'Cercle du milieu').
// Dec 15 (Liz): the numerals I - V became the island search, 'Inner Ring'
// (FR 'Cercle intérieur'). Original: 'Numerals I – V' / 'Chiffres I – V',
// 'detail of the names' / 'le détail des noms'.
const TEXT = {
  FR: {
    kicker: 'Carte des îles', title: 'Archipel d’Hochelaga', hint: 'Choisissez une île à explorer',
    legendTitle: 'Explication du cadran',
    legend: [
      { term: 'Cercle extérieur', meaning: 'l’époque' },
      { term: 'Cercle du milieu', meaning: 'les pages' },
      { term: 'Cercle intérieur', meaning: 'chercher une île' },
    ],
  },
  EN: {
    kicker: 'Chart of the islands', title: 'Hochelaga Archipelago', hint: 'Choose an island to explore',
    legendTitle: 'Key to the dial',
    legend: [
      { term: 'Outer Ring', meaning: 'the era' },
      { term: 'Middle Ring', meaning: 'the pages' },
      { term: 'Inner Ring', meaning: 'search an island' },
    ],
  },
};

export default function MapGuide({ dismissed = false, lang = 'FR' }) {
  const { kicker: KICKER, title: TITLE, hint: HINT, legendTitle: LEGEND_TITLE, legend: LEGEND } = TEXT[lang] ?? TEXT.FR;
  // Stays mounted while it fades out; unmounted once hidden so the ink
  // reveal plays again from the start the next time it returns.
  const [mounted, setMounted] = useState(!dismissed);
  if (!dismissed && !mounted) setMounted(true);
  if (!mounted) return null;
  return (
    <aside className={'mg-cartouche' + (dismissed ? ' is-leaving' : '')}
      aria-label={`${TITLE}. ${HINT}. ${LEGEND_TITLE} : ` + LEGEND.map(entry => entry.term + ', ' + entry.meaning).join(' ; ') + '.'}
      aria-hidden={dismissed || undefined}
      onAnimationEnd={event => {
        if (dismissed && event.target === event.currentTarget) setMounted(false);
      }}>
      <CartoucheFrame />
      <div className="mg-text" aria-hidden="true">
        <p className="mg-kicker">
          <span className="mg-kicker-rule" />
          <Lettering text={KICKER} />
          <span className="mg-kicker-rule" />
        </p>
        <h2 className="mg-title"><Lettering text={TITLE} /></h2>
        <span className="mg-rule" aria-hidden="true" />
        <p className="mg-hint"><Lettering text={HINT} /></p>
        <div className="mg-legend">
          <p className="mg-legend-title">
            <span className="mg-legend-rule" />{LEGEND_TITLE}<span className="mg-legend-rule" />
          </p>
          <dl className="mg-legend-list">
            {LEGEND.map(entry => <div key={entry.term} className="mg-legend-row">
              <dt>{entry.term}</dt>
              <span className="mg-legend-leader" aria-hidden="true" />
              <dd>{entry.meaning}</dd>
            </div>)}
          </dl>
        </div>
      </div>
    </aside>
  );
}

// Frame geometry (viewBox units). Corners are cut by quarter circles centred
// on the outer corners, so every rule stays concentric like an engraving.
// Taller than before to hold the dial key. Original: H = 214.
const W = 440, H = 300, X0 = 10, Y0 = 10, X1 = W - 10, Y1 = H - 10, R = 16;

function notched(inset) {
  const radius = R + inset;
  const reach = Math.sqrt(radius * radius - inset * inset);
  const top = Y0 + inset, bottom = Y1 - inset, left = X0 + inset, right = X1 - inset;
  return `M${X0 + reach} ${top} H${X1 - reach} A${radius} ${radius} 0 0 0 ${right} ${Y0 + reach}` +
    ` V${Y1 - reach} A${radius} ${radius} 0 0 0 ${X1 - reach} ${bottom}` +
    ` H${X0 + reach} A${radius} ${radius} 0 0 0 ${left} ${Y1 - reach}` +
    ` V${Y0 + reach} A${radius} ${radius} 0 0 0 ${X0 + reach} ${top}`;
}

function CartoucheFrame() {
  return (
    <svg className="mg-frame" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <radialGradient id="mg-paper-tone" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#E9E1CC" />
          <stop offset=".7" stopColor="#DDD3BA" />
          <stop offset="1" stopColor="#D2C7AC" />
        </radialGradient>
      </defs>
      <path className="mg-paper" d={notched(0) + 'Z'} />
      {/* A heavy rule with a hairline inside, like an engraved neatline. */}
      <path className="mg-line mg-line--heavy" d={notched(0)} />
      <path className="mg-line mg-line--hair" d={notched(5)} />
    </svg>
  );
}

// Keep words together when a line wraps, but reveal each letter separately.
function Lettering({ text }) {
  let index = 0;
  const length = [...text].length;
  return text.split(' ').map((word, wordIndex) => {
    const letters = [...word].map(letter => {
      const style = {
        '--mg-delay': (index === 0 ? 0 : Math.round(240 * Math.abs(Math.sin(index * 17.91 + length)))) + 'ms',
      };
      index++;
      return <span key={index} className="mg-letter" style={style}>{letter}</span>;
    });
    index++;
    return <span key={wordIndex}>{wordIndex > 0 && ' '}<span className="mg-word">{letters}</span></span>;
  });
}
