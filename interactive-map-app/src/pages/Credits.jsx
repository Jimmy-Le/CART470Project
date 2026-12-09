import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UI, savedLanguage, fetchCredits, creditsIn } from '../components/credits/creditsData.js';
import PaperCity from '../components/credits/paperCity.js';
import { FOLD_SECONDS } from '../components/credits/foldIntro.js';
import { FOLD_URLS, coverBoxes, foldSheet, loadFoldImages } from '../components/credits/foldMap.js';
import '../components/credits/credits.css';

// The credits (Dec 8, fifth version): a paper-cut Montréal street seen from
// the side, in three.js (components/credits/paperCity.js). The paper boat
// sails along the water in front; each credits section is a street with a
// blue street sign, and its names hang on clotheslines. Scroll, use the
// arrow keys, or on a touch screen swipe along the boat's way (to the
// right, or up) to sail on.
//
// Earlier versions, kept: public/archive/credits-v1 and credits-v2,
// src/archive/credits-v3 (names on the live map) and credits-v4 (river).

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

function Framed({ className, children }) {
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
    <section ref={ref} className={className}>
      {w > 0 && (
        <svg className="cr-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path className="cr-frame-paper" d={notched(w, h, 0) + 'Z'} />
          <path className="cr-frame-line" d={notched(w, h, 0)} />
          <path className="cr-frame-hair" d={notched(w, h, 4.5)} />
        </svg>
      )}
      {children}
    </section>
  );
}

function Kicker({ children }) {
  return <p className="cr-kicker"><span className="cr-kicker-rule" />{children}<span className="cr-kicker-rule" /></p>;
}

