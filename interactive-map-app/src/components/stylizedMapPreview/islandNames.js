// Island names in the interface language (Dec 18). The map data names every
// island in French (projectName in the GeoJSON); in English the chart, the
// labels, the search and the Liens card use these names instead.
//
// Islands with an established English name get it (from the English names in
// OpenStreetMap, name:en, where there is one). Otherwise, as English-language
// maps of Québec usually do, a name made of "Île" and a proper name becomes
// "<name> Island" (Île Perrot -> Perrot Island). Names that are a phrase in
// French (Île aux Chats, Île de la Visitation, Île du Tremblay) or an
// adjective (Île Verte, Île Ronde), and Île Jésus, stay as they are, since translating them
// would invent a name nobody uses.

// Established English names, by French name.
const ENGLISH = {
  'Montréal': 'Montreal',
  'Île Sainte-Hélène': "Saint Helen's Island",
  'Île Notre-Dame': 'Notre Dame Island',
  'Île des Sœurs': "Nuns' Island",
  'Îles de Varennes': 'Varennes Islands',
};

// Islands whose French name in the map data is English, by their French name.
const FRENCH = {
  'Goat Island': 'Île aux Chèvres',
  'Kennedy Island': 'Île Kennedy',
};

// "Île" followed by a proper name: words that would make it a phrase.
const PHRASE = /^(?:à|a|au|aux|de|des|du|d'|d’|la|le|les)\b/i;
// Adjectives that are the whole name (Île Verte is "the green island").
// Île Jésus is called that in English too (it is the island of Laval).
const KEEP = new Set(['Île Verte', 'Île Ronde', 'Île Jésus']);

const englishCache = new Map();
export function englishIslandName(name) {
  if (!name) return '';
  if (englishCache.has(name)) return englishCache.get(name);
  let english = ENGLISH[name];
  if (!english) {
    const match = /^Île[\s-]+(.+)$/.exec(name);
    english = match && !KEEP.has(name) && !PHRASE.test(match[1]) && /^\p{Lu}/u.test(match[1])
      ? `${match[1]} Island`
      : name;
  }
  englishCache.set(name, english);
  return english;
}

export function frenchIslandName(name) {
  return FRENCH[name] ?? name ?? '';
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
