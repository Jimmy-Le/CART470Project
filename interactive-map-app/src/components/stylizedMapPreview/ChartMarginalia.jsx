import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { FOLD_URLS, coverBoxes, loadFoldImages, captureFold, liveSheet, prepareCapture } from '../credits/foldMap.js';
import './chartMarginalia.css';
import { ERAS, DEFAULT_ERA, eraLabel } from './eras.js';
import { useMapTransition } from '../mapTransition/mapTransitionContext.js';
import { matches, typedLetter, wheelOrder } from './searchRing.js';

// nameEN: the page's name in the English interface (Dec 7).
const pages = [
  { name: 'Introduction', nameEN: 'Introduction', path: '/intro' },
  { name: 'Crédits', nameEN: 'Credits', path: '/credits' },
];
const pageName = (page, lang) => (lang === 'EN' ? page.nameEN : page.name);
// The dial's words in each interface language. Original: French only.
const WORDS = {
  FR: { detail: 'Niveau de détail des noms d’îles', era: 'Époque de la carte', compass: 'Navigation à la boussole',
    turn: 'Tourner le cadran pour choisir une page', open: 'Ouvrir', language: 'Langue' },
  EN: { detail: 'Level of detail of island names', era: 'Era of the chart', compass: 'Compass navigation',
    turn: 'Turn the dial to choose a page', open: 'Open', language: 'Language' },
};

// Wide enough slots that the selected name fits inside the reading window.
const SLOTS = pages.length * Math.max(1, Math.round(8 / pages.length));
const PITCH = 360 / SLOTS;
const BEARING = 225;
const LABEL_RADIUS = 73;
const mod = (value, size) => ((value % size) + size) % size;

function arc(radius, from, to) {
  const point = angle => {
    const rad = angle * Math.PI / 180;
    return (radius * Math.cos(rad)).toFixed(2) + ' ' + (radius * Math.sin(rad)).toFixed(2);
  };
  return 'M' + point(from) + ' A' + radius + ' ' + radius + ' 0 0 1 ' + point(to);
}

// Closed annular sector, used for the fixed reading window on the dial.
function sector(inner, outer, from, to) {
  const point = (radius, angle) => {
    const rad = angle * Math.PI / 180;
    return (radius * Math.cos(rad)).toFixed(2) + ' ' + (radius * Math.sin(rad)).toFixed(2);
  };
  return 'M' + point(outer, from) + ' A' + outer + ' ' + outer + ' 0 0 1 ' + point(outer, to) +
    ' L' + point(inner, to) + ' A' + inner + ' ' + inner + ' 0 0 0 ' + point(inner, from) + 'Z';
}
const WINDOW = { inner: 64, outer: 84, from: BEARING - PITCH / 2, to: BEARING + PITCH / 2 };

// Inner ring: the island search (Dec 15, from the meeting with Liz). It
// replaced the ring of numerals I-V (level of detail of the names); the map
// now always names every island. Same band as before, raised over the page
// dial: it reads "Search an island"; clicked, a ring keyboard opens around
// the compass and the band becomes a wheel of island names that turns to
// the first match as letters are typed (searchRing.js).
// Original: the TierRing (numerals I-V, TIER_PITCH 18, TIER_LABEL_RADIUS 52).
const TIER_RING = { inner: 44, outer: 65 };
// The needle stops just short of the band so it never covers it.
const NEEDLE = TIER_RING.inner - 2;
// One island name per 40 degrees: the chosen name in the reading window,
// the ends of its neighbours at the edges of the dial's visible quarter.
const NAME_PITCH = 40;
const NAME_RADIUS = 54.5;
const NAME_SIZE = 6.2;
const NAME_MIN_SIZE = 4.2;
// Usable length of the arc in the window, in dial units.
const NAME_ROOM = NAME_PITCH * .86 * Math.PI / 180 * NAME_RADIUS;
// The ring keyboard: three tracks of keys, laid over the page dial and the
// era ring (r 66-112) while searching, like the rings of a combination lock.
// Each track is a quarter ring (the dial's visible quarter, bearings
// 180-270) that turns in from off screen, outer one first, alternately
// from above and from below, and clicks into place. Outer track A-K,
// middle L-T, inner U-Z, delete and close.
// Original (first try, same evening): two rows of round typewriter keys on a
// plate around the era ring (r 122-172), over the map.
const KEY_TRACKS = [
  { inner: 96.5, outer: 112, from: -96, keys: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'] },
  { inner: 81, outer: 96.5, from: 96, keys: ['L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'] },
  { inner: 65.5, outer: 81, from: -96, keys: ['U', 'V', 'W', 'X', 'Y', 'Z', 'back', 'close'] },
];
const KEY_SPAN = { from: 180, to: 270 };
const QUERY_RADIUS = 25;
// Outermost ring: the chart's era (eras.js), around the page dial.
// The dial grew from 100 to VIEW units (and the CSS size with it), so the
// page dial and the detail ring keep their size on screen.
// Original: VIEW = 100, no era ring.
// The era ring lies under the page dial, the way the page dial lies under
// the detail ring: its inner edge (94) is tucked beneath the page dial (r 98),
// which casts a shadow onto it. The visible band (98-112) is narrow enough
// that era names sit centred with even space above and below.
// Original: inner 100, outer 118, beside the page dial.
const ERA_RING = { inner: 94, outer: 112 };
// Wide enough that "Nouvelle-France" (about 30 deg at this radius) sits
// inside the reading window with room to spare. Original: 30.
const ERA_PITCH = 40;
// Centred between the page dial's edge (98) and the era ring's inner
// hairline (outer - 2.2). Original: (inner + outer) / 2 = 109.
const ERA_LABEL_RADIUS = (98 + ERA_RING.outer - 2.2) / 2;
const VIEW = 122;

function angleAt(element, event) {
  const box = element.getBoundingClientRect();
  return Math.atan2(event.clientY - box.bottom, event.clientX - box.right) * 180 / Math.PI;
}

function ChartFrame({ dialRef }) {
  const frameRef = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const frame = frameRef.current;
    const observer = new ResizeObserver(() => {
      const box = frame.getBoundingClientRect();
      setSize({ width: box.width, height: box.height, dial: dialRef.current?.offsetWidth ?? 0 });
    });
    observer.observe(frame);
    if (dialRef.current) observer.observe(dialRef.current);
    return () => observer.disconnect();
  }, [dialRef]);
  const { width = 0, height = 0, dial = 0 } = size ?? {};
  const outer = width < 600 ? 6 : 8;
  const inner = outer + 4;
  return <svg ref={frameRef} className="smp-chart-frame" aria-hidden="true" width="100%" height="100%">
    {size && <>
      <defs>
        <mask id="smp-frame-mask" maskUnits="userSpaceOnUse">
          <rect width={width} height={height} fill="#fff" />
          {/* Follows the era ring's outer edge. Original: r = dial * .98 + 5. */}
          <circle cx={width} cy={height} r={dial * (ERA_RING.outer + 1.6) / VIEW + 5} fill="#000" />
        </mask>
      </defs>
      <g mask="url(#smp-frame-mask)">
        <rect className="smp-neatline" x={outer} y={outer} width={width - outer * 2} height={height - outer * 2} />
        <rect className="smp-neatline smp-neatline--inner" x={inner} y={inner} width={width - inner * 2} height={height - inner * 2} />
      </g>
    </>}
  </svg>;
}

