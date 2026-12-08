'use strict';
// Credits as a voyage (Dec 8). The main map (chart.webp) is the background;
// the paper boat (boat.js) sails the real St. Lawrence (route.js) while the
// page scrolls, and each group of credits comes up in a cartouche.
//
// How scrolling drives the boat: every screen-sized "stop" (the opening, each
// credits section, the ending) has a place on the course. When a stop is in
// the middle of the screen the boat is at its place; between two stops it
// sails from one to the next, slowly near the stops and faster in between.
// Opening = start of the course, sections spread evenly along it, ending =
// past the north-east edge of the chart, while the camera pulls back to show
// the whole archipelago and the dotted course behind the boat. However many
// sections there are, the boat always goes from start to end.
//
// The texts come from the server (content.js). The first version of this
// page is kept in public/archive/credits-v1/.

(function () {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // ------------------------------------------------------------ The course
  const pts = COURSE.map(([x, y]) => ({x, y}));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const TOTAL = cum[cum.length - 1];
  // Where the course leaves the chart (first point above its top edge).
  const exitIndex = pts.findIndex(p => p.y < 0);
  const EXIT = exitIndex > 0 ? cum[exitIndex - 1] : TOTAL;
  function at(d) {
    d = Math.max(0, Math.min(TOTAL, d));
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= d) lo = mid; else hi = mid; }
    const t = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
    return {x: pts[lo].x + (pts[hi].x - pts[lo].x) * t, y: pts[lo].y + (pts[hi].y - pts[lo].y) * t};
  }
  function direction(d) {
    const a = at(d - 7), b = at(d + 7);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }
  // Kilometres per chart unit, from the map's projection (mapGeometry.js:
  // MAP_BOUNDS fitted into 1400 x 900 with 90 of padding).
  const B = {west: -74.0009248, east: -73.4039926, south: 45.3453023, north: 45.7576752};
  const latFactor = Math.cos((B.north + B.south) / 2 * Math.PI / 180);
  const unitsPerDegree = Math.min((1400 - 180) / ((B.east - B.west) * latFactor), (900 - 180) / (B.north - B.south));
  const KM_PER_UNIT = 111.2 / unitsPerDegree;
  // The opening shows the boat in Lac Saint-Louis, a little way in.
  const START = Math.min(70, EXIT * .05);

  // ------------------------------------------------------------ Elements
  const world = document.querySelector('.world');
  const boatEl = document.querySelector('#boat');
  const wakes = document.querySelector('.wakes');
  const courseDone = document.querySelector('#course-done');
  const progress = document.querySelector('#progress');
  const kmEl = document.querySelector('#km');
  const kmText = document.querySelector('.scale-text');
  const container = document.querySelector('#credits');
  const motion = document.querySelector('#motion');
  const paperBoat = new PaperBoat(document.querySelector('#paper-boat'));

  // One paper tone for every cartouche (as the map's #mg-paper-tone).
  document.body.insertAdjacentHTML('beforeend',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<radialGradient id="frame-paper-tone" cx="50%" cy="45%" r="75%">' +
    '<stop offset="0" stop-color="#ECE5D2"/><stop offset=".7" stop-color="#E2D9C2"/><stop offset="1" stop-color="#D6CCB2"/>' +
    '</radialGradient></defs></svg>');

  // Cartouche frame drawn at the frame's real size, so the cut corners stay
  // round: heavy rule with a hairline inside (MapGuide.jsx, notched()).
  function notched(w, h, inset) {
    const X0 = .75, Y0 = .75, X1 = w - .75, Y1 = h - .75, R = 14;
    const radius = R + inset, reach = Math.sqrt(radius * radius - inset * inset);
    const top = Y0 + inset, bottom = Y1 - inset, left = X0 + inset, right = X1 - inset;
    return `M${X0 + reach} ${top} H${X1 - reach} A${radius} ${radius} 0 0 0 ${right} ${Y0 + reach}` +
      ` V${Y1 - reach} A${radius} ${radius} 0 0 0 ${X1 - reach} ${bottom}` +
      ` H${X0 + reach} A${radius} ${radius} 0 0 0 ${left} ${Y1 - reach}` +
      ` V${Y0 + reach} A${radius} ${radius} 0 0 0 ${X0 + reach} ${top}`;
  }
  function drawFrame(frame) {
    let svg = frame.querySelector(':scope > .frame-art');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'frame-art');
      svg.setAttribute('aria-hidden', 'true');
      frame.prepend(svg);
    }
    const w = frame.offsetWidth, h = frame.offsetHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path class="frame-paper" d="${notched(w, h, 0)}Z"/>` +
      `<path class="frame-line frame-line--heavy" d="${notched(w, h, 0)}"/>` +
      `<path class="frame-line frame-line--hair" d="${notched(w, h, 5)}"/>`;
  }
  const frameSizes = 'ResizeObserver' in window ? new ResizeObserver(entries => entries.forEach(e => drawFrame(e.target))) : null;

  // Cartouches fade in when they come on screen, out when they leave.
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('waiting', !entry.isIntersecting);
  }, {threshold: .12}) : null;

  function watchFrame(frame) {
    drawFrame(frame);
    if (frame.dataset.watched) return; // observing twice gives no first answer
    frame.dataset.watched = '1';
    frameSizes?.observe(frame);
    if (reveal) { frame.classList.add('waiting'); reveal.observe(frame); }
  }

  // ------------------------------------------------------------ Texts
  const GULL = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M1 20 L13 17.6 C14.5 12.5 18.5 9.5 23.5 9.8 C28.5 10.2 31.5 13.8 31.5 18.5 C31.5 21.5 30.5 23.8 29.8 26 C35 24.8 41.5 26 47.5 29.5 C53.5 33 59 37.5 63.5 41.5 C58 41.5 53 41.8 48.5 43 C44.5 47 38.5 49.5 31.5 49.8 C24.5 50 18.5 47 16.2 41.5 C14.5 37 15.2 32 17 28.5 C15 26.6 13.8 24.2 13.4 22 C10 22 7 22.3 4.5 23 C3.6 22.6 3.6 21.8 4.4 21.4 C3 21.4 1.8 20.9 1 20 Z"/><path d="M26.5 48.5 L25.5 59.5 L20.5 62.5 L31 62.5 L29 59.5 L30 49.3 Z"/><path d="M35 49 L36 59.5 L33.5 62.5 L42 62.5 L38.5 59.5 L38.5 48.3 Z"/></svg>';
  const PER_FRAME = 24; // more names than this: the section goes on in a second cartouche
  let data = null; // the credits in the language shown
  let raw = null;  // both languages, as the server sent them

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function fill(field, value) {
    document.querySelectorAll(`[data-field="${field}"]`).forEach(node => Credits.paint(node, value));
  }

  function render() {
    const lang = data.lang;
    root.lang = lang;
    document.title = data.page.pageTitle.text;
    for (const key of Object.keys(data.page)) fill(key, data.page[key]);
    document.querySelector('.skip').textContent = data.page.skip.text;
    document.querySelector('.back-to-map').textContent = data.page.backToMap.text;
    kmText.lastChild.textContent = ' ' + data.page.km.text;
    document.querySelectorAll('.lang-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    applyMotion();

    container.replaceChildren();
    // Long sections go on in a second cartouche, so none is taller than the screen.
    const groups = [];
    data.sections.forEach(section => {
      for (let start = 0; start < Math.max(1, section.people.length); start += PER_FRAME) {
        groups.push({section, people: section.people.slice(start, start + PER_FRAME), cont: start > 0, last: start + PER_FRAME >= section.people.length});
      }
    });
    groups.forEach((group, index) => {
      const {section} = group;
      const stop = el('section', 'stop credit-stop');
      stop.dataset.side = index % 2 === 0 ? 'right' : 'left';
      const frame = el('div', 'frame' + (group.people.length > 8 ? ' frame--wide' : ''));
      const kicker = el('p', 'kicker');
      kicker.append(el('span', 'kicker-rule'));
      const label = el('span', 'kicker-text');
      label.append(el('span', 'number', section.number), document.createTextNode(section.labelOnly.text + (group.cont ? ` (${data.page.cont.text})` : '')));
      kicker.append(label, el('span', 'kicker-rule'));
      const title = el('h2');
      Credits.paint(title, section.title);
      frame.append(kicker, title, el('span', 'rule'));
      const list = el('ul', 'people');
      for (const person of group.people) {
        const row = el('li', 'person');
        row.append(el('span', 'role', person.role.text), el('span', 'leader'), el('span', 'name', person.name.text));
        list.append(row);
      }
      frame.append(list);
      if (group.last && section.note.text) {
        const note = el('p', 'note');
        Credits.paint(note, section.note);
        frame.append(note);
      }
      if (index === groups.length - 1 && data.gullLines.length) frame.append(gullScene());
      stop.append(frame);
      container.append(stop);
    });
    document.querySelectorAll('.frame').forEach(watchFrame);
    measure();
  }

  function gullScene() {
    const scene = el('div', 'gull-scene');
    const gull = el('button', 'gull');
    gull.type = 'button';
    gull.innerHTML = GULL;
    gull.setAttribute('aria-label', data.page.gull.text);
    gull.setAttribute('aria-controls', 'gull-note');
    gull.setAttribute('aria-expanded', 'false');
    const bubble = el('div');
    bubble.id = 'gull-note';
    bubble.setAttribute('role', 'status');
    bubble.setAttribute('aria-live', 'polite');
    let line = 0, timer;
    const close = () => { bubble.classList.remove('show'); bubble.textContent = ''; gull.setAttribute('aria-expanded', 'false'); };
    gull.addEventListener('click', () => {
      clearTimeout(timer);
      gull.classList.remove('flying'); void gull.offsetWidth; gull.classList.add('flying');
      Credits.paint(bubble, data.gullLines[line++ % data.gullLines.length]);
      bubble.classList.add('show');
      gull.setAttribute('aria-expanded', 'true');
      timer = setTimeout(close, 7000);
    });
    scene.addEventListener('keydown', event => { if (event.key === 'Escape') { clearTimeout(timer); close(); } });
    scene.append(gull, bubble);
    return scene;
  }

  document.querySelectorAll('.lang-switch button').forEach(button => button.addEventListener('click', () => {
    if (!raw || button.dataset.lang === data.lang) return;
    Credits.setLanguage(button.dataset.lang);
    data = Credits.view(raw, button.dataset.lang);
    render();
  }));

  // ------------------------------------------------------------ Motion button
  let paused = false;
  function applyMotion() {
    const page = data?.page;
    motion.setAttribute('aria-pressed', String(paused));
    motion.disabled = reduce.matches;
    if (page) motion.textContent = page[reduce.matches ? 'reduced' : paused ? 'resume' : 'pause'].text;
  }
  motion.addEventListener('click', () => { paused = !paused; applyMotion(); });
  reduce.addEventListener('change', applyMotion);

  // ------------------------------------------------------------ Stops
  let stops = []; // {scroll, d, side}
  let W = innerWidth, H = innerHeight, phone = W <= 700;
  function measure() {
    W = innerWidth; H = innerHeight; phone = W <= 700;
    const els = [...document.querySelectorAll('.stop')].filter(s => !s.hidden && s.offsetHeight);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - H);
    const credits = els.filter(s => s.classList.contains('credit-stop'));
    const n = credits.length;
    stops = els.map(s => {
      let d;
      if (s.classList.contains('hero')) d = START;
      else if (s.classList.contains('ending')) d = TOTAL;
      else {
        const k = credits.indexOf(s);
        d = n === 1 ? EXIT * .5 : START + (EXIT * .9 - START) * (k + 1) / n;
      }
      let scroll = s.offsetTop + s.offsetHeight / 2 - H / 2;
      if (s.classList.contains('hero')) scroll = 0;
      if (s.classList.contains('ending')) scroll = maxScroll;
      return {scroll: Math.max(0, Math.min(maxScroll, scroll)), d, side: s.dataset.side, ending: s.classList.contains('ending')};
    });
    // Keep them in order even on very short pages.
    for (let i = 1; i < stops.length; i++) stops[i].scroll = Math.max(stops[i].scroll, stops[i - 1].scroll + 1);
    request();
  }

  // Slow near a stop, faster between two (a little dwell at each end).
  function travel(u) {
    const t = Math.max(0, Math.min(1, (u - .14) / .72));
    return t * t * (3 - 2 * t);
  }

  // Where the boat is and what the camera shows for a scroll position.
  function sceneAt(y) {
    if (!stops.length) return null;
    let i = 0;
    while (i < stops.length - 2 && y >= stops[i + 1].scroll) i++;
    const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)];
    const u = b === a ? 0 : Math.max(0, Math.min(1, (y - a.scroll) / (b.scroll - a.scroll)));
    const e = travel(u);
    const d = a.d + (b.d - a.d) * e;
    // Boat on the side away from the cartouche.
    const anchorFor = s => phone ? {x: .5, y: .8} : {x: s.side === 'right' ? .3 : .7, y: .56};
    const A = anchorFor(a), Bn = anchorFor(b);
    const ax = (A.x + (Bn.x - A.x) * e) * W, ay = (A.y + (Bn.y - A.y) * e) * H;
    const zoomIn = phone ? Math.max(W / 330, H / 680) : Math.min(W / 540, H / 350);
    // Phones: the middle of the chart (where the course runs), below the cartouche.
    const zoomOut = phone ? W / 940 : Math.max(W / 1400, H / 900);
    const p = at(d);
    // Close-up: boat at its anchor, without showing past the chart's edges.
    const clampAxis = (t, size, view, z) => size * z >= view ? Math.max(view - size * z, Math.min(0, t)) : (view - size * z) / 2;
    const tx = clampAxis(ax - p.x * zoomIn, 1400, W, zoomIn);
    // On phones the boat sits low on the screen, so near the top of the chart
    // the view may go past its edge (the page's paper colour shows there).
    const ty = phone ? ay - p.y * zoomIn : clampAxis(ay - p.y * zoomIn, 900, H, zoomIn);
    const outX = W / 2, outY = phone ? H * .74 : H / 2; // where the chart's centre goes when zoomed out
    let zoom = zoomIn, sx = W / 2, sy = H / 2, cx = (sx - tx) / zoomIn, cy = (sy - ty) / zoomIn;
    // Towards the ending the camera pulls back to the whole chart.
    const out = b.ending ? e : a.ending ? 1 : 0;
    if (out > 0) {
      zoom = Math.exp(Math.log(zoomIn) + (Math.log(zoomOut) - Math.log(zoomIn)) * out);
      cx += (740 - cx) * out;
      cy += (450 - cy) * out;
      sx += (outX - sx) * out;
      sy += (outY - sy) * out;
    }
    return {d, p, zoom, tx: sx - cx * zoom, ty: sy - cy * zoom, zoomIn};
  }

  // ------------------------------------------------------------ Animation
  let shownY = scrollY, lastFrame = 0, heading = null, bank = 0, boatTime = 0;
  let lastWakeD = 0, lastWakeTime = 0, lastCourseD = -1, frameId = 0, running = false;
  function request() { if (!running) { running = true; lastFrame = 0; frameId = requestAnimationFrame(tick); } }
  addEventListener('scroll', request, {passive: true});
  addEventListener('resize', () => { measure(); document.querySelectorAll('.frame').forEach(drawFrame); });

  function tick(now) {
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0;
    lastFrame = now;
    const calm = paused || reduce.matches;
    const target = scrollY;
    shownY = reduce.matches || !dt ? target : shownY + (target - shownY) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - shownY) < .3) shownY = target;
    const s = sceneAt(shownY);
    if (s) {
      world.style.transform = `translate(${s.tx}px, ${s.ty}px) scale(${s.zoom})`;
      const bx = s.tx + s.p.x * s.zoom, by = s.ty + s.p.y * s.zoom;
      const size = Math.max(.42, Math.min(1, s.zoom / s.zoomIn));
      boatEl.style.transform = `translate(${bx}px, ${by}px) scale(${size})`;

      const angle = direction(s.d) * 180 / Math.PI + 90;
      if (heading == null || calm) heading = angle;
      const delta = ((angle - heading + 540) % 360) - 180;
      heading += delta * (dt ? 1 - Math.exp(-dt * 9) : 1);
      bank += ((calm ? 0 : Math.max(-1.8, Math.min(1.8, delta * .12))) - bank) * (dt ? 1 - Math.exp(-dt * 5) : 1);
      if (!calm) boatTime += dt;
      const roll = calm ? 0 : Math.max(-4, Math.min(4, Math.sin(boatTime * 1.45) * 2.2 + bank));
      const pitch = calm ? 0 : Math.sin(boatTime * 1.1 + .7) * 1.1;
      paperBoat.draw(heading, roll, pitch, calm ? 0 : Math.sin(boatTime * 1.9) * .55);

      // Ripples behind the boat while it moves, on the chart itself.
      if (!calm && Math.abs(s.d - lastWakeD) > 2.2 && now - lastWakeTime > 90 && s.d < EXIT) {
        const dir = direction(s.d), back = s.d > lastWakeD ? -1 : 1;
        const wake = el('span', 'wake');
        wake.style.left = `${s.p.x + Math.cos(dir) * 7 * back}px`;
        wake.style.top = `${s.p.y + Math.sin(dir) * 7 * back}px`;
        wake.style.setProperty('--angle', `${dir * 180 / Math.PI + 90}deg`);
        wakes.append(wake);
        wake.addEventListener('animationend', () => wake.remove(), {once: true});
        setTimeout(() => wake.remove(), 2200);
        lastWakeD = s.d; lastWakeTime = now;
      }
      if (calm) { wakes.replaceChildren(); lastWakeD = s.d; }

      // The dotted course behind the boat.
      if (Math.abs(s.d - lastCourseD) > .4) {
        const from = at(START);
        let path = 'M' + from.x.toFixed(1) + ' ' + from.y.toFixed(1);
        for (let i = 1; i < pts.length && cum[i] < s.d; i++) if (cum[i] > START) path += 'L' + pts[i].x + ' ' + pts[i].y;
        path += 'L' + s.p.x.toFixed(1) + ' ' + s.p.y.toFixed(1);
        courseDone.setAttribute('d', path);
        lastCourseD = s.d;
        const done = Math.max(0, Math.min(1, (s.d - START) / (EXIT - START)));
        progress.style.transform = `scaleX(${done})`;
        kmEl.textContent = (Math.max(0, Math.min(s.d, EXIT) - START) * KM_PER_UNIT).toFixed(0);
      }
    }
    // Keep going while catching up with the scroll or while the boat rocks.
    if (shownY !== target || !calm) frameId = requestAnimationFrame(tick);
    else running = false;
  }
  addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frameId); running = false;
    if (!document.hidden) request();
  });

  // ------------------------------------------------------------ Start
  watchFrame(document.querySelector('.frame--hero'));
  watchFrame(document.querySelector('.frame--ending'));
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(document.querySelector('main'));
  document.fonts?.ready.then(measure);
  measure();

  const lang = Credits.language();
  Credits.fetchRaw().then(result => {
    raw = result;
    data = Credits.view(raw, lang);
    render();
  }).catch(error => {
    // No list from the server: say so clearly instead of showing an old one
    // (there is no file to fall back on).
    console.error('Credits:', error);
    const ui = Credits.UI[lang];
    root.lang = lang;
    data = {lang, page: Object.fromEntries(Object.entries(ui).map(([k, text]) => [k, {text}]))};
    applyMotion();
    document.querySelector('.back-to-map').textContent = ui.backToMap;
    document.querySelector('.skip').hidden = true;
    document.querySelector('.lang-switch').hidden = true;
    document.querySelector('[data-field="title"]').textContent = lang === 'fr' ? 'Archipel\nd’Hochelaga' : 'Hochelaga\nArchipelago';
    document.querySelector('.follow').hidden = true;
    document.querySelector('.ending').hidden = true;
    document.querySelectorAll('.frame--hero .kicker, .frame--hero .intro').forEach(n => { n.hidden = true; });
    const notice = el('div', 'load-failed');
    notice.setAttribute('role', 'alert');
    const retry = el('button', 'label', ui.retry);
    retry.type = 'button';
    retry.addEventListener('click', () => location.reload());
    notice.append(el('p', 'load-failed-title', ui.failTitle), el('p', null, ui.failBody), retry);
    document.querySelector('.frame--hero').append(notice);
    measure();
  });
})();
