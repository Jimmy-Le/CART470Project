import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './chartMarginalia.css';

const pages = [
  { name: 'Introduction', path: '/intro' },
  { name: 'Crédits', path: '/credits' },
];

export function ChartMargins() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [offset, setOffset] = useState(0);
  const gesture = useRef(null);
  const blockClick = useRef(false);
  const page = pages[((step % pages.length) + pages.length) % pages.length];
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    blockClick.current = false;
    gesture.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function distance(event) {
    const dx = event.clientX - gesture.current.x;
    const dy = gesture.current.y - event.clientY;
    return Math.abs(dx) >= Math.abs(dy) ? dx : dy;
  }
  function finish(event) {
    if (!gesture.current || !event.isPrimary) return;
    const travel = distance(event);
    if (event.type === 'pointerup' && Math.abs(travel) >= 14) {
      setStep(value => value + Math.sign(travel));
      blockClick.current = true;
    }
    gesture.current = null;
    setOffset(0);
  }
  return <nav className="smp-chart-menu" aria-label="Navigation à la boussole">
    <button className="smp-compass-dial" aria-label={'Ouvrir : ' + page.name}
      title="Glisser pour choisir, cliquer pour ouvrir"
      onPointerDown={start} onPointerMove={event => {
        if (gesture.current && event.isPrimary) setOffset(Math.max(-80, Math.min(80, distance(event) * 2)));
      }} onPointerUp={finish} onPointerCancel={finish}
      onKeyDown={event => {
        if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        setStep(value => value + (event.key === 'ArrowRight' ? 1 : -1));
      }}
      onClick={event => {
        if (!blockClick.current || event.detail === 0) navigate(page.path);
        blockClick.current = false;
      }}>
      <svg viewBox="-50 -50 100 100" aria-hidden="true" fill="none" stroke="currentColor">
        <circle r="44" fill="#ece2c9" fillOpacity=".94"/><circle r="40"/><circle r="34" strokeWidth=".65"/>
        {Array.from({ length: 32 }, (_, i) => <path key={i} transform={'rotate('+i*11.25+')'} d={i%4 ? 'M0 -39v2' : 'M0 -40v5'}/>)}
        <g className="smp-compass-needle" style={{ transform: 'rotate('+(180*step+offset)+'deg)', transitionDuration: offset ? '0ms' : undefined }}>
          {[45,135,225,315,0,90,180,270].map(angle => {
            const tip = angle % 90 ? -18 : -32;
            return <g key={angle} transform={'rotate('+angle+')'}>
              <path d={'M0 0 L-5 -5 L0 '+tip+'Z'} fill={angle === 0 ? '#944d39' : '#5d5849'}/>
              <path d={'M0 0 L5 -5 L0 '+tip+'Z'} fill="#dfd1b0"/>
            </g>;
          })}
          <circle r="3" fill="#8c7052"/>
        </g>
      </svg>
    </button>
    <div className="smp-bearing">
      <button aria-label="Destination précédente" onClick={() => setStep(value => value-1)}>‹</button>
      <a href={page.path} aria-live="polite" onClick={event => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault(); navigate(page.path);
        }
      }}>{page.name}</a>
      <button aria-label="Destination suivante" onClick={() => setStep(value => value+1)}>›</button>
    </div>
  </nav>;
}