// ---- Island search (Dec 15) ----

const SEARCH_WORDS = {
  FR: { search: 'Chercher une île', type: 'Tapez une lettre', none: 'Aucune île', label: 'Chercher une île sur la carte',
    keyboard: 'Clavier de recherche', back: 'Effacer', close: 'Fermer', go: 'Aller à' },
  EN: { search: 'Search an island', type: 'Type a letter', none: 'No island', label: 'Search an island on the chart',
    keyboard: 'Search keyboard', back: 'Delete', close: 'Close', go: 'Go to' },
};

// Width of a name on the wheel, in dial units, at a given size.
let measureContext = null;
function nameWidth(text, size) {
  measureContext ??= document.createElement('canvas').getContext('2d');
  measureContext.font = `100px 'IM Fell English', Georgia, serif`;
  return (measureContext.measureText(text).width / 100 + text.length * .04) * size;
}
// Font size (and, for the longest names, a squeeze) so a name fits the window.
function nameFit(text) {
  const width = nameWidth(text, NAME_SIZE);
  if (width <= NAME_ROOM) return { size: NAME_SIZE };
  const size = Math.max(NAME_MIN_SIZE, NAME_SIZE * NAME_ROOM / width);
  return nameWidth(text, size) <= NAME_ROOM ? { size } : { size, length: NAME_ROOM };
}

function keyPoint(radius, angle) {
  const rad = angle * Math.PI / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
}

