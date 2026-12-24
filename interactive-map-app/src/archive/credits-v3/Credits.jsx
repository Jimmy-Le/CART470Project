import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StylizedMapPreview from '../components/stylizedMapPreview/StylizedMapPreview.jsx';
import { UI, savedLanguage, fetchCredits, creditsIn } from '../components/credits/creditsData.js';
import { EXIT, TOTAL, KM_PER_UNIT, pointAt, pathBetween } from '../components/credits/course.js';
import { START, TYPE, layoutCredits, mapObstacles } from '../components/credits/creditsLayout.js';
import { PaperBoat, Gull, Banderole } from '../components/credits/CreditsArt.jsx';
import '../components/credits/credits.css';

// The credits as a voyage on the map itself (Dec 8). The real map
// (StylizedMapPreview, so it is sharp at any zoom and always matches /map)
// fills the screen; scrolling sails the paper boat down the St. Lawrence and
// the credits are written on the chart along its course, like place names.
// Each section is a station on the course; its heading and title show in
// the cartouche in the corner. At the end the camera pulls back to the whole
// archipelago, with every name along the river.
//
// Earlier versions: public/archive/credits-v1 (drawn river) and
// public/archive/credits-v2 (map as a picture, cartouches over it).

const smooth = (t) => t * t * (3 - 2 * t);
// Slow near a stop, faster between two (a little dwell at each end).
const travel = (u) => smooth(Math.max(0, Math.min(1, (u - 0.14) / 0.72)));

