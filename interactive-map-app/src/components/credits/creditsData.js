// The credits come only from the server (GET /api/credits, edited on the
// admin page, Credits tab). No file to fall back on: if the server cannot
// answer, the page says so, so an old list is never shown as current.
// Language: the map's ("atlas-lang", FR or EN); an empty text falls back to
// the other language.

export const UI = {
  FR: {
    pageTitle: 'Générique · Archipel d’Hochelaga',
    backToMap: '← Retour à la carte',
    pause: 'Arrêter l’eau', resume: 'Relancer l’eau', reduced: 'Mouvement réduit',
    km: 'km parcourus',
    scroll: 'Faire défiler pour suivre le bateau',
    swipe: 'Glisser dans le sens du bateau',
    noWebgl: 'Ce navigateur ne peut pas afficher la rue en papier (WebGL).',
    gull: 'Steven Gull, à bord',
    // The turtles at the land acknowledgement (Dec 14), one line per tap.
    turtles: 'Les tortues, sur leur bûche',
    turtleLines: [
      'Bien des peuples autochtones appellent cette terre l’île de la Tortue.',
      'Nous, les tortues géographiques, vivons dans ces rivières depuis très longtemps.',
      'Doucement, s’il vous plaît. On prend le soleil.',
    ],
    sound: 'Son', soundOn: 'Activer le son', soundOff: 'Couper le son',
    play: 'Lancer le voyage', pause: 'Arrêter le bateau', orScroll: 'ou faire défiler à votre rythme', orSwipe: 'ou glisser à votre rythme',
    failTitle: 'Le générique ne peut pas être chargé pour le moment.',
    failBody: 'Le serveur ne répond pas. Réessayez dans quelques minutes.',
    retry: 'Réessayer',
    listTitle: 'Générique complet',
    inset: 'Le trajet réel du bateau, du lac Saint-Louis jusqu’après Repentigny.',
  },
  EN: {
    pageTitle: 'Credits · Hochelaga Archipelago',
    backToMap: '← Back to map',
    pause: 'Pause water', resume: 'Resume water', reduced: 'Reduced motion',
    km: 'km travelled',
    scroll: 'Scroll to follow the boat',
    swipe: 'Swipe along with the boat',
    noWebgl: 'This browser cannot show the paper street (WebGL).',
    gull: 'Steven Gull, aboard',
    turtles: 'The turtles, on their log',
    turtleLines: [
      'Many Indigenous peoples call this land Turtle Island.',
      'We map turtles have lived in these rivers for a very long time.',
      'Slowly, please. We’re sunning.',
    ],
    sound: 'Sound', soundOn: 'Turn sound on', soundOff: 'Turn sound off',
    play: 'Start the voyage', pause: 'Stop the boat', orScroll: 'or scroll at your own pace', orSwipe: 'or swipe at your own pace',
    failTitle: 'The credits cannot be loaded right now.',
    failBody: 'The server is not answering. Please try again in a few minutes.',
    retry: 'Try again',
    listTitle: 'Full credits',
    inset: 'The boat’s real course, from Lac Saint-Louis to past Repentigny.',
  },
};

export function savedLanguage() {
  try {
    return window.localStorage.getItem('atlas-lang') === 'EN' ? 'EN' : 'FR';
  } catch {
    return 'FR';
  }
}

export async function fetchCredits() {
  const response = await fetch('/api/credits', { cache: 'no-store' });
  if (!response.ok) throw new Error(`The server answered ${response.status}.`);
  const data = await response.json();
  if (!data || !data.page || !Array.isArray(data.sections)) throw new Error('The server sent no credits.');
  return data;
}

const ROMAN = [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]];
export function toRoman(n) {
  let out = '';
  for (const [letter, value] of ROMAN) while (n >= value) { out += letter; n -= value; }
  return out;
}

// One language of the credits: plain strings, sections numbered in Roman
// numerals (as on the map's compass), people without a name left out.
export function creditsIn(data, lang) {
  const key = lang === 'EN' ? 'en' : 'fr';
  const other = key === 'fr' ? 'en' : 'fr';
  const pick = (value) => (value && (value[key] || value[other])) || '';
  const page = Object.fromEntries(Object.entries(data.page).map(([k, v]) => [k, pick(v)]));
  return {
    lang,
    page,
    gullLines: (data.gullLines || []).map(pick).filter(Boolean),
    sections: data.sections.map((section, index) => ({
      number: toRoman(index + 1),
      label: pick(section.label),
      title: pick(section.title),
      note: pick(section.note),
      people: (section.people || []).filter((p) => p.name).map((p) => ({ role: pick(p.role), name: p.name })),
    })),
  };
}