// The search band (in place of the numerals), the query in the middle of the
// compass and, while searching, the ring keyboard. islands: [{ id, name }].
// onChoose(id): fly to that island.
function IslandSearch({ islands, onChoose, lang = 'FR', open, onOpen, onClose }) {
  const words = SEARCH_WORDS[lang] ?? SEARCH_WORDS.FR;
  const wheel = useMemo(() => wheelOrder(islands ?? []), [islands]);
  const [query, setQuery] = useState('');
  const found = useMemo(() => matches(wheel, query), [wheel, query]);
  // Which match is chosen (Tab / arrows / scrolling go through the matches).
  const [choice, setChoice] = useState(0);
  const target = found.length ? found[Math.min(choice, found.length - 1)] : null;
  // The wheel's position (a float index into `wheel`), turned towards the
  // target over a moment, faster for short turns.
  const [pos, setPos] = useState(0);
  const spin = useRef({ frame: 0, from: 0, to: 0, start: 0, duration: 0 });
  const [pressed, setPressed] = useState(null);
  const [shake, setShake] = useState(0);
  const [, setFontsReady] = useState(0);
  const groupRef = useRef(null);
  const n = wheel.length;

  useEffect(() => {
    document.fonts?.ready.then(() => setFontsReady((v) => v + 1));
  }, []);

  // Turn to the target the shortest way round, like a dial.
  useEffect(() => {
    if (target == null || !n) return undefined;
    const state = spin.current;
    cancelAnimationFrame(state.frame);
    const from = pos;
    const delta = mod(target - from + n / 2, n) - n / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A far jump lets many names pass: the wheel spins. None if reduced motion.
    const duration = reduce || Math.abs(delta) < 1e-3 ? 0 : Math.min(1100, 260 + 34 * Math.abs(delta));
    const start = performance.now();
    function step(now) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      setPos(t < 1 ? from + delta * eased : mod(target, n));
      if (t < 1) state.frame = requestAnimationFrame(step);
    }
    state.frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(state.frame);
    // pos is where it starts from, not a reason to restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, n]);

  // Closing clears the search; a new query starts at its best match.
  function close() {
    setQuery('');
    setChoice(0);
    onClose?.();
  }

  function flash(key) {
    setPressed(key);
    setTimeout(() => setPressed((current) => (current === key ? null : current)), 140);
  }
  function type(letter) {
    flash(letter.toUpperCase());
    setChoice(0);
    setQuery((current) => {
      const next = (current + letter.toLowerCase()).slice(0, 24);
      if (!matches(wheel, next).length) setShake((v) => v + 1);
      return next;
    });
  }
  function back() { flash('back'); setChoice(0); setQuery((current) => current.slice(0, -1)); }
  function choose(index) {
    const island = wheel[index];
    if (!island) return;
    close();
    onChoose?.(island.id);
  }
  function stepChoice(direction) {
    if (!found.length) return;
    setChoice((current) => mod(Math.min(current, found.length - 1) + direction, found.length));
  }

  // The physical keyboard while the search is open.
  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const letter = typedLetter(event.key);
      let handled = true;
      if (letter) type(letter);
      else if (event.key === 'Backspace') back();
      else if (event.key === 'Escape') { flash('close'); close(); }
      else if (event.key === 'Enter') { if (target != null) choose(target); }
      else if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || (event.key === 'Tab' && !event.shiftKey)) stepChoice(1);
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft' || (event.key === 'Tab' && event.shiftKey)) stepChoice(-1);
      else handled = false;
      if (handled) { event.preventDefault(); event.stopPropagation(); }
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  // A click anywhere else closes the search.
  useEffect(() => {
    if (!open) return undefined;
    function onDown(event) {
      if (!groupRef.current?.contains(event.target)) close();
    }
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  });

  // Scrolling over the band goes through the matches.
  const wheelRest = useRef(0);
  useEffect(() => {
    const element = groupRef.current?.querySelector('.smp-search-band-hit');
    if (!element) return undefined;
    function onWheel(event) {
      event.preventDefault();
      event.stopPropagation();
      if (!open || !found.length) return;
      const now = performance.now();
      if (now < wheelRest.current || Math.abs(event.deltaY) < 4) return;
      wheelRest.current = now + 220;
      stepChoice(Math.sign(event.deltaY));
    }
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  });

  function onBandDown(event) {
    event.stopPropagation();
    if (!event.isPrimary || event.button !== 0) return;
    if (!open) { onOpen?.(); return; }
    // A name on the wheel: the chosen one flies there, another one is chosen.
    const slot = event.target.closest?.('[data-wheel]');
    if (!slot) return;
    const index = Number(slot.dataset.wheel);
    if (index === target) choose(index);
    else {
      const at = found.indexOf(index);
      if (at >= 0) setChoice(at);
    }
  }

  // The names around the window, at their place on the turning wheel.
  const names = [];
  if (open && query && n) {
    const base = Math.round(pos);
    for (let offset = -2; offset <= 2; offset++) {
      const index = mod(base + offset, n);
      const angle = (base + offset - pos) * NAME_PITCH;
      if (Math.abs(angle) > 70) continue;
      names.push({ index, angle, island: wheel[index] });
    }
  }
  const status = !open ? words.search : !query ? words.type : target == null ? words.none : wheel[target]?.name;
  const queryText = query.toUpperCase();

  return <g ref={groupRef} className={'smp-search' + (open ? ' is-open' : '')} data-search>
    <defs>
      <path id="smp-search-arc" d={arc(NAME_RADIUS, BEARING - NAME_PITCH * .6, BEARING + NAME_PITCH * .6)} />
      <path id="smp-search-query-arc" d={arc(QUERY_RADIUS, BEARING - 40, BEARING + 40)} />
    </defs>
    {/* The band, raised over the page dial, where the numerals were. */}
    <g className="smp-search-band" role="button" tabIndex={0} aria-label={words.label} aria-expanded={open}
      onPointerDown={onBandDown}
      onKeyDown={(event) => { if (!open && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onOpen?.(); } }}>
      <circle r={TIER_RING.outer + .4} className="smp-tier-shadow" />
      <path className="smp-tier-paper smp-search-band-hit"
        d={sector(TIER_RING.inner, TIER_RING.outer, 0, 180) + sector(TIER_RING.inner, TIER_RING.outer, 180, 360)} />
      <circle r={TIER_RING.inner} className="smp-dial-line smp-dial-line--fine" />
      <circle r={TIER_RING.outer} className="smp-dial-line" />
      <g className="smp-search-ticks" style={{ transform: 'rotate(' + (-pos * NAME_PITCH / 4) + 'deg)' }}>
        {Array.from({ length: 60 }, (_, i) => <path key={i} className="smp-dial-tick"
          transform={'rotate(' + i * 6 + ')'} d={'M' + (TIER_RING.outer - 1.8) + ' 0h1.8'} />)}
      </g>
      {!open && <g className="smp-search-idle">
        <text className="smp-search-hint"><textPath href="#smp-search-arc" startOffset="50%">{words.search}</textPath></text>
        {/* A small lens at the start of the band's visible quarter. */}
        <g transform={'translate(' + keyPoint(NAME_RADIUS, 190).join(' ') + ')'} className="smp-search-lens">
          <circle r="2.6" cx="-.8" cy="-.8" />
          <path d="M1.1 1.1L3.4 3.4" />
        </g>
      </g>}
      {open && !query && <text className="smp-search-hint"><textPath href="#smp-search-arc" startOffset="50%">{words.type}</textPath></text>}
      {open && query && target == null && <text key={shake} className="smp-search-hint smp-search-none">
        <textPath href="#smp-search-arc" startOffset="50%">{words.none}</textPath></text>}
      {target != null && names.map(({ index, angle, island }) => {
        const fit = nameFit(island.name);
        const chosen = index === target && Math.abs(angle) < NAME_PITCH / 2;
        return <g key={index} data-wheel={index} transform={'rotate(' + angle + ')'}
          className={'smp-search-name' + (chosen ? ' is-chosen' : '') + (found.includes(index) ? ' is-match' : '')}>
          <path className="smp-dial-hit" d={sector(TIER_RING.inner, TIER_RING.outer, BEARING - NAME_PITCH / 2, BEARING + NAME_PITCH / 2)} />
          <path className="smp-dial-divider" transform={'rotate(' + (BEARING - NAME_PITCH / 2) + ')'} d={'M' + TIER_RING.inner + ' 0H' + (TIER_RING.outer - 1.8)} />
          <text style={{ fontSize: fit.size + 'px' }}>
            <textPath href="#smp-search-arc" startOffset="50%"
              {...(fit.length ? { textLength: fit.length, lengthAdjust: 'spacingAndGlyphs' } : {})}>{island.name}</textPath>
          </text>
        </g>;
      })}
      <path className="smp-tier-window" d={sector(TIER_RING.inner + .6, TIER_RING.outer - .6, BEARING - NAME_PITCH / 2 + 1, BEARING + NAME_PITCH / 2 - 1)} />
      {/* Matches beyond the first: a little count under the window. */}
      {open && found.length > 1 && <text className="smp-search-count"
        transform={'translate(' + keyPoint(TIER_RING.inner - 4.5, BEARING + NAME_PITCH / 2 - 4).join(' ') + ')'}>
        {(Math.min(choice, found.length - 1) + 1) + '/' + found.length}</text>}
    </g>
    {/* What has been typed, in the middle of the compass (the rose fades). */}
    {open && <text className="smp-search-query" aria-hidden="true">
      <textPath href="#smp-search-query-arc" startOffset="50%">{queryText}<tspan className="smp-search-caret">_</tspan></textPath>
    </text>}
    {/* The ring keyboard. Always there, so its tracks can turn in; hidden when closed. */}
    <g className="smp-keyboard" role="group" aria-label={words.keyboard} aria-hidden={!open}
      onPointerDown={(event) => event.stopPropagation()}>
      {KEY_TRACKS.map((track, t) => {
        const pitch = (KEY_SPAN.to - KEY_SPAN.from) / track.keys.length;
        const middle = (track.inner + track.outer) / 2;
        return <g key={t} className="smp-key-track"
          style={{ '--from': track.from + 'deg', '--in': t * 90 + 'ms', '--out': (KEY_TRACKS.length - 1 - t) * 60 + 'ms' }}>
          {/* A quarter ring, a little longer than the visible quarter. */}
          <path className="smp-key-track-shadow" d={sector(track.inner, track.outer + .9, KEY_SPAN.from - 4, KEY_SPAN.to + 4)} />
          <path className="smp-key-track-plate" d={sector(track.inner, track.outer, KEY_SPAN.from - 4, KEY_SPAN.to + 4)} />
          <path className="smp-dial-line" d={arc(track.outer, KEY_SPAN.from - 4, KEY_SPAN.to + 4)} />
          <path className="smp-dial-line smp-dial-line--fine" d={arc(track.outer - 1.6, KEY_SPAN.from - 4, KEY_SPAN.to + 4)} />
          <path className="smp-dial-line smp-dial-line--fine" d={arc(track.inner + .3, KEY_SPAN.from - 4, KEY_SPAN.to + 4)} />
          {/* Fine teeth along the outer rim, like a milled edge. */}
          {Array.from({ length: Math.round((KEY_SPAN.to - KEY_SPAN.from + 8) / 2) + 1 }, (_, i) => <path key={i}
            className="smp-dial-tick" transform={'rotate(' + (KEY_SPAN.from - 4 + i * 2) + ')'} d={'M' + (track.outer - 1.6) + ' 0h1.6'} />)}
          {track.keys.map((key, i) => {
            const angle = KEY_SPAN.from + pitch * (i + .5);
            const label = key === 'back' ? '⌫' : key === 'close' ? '×' : key;
            const name = key === 'back' ? words.back : key === 'close' ? words.close : key;
            const act = () => (key === 'back' ? back() : key === 'close' ? (flash('close'), close()) : type(key));
            return <g key={key} className={'smp-key' + (pressed === key ? ' is-pressed' : '') + (key.length > 1 ? ' smp-key--' + key : '')}
              role="button" tabIndex={open ? 0 : -1} aria-label={name}
              onPointerDown={(event) => { event.stopPropagation(); event.preventDefault(); if (open && event.button === 0) act(); }}
              onKeyDown={(event) => { if (event.key === ' ') { event.preventDefault(); event.stopPropagation(); act(); } }}>
              <path className="smp-key-face" d={sector(track.inner + 2, track.outer - 2.6, angle - pitch / 2 + .9, angle + pitch / 2 - .9)} />
              <path className="smp-dial-divider" transform={'rotate(' + (angle - pitch / 2) + ')'} d={'M' + (track.inner + .3) + ' 0H' + (track.outer - 1.6)} />
              <text className="smp-key-label" transform={'rotate(' + angle + ') translate(' + (middle - .4) + ' 0) rotate(90)'}>{label}</text>
            </g>;
          })}
          <path className="smp-dial-divider" transform={'rotate(' + KEY_SPAN.to + ')'} d={'M' + (track.inner + .3) + ' 0H' + (track.outer - 1.6)} />
        </g>;
      })}
    </g>
    <text className="smp-dial-status" aria-live="polite" x="-1000" y="-1000">{open ? status : ''}</text>
  </g>;
}