function useFrameArt(ref) {
  // Cartouche frame drawn at the box's real size (MapGuide.jsx, notched()).
  const [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setSize([el.offsetWidth, el.offsetHeight]);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
function notched(w, h, inset) {
  const X0 = 0.75, Y0 = 0.75, X1 = w - 0.75, Y1 = h - 0.75, R = 13;
  const radius = R + inset, reach = Math.sqrt(radius * radius - inset * inset);
  const top = Y0 + inset, bottom = Y1 - inset, left = X0 + inset, right = X1 - inset;
  return `M${X0 + reach} ${top} H${X1 - reach} A${radius} ${radius} 0 0 0 ${right} ${Y0 + reach}` +
    ` V${Y1 - reach} A${radius} ${radius} 0 0 0 ${X1 - reach} ${bottom}` +
    ` H${X0 + reach} A${radius} ${radius} 0 0 0 ${left} ${Y1 - reach}` +
    ` V${Y0 + reach} A${radius} ${radius} 0 0 0 ${X0 + reach} ${top}`;
}

function Cartouche({ mode, children }) {
  const ref = useRef(null);
  const [w, h] = useFrameArt(ref);
  return (
    <section ref={ref} className={`cr-cartouche cr-cartouche--${mode}`} aria-live="polite">
      {w > 0 && (
        <svg className="cr-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <defs>
            <radialGradient id="cr-paper-tone" cx="50%" cy="45%" r="75%">
              <stop offset="0" stopColor="#ECE5D2" /><stop offset=".7" stopColor="#E2D9C2" /><stop offset="1" stopColor="#D6CCB2" />
            </radialGradient>
          </defs>
          <path className="cr-frame-paper" d={notched(w, h, 0) + 'Z'} />
          <path className="cr-frame-line" d={notched(w, h, 0)} />
          <path className="cr-frame-hair" d={notched(w, h, 4.5)} />
        </svg>
      )}
      <div className="cr-cartouche-text">{children}</div>
    </section>
  );
}

function Kicker({ children }) {
  return <p className="cr-kicker"><span className="cr-kicker-rule" />{children}<span className="cr-kicker-rule" /></p>;
}

// What the gull says, on a ribbon sized to the words once they are drawn.
function GullSays({ text }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => { setWidth(ref.current?.getComputedTextLength() ?? 0); }, [text]);
  return (
    <g transform="translate(0 -40)">
      <g className="cr-gull-say" style={{ visibility: width ? 'visible' : 'hidden' }}>
        <Banderole width={width + 7}>
          <text ref={ref} className="cr-gull-text" x="0" y="1.4" textAnchor="middle">{text}</text>
        </Banderole>
      </g>
    </g>
  );
}

export default function Credits() {
  const [lang, setLang] = useState(savedLanguage);
  const [raw, setRaw] = useState(null);
  const [failed, setFailed] = useState(false);
  const [layout, setLayout] = useState(null);
  const [stop, setStop] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [gullLine, setGullLine] = useState(-1);
  const [gullAboard, setGullAboard] = useState(false);
  const ui = UI[lang];
  const credits = useMemo(() => (raw ? creditsIn(raw, lang) : null), [raw, lang]);

  const mapRef = useRef(null);
  const overlayRef = useRef(null);
  const worldRef = useRef(null);
  const boatRef = useRef(null);
  const bobRef = useRef(null);
  const courseRef = useRef(null);
  const progressRef = useRef(null);
  const kmRef = useRef(null);

  // Load the credits once.
  useEffect(() => {
    let alive = true;
    fetchCredits().then((data) => alive && setRaw(data)).catch((error) => {
      console.error('Credits:', error);
      if (alive) setFailed(true);
    });
    return () => { alive = false; };
  }, []);

  // No scrollbar on this page: the scale bar shows how far the boat is.
  useEffect(() => {
    document.documentElement.classList.add('cr-no-scrollbar');
    return () => document.documentElement.classList.remove('cr-no-scrollbar');
  }, []);
  useEffect(() => { document.title = ui.pageTitle; }, [ui]);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduce(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  function chooseLanguage(next) {
    if (next === lang) return;
    try { localStorage.setItem('atlas-lang', next); } catch { /* storage unavailable */ }
    setLayout(null);
    setLang(next);
  }

  // Place the names once the map has drawn its own names (they are obstacles).
  useEffect(() => {
    if (!credits) return undefined;
    let cancelled = false;
    const sections = credits.sections.map((s) => ({ ...s, lang }));
    (async () => {
      await Promise.all([
        document.fonts.load(`10px 'IM Fell English'`),
        document.fonts.load(`italic 500 10px 'Atlas Water Italic'`),
      ]).catch(() => {});
      // Give the map time to load its islands and names.
      await new Promise((resolve) => setTimeout(resolve, 900));
      if (cancelled) return;
      const svg = mapRef.current?.querySelector('.smp-map > svg');
      const camera = svg?.querySelector('.smp-camera');
      const saved = camera?.style.transform;
      if (camera) camera.style.transform = 'none';
      const obstacles = mapObstacles(svg);
      if (camera) camera.style.transform = saved;
      setLayout(layoutCredits(sections, obstacles));
    })();
    return () => { cancelled = true; };
  }, [credits, lang]);

  const sectionCount = credits?.sections.length ?? 0;
  const stopsCount = sectionCount + 2; // opening, stations, ending

  // ------------------------------------------------------------ Camera
  const sceneAt = useCallback((y) => {
    const svg = mapRef.current?.querySelector('.smp-map > svg');
    if (!svg) return null;
    const W = innerWidth, H = innerHeight, phone = W <= 700;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    const stations = layout?.map((s) => s.d) ?? [];
    const distances = [START, ...stations, TOTAL];
    const last = distances.length - 1;
    const position = Math.max(0, Math.min(last, (y / maxScroll) * last));
    const i = Math.min(last - 1, Math.floor(position));
    const e = last > 0 ? travel(position - i) : 0;
    const d = distances[i] + (distances[i + 1] - distances[i]) * e;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const k = ctm.a, ox = ctm.e - svg.getBoundingClientRect().left, oy = ctm.f - svg.getBoundingClientRect().top;
    const zoomIn = (phone ? Math.max(W / 240, H / 540) : Math.min(W / 540, H / 350)) / k;
    const zoomOut = (phone ? W / 940 : Math.max(W / 1400, H / 900)) / k;
    const [px, py] = pointAt(d);
    const ax = (phone ? 0.5 : 0.64) * W, ay = (phone ? 0.72 : 0.58) * H;
    // Close-up: boat at its anchor, not showing past the chart's sides.
    const clamp = (t, size, view, offset, z) => {
      const lo = (view - offset) / k - size * z, hi = -offset / k;
      return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, t));
    };
    const tx = clamp((ax - ox) / k - zoomIn * px, 1400, W, ox, zoomIn);
    const ty = phone ? (ay - oy) / k - zoomIn * py : clamp((ay - oy) / k - zoomIn * py, 900, H, oy, zoomIn);
    // Towards the ending the camera pulls back to the whole chart.
    const out = i === last - 1 ? e : 0;
    let z = zoomIn, cx = ((W / 2 - ox) / k - tx) / zoomIn, cy = ((H / 2 - oy) / k - ty) / zoomIn;
    let sx = W / 2, sy = H / 2;
    if (out > 0) {
      z = Math.exp(Math.log(zoomIn) + (Math.log(zoomOut) - Math.log(zoomIn)) * out);
      cx += (735 - cx) * out;
      cy += (450 - cy) * out;
      sy += ((phone ? H * 0.68 : H / 2) - sy) * out;
    }
    return { d, z, tx: (sx - ox) / k - cx * z, ty: (sy - oy) / k - cy * z, position, zoomIn };
  }, [layout]);

  // ------------------------------------------------------------ Animation
  const state = useRef({ shownY: 0, time: 0, last: 0, running: false, frame: 0, stop: 0, gull: false });
  const settings = useRef({ paused, reduce, gullFrom: Infinity });
  settings.current.paused = paused;
  settings.current.reduce = reduce;
  settings.current.gullFrom = credits?.gullLines.length && layout?.length ? layout[layout.length - 1].d - 25 : Infinity;

  const tick = useCallback((now) => {
    const s = state.current;
    const { paused: still, reduce: calm } = settings.current;
    const dt = s.last ? Math.min((now - s.last) / 1000, 0.05) : 0;
    s.last = now;
    const target = scrollY;
    s.shownY = calm || !dt ? target : s.shownY + (target - s.shownY) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - s.shownY) < 0.3) s.shownY = target;
    const scene = sceneAt(s.shownY);
    if (scene) {
      const transform = `translate(${scene.tx}px, ${scene.ty}px) scale(${scene.z})`;
      const camera = mapRef.current?.querySelector('.smp-camera');
      if (camera) camera.style.transform = transform;
      if (worldRef.current) worldRef.current.style.transform = transform;
      const [px, py] = pointAt(scene.d);
      // Boat a little smaller as the camera pulls back, so it stays a mark.
      const size = 1.25 * Math.max(0.55, Math.min(1, scene.z / scene.zoomIn) ** 0.5);
      boatRef.current?.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${size.toFixed(3)})`);
      const moving = !still && !calm;
      if (moving) s.time += dt;
      const roll = moving ? Math.sin(s.time * 1.4) * 2.4 : 0;
      const lift = moving ? Math.sin(s.time * 1.1 + 0.6) * 0.35 : 0;
      bobRef.current?.setAttribute('transform', `translate(0 ${lift.toFixed(2)}) rotate(${roll.toFixed(2)})`);
      courseRef.current?.setAttribute('d', scene.d > START + 0.5 ? pathBetween(START, scene.d) : '');
      const done = Math.max(0, Math.min(1, (scene.d - START) / (EXIT - START)));
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${done})`;
      if (kmRef.current) kmRef.current.textContent = String(Math.round(Math.max(0, Math.min(scene.d, EXIT) - START) * KM_PER_UNIT));
      // A station's heading and names appear one after another as the boat
      // comes near it, and stay.
      overlayRef.current?.querySelectorAll('[data-reveal]').forEach((el) => {
        const at = Number(el.dataset.reveal);
        el.style.opacity = String(smooth(Math.max(0, Math.min(1, (scene.d - (at - 34)) / 16))));
      });
      const nearest = Math.round(scene.position);
      if (nearest !== s.stop) { s.stop = nearest; setStop(nearest); }
      const aboard = scene.d >= settings.current.gullFrom;
      if (aboard !== s.gull) { s.gull = aboard; setGullAboard(aboard); }
    }
    const keepGoing = s.shownY !== target || (!still && !calm);
    if (keepGoing && !document.hidden) s.frame = requestAnimationFrame(tick);
    else s.running = false;
  }, [sceneAt]);

  const request = useCallback(() => {
    const s = state.current;
    if (s.running) return;
    s.running = true;
    s.last = 0;
    s.frame = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    state.current.shownY = scrollY;
    request();
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    document.addEventListener('visibilitychange', request);
    return () => {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
      document.removeEventListener('visibilitychange', request);
      cancelAnimationFrame(state.current.frame);
      state.current.running = false;
    };
  }, [request]);
  useEffect(() => { request(); }, [paused, reduce, layout, request]);

  // The gull talks when clicked; the ribbon folds away after a while.
  useEffect(() => {
    if (gullLine < 0) return undefined;
    const timer = setTimeout(() => setGullLine(-1), 6500);
    return () => clearTimeout(timer);
  }, [gullLine]);
  const gullCount = useRef(0);
  function sayGull() {
    if (!credits?.gullLines.length) return;
    setGullLine(gullCount.current++ % credits.gullLines.length);
  }

  // ------------------------------------------------------------ Cartouche
  let cartouche;
  if (failed) {
    cartouche = (
      <Cartouche mode="opening">
        <h1 className="cr-title">{lang === 'EN' ? 'Hochelaga Archipelago' : 'Archipel d’Hochelaga'}</h1>
        <div className="cr-failed" role="alert">
          <p className="cr-failed-title">{ui.failTitle}</p>
          <p>{ui.failBody}</p>
          <button type="button" className="cr-label" onClick={() => location.reload()}>{ui.retry}</button>
        </div>
      </Cartouche>
    );
  } else if (!credits) {
    cartouche = null;
  } else if (stop === 0) {
    cartouche = (
      <Cartouche mode="opening" key={`open-${lang}`}>
        <Kicker>{credits.page.eyebrow}</Kicker>
        <h1 className="cr-title">{credits.page.title}</h1>
        <span className="cr-rule" />
        <p className="cr-intro">{credits.page.intro}</p>
        <p className="cr-hint"><span className="cr-hint-arrow" aria-hidden="true">↓</span>{ui.scroll}</p>
      </Cartouche>
    );
  } else if (stop >= stopsCount - 1) {
    cartouche = (
      <Cartouche mode="ending" key={`end-${lang}`}>
        <Kicker>{credits.page.endingLabel}</Kicker>
        <h2 className="cr-heading">{credits.page.endingTitle}<br /><em>{credits.page.endingEm}</em></h2>
        <span className="cr-rule" />
        <p className="cr-intro">{credits.page.thanks}</p>
        <a className="cr-return" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }}>
          {credits.page.back}
        </a>
        <p className="cr-attribution">
          Carte / Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL.
        </p>
        <footer className="cr-footer"><span>{credits.page.footerLeft}</span><span>{credits.page.footerRight}</span></footer>
      </Cartouche>
    );
  } else {
    const section = credits.sections[stop - 1];
    cartouche = (
      <Cartouche mode="section" key={`s-${stop}-${lang}`}>
        <Kicker><span className="cr-numeral">{section.number}</span>{section.label}</Kicker>
        <h2 className="cr-heading">{section.title}</h2>
        {section.note && <><span className="cr-rule" /><p className="cr-note">{section.note}</p></>}
      </Cartouche>
    );
  }

  const gullText = gullLine >= 0 ? credits?.gullLines[gullLine] : '';

  return (
    <main className="cr-page" id="top">
      <div className="cr-map" ref={mapRef} inert>
        <StylizedMapPreview key={lang} className="cr-map-chart" />
      </div>

      <svg ref={overlayRef} className="cr-overlay" viewBox="0 0 1400 900" aria-hidden="true">
        <g ref={worldRef} className="cr-world">
          <path ref={courseRef} className="cr-course" />
          {layout?.map((station, k) => (
            <g key={k} className="cr-station">
              <g data-reveal={station.d - 14}>
                <text className="cr-head" x={station.head.x} y={station.head.y} textAnchor="middle">
                  <tspan className="cr-head-numeral">{station.number}</tspan>
                  <tspan className="cr-head-text" dx="3">{station.text}</tspan>
                </text>
              </g>
              {station.labels.map((label, j) => (
                <g key={j} className="cr-name" data-reveal={station.d - 10 + j * 5}>
                  <line className="cr-leader" x1={label.mark[0]} y1={label.mark[1]} x2={label.at[0]} y2={label.at[1]} />
                  <circle className="cr-site" cx={label.mark[0]} cy={label.mark[1]} r="1.15" />
                  <text className="cr-name-text" x={label.textX} y={label.nameY} textAnchor={label.anchor}
                    style={{ fontSize: TYPE.name.size }}>{label.name}</text>
                  {label.role && (
                    <text className="cr-role-text" x={label.textX} y={label.roleY} textAnchor={label.anchor}
                      style={{ fontSize: TYPE.role.size }}>{label.role}</text>
                  )}
                </g>
              ))}
            </g>
          ))}
          <g ref={boatRef} className="cr-boat">
            <g ref={bobRef}>
              <PaperBoat />
              {/* Steven Gull perches on the tip of the sail. */}
              <g transform="translate(0.4 -16.7) scale(.9)">
                <g className={`cr-gull ${gullAboard ? 'is-aboard' : ''}`}>
                  <g className="cr-gull-hit" role="button" aria-label={ui.gull} onClick={sayGull}>
                    <rect x="-9" y="-13" width="18" height="14" fill="transparent" />
                    <Gull />
                  </g>
                </g>
              </g>
            </g>
            {gullText && <GullSays key={gullLine} text={gullText} />}
          </g>
        </g>
      </svg>

      <header className="cr-topbar">
        <Link className="cr-label cr-back" to="/map">{ui.backToMap}</Link>
        <div className="cr-label cr-lang" role="group" aria-label="Langue / Language">
          <button type="button" lang="fr" aria-pressed={lang === 'FR'} onClick={() => chooseLanguage('FR')}>
            <span className="cr-long">Français</span><span className="cr-short">FR</span>
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" lang="en" aria-pressed={lang === 'EN'} onClick={() => chooseLanguage('EN')}>
            <span className="cr-long">English</span><span className="cr-short">EN</span>
          </button>
        </div>
        <button type="button" className="cr-label" aria-pressed={paused} disabled={reduce} onClick={() => setPaused((p) => !p)}>
          {reduce ? ui.reduced : paused ? ui.resume : ui.pause}
        </button>
      </header>

      <div className="cr-cartouche-slot">{cartouche}</div>

      {gullAboard && credits?.gullLines.length > 0 && (
        <button type="button" className="cr-sr-only" onClick={sayGull}>{ui.gull}</button>
      )}

      <div className="cr-scale" aria-hidden="true">
        <div className="cr-scale-bar"><span ref={progressRef} className="cr-scale-fill" /></div>
        <div className="cr-scale-text"><span ref={kmRef}>0</span> {ui.km}</div>
      </div>

      {/* The whole list for screen readers and search, in reading order. */}
      {credits && (
        <section className="cr-sr-only" aria-label={ui.listTitle}>
          {credits.sections.map((section, k) => (
            <div key={k}>
              <h2>{section.number}. {section.label}: {section.title}</h2>
              <ul>{section.people.map((p, j) => <li key={j}>{p.role ? `${p.role}: ` : ''}{p.name}</li>)}</ul>
              {section.note && <p>{section.note}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Scroll length: about one screen per stop. */}
      <div className="cr-scroll" style={{ height: `${Math.max(2, stopsCount) * 100}vh` }} />
    </main>
  );
}