export default function Credits() {
  const [lang, setLang] = useState(savedLanguage);
  const [raw, setRaw] = useState(null);
  const [failed, setFailed] = useState(false);
  const [stop, setStop] = useState(0);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [fontsReady, setFontsReady] = useState(false);
  const [gullLine, setGullLine] = useState(-1);
  const [phone, setPhone] = useState(() => innerWidth / innerHeight < 0.9);
  const [webglFailed, setWebglFailed] = useState(false);
  // Coming from the map (its Crédits link passes { fold: true }), the map
  // folds into the boat first; going back, it unfolds. Not with reduced motion.
  const location = useLocation();
  const [folding] = useState(() => !!location.state?.fold && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [chart, setChart] = useState(undefined); // the map pictures { center, wide }, or null if they failed
  // The fold's own clock (seconds), moved on by frame time, at most 1/30 s a
  // frame: a slow frame pauses the fold instead of making it jump ahead.
  const fold = useRef({ clock: null, skip: false, done: false, leave: null, left: false });
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  useEffect(() => { navigateRef.current = navigate; }, [navigate]);
  const pageRef = useRef(null);
  const coverRef = useRef(null);
  const ui = UI[lang];
  const credits = useMemo(() => (raw ? creditsIn(raw, lang) : null), [raw, lang]);

  const canvasRef = useRef(null);
  const cityRef = useRef(null);
  const sayRef = useRef(null);
  const progressRef = useRef(null);
  const motion = useRef({ target: 0, shown: 0, max: 1, velocity: 0 });
  // The water and the boat always move, unless the system asks for reduced motion.
  const live = useRef({ reduce });
  useLayoutEffect(() => { live.current = { reduce }; }, [reduce]);

  useEffect(() => {
    let alive = true;
    fetchCredits().then((data) => alive && setRaw(data)).catch((error) => {
      console.error('Credits:', error);
      if (alive) setFailed(true);
    });
    Promise.all([
      document.fonts.load(`48px 'IM Fell English'`),
      document.fonts.load(`italic 500 32px 'Atlas Water Italic'`),
    ]).catch(() => {}).then(() => alive && setFontsReady(true));
    loadFoldImages().then((images) => alive && setChart(images)).catch(() => alive && setChart(null));
    // A reload should not fold again: forget the router state.
    if (window.history.state?.usr) window.history.replaceState({ ...window.history.state, usr: null }, '');
    document.documentElement.classList.add('cr-street');
    return () => { alive = false; document.documentElement.classList.remove('cr-street'); };
  }, []);
  useEffect(() => { document.title = ui.pageTitle; }, [ui]);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduce(query.matches);
    query.addEventListener('change', change);
    const turn = () => setPhone(innerWidth / innerHeight < 0.9);
    addEventListener('resize', turn);
    return () => { query.removeEventListener('change', change); removeEventListener('resize', turn); };
  }, []);

  // Back to the map: fold the boat back into the map, then go.
  function leave(event) {
    const city = cityRef.current, f = fold.current;
    if (reduce || !city || !chart || event.metaKey || event.ctrlKey || event.shiftKey) return; // plain link
    event.preventDefault();
    if (f.leave) { f.skip = true; return; }
    f.done = true; f.skip = false;
    f.leave = { clock: 0 };
    city.startLeaving(foldSheet(chart, innerWidth, innerHeight));
  }

  function chooseLanguage(next) {
    if (next === lang) return;
    try { localStorage.setItem('atlas-lang', next); } catch { /* storage unavailable */ }
    setLang(next);
  }

  // Build the street once the credits and fonts are in (again on a change
  // of language or orientation). The boat keeps its place.
  useEffect(() => {
    if (!fontsReady || chart === undefined || !canvasRef.current) return undefined;
    // Folding: build the street once, with the names (not once before them
    // and again after, which stalled the start of the fold).
    if (folding && !fold.current.done && !credits && !failed) return undefined;
    const sections = credits?.sections ?? [];
    let city;
    try {
      const sheet = folding && chart && !fold.current.done ? foldSheet(chart, innerWidth, innerHeight) : null;
      city = new PaperCity(canvasRef.current, { sections, phone, gullLines: credits?.gullLines, width: innerWidth, height: innerHeight, chart: chart?.center, sheet });
    } catch (error) {
      console.error('Credits: WebGL', error);
      queueMicrotask(() => setWebglFailed(true));
      return undefined;
    }
    cityRef.current = city;
    const m = motion.current;
    if (import.meta.env.DEV) Object.assign(window, { __credits: m, __city: city, __fold: fold.current }); // for checking in the browser
    m.max = city.stops.length - 1;
    m.target = Math.min(m.target, m.max);
    m.shown = Math.min(m.shown, m.max);
    let frame = 0, last = 0, time = 0, shownStop = -1, drawn = 0;
    const size = () => city.resize(innerWidth, innerHeight);
    size();
    addEventListener('resize', size);
    const loop = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.25) : 0;
      last = now;
      const { reduce: calm } = live.current;
      // A little momentum after a swipe, then ease towards the target.
      if (Math.abs(m.velocity) > 0.0005) {
        m.target = Math.max(0, Math.min(m.max, m.target + m.velocity * dt));
        m.velocity *= Math.exp(-dt * 3.2);
      }
      m.shown = calm ? m.target : m.shown + (m.target - m.shown) * (1 - Math.exp(-dt * 4.5));
      if (!calm) time += dt;
      // The fold: its clock starts once the names are in (or failed), and
      // goes on across rebuilds; any input skips it.
      const f = fold.current;
      let introTime = null;
      const step = Math.min(dt, 1 / 30);
      drawn += 1;
      if (f.leave) {
        // Back to the map: the fold played backwards, a little quicker;
        // when the sheet lies over the screen, the map page takes over.
        f.leave.clock = f.skip ? FOLD_SECONDS : (f.leave.clock ?? 0) + step * 1.2;
        let back = Math.max(0, FOLD_SECONDS - f.leave.clock);
        if (import.meta.env.DEV && f.freeze != null) back = f.freeze + 1e-6; // for checking frames
        introTime = back;
        if (back <= 0 && !f.left) { f.left = true; navigateRef.current('/map', { state: { unfold: true } }); }
      } else if (city.intro && !f.done) {
        // Start once the names are in and the first frames are drawn (the
        // very first frames of a new street are slow); any input skips.
        if (f.clock == null && (credits || failed) && drawn > 3) f.clock = 0;
        if (f.clock != null) f.clock = f.skip ? FOLD_SECONDS : f.clock + step;
        introTime = f.clock ?? 0;
        if (import.meta.env.DEV && f.freeze != null) introTime = f.freeze; // for checking frames
        m.target = m.shown = m.velocity = 0;
        if (introTime >= FOLD_SECONDS) { f.done = true; introTime = null; }
      }
      pageRef.current?.classList.toggle('is-folding', (!!city.intro && !f.done) || !!f.leave);
      city.update(m.shown, time, { calm, introTime: introTime ?? Infinity });
      if (coverRef.current) coverRef.current.hidden = true; // the sheet in the scene takes over
      const done = Math.max(0, Math.min(1, m.shown / m.max));
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${done})`;
      const nearest = Math.round(m.shown);
      if (nearest !== shownStop) { shownStop = nearest; setStop(nearest); }
      const head = city.gullScreen();
      if (sayRef.current) {
        sayRef.current.style.visibility = head ? 'visible' : 'hidden';
        if (head) sayRef.current.style.transform = `translate(${head[0]}px, ${head[1]}px)`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', size);
      city.dispose();
      cityRef.current = null;
    };
  }, [credits, failed, fontsReady, phone, chart, folding]);

  // Steven Gull talks when clicked or tapped (set up before the input below).
  const gullCount = useRef(0);
  const sayGullRef = useRef(null);
  const sayGull = useCallback(() => {
    if (!credits?.gullLines.length) return;
    setGullLine(gullCount.current++ % credits.gullLines.length);
  }, [credits]);
  useEffect(() => { sayGullRef.current = sayGull; }, [sayGull]);

  // ---- Sailing: wheel, keys, and swipes along the boat's way.
  useEffect(() => {
    const m = motion.current;
    // While the map is folding, the first scroll, key, tap or click skips it.
    const skipping = () => {
      const f = fold.current;
      if (f.leave) { f.skip = true; return true; }
      if (!cityRef.current?.intro || f.done) return false;
      f.skip = true;
      return true;
    };
    const go = (stops) => { m.target = Math.max(0, Math.min(m.max, m.target + stops)); };
    const wheel = (event) => {
      event.preventDefault();
      if (skipping()) return;
      const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * unit;
      m.velocity = 0;
      go(delta / (innerHeight * 1.1));
    };
    const key = (event) => {
      if (event.target.closest?.('button, a, input')) return;
      if (skipping()) { event.preventDefault(); return; }
      const step = { ArrowRight: 0.35, ArrowDown: 0.35, ArrowLeft: -0.35, ArrowUp: -0.35, PageDown: 1, PageUp: -1, ' ': event.shiftKey ? -1 : 1 }[event.key];
      if (event.key === 'Home') { m.target = 0; event.preventDefault(); }
      else if (event.key === 'End') { m.target = m.max; event.preventDefault(); }
      else if (step) { event.preventDefault(); m.velocity = 0; go(step); }
    };
    // Touch: the boat sails right, so a finger moving right (or up, as when
    // scrolling) moves it on; moving left or down sails back.
    let touch = null;
    const start = (event) => {
      if (event.touches.length !== 1 || event.target.closest('button, a')) return;
      if (skipping()) return;
      const t = event.touches[0];
      touch = { x: t.clientX, y: t.clientY, time: performance.now(), lastX: t.clientX, lastY: t.clientY, moved: 0 };
      m.velocity = 0;
    };
    const move = (event) => {
      if (!touch) return;
      event.preventDefault();
      const t = event.touches[0];
      const dx = t.clientX - touch.lastX, dy = t.clientY - touch.lastY;
      const along = Math.abs(dx) > Math.abs(dy) ? dx / innerWidth : -dy / innerHeight;
      go(along * 1.3);
      const now = performance.now();
      const dtt = Math.max(1, now - touch.time) / 1000;
      touch.speed = (along * 1.3) / dtt;
      touch.time = now;
      touch.lastX = t.clientX;
      touch.lastY = t.clientY;
      touch.moved += Math.abs(dx) + Math.abs(dy);
    };
    const end = (event) => {
      if (!touch) return;
      if (touch.moved < 8) {
        // A tap: did it land on the gull?
        const t = event.changedTouches[0];
        if (cityRef.current?.hitsGull(t.clientX, t.clientY)) sayGullRef.current?.();
      } else if (Math.abs(touch.speed || 0) > 0.2) {
        m.velocity = Math.max(-2.5, Math.min(2.5, touch.speed * 0.6));
      }
      touch = null;
    };
    const click = (event) => {
      if (event.target.closest('button, a')) return;
      if (skipping()) return;
      if (cityRef.current?.hitsGull(event.clientX, event.clientY)) sayGullRef.current?.();
    };
    const hover = (event) => {
      canvasRef.current?.classList.toggle('is-pointing', !!cityRef.current?.hitsGull(event.clientX, event.clientY));
    };
    addEventListener('wheel', wheel, { passive: false });
    addEventListener('keydown', key);
    addEventListener('touchstart', start, { passive: true });
    addEventListener('touchmove', move, { passive: false });
    addEventListener('touchend', end);
    addEventListener('click', click);
    addEventListener('mousemove', hover);
    return () => {
      removeEventListener('wheel', wheel);
      removeEventListener('keydown', key);
      removeEventListener('touchstart', start);
      removeEventListener('touchmove', move);
      removeEventListener('touchend', end);
      removeEventListener('click', click);
      removeEventListener('mousemove', hover);
    };
  }, []);

  // ---- Steven Gull talks when clicked (or tapped), once he is aboard.
  useEffect(() => {
    if (gullLine < 0) return undefined;
    const timer = setTimeout(() => setGullLine(-1), 6500);
    return () => clearTimeout(timer);
  }, [gullLine]);
  const gullAboard = credits && stop >= (credits.sections.length || 0);

  // ---- Cartouche: opening, the section of the street, ending.
  const stops = (credits?.sections.length ?? 0) + 2;
  let cartouche = null;
  if (failed || webglFailed) {
    cartouche = (
      <Framed className="cr-cartouche cr-cartouche--opening">
        <h1 className="cr-title">{lang === 'EN' ? 'Hochelaga\nArchipelago' : 'Archipel\nd’Hochelaga'}</h1>
        <div className="cr-failed" role="alert">
          <p className="cr-failed-title">{webglFailed ? ui.noWebgl : ui.failTitle}</p>
          {!webglFailed && <p>{ui.failBody}</p>}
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
        <p className="cr-hint"><span className="cr-hint-arrow" aria-hidden="true">→</span>{phone ? ui.swipe : ui.scroll}</p>
      </Framed>
    );
  } else if (credits && stop >= stops - 1) {
    cartouche = (
      <Framed className="cr-cartouche cr-cartouche--ending" key={`end-${lang}`}>
        <Kicker>{credits.page.endingLabel}</Kicker>
        <h2 className="cr-heading">{credits.page.endingTitle}<br /><em>{credits.page.endingEm}</em></h2>
        <span className="cr-rule" />
        <p className="cr-intro">{credits.page.thanks}</p>
        <button type="button" className="cr-return" onClick={() => { motion.current.velocity = 0; motion.current.target = 0; }}>
          {credits.page.back}
        </button>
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

  const gullText = gullLine >= 0 && gullAboard ? credits?.gullLines[gullLine] : '';

  return (
    <main ref={pageRef} className={folding ? 'cr-page is-folding' : 'cr-page'} id="top">
      <canvas ref={canvasRef} className="cr-stage" aria-hidden="true" />
      {folding && (
        <div ref={coverRef} className="cr-fold-cover" aria-hidden="true">
          <img src={FOLD_URLS.wide} alt="" style={coverBoxes(innerWidth, innerHeight).wide} />
          <img src={FOLD_URLS.center} alt="" style={coverBoxes(innerWidth, innerHeight).center} />
        </div>
      )}

      <div ref={sayRef} className="cr-say-anchor" aria-live="polite">
        {gullText && <p key={gullLine} className="cr-say">{gullText}</p>}
      </div>

      <header className="cr-topbar">
        <Link className="cr-label cr-back" to="/map" onClick={leave}>{ui.backToMap}</Link>
        <div className="cr-label cr-lang" role="group" aria-label="Langue / Language">
          <button type="button" lang="fr" aria-pressed={lang === 'FR'} onClick={() => chooseLanguage('FR')}>
            <span className="cr-long">Français</span><span className="cr-short">FR</span>
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" lang="en" aria-pressed={lang === 'EN'} onClick={() => chooseLanguage('EN')}>
            <span className="cr-long">English</span><span className="cr-short">EN</span>
          </button>
        </div>
      </header>

      <div className="cr-cartouche-slot" aria-live="polite">{cartouche}</div>

      {gullAboard && credits?.gullLines.length > 0 && (
        <button type="button" className="cr-sr-only" onClick={() => sayGullRef.current()}>{ui.gull}</button>
      )}

      <div className="cr-scale" aria-hidden="true">
        <div className="cr-scale-bar"><span ref={progressRef} className="cr-scale-fill" /></div>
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
    </main>
  );
}