// Turns the era ring, like the detail ring: drag it, click an era, scroll
// over it, or use the arrow keys once it has focus. It stops at both ends
// (the first era and today) and its gestures never reach the page dial.
function EraRing({ era, onEra, lang = 'FR' }) {
  const ringRef = useRef(null);
  const gesture = useRef(null);
  const wheel = useRef({ travel: 0, time: 0, rest: 0 });
  const [drag, setDrag] = useState(0);
  const index = Math.max(0, ERAS.findIndex(entry => entry.id === era));
  const set = value => {
    const next = ERAS[Math.max(0, Math.min(ERAS.length - 1, value))];
    if (next.id !== era) onEra?.(next.id);
  };

  useEffect(() => {
    const ring = ringRef.current;
    function onWheel(event) {
      event.preventDefault();
      event.stopPropagation();
      const now = performance.now();
      const state = wheel.current;
      if (now - state.time > 260) state.travel = 0;
      state.time = now;
      if (now < state.rest) return;
      state.travel += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(state.travel) >= 50) {
        set(index + Math.sign(state.travel));
        state.travel = 0;
        state.rest = now + 280;
      }
    }
    ring.addEventListener('wheel', onWheel, { passive: false });
    return () => ring.removeEventListener('wheel', onWheel);
  });

  function down(event) {
    event.stopPropagation();
    if (!event.isPrimary || event.button !== 0) return;
    const angle = angleAt(ringRef.current.ownerSVGElement, event);
    gesture.current = { last: angle, turned: 0, x: event.clientX, y: event.clientY, moved: false, target: event.target };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event) {
    event.stopPropagation();
    const state = gesture.current;
    if (!state) return;
    const angle = angleAt(ringRef.current.ownerSVGElement, event);
    state.turned += mod(angle - state.last + 180, 360) - 180;
    state.last = angle;
    if (Math.hypot(event.clientX - state.x, event.clientY - state.y) > 6) state.moved = true;
    if (state.moved) setDrag(state.turned);
  }
  function up(event) {
    event.stopPropagation();
    const state = gesture.current;
    if (!state) return;
    gesture.current = null;
    setDrag(0);
    if (event.type !== 'pointerup') return;
    if (state.moved) {
      const steps = Math.round(-state.turned / ERA_PITCH);
      if (steps) set(index + steps);
      return;
    }
    const target = state.target.closest?.('[data-era-slot]');
    if (target) set(Number(target.dataset.eraSlot));
  }

  const rotation = -ERA_PITCH * index + drag;
  const label = eraLabel(ERAS[index], lang);
  return <g ref={ringRef} className={'smp-era-ring' + (drag ? ' is-turning' : '')}
    role="slider" tabIndex={0} aria-label={WORDS[lang].era}
    aria-valuemin={1} aria-valuemax={ERAS.length} aria-valuenow={index + 1} aria-valuetext={label}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    onKeyDown={event => {
      const keys = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
      if (!keys[event.key]) return;
      event.preventDefault();
      event.stopPropagation();
      set(index + keys[event.key]);
    }}>
    <defs>
      <path id="smp-era-label-arc" d={arc(ERA_LABEL_RADIUS, BEARING - ERA_PITCH, BEARING + ERA_PITCH)} />
    </defs>
    <path className="smp-era-paper" d={sector(ERA_RING.inner, ERA_RING.outer, 0, 180) + sector(ERA_RING.inner, ERA_RING.outer, 180, 360)} />
    <circle r={ERA_RING.outer} className="smp-dial-line" />
    <circle r={ERA_RING.outer - 2.2} className="smp-dial-line smp-dial-line--fine" />
    <g className="smp-era-band" style={{ transform: 'rotate(' + rotation + 'deg)' }}>
      {Array.from({ length: 90 }, (_, i) => <path key={i} className="smp-dial-tick"
        transform={'rotate(' + i * 4 + ')'} d={'M' + (ERA_RING.outer - 2.2) + ' 0h2.2'} />)}
      {ERAS.map((entry, slot) => <g key={entry.id} data-era-slot={slot}
        className={'smp-era-slot' + (slot === index ? ' is-selected' : '')}
        transform={'rotate(' + slot * ERA_PITCH + ')'}>
        <path className="smp-dial-hit" d={sector(ERA_RING.inner, ERA_RING.outer, BEARING - ERA_PITCH / 2, BEARING + ERA_PITCH / 2)} />
        <path className="smp-dial-divider" transform={'rotate(' + (BEARING - ERA_PITCH / 2) + ')'}
          d={'M' + ERA_RING.inner + ' 0H' + (ERA_RING.outer - 2.2)} />
        {slot === ERAS.length - 1 && <path className="smp-dial-divider" transform={'rotate(' + (BEARING + ERA_PITCH / 2) + ')'}
          d={'M' + ERA_RING.inner + ' 0H' + (ERA_RING.outer - 2.2)} />}
        <text className="smp-era-label">
          <textPath href="#smp-era-label-arc" startOffset="50%">{eraLabel(entry, lang)}</textPath>
        </text>
      </g>)}
    </g>
    {/* Fixed reading window at the pointer. */}
    <path className="smp-era-window" d={sector(ERA_RING.inner + .7, ERA_RING.outer - .7, BEARING - ERA_PITCH / 2 + .8, BEARING + ERA_PITCH / 2 - .8)} />
  </g>;
}

