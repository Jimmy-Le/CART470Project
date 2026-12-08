'use strict';
// The credits come only from the server (GET /api/credits, edited on the
// admin page, Credits tab). There is no file to fall back on: if the server
// cannot answer, the page says so plainly, so an old list is never shown as
// if it were current (Dec 8). Before Dec 8: credits.json, edited with
// editor.html and saved in the browser.
//
// The language follows the map ("atlas-lang" in this browser, FR or EN), or
// ?lang=fr / ?lang=en. An empty text falls back to the other language.
const Credits = (() => {
  const UI = {
    fr: {pageTitle: 'Générique · Archipel d’Hochelaga', skip: 'Aller au générique', backToMap: '← Retour à la carte',
      pause: 'Arrêter l’eau', resume: 'Relancer l’eau', km: 'km parcourus', reduced: 'Mouvement réduit', gull: 'Dire bonjour à Steven Gull', cont: 'suite',
      failTitle: 'Le générique ne peut pas être chargé pour le moment.',
      failBody: 'Le serveur ne répond pas. Réessayez dans quelques minutes.', retry: 'Réessayer'},
    en: {pageTitle: 'Credits · Hochelaga Archipelago', skip: 'Skip to credits', backToMap: '← Back to map',
      pause: 'Pause water', resume: 'Resume water', km: 'km travelled', reduced: 'Reduced motion', gull: 'Say hello to Steven Gull', cont: 'continued',
      failTitle: 'The credits cannot be loaded right now.',
      failBody: 'The server is not answering. Please try again in a few minutes.', retry: 'Try again'}
  };

  function language() {
    const asked = new URLSearchParams(location.search).get('lang');
    if (asked === 'fr' || asked === 'en') return asked;
    try {
      const saved = localStorage.getItem('atlas-lang');
      if (saved === 'EN') return 'en';
      if (saved === 'FR') return 'fr';
    } catch { /* storage unavailable */ }
    return 'fr';
  }

  // The credits as the server keeps them (both languages).
  async function fetchRaw() {
    const response = await fetch('/api/credits', {cache: 'no-store'});
    if (!response.ok) throw new Error('The server answered ' + response.status + '.');
    const data = await response.json();
    if (!data || !data.page || !Array.isArray(data.sections)) throw new Error('The server sent no credits.');
    return data;
  }

  // One language of them, each text as {text}, sections numbered in order.
  function view(data, lang) {
    const other = lang === 'fr' ? 'en' : 'fr';
    const pick = value => ({text: (value && (value[lang] || value[other])) || ''});
    const page = Object.fromEntries(Object.entries(data.page).map(([key, value]) => [key, pick(value)]));
    for (const [key, text] of Object.entries(UI[lang])) page[key] = {text};
    return {
      lang,
      page,
      gullLines: (data.gullLines || []).map(pick).filter(line => line.text),
      sections: data.sections.map((section, index) => {
        const label = pick(section.label).text;
        return {
          number: String(index + 1).padStart(2, '0'),
          label: {text: String(index + 1).padStart(2, '0') + (label ? ' / ' + label : '')},
          labelOnly: {text: label},
          title: pick(section.title),
          note: pick(section.note),
          people: (section.people || []).filter(p => p.name).map(p => ({role: pick(p.role), name: {text: p.name}}))
        };
      })
    };
  }

  async function load(lang) {
    return view(await fetchRaw(), lang);
  }

  function setLanguage(lang) {
    try { localStorage.setItem('atlas-lang', lang === 'en' ? 'EN' : 'FR'); } catch { /* storage unavailable */ }
  }

  function paint(el, field) {
    el.textContent = field.text;
    el.style.whiteSpace = 'pre-line';
  }

  return {UI, language, setLanguage, fetchRaw, view, load, paint};
})();
