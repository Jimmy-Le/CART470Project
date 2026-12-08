import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './chartMarginalia.css';
import { ERAS, DEFAULT_ERA, eraLabel } from './eras.js';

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

// Inner ring: level of detail for island names, I (largest islands) to V
// (every island). It turns inside the page dial, around the compass rose, and
// the rose's long needle points at the chosen numeral. IslandLabelLayer.jsx
// decides which islands each level names.
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const TIER_PITCH = 18;
// The detail ring sits on top of the page dial: its outer edge (65) overlaps
// the page dial's inner edge (62) and the reading window's inner rim (64), with
// a soft shadow under it. Original: outer 60, beside the page dial.
const TIER_RING = { inner: 44, outer: 65 };
// Numerals stay where they were, centred in the original 44-60 band.
const TIER_LABEL_RADIUS = 52;
// The needle stops just short of the numerals so it never covers them.
const NEEDLE = TIER_RING.inner - 2;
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

// Turns the inner ring: drag it, click a numeral, scroll over it, or use the
// arrow keys once it has focus. Its gestures never reach the page dial.
function TierRing({ tier, onTier, lang = 'FR' }) {
  const ringRef = useRef(null);
  const gesture = useRef(null);
  const wheel = useRef({ travel: 0, time: 0, rest: 0 });
  const [drag, setDrag] = useState(0);
  const set = value => onTier?.(Math.max(1, Math.min(ROMAN.length, value)));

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
        set(tier + Math.sign(state.travel));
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
    const svg = ringRef.current.ownerSVGElement;
    const angle = angleAt(svg, event);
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
      const steps = Math.round(-state.turned / TIER_PITCH);
      if (steps) set(tier + steps);
      return;
    }
    const target = state.target.closest?.('[data-tier]');
    if (target) set(Number(target.dataset.tier));
  }

  const rotation = -TIER_PITCH * (tier - 1) + drag;
  return <g ref={ringRef} className={'smp-tier-ring' + (drag ? ' is-turning' : '')}
    role="slider" tabIndex={0} aria-label={WORDS[lang].detail}
    aria-valuemin={1} aria-valuemax={ROMAN.length} aria-valuenow={tier} aria-valuetext={'Niveau ' + ROMAN[tier - 1]}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    onKeyDown={event => {
      const keys = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
      if (!keys[event.key]) return;
      event.preventDefault();
      event.stopPropagation();
      set(tier + keys[event.key]);
    }}>
    {/* Shadow cast on the page dial by the raised ring. */}
    <circle r={TIER_RING.outer + .4} className="smp-tier-shadow" />
    <g className="smp-tier-band" style={{ transform: 'rotate(' + rotation + 'deg)' }}>
      <path className="smp-tier-paper" d={sector(TIER_RING.inner, TIER_RING.outer, 0, 180) + sector(TIER_RING.inner, TIER_RING.outer, 180, 360)} />
      <circle r={TIER_RING.inner} className="smp-dial-line smp-dial-line--fine" />
      <circle r={TIER_RING.outer} className="smp-dial-line" />
      {Array.from({ length: 60 }, (_, i) => <path key={i} className="smp-dial-tick"
        transform={'rotate(' + i * 6 + ')'} d={'M' + (TIER_RING.outer - 1.8) + ' 0h1.8'} />)}
      {ROMAN.map((numeral, index) => {
        const angle = BEARING + index * TIER_PITCH;
        return <g key={numeral} data-tier={index + 1}
          className={'smp-tier-slot' + (index + 1 === tier ? ' is-selected' : '')}
          transform={'rotate(' + angle + ')'}>
          <path className="smp-dial-hit" d={sector(TIER_RING.inner, TIER_RING.outer, -TIER_PITCH / 2, TIER_PITCH / 2)} />
          <path className="smp-dial-divider" transform={'rotate(' + (-TIER_PITCH / 2) + ')'} d={'M' + TIER_RING.inner + ' 0H' + (TIER_RING.outer - 1.8)} />
          {/* Upright for the dial's visible quarter (bearings 180-270). */}
          <text className="smp-tier-label" transform={'translate(' + TIER_LABEL_RADIUS + ' 0) rotate(90)'}>{numeral}</text>
        </g>;
      })}
    </g>
    {/* Fixed reading mark where the needle points. */}
    <path className="smp-tier-window" d={sector(TIER_RING.inner + .6, TIER_RING.outer - .6, BEARING - TIER_PITCH / 2 + 1, BEARING + TIER_PITCH / 2 - 1)} />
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
function ExplorationRing({ tier, onTier, lang }) {
  const gesture = useRef(null);
  const [drag, setDrag] = useState(0);
  const english = lang === 'EN';
  const names = english ? ['Large islands', 'Island groups', 'Tiny island groups']
    : ['Grandes îles', 'Groupes d’îles', 'Groupes de très petites îles'];
  function down(event) {
    event.stopPropagation();
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = {
      angle: angleAt(event.currentTarget.ownerSVGElement, event),
      turned: 0,
      x: event.clientX, y: event.clientY,
      moved: false,
      target: Number(event.target.closest('[data-atlas-tier]')?.dataset.atlasTier),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const state = gesture.current;
    if (!event.isPrimary || !state) return;
    const angle = angleAt(event.currentTarget.ownerSVGElement, event);
    state.turned += mod(angle - state.angle + 180, 360) - 180;
    state.angle = angle;
    if (Math.hypot(event.clientX - state.x, event.clientY - state.y) > 6) state.moved = true;
    if (state.moved) setDrag(Math.max(-14, Math.min(14, state.turned)));
  }

  function up(event) {
    event.stopPropagation();
    const state = gesture.current;
    if (!event.isPrimary || !state) return;
    gesture.current = null;
    setDrag(0);
    if (event.type !== 'pointerup') return;
    if (state.moved) onTier(Math.max(1, Math.min(3, tier + Math.round(-state.turned / 18))));
    else if (state.target) onTier(state.target);
  }

  const rotation = (2 - tier) * 7 + drag;
  return <g className={'smp-tier-ring smp-exploration-ring' + (drag ? ' is-turning' : '')} data-exploration-ring=""
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
    aria-label={english ? 'Exploration levels' : 'Niveaux d’exploration'}>
    <g aria-hidden="true">
      <path className="smp-tier-paper" d={sector(TIER_RING.inner, TIER_RING.outer, 180, 270)} />
      <path className="smp-dial-line"
        d={arc(TIER_RING.inner, 180, 270) + ' ' + arc(TIER_RING.outer, 180, 270)} />
      <path className="smp-dial-line smp-dial-line--fine" d={arc(TIER_RING.outer - 2, 180, 270)} />
      {Array.from({ length: 19 }, (_, index) => (
        <path key={index} className="smp-dial-tick" transform={`rotate(${180 + index * 5})`}
          d={`M${TIER_RING.outer - 2} 0h${index % 3 === 0 ? -2.2 : -1.1}`} />
      ))}
    </g>
    <g className="smp-tier-band" style={{ transform: `rotate(${rotation}deg)` }}>
    <path className="smp-tier-window smp-exploration-current"
      style={{ transform: `rotate(${200 + (tier - 1) * 25}deg)` }}
      d={sector(TIER_RING.inner + 1.2, TIER_RING.outer - 4, -7, 7)} />
    {ROMAN.slice(0, 3).map((numeral, index) => {
      const angle = 200 + index * 25;
      const current = index === tier - 1;
      return <g key={numeral} className={'smp-tier-slot' + (current ? ' is-selected' : '')}
        transform={`rotate(${angle})`}
        role="button" tabIndex={0} data-atlas-tier={index + 1}
        aria-pressed={current}
        aria-label={`${numeral} · ${names[index]}`}
        onClick={event => { if (event.detail === 0) onTier(index + 1); }}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onTier(index + 1);
          }
        }}>
        <path className="smp-dial-hit"
          d={sector(TIER_RING.inner + 1.2, TIER_RING.outer - 4, -7, 7)} />
        <text className="smp-tier-label" transform={`translate(${TIER_LABEL_RADIUS} 0) rotate(${-angle})`}>{numeral}</text>
      </g>;
    })}
    </g>
  </g>;
}

export function ChartMargins({ detailTier = 5, onDetailTier, era = DEFAULT_ERA, onEra, lang = 'FR', onLang, exploration, folioOpen }) {
  const words = WORDS[lang] ?? WORDS.FR;
  const navigate = useNavigate();
  const navRef = useRef(null);
  const gesture = useRef(null);
  const wheel = useRef({ travel: 0, time: 0, rest: 0 });
  const [step, setStep] = useState(0);
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const selected = mod(step, SLOTS);
  const page = pages[mod(step, pages.length)];

  function open() {
    if (leaving) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
      if (event.target.closest('[data-exploration-ring]')) return;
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
    if (!event.isPrimary || event.button !== 0 || leaving || event.target.closest('[data-exploration-ring]')) return;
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
  return <>
  <ChartFrame dialRef={navRef} />
  <nav ref={navRef} className={'smp-chart-menu' + (drag ? ' is-turning' : '') + (leaving ? ' is-leaving' : '')}
    aria-label={words.compass} title={words.turn} inert={folioOpen || undefined}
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
      {exploration ? <ExplorationRing {...exploration} lang={lang} />
        : <TierRing tier={detailTier} onTier={onDetailTier} lang={lang} />}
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
