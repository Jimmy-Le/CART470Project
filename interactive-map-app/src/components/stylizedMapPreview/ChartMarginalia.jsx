import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './chartMarginalia.css';

const pages = [
  { name: 'Introduction', path: '/intro' },
  { name: 'Crédits', path: '/credits' },
];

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
          <circle cx={width} cy={height} r={dial * .98 + 5} fill="#000" />
        </mask>
      </defs>
      <g mask="url(#smp-frame-mask)">
        <rect className="smp-neatline" x={outer} y={outer} width={width - outer * 2} height={height - outer * 2} />
        <rect className="smp-neatline smp-neatline--inner" x={inner} y={inner} width={width - inner * 2} height={height - inner * 2} />
      </g>
    </>}
  </svg>;
}

export function ChartMargins() {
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
    if (!event.isPrimary || event.button !== 0 || leaving) return;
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
    aria-label="Navigation à la boussole" title="Tourner le cadran pour choisir une page"
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <svg viewBox="-100 -100 100 100" aria-hidden="true">
      <defs>
        <path id="smp-dial-label-arc" d={arc(LABEL_RADIUS, BEARING - PITCH, BEARING + PITCH)} />
      </defs>
      <g className="smp-dial-face">
        <circle r="98" className="smp-dial-paper" />
        <circle r="97" className="smp-dial-line" />
        <circle r="94.5" className="smp-dial-line smp-dial-line--fine" />
        <circle r="62" className="smp-dial-line smp-dial-line--fine" />
      </g>
      {/* Fixed reading window: the selected page turns into it. */}
      <path className="smp-dial-window-paper" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
      <g className="smp-dial-ring" style={{ transform: 'rotate(' + rotation + 'deg)' }}>
        {Array.from({ length: 120 }, (_, i) => <path key={i} className="smp-dial-tick"
          transform={'rotate(' + i * 3 + ')'} d={i % 5 ? 'M90 0h4.5' : 'M87 0h7.5'} />)}
        {Array.from({ length: SLOTS }, (_, slot) => {
          const name = pages[slot % pages.length].name;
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
      <g className="smp-dial-rose" data-hub>
        <circle r="60" className="smp-dial-hit" />
        <g className="smp-dial-star">
          {[-22.5, -67.5].map(angle => <g key={angle} transform={'rotate(' + angle + ')'}>
            <path d="M0 0L3 -3L0 -36Z" className="smp-rose-dark" />
            <path d="M0 0L-3 -3L0 -36Z" className="smp-rose-light" />
          </g>)}
          <g transform="rotate(-45)">
            <path d="M0 0L4.5 -4.5L0 -60Z" className="smp-rose-index" />
            <path d="M0 0L-4.5 -4.5L0 -60Z" className="smp-rose-index smp-rose-index--light" />
          </g>
          <circle r="5" className="smp-rose-hub" />
        </g>
      </g>
      <g className="smp-dial-window" data-hub>
        <path className="smp-dial-window-hit" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
        <path className="smp-dial-window-rim" d={sector(WINDOW.inner, WINDOW.outer, WINDOW.from, WINDOW.to)} />
        <path className="smp-dial-window-rim smp-dial-window-rim--inner"
          d={sector(WINDOW.inner + 1.6, WINDOW.outer - 1.6, WINDOW.from + 1.4, WINDOW.to - 1.4)} />
      </g>
      <path className="smp-dial-pointer" transform={'rotate(' + BEARING + ')'} d="M99 0l5 -3.2v6.4Z" />
    </svg>
    <button type="button" className="smp-dial-open" data-hub aria-label={'Ouvrir : ' + page.name}
      onClick={event => { if (event.detail === 0) open(); }}
      onKeyDown={event => {
        const keys = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
        if (!keys[event.key]) return;
        event.preventDefault();
        setStep(value => value + keys[event.key]);
      }} />
    {/* Title-piece set into the bottom neatline, level with the map frame. */}
    <button type="button" tabIndex={-1}
      className={'smp-dial-cartouche' + (leaving ? ' is-leaving' : '')}
      aria-label={'Ouvrir : ' + page.name}
      onPointerDown={event => event.stopPropagation()}
      onClick={open}>
      <span key={page.name} className="smp-dial-cartouche-page">{page.name}</span>
      <span className="smp-dial-cartouche-sep" aria-hidden="true">·</span>
      <span className="smp-dial-cartouche-open" aria-hidden="true">Ouvrir ›</span>
    </button>
    <span className="smp-dial-status" aria-live="polite">{page.name}</span>
  </nav>
  </>;
}
