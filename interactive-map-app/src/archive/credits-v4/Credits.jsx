import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UI, savedLanguage, fetchCredits, creditsIn } from '../components/credits/creditsData.js';
import { EXIT, KM_PER_UNIT, pathBetween, pointAt } from '../components/credits/course.js';
import { buildRiver, TYPE } from '../components/credits/creditsRiver.js';
import PaperBoat from '../components/credits/paperBoat.js';
import { Gull, FlyingGull, Banderole } from '../components/credits/CreditsArt.jsx';
import insetChart from '../components/credits/inset-chart.webp';
import grainTexture from '../components/stylizedMapPreview/textures/paper-grain.webp';
import '../components/credits/credits.css';

// The credits (Dec 8, fourth version): the paper boat sails down one river
// that winds through the whole page, drawn like the water on the map. Each
// screen is a stop; at each credits section the names are written on the
// banks, like place names on the map. At the last section Steven Gull flies
// down and lands on the boat. At the end the river runs off the page, and a
// small inset shows the boat's real course on the archipelago.
//
// Earlier versions, kept: public/archive/credits-v1 (first river),
// public/archive/credits-v2 (map picture and cartouches),
// src/archive/credits-v3 (names on the live map).

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const TOTAL_KM = EXIT * KM_PER_UNIT;
const START_D = Math.min(70, EXIT * 0.05);

function notched(w, h, inset) {
  // Cartouche frame at the box's real size (MapGuide.jsx, notched()).
  const X0 = 0.75, Y0 = 0.75, X1 = w - 0.75, Y1 = h - 0.75, R = 13;
  const radius = R + inset, reach = Math.sqrt(radius * radius - inset * inset);
  const top = Y0 + inset, bottom = Y1 - inset, left = X0 + inset, right = X1 - inset;
  return `M${X0 + reach} ${top} H${X1 - reach} A${radius} ${radius} 0 0 0 ${right} ${Y0 + reach}` +
    ` V${Y1 - reach} A${radius} ${radius} 0 0 0 ${X1 - reach} ${bottom}` +
    ` H${X0 + reach} A${radius} ${radius} 0 0 0 ${left} ${Y1 - reach}` +
    ` V${Y0 + reach} A${radius} ${radius} 0 0 0 ${X0 + reach} ${top}`;
}

function Framed({ className, children, as: Tag = 'section', ...rest }) {
  const ref = useRef(null);
  const [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setSize([el.offsetWidth, el.offsetHeight]);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const [w, h] = size;
  return (
    <Tag ref={ref} className={className} {...rest}>
      {w > 0 && (
        <svg className="cr-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path className="cr-frame-paper" d={notched(w, h, 0) + 'Z'} />
          <path className="cr-frame-line" d={notched(w, h, 0)} />
          <path className="cr-frame-hair" d={notched(w, h, 4.5)} />
        </svg>
      )}
      {children}
    </Tag>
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
    <g className="cr-gull-say" style={{ visibility: width ? 'visible' : 'hidden' }}>
      <Banderole width={width + 7}>
        <text ref={ref} className="cr-gull-text" x="0" y="1.4" textAnchor="middle">{text}</text>
      </Banderole>
    </g>
  );
}

function useViewport() {
  const [size, setSize] = useState(() => [innerWidth, innerHeight]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Phones change the height as the address bar hides: keep the layout
        // unless the width changes or the height changes a lot.
        setSize((old) => (old[0] !== innerWidth || Math.abs(old[1] - innerHeight) > 140 ? [innerWidth, innerHeight] : old));
      });
    };
    addEventListener('resize', update);
    return () => { removeEventListener('resize', update); cancelAnimationFrame(frame); };
  }, []);
  return size;
}