// lang / onLang: the interface language ("FR" or "EN") and how to change it;
// the title-piece on the bottom neatline switches it (Dec 7).
// searchIslands / onSearchIsland: the islands the search on the inner ring
// can find ({ id, name }) and how to fly to one (Dec 15). Original:
// detailTier / onDetailTier, for the ring of numerals I-V.
export function ChartMargins({ searchIslands, onSearchIsland, era = DEFAULT_ERA, onEra, lang = 'FR', onLang }) {
  const words = WORDS[lang] ?? WORDS.FR;
  const navigate = useNavigate();
  const transition = useMapTransition();
  const navRef = useRef(null);
  const gesture = useRef(null);
  const wheel = useRef({ travel: 0, time: 0, rest: 0 });
  const [step, setStep] = useState(0);
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  // The island search is open: the ring keyboard is out (IslandSearch).
  const [searching, setSearching] = useState(false);
  const openSearch = useCallback(() => setSearching(true), []);
  const closeSearch = useCallback(() => setSearching(false), []);
  const selected = mod(step, SLOTS);
  const page = pages[mod(step, pages.length)];

  // The fold to and from the credits page (Dec 8). Going: the frame and
  // the compass fade, the map returns to its opening view, and the picture of
  // that view (foldMap.js) fades in over it; the credits page starts from
  // that same picture and folds it into its paper boat. Coming back, the
  // picture is here first and fades into the live map, the frame and compass
  // fading back in.
  const location = useLocation();
  const [cover, setCover] = useState(() => (location.state?.unfold ? 'shown' : null));
  // The picture of the map taken on the way out (foldMap.js captureFold),
  // also used on the way back; without one, the two pictures made in advance.
  const [shot, setShot] = useState(() => (location.state?.unfold ? liveSheet(window.innerWidth, window.innerHeight) : null));
  useEffect(() => {
    loadFoldImages().catch(() => {}); // ready for the Crédits link
    // Fonts and textures for the live picture, fetched once ahead of time.
    const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(() => prepareCapture(document.querySelector('.smp-map > svg:not(.smp-chart-frame)')).catch(() => {}));
    if (!location.state?.unfold) return undefined;
    // A reload should not unfold again.
    if (window.history.state?.usr) window.history.replaceState({ ...window.history.state, usr: null }, '');
    const timers = [
      setTimeout(() => { fadeChrome(1); setCover('out'); }, 450),
      setTimeout(() => setCover(null), 1000),
    ];
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function open() {
    if (leaving) return;
    if (page.path === '/intro' && transition) {
      transition.returnToOpening();
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (page.path === '/credits' && !reduce) {
      setLeaving(true);
      fadeChrome(0);
      window.dispatchEvent(new Event('smp:home')); // back to the opening view
      // Dec 15: once the camera is back at the opening view, photograph the
      // map as it is (language, era, names) for the fold, instead of using a
      // picture made in advance. If that fails, the old pictures are used.
      const svg = document.querySelector('.smp-map > svg:not(.smp-chart-frame)');
      const go = (wait) => setTimeout(() => navigate(page.path, { state: { fold: true } }), wait);
      const fallback = () => loadFoldImages().then(() => { setShot(null); setCover('in'); go(900); }).catch(() => navigate(page.path));
      // The live picture is the map exactly as shown, and the credits page
      // opens with that same picture over it, so it can go at once.
      cameraSettled(svg).then(() => captureFold(svg, window.innerWidth, window.innerHeight))
        .then((picture) => { setShot(picture); setCover('shown'); go(80); })
        .catch((error) => { console.warn('Fold: live picture failed, using the saved one.', error); fallback(); });
      return;
    }
    if (reduce) {
      navigate(page.path);
      return;
    }
    setLeaving(true);
    setTimeout(() => navigate(page.path), 420);
  }

  function turnTo(slot) {
    const diff = mod(slot - selected + SLOTS / 2, SLOTS) - SLOTS / 2;
    setStep(value => value + diff);
  }

  useEffect(() => {
    const nav = navRef.current;
    function onWheel(event) {
      event.preventDefault();
      const now = performance.now();
      const state = wheel.current;
      if (now - state.time > 260) state.travel = 0;
      state.time = now;
      if (now < state.rest) return;
      state.travel += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(state.travel) >= 50) {
        const direction = Math.sign(state.travel);
        setStep(value => value + direction);
        state.travel = 0;
        state.rest = now + 280;
      }
    }
    nav.addEventListener('wheel', onWheel, { passive: false });
    return () => nav.removeEventListener('wheel', onWheel);
  }, []);

  function down(event) {
    if (!event.isPrimary || event.button !== 0 || leaving || searching) return;
    const angle = angleAt(navRef.current, event);
    gesture.current = { last: angle, turned: 0, x: event.clientX, y: event.clientY, moved: false, target: event.target };
    event.target.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const state = gesture.current;
    if (!state || !event.isPrimary) return;
    const angle = angleAt(navRef.current, event);
    state.turned += mod(angle - state.last + 180, 360) - 180;
    state.last = angle;
    if (Math.hypot(event.clientX - state.x, event.clientY - state.y) > 6) state.moved = true;
    if (state.moved) setDrag(state.turned);
  }

  function up(event) {
    const state = gesture.current;
    if (!state || !event.isPrimary) return;
    gesture.current = null;
    setDrag(0);
    if (event.type !== 'pointerup') return;
    if (state.moved) {
      const slots = Math.round(-state.turned / PITCH);
      if (slots) setStep(value => value + slots);
      return;
    }
    const target = state.target.closest('[data-slot]');
    if (target) {
      const slot = Number(target.dataset.slot);
      if (slot === selected) open();
      else turnTo(slot);
    } else if (state.target.closest('[data-hub]')) {
      open();
    }
  }

  const rotation = -PITCH * step + drag;
  const boxes = cover ? coverBoxes(window.innerWidth, window.innerHeight) : null;
  return <>
  {cover && createPortal(
    <div className={'smp-fold-cover is-' + cover} aria-hidden="true">
      {shot ? <img src={shot.url} alt="" style={shot.box} /> : <>
        <img src={FOLD_URLS.wide} alt="" style={boxes.wide} />
        <img src={FOLD_URLS.center} alt="" style={boxes.center} />
      </>}
    </div>, document.body)}
  <ChartFrame dialRef={navRef} />
  <nav ref={navRef} className={'smp-chart-menu' + (drag ? ' is-turning' : '') + (leaving ? ' is-leaving' : '') + (searching ? ' is-searching' : '')}
    aria-label={words.compass} title={words.turn}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    {/* Only the decorative parts are hidden from assistive tech: the inner ring is a slider. */}
    <svg viewBox={'-' + VIEW + ' -' + VIEW + ' ' + VIEW + ' ' + VIEW}>
      <defs aria-hidden="true">
        <path id="smp-dial-label-arc" d={arc(LABEL_RADIUS, BEARING - PITCH, BEARING + PITCH)} />
      </defs>
      {/* Drawn first so the page dial lies on top of it. */}
      <EraRing era={era} onEra={onEra} lang={lang} />
      {/* Shadow the page dial casts onto the era ring. */}
      <circle r="98.4" className="smp-tier-shadow" aria-hidden="true" />
      <g className="smp-dial-face" aria-hidden="true">
        <circle r="98" className="smp-dial-paper" />
        <circle r="97" className="smp-dial-line" />
        <circle r="94.5" className="smp-dial-line smp-dial-line--fine" />
        <circle r="62" className="smp-dial-line smp-dial-line--fine" />
      </g>
      {/* Fixed reading window: the selected page turns into it. */}
      <path className="smp-dial-window-paper" aria-hidden="true" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
      <g className="smp-dial-ring" aria-hidden="true" style={{ transform: 'rotate(' + rotation + 'deg)' }}>
        {Array.from({ length: 120 }, (_, i) => <path key={i} className="smp-dial-tick"
          transform={'rotate(' + i * 3 + ')'} d={i % 5 ? 'M90 0h4.5' : 'M87 0h7.5'} />)}
        {Array.from({ length: SLOTS }, (_, slot) => {
          const name = pageName(pages[slot % pages.length], lang);
          return <g key={slot} data-slot={slot} className={'smp-dial-slot' + (slot === selected ? ' is-selected' : '')}
            transform={'rotate(' + slot * PITCH + ')'}>
            <path d={arc(LABEL_RADIUS + 1, BEARING - PITCH / 2, BEARING + PITCH / 2) + ' L0 0Z'} className="smp-dial-hit" />
            <path transform={'rotate(' + (BEARING - PITCH / 2) + ')'} className="smp-dial-divider" d="M64 0h21" />
            <text className="smp-dial-label">
              <textPath href="#smp-dial-label-arc" startOffset="50%">{name}</textPath>
            </text>
          </g>;
        })}
      </g>
      <g className="smp-dial-rose" data-hub aria-hidden="true">
        {/* The ring of numerals (44-60) belongs to the detail ring; only the
            rose inside it opens the page. Original: r="60". */}
        <circle r={NEEDLE} className="smp-dial-hit" />
        <g className="smp-dial-star">
          {[-22.5, -67.5].map(angle => <g key={angle} transform={'rotate(' + angle + ')'}>
            <path d="M0 0L3 -3L0 -36Z" className="smp-rose-dark" />
            <path d="M0 0L-3 -3L0 -36Z" className="smp-rose-light" />
          </g>)}
          {/* The long needle doubles as the detail ring's pointer.
              Original: it reached r 60, across the numerals' band. */}
          <g transform="rotate(-45)">
            <path d={'M0 0L4.5 -4.5L0 -' + NEEDLE + 'Z'} className="smp-rose-index" />
            <path d={'M0 0L-4.5 -4.5L0 -' + NEEDLE + 'Z'} className="smp-rose-index smp-rose-index--light" />
          </g>
          <circle r="5" className="smp-rose-hub" />
        </g>
      </g>
      <g className="smp-dial-window" data-hub aria-hidden="true">
        <path className="smp-dial-window-hit" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
        <path className="smp-dial-window-rim" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
        <path className="smp-dial-window-rim smp-dial-window-rim--inner"
          d={sector(WINDOW.inner + 1.6, WINDOW.outer - 1.6, WINDOW.from + 1.4, WINDOW.to - 1.4)} />
      </g>
      <IslandSearch islands={searchIslands} onChoose={onSearchIsland} lang={lang}
        open={searching} onOpen={openSearch} onClose={closeSearch} />
      {/* One pointer at the outer edge for all three rings.
          Original: d="M99 0l5 -3.2v6.4Z", at the page dial's edge. */}
      <path className="smp-dial-pointer" aria-hidden="true" transform={'rotate(' + BEARING + ')'} d={'M' + (ERA_RING.outer + 1) + ' 0l5 -3.2v6.4Z'} />
    </svg>
    <button type="button" className="smp-dial-open" data-hub aria-label={words.open + ' : ' + pageName(page, lang)}
      onClick={event => { if (event.detail === 0) open(); }}
      onKeyDown={event => {
        const keys = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
        if (!keys[event.key]) return;
        event.preventDefault();
        setStep(value => value + keys[event.key]);
      }} />
    {/* Title-piece set into the bottom neatline, level with the map frame:
        it switches the interface between French and English (Dec 7). The
        dial's centre still opens the chosen page. Original: "<page> · Ouvrir ›",
        which opened the page. */}
    <div className="smp-dial-cartouche smp-lang-switch" role="group" aria-label={words.language}
      onPointerDown={event => event.stopPropagation()}>
      {[['FR', 'Français'], ['EN', 'English']].map(([code, name], i) => <span key={code} className="smp-lang-item">
        {i > 0 && <span className="smp-dial-cartouche-sep" aria-hidden="true">·</span>}
        <button type="button" lang={code.toLowerCase()} aria-pressed={lang === code} onClick={() => onLang?.(code)}>
          <span className="smp-lang-long">{name}</span><span className="smp-lang-short" aria-hidden="true">{code}</span>
        </button>
      </span>)}
    </div>
    <span className="smp-dial-status" aria-live="polite">{pageName(page, lang)}</span>
  </nav>
  </>;
}

// Fade everything on the map page but the map itself (frame, compass, guide,
// ribbons): to 0 when leaving for the credits, back to 1 on the way back.
// Web Animations, so the parts' own CSS transitions are left alone.
// Resolves once the map's camera has stopped moving (its transform the same
// two checks in a row, at the opening view), or after 1.6 s at most.
function cameraSettled(svg) {
  const camera = svg?.querySelector('.smp-camera');
  if (!camera) return Promise.resolve();
  return new Promise((resolve) => {
    const started = performance.now();
    let last = null, same = 0;
    const check = () => {
      const now = getComputedStyle(camera).transform + (camera.getAttribute('transform') ?? '');
      same = now === last ? same + 1 : 0;
      last = now;
      // Back at the opening view: no zoom, no pan (the reset may not have
      // started yet at the first checks, so standing still is not enough).
      const m = new DOMMatrix(getComputedStyle(camera).transform === 'none' ? undefined : getComputedStyle(camera).transform);
      const home = Math.abs(m.a - 1) < 1e-3 && Math.abs(m.e) < 0.5 && Math.abs(m.f) < 0.5;
      if ((same >= 2 && home) || performance.now() - started > 1600) resolve();
      else setTimeout(check, 90);
    };
    setTimeout(check, 60);
  });
}

function fadeChrome(to) {
  const parts = document.querySelectorAll('.smp-map > :not(svg[role="group"])');
  parts.forEach((el) => el.animate([{ opacity: 1 - to }, { opacity: to }], { duration: 380, easing: 'ease', fill: to ? 'none' : 'forwards' }));
}
