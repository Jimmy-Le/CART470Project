// The curved names on the chart (rivers, lakes, hills, places), Dec 22.
//
// As text on a path, every letter was a small text of its own (about 620 in
// 30 names). The browser lays text out again at every new zoom, so zooming out
// from the islands took about 34 ms a frame on Tianshun's computer, against
// 20 ms without these names. They are now drawn as the letters' outlines: same
// font, same letters, each exactly where the text had it. Outlines need no
// layout when the map is scaled.
//
// The text is still what is drawn first. Once the font is loaded it is measured
// once, off screen, and replaced. If anything is missing (a letter without an
// outline in data/waterItalicGlyphs.json, a font that did not load), the text
// simply stays.
//
// data/waterItalicGlyphs.json: outlines of fonts/cormorant-garamond-latin-500-
// italic.woff2, 1000 units to the em, y down.

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import glyphs from './data/waterItalicGlyphs.json';

const FONT = "italic 500 20px 'Atlas Water Italic'";
const SVG = 'http://www.w3.org/2000/svg';
// Measured this many times larger than map units, so that rounding does not show.
const MEASURE_SCALE = 8;
// dominant-baseline: central. The measured places are on the path itself; the
// letters stand this far below it (half of ascent minus descent, 1000 to the em).
const CENTRAL = 318.5;

// A glyph's outline, turned and placed. Its commands are only M L H V Q C Z.
function place(d, x, y, degrees, scale) {
  const cos = Math.cos(degrees * Math.PI / 180) * scale;
  const sin = Math.sin(degrees * Math.PI / 180) * scale;
  let out = '';
  let last = [0, 0];
  for (const [, command, rest] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    if (command === 'Z') { out += 'Z'; continue; }
    let numbers = (rest.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (command === 'H') numbers = numbers.flatMap(value => [value, last[1]]);
    if (command === 'V') numbers = numbers.flatMap(value => [last[0], value]);
    last = numbers.slice(-2);
    out += command === 'H' || command === 'V' ? 'L' : command;
    for (let i = 0; i < numbers.length; i += 2) {
      const [px, py] = [numbers[i], numbers[i + 1] + CENTRAL];
      out += (i ? ' ' : '') + (x + px * cos - py * sin).toFixed(3) + ' ' + (y + px * sin + py * cos).toFixed(3);
    }
  }
  return out;
}

// All names asking in the same moment are measured together, in one layout.
// d: the path the name stands on. group: its classes, outermost first.
let queue = [];
function measure(text, d, group) {
  return new Promise(resolve => {
    queue.push({ text, d, group, resolve });
    if (queue.length > 1) return;
    document.fonts.load(FONT).then(loaded => {
      const jobs = queue;
      queue = [];
      if (!loaded.length) { jobs.forEach(job => job.resolve(null)); return; }
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = `position:absolute;left:0;top:0;width:${100 * MEASURE_SCALE}px;height:${100 * MEASURE_SCALE}px;visibility:hidden;pointer-events:none;overflow:hidden`;
      const copies = jobs.map((job, i) => {
        // One group in another, as on the map: the letter spacing of the small
        // river names is set by '.smp-printed-water .smp-water-tier-3 text'.
        const inner = job.group.split(' ').reduce((outer, name) => {
          const group = document.createElementNS(SVG, 'g');
          group.setAttribute('class', name);
          outer.append(group);
          return group;
        }, svg);
        // The path's id must differ from the one on the map.
        const path = document.createElementNS(SVG, 'path');
        path.setAttribute('d', job.d);
        path.id = 'smp-measure-' + i;
        const copy = job.text.cloneNode(true);
        copy.querySelector('textPath').setAttribute('href', '#' + path.id);
        // Standing on the path itself, so the places read are the same whether
        // or not a browser counts the baseline in them (CENTRAL adds it).
        copy.removeAttribute('dominant-baseline');
        const defs = document.createElementNS(SVG, 'defs');
        defs.append(path);
        inner.append(defs, copy);
        return copy;
      });
      document.body.append(svg);
      const results = copies.map(copy => {
        try {
          return Array.from({ length: copy.getNumberOfChars() }, (_, i) => {
            const { x, y } = copy.getStartPositionOfChar(i);
            return { x, y, degrees: copy.getRotationOfChar(i) };
          });
        } catch {
          return null;
        }
      });
      svg.remove();
      jobs.forEach((job, i) => job.resolve(results[i]));
    }, () => { const jobs = queue; queue = []; jobs.forEach(job => job.resolve(null)); });
  });
}

// Waits until nothing in the name is fading. New elements start at the end of
// a fade, so a name replaced in the middle of one would jump.
async function settled(text) {
  let fades;
  while ((fades = text.getAnimations({ subtree: true })).length) await Promise.allSettled(fades.map(fade => fade.finished));
}

// group: the classes that style the name on the map, outermost first.
// Give it a key that changes with the path: the outlines are made once.
export default function CurvedName({ id, path, name, length, size, group }) {
  const fontSize = length * 1.02 * size / name.length;
  const letters = useMemo(() => Array.from(name), [name]);
  const delays = letters.map((_, j) => ({ '--delay': Math.round(200 * Math.abs(Math.sin(j * 17.91))) + 'ms' }));
  const textRef = useRef(null);
  const [outlines, setOutlines] = useState(null);
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text || !letters.every(letter => letter in glyphs)) return;
    let gone = false;
    measure(text, path, group).then(async places => {
      if (places?.length !== letters.length) return;
      await settled(text);
      if (gone) return;
      setOutlines(places.map(({ x, y, degrees }, j) => place(glyphs[letters[j]], x, y, degrees, fontSize / 1000)));
    });
    return () => { gone = true; };
  }, [letters, path, fontSize, group]);

  if (outlines) return <g className="smp-name-ink">
    {outlines.map((d, j) => <path key={j} d={d} style={delays[j]} />)}
  </g>;
  return <>
    <defs><path id={id} d={path} /></defs>
    <text ref={textRef} textAnchor="middle" dominantBaseline="central" style={{ fontSize }}>
      <textPath href={'#' + id} startOffset="50%" textLength={length * .89} lengthAdjust="spacing">
        {letters.map((letter, j) => <tspan key={j} style={delays[j]}>{letter}</tspan>)}
      </textPath>
    </text>
  </>;
}