export default function Credits() {
  const [lang, setLang] = useState(savedLanguage);
  const [raw, setRaw] = useState(null);
  const [failed, setFailed] = useState(false);
  const [stop, setStop] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [fontsReady, setFontsReady] = useState(false);
  const [gullLine, setGullLine] = useState(-1);
  const [gullLanded, setGullLanded] = useState(false);
  const [W, H] = useViewport();
  const ui = UI[lang];
  const credits = useMemo(() => (raw ? creditsIn(raw, lang) : null), [raw, lang]);

  const canvasRef = useRef(null);
  const boatRef = useRef(null);
  const boatDrawer = useRef(null);
  const riverRef = useRef(null);
  const flyerRef = useRef(null);
  const perchRef = useRef(null);
  const progressRef = useRef(null);
  const kmRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetchCredits().then((data) => alive && setRaw(data)).catch((error) => {
      console.error('Credits:', error);
      if (alive) setFailed(true);
    });
    Promise.all([
      document.fonts.load(`22px 'IM Fell English'`),
      document.fonts.load(`italic 500 15px 'Atlas Water Italic'`),
    ]).catch(() => {}).then(() => alive && setFontsReady(true));
    return () => { alive = false; };
  }, []);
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
  useEffect(() => {
    if (canvasRef.current && !boatDrawer.current) boatDrawer.current = new PaperBoat(canvasRef.current);
  }, []);

  function chooseLanguage(next) {
    if (next === lang) return;
    try { localStorage.setItem('atlas-lang', next); } catch { /* storage unavailable */ }
    setLang(next);
  }

  // Names are measured to place them, so wait for the fonts.
  const sections = useMemo(() => (fontsReady ? credits?.sections ?? [] : []), [credits, fontsReady]);
  const river = useMemo(() => buildRiver({ width: W, height: H, sections }), [W, H, sections]);
  const lastStation = river.stations[river.stations.length - 1];

  // ------------------------------------------------------------ Animation
  const state = useRef({ shownY: 0, time: 0, last: 0, running: false, frame: 0, stop: -1, heading: 180, gull: 'away', flight: 0, landed: false });
  const settings = useRef({});
  const gullAt = credits?.gullLines.length && lastStation ? lastStation.y - H * 0.18 : Infinity;
  useLayoutEffect(() => {
    settings.current = { paused, reduce, river, gullAt, W, H };
  }, [paused, reduce, river, gullAt, W, H]);
  const tickRef = useRef(null);

  const tick = useCallback((now) => {
    const s = state.current;
    const { paused: still, reduce: calm, river: r, gullAt, W: w, H: h } = settings.current;
    const dt = s.last ? Math.min((now - s.last) / 1000, 0.05) : 0;
    s.last = now;
    const target = scrollY;
    s.shownY = calm || !dt ? target : s.shownY + (target - s.shownY) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - s.shownY) < 0.3) s.shownY = target;
    const maxScroll = Math.max(1, r.pageHeight - h);
    // The boat sits mid-screen, and sails off the bottom at the very end.
    const leave = clamp01((s.shownY - (maxScroll - h * 0.45)) / (h * 0.45));
    const screenY = h * 0.5 + smooth(leave) * h * 0.66;
    const pageY = s.shownY + screenY;
    const x = r.centreX(pageY);
    // Heading: 180 is straight down the screen.
    const dx = r.centreX(pageY + 14) - r.centreX(pageY - 14);
    const angle = 180 - (Math.atan2(dx, 28) * 180) / Math.PI;
    const turn = ((angle - s.heading + 540) % 360) - 180;
    s.heading = calm ? angle : s.heading + turn * (dt ? 1 - Math.exp(-dt * 6) : 1);
    const moving = !still && !calm;
    if (moving) s.time += dt;
    const roll = moving ? Math.sin(s.time * 1.45) * 2.2 + Math.max(-2, Math.min(2, turn * 0.15)) : 0;
    const pitch = moving ? Math.sin(s.time * 1.1 + 0.7) * 1.1 : 0;
    const boat = boatDrawer.current;
    boat?.draw(s.heading, roll, pitch, moving ? Math.sin(s.time * 1.9) * 0.55 : 0);
    const scale = w <= 700 ? 0.82 : 1;
    if (boatRef.current) boatRef.current.style.transform = `translate(${x - 48}px, ${screenY - 48}px) scale(${scale})`;

    // Names come up as the boat nears them, and stay.
    riverRef.current?.querySelectorAll('[data-reveal]').forEach((el) => {
      const y = Number(el.dataset.reveal);
      el.style.opacity = String(smooth(clamp01((pageY - (y - h * 0.4)) / (h * 0.14))));
    });
    const done = clamp01(s.shownY / maxScroll);
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${done})`;
    if (kmRef.current) kmRef.current.textContent = String(Math.round(done * TOTAL_KM));
    const nearest = Math.round(s.shownY / h);
    if (nearest !== s.stop) { s.stop = nearest; setStop(nearest); }

    // Steven Gull: flies down to the boat at the last section, and stays.
    const apex = boat ? boat.apex() : { x: 48, y: 30 };
    const perch = [x + (apex.x - 48) * scale, screenY + (apex.y - 48) * scale];
    const wanted = pageY >= gullAt;
    if (wanted && s.gull === 'away') { s.gull = calm ? 'landed' : 'flying'; s.flight = 0; }
    if (!wanted && s.gull !== 'away') s.gull = 'away';
    if (s.gull === 'flying') {
      s.flight = Math.min(1, s.flight + dt / 2.6);
      if (s.flight >= 1) s.gull = 'landed';
    }
    const flyer = flyerRef.current;
    if (flyer) {
      if (s.gull === 'flying') {
        const e = 1 - (1 - s.flight) ** 2.2, u = 1 - e;
        const p0 = [w + 60, -50], p1 = [w * 0.7, h * 0.06], p2 = [perch[0] + 170, perch[1] - 190], p3 = [perch[0], perch[1] - 14];
        const fx = u ** 3 * p0[0] + 3 * u * u * e * p1[0] + 3 * u * e * e * p2[0] + e ** 3 * p3[0];
        const fy = u ** 3 * p0[1] + 3 * u * u * e * p1[1] + 3 * u * e * e * p2[1] + e ** 3 * p3[1];
        const size = (w <= 700 ? 2.3 : 2.8) * (1.25 - 0.25 * e);
        flyer.setAttribute('transform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${size.toFixed(2)}) rotate(${(-10 * (1 - e)).toFixed(1)})`);
        flyer.style.opacity = '1';
      } else {
        flyer.style.opacity = '0';
      }
    }
    if (perchRef.current) perchRef.current.setAttribute('transform', `translate(${perch[0].toFixed(1)} ${(perch[1] + 1).toFixed(1)}) scale(${w <= 700 ? 2.2 : 2.6})`);
    const landed = s.gull === 'landed';
    if (landed !== s.landed) { s.landed = landed; setGullLanded(landed); }

    const keepGoing = s.shownY !== target || moving || s.gull === 'flying';
    if (keepGoing && !document.hidden) s.frame = requestAnimationFrame((t) => tickRef.current(t));
    else s.running = false;
  }, []);
  useLayoutEffect(() => { tickRef.current = tick; }, [tick]);

  const request = useCallback(() => {
    const s = state.current;
    if (s.running) return;
    s.running = true;
    s.last = 0;
    s.frame = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    const s = state.current;
    s.shownY = scrollY;
    request();
    addEventListener('scroll', request, { passive: true });
    document.addEventListener('visibilitychange', request);
    return () => {
      removeEventListener('scroll', request);
      document.removeEventListener('visibilitychange', request);
      cancelAnimationFrame(s.frame);
      s.running = false;
    };
  }, [request]);
  useEffect(() => { request(); }, [paused, reduce, river, request]);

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
  let cartouche = null;
  if (failed) {
    cartouche = (
      <Framed className="cr-cartouche cr-cartouche--opening">
        <h1 className="cr-title">{lang === 'EN' ? 'Hochelaga\nArchipelago' : 'Archipel\nd’Hochelaga'}</h1>
        <div className="cr-failed" role="alert">
          <p className="cr-failed-title">{ui.failTitle}</p>
          <p>{ui.failBody}</p>
          <button type="button" className="cr-label" onClick={() => location.reload()}>{ui.retry}</button>
        </div>
      </Framed>
    );
  } else if (credits && stop <= 0) {
    cartouche = (
      <Framed className="cr-cartouche cr-cartouche--opening" key={`open-${lang}`}>
        <Kicker>{credits.page.eyebrow}</Kicker>
        <h1 className="cr-title">{credits.page.title}</h1>
        <span className="cr-rule" />
        <p className="cr-intro">{credits.page.intro}</p>
        <p className="cr-hint"><span className="cr-hint-arrow" aria-hidden="true">↓</span>{ui.scroll}</p>
      </Framed>
    );
  } else if (credits && stop >= river.stops - 1) {
    cartouche = (
      <Framed className="cr-cartouche cr-cartouche--ending" key={`end-${lang}`}>
        <Kicker>{credits.page.endingLabel}</Kicker>
        <h2 className="cr-heading">{credits.page.endingTitle}<br /><em>{credits.page.endingEm}</em></h2>
        <span className="cr-rule" />
        <p className="cr-intro">{credits.page.thanks}</p>
        <a className="cr-return" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }}>
          {credits.page.back}
        </a>
        <footer className="cr-footer"><span>{credits.page.footerLeft}</span><span>{credits.page.footerRight}</span></footer>
      </Framed>
    );
  } else if (credits) {
    const section = credits.sections[stop - 1];
    if (section) {
      cartouche = (
        <Framed className="cr-cartouche cr-cartouche--section" key={`s-${stop}-${lang}`}>
          <Kicker><span className="cr-numeral">{section.number}</span>{section.label}</Kicker>
          <h2 className="cr-heading">{section.title}</h2>
          {section.note && <><span className="cr-rule" /><p className="cr-note">{section.note}</p></>}
        </Framed>
      );
    }
  }

  const gullText = gullLine >= 0 && gullLanded ? credits?.gullLines[gullLine] : '';
  const phone = W <= 700;
  const lastAt = river.at(river.stops - 1);

  return (
    <main className="cr-page" id="top" style={{ height: river.pageHeight }}>
      <svg ref={riverRef} className="cr-river" width={W} height={river.pageHeight} viewBox={`0 0 ${W} ${river.pageHeight}`} aria-hidden="true">
        <defs>
          <pattern id="cr-grain" patternUnits="userSpaceOnUse" width="128" height="128">
            <image href={grainTexture} width="128" height="128" />
          </pattern>
          <clipPath id="cr-water-clip"><path d={river.water} /></clipPath>
        </defs>
        <g className="cr-trees">
          {river.trees.map(([x, y, s], n) => (
            <path key={n} d={`M${x.toFixed(1)} ${(y + 3.4 * s).toFixed(1)}v${(3.4 * s).toFixed(1)}M${(x - 3 * s).toFixed(1)} ${y.toFixed(1)}a${(3 * s).toFixed(2)} ${(3.2 * s).toFixed(2)} 0 1 0 ${(6 * s).toFixed(2)} 0a${(3 * s).toFixed(2)} ${(3.2 * s).toFixed(2)} 0 1 0 ${(-6 * s).toFixed(2)} 0`} />
          ))}
        </g>
        <path className="cr-hatch-bank" d={river.hatch} />
        <g className="cr-towns">
          {river.towns.map((town) => (
            <g key={town.name} transform={`translate(${town.x.toFixed(1)} ${town.y.toFixed(1)})`}>
              {/* Village mark: two little houses, as on the map. */}
              <path className="cr-village" transform={`translate(${town.side < 0 ? -12 : 0} -10)`}
                d="M0 9 V4.5 L2.5 2 L5 4.5 V9 Z M5 9 V5.5 L7.5 3 L10 5.5 V9 Z" />
              <text className="cr-town" x={town.side < 0 ? -18 : 16} y="-1" textAnchor={town.side < 0 ? 'end' : 'start'}>{town.name}</text>
            </g>
          ))}
        </g>
        <path className="cr-water" d={river.water} />
        <path className="cr-water-grain" d={river.water} fill="url(#cr-grain)" />
        <g clipPath="url(#cr-water-clip)">
          {river.banks.map((d, n) => <path key={`e${n}`} className="cr-water-edge" d={d} />)}
          {river.banks.map((d, n) => <path key={`n${n}`} className="cr-water-edge cr-water-edge--near" d={d} />)}
          {river.flow.map((d, n) => <path key={n} className={`cr-flow ${paused || reduce ? 'is-still' : ''}`} d={d} style={{ animationDelay: `${-n * 1.3}s` }} />)}
        </g>
        {river.banks.map((d, n) => <path key={n} className="cr-bank" d={d} />)}

        {river.stations.map((station, k) => (
          <g key={k}>
            <g data-reveal={station.y - 30}>
              <text className="cr-head" x={station.head.x} y={station.head.y} textAnchor={station.head.anchor}>
                <tspan className="cr-head-numeral">{station.number}</tspan>
                <tspan className="cr-head-text" dx="8">{station.text.toLocaleUpperCase(lang === 'EN' ? 'en' : 'fr')}</tspan>
              </text>
            </g>
            {station.labels.map((label, j) => (
              <g key={j} className="cr-name" data-reveal={station.y - 20 + j * 14}>
                <line className="cr-leader" x1={label.bank[0]} y1={label.bank[1]} x2={label.end[0]} y2={label.end[1]} />
                <circle className="cr-site" cx={label.bank[0]} cy={label.bank[1]} r="3.2" />
                <text className="cr-name-text" x={label.x} y={label.nameY} textAnchor={label.anchor}
                  style={{ fontSize: phone ? 19 : TYPE.NAME.size }}>{label.name}</text>
                {label.role && (
                  <text className="cr-role-text" x={label.x} y={label.roleY} textAnchor={label.anchor}
                    style={{ fontSize: phone ? 13.5 : TYPE.ROLE.size }}>{label.role}</text>
                )}
              </g>
            ))}
          </g>
        ))}
      </svg>

      {/* The real course, as an inset at the end (like the small inset maps on old charts). */}
      {credits && (
        <Framed as="figure" className="cr-inset" style={{ top: lastAt + (phone ? H * 0.02 : -H * 0.06) }}>
          <div className="cr-inset-chart">
            <img src={insetChart} alt="" width="1120" height="720" />
            <svg viewBox="0 0 1400 900" aria-hidden="true">
              <path className="cr-inset-course" d={pathBetween(START_D, EXIT)} />
              <circle className="cr-inset-start" cx={pointAt(START_D)[0]} cy={pointAt(START_D)[1]} r="9" />
            </svg>
          </div>
          <figcaption>{ui.inset}</figcaption>
        </Framed>
      )}

      <div ref={boatRef} className="cr-boat" aria-hidden="true">
        <canvas ref={canvasRef} width="96" height="96" />
      </div>

      <svg className="cr-gull-layer" aria-hidden={!gullLanded}>
        <g ref={flyerRef} className="cr-flyer" style={{ opacity: 0 }}><FlyingGull /></g>
        <g ref={perchRef}>
          <g className={`cr-perched ${gullLanded ? 'is-landed' : ''}`}>
            <g className="cr-gull-hit" role="button" tabIndex={gullLanded ? 0 : -1} aria-label={ui.gull}
              onClick={sayGull} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sayGull(); } }}>
              <rect x="-9" y="-12" width="18" height="13" fill="transparent" />
              <Gull />
            </g>
            {gullText && <g transform="translate(-4 -17)"><GullSays key={gullLine} text={gullText} /></g>}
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

      <div className="cr-cartouche-slot" aria-live="polite">{cartouche}</div>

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
          <p>Carte / Map © OpenStreetMap contributors, ODbL.</p>
        </section>
      )}
    </main>
  );
}
