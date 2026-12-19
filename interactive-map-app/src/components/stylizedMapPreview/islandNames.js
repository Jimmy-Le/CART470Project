// Island names in the interface language (Dec 18). The map data names every
// island by its projectName in the GeoJSON; the chart, the labels, the search
// and the Liens card show these names instead.
//
// Names here were checked one by one, not translated. In Québec, island
// names are official in French only (Commission de toponymie du Québec), and
// English sources (English Wikipedia, the Canadian Encyclopedia, Parcs
// Québec's English guides) keep the French name for almost all of them: Île
// Perrot, Île Bizard, Île Jésus, Île Sainte-Marguerite. So an island keeps its
// French name in English unless an English name is in established use. The
// ones below are the titles of their English Wikipedia articles (checked Dec
// 18, 2026), or names used for them there:
//   Island of Montreal, Saint Helen's Island, Notre Dame Island, Nuns'
//   Island, Sainte-Thérèse Island, Charron Island, Dorval Island, Dowker
//   Island, Heron Island (Île aux Hérons) and Goat Island (Île aux Chèvres,
//   named with Heron Island in "Heron Island (Quebec)" and "Des Rapides Park").
// Île Deslauriers is "Seagull Island" in English: the name this project uses
// for it (its folio already says "known as Seagull Island"). English sources
// call it Île Deslauriers or Deslauriers Island.
//
// A first version (same day) made "<name> Island" out of every "Île <name>"
// (Annexe Island, Bourdon Island...). Those names are not used by anyone, so
// it was replaced by this list.

// English names, by projectName.
const ENGLISH = {
  'Montréal': 'Montreal',
  'Île Sainte-Hélène': "Saint Helen's Island",
  'Île Notre-Dame': 'Notre Dame Island',
  'Île des Sœurs': "Nuns' Island",
  'Île Sainte-Thérèse': 'Sainte-Thérèse Island',
  'Île Charron': 'Charron Island',
  'Île Dorval': 'Dorval Island',
  'Île Dowker': 'Dowker Island',
  'Île aux Hérons': 'Heron Island',
  'Goat Island': 'Goat Island',
  'Île Deslauriers': 'Seagull Island',
};

// French names, by projectName, where the projectName is not the official
// French name (official names from the Commission de toponymie du Québec, as
// listed in data/hochelaga-island-locations.json and on the Québec 1:20 000
// topographic map 31H05-200-0202 for Île aux Chèvres).
const FRENCH = {
  'Goat Island': 'Île aux Chèvres',
  'Kennedy Island': 'Île Kennedy',
};

export function frenchIslandName(name) {
  return FRENCH[name] ?? name ?? '';
}

export function englishIslandName(name) {
  if (!name) return '';
  return ENGLISH[name] ?? frenchIslandName(name);
}

// The name to show for a map name (the GeoJSON's projectName) in a language.
export function islandName(name, lang) {
  return lang === 'EN' ? englishIslandName(name) : frenchIslandName(name);
}

// The same records with their names in a language, as one array per source
// array and language, so the label layer's caches (kept by array) still hit.
const localized = { FR: new WeakMap(), EN: new WeakMap() };
export function localizedRecords(records, lang) {
  const key = lang === 'EN' ? 'EN' : 'FR';
  const cache = localized[key];
  if (!cache.has(records)) {
    cache.set(records, records.map((record) => {
      const name = islandName(record.name, key);
      return name === record.name ? record : { ...record, name, sourceName: record.name };
    }));
  }
  return cache.get(records);
}
