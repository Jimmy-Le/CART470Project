// Island search on the compass (Dec 15, from the meeting with Liz).
// Matching and ordering only; the rings are drawn in ChartMarginalia.jsx.

// Lower case, without accents, œ / æ spelled out, one kind of apostrophe.
export function fold(text) {
  return String(text ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/œ/gi, 'oe').replace(/æ/gi, 'ae')
    .replace(/[’`]/g, "'")
    .toLowerCase()
    .trim();
}

// The part of a name the wheel is sorted by and a search first looks at:
// "Île à l'Aigle" -> "aigle", "Îles de Varennes" -> "varennes",
// "Les Sept-Sœurs" -> "sept-soeurs", "Montréal" -> "montreal".
const PREFIX = /^(?:iles?|les)\s+(?:(?:de la|de l'|des|du|de|d'|aux|au|a la|a l'|a)\s*)?/;
export function sortKey(name) {
  const folded = fold(name);
  return folded.replace(PREFIX, '') || folded;
}

// The islands in wheel order (by sortKey, then full name).
export function wheelOrder(islands) {
  return islands
    .filter((island) => island?.id && island?.name)
    .map((island) => ({ ...island, key: sortKey(island.name), folded: fold(island.name),
      // The name in the other language (Dec 18), searched too.
      altKey: island.alt ? sortKey(island.alt) : '', altFolded: island.alt ? fold(island.alt) : '' }))
    .sort((a, b) => a.key.localeCompare(b.key) || a.folded.localeCompare(b.folded));
}

// Little words a search by word skips ("a" should not find "Île aux Chats").
const SMALL_WORDS = new Set(['a', 'au', 'aux', 'la', 'l', 'le', 'les', 'de', 'des', 'du', 'd', 'ile', 'iles', 'island', 'islands', 'of', 'the']);

// Wheel positions of the islands matching a query, best first: names whose
// sort key starts with it (in wheel order), then names in which any word
// starts with it. An empty query matches nothing.
export function matches(wheel, query) {
  const q = fold(query);
  if (!q) return [];
  const first = [];
  const then = [];
  wheel.forEach((island, index) => {
    const word = (folded) => folded.split(/[\s\-']+/).some((part) => !SMALL_WORDS.has(part) && part.startsWith(q));
    if (island.key.startsWith(q) || island.folded.startsWith(q)) first.push(index);
    else if (word(island.folded)) then.push(index);
    // The other language's name counts after this one's (Dec 18).
    else if (island.altFolded && (island.altKey.startsWith(q) || island.altFolded.startsWith(q) || word(island.altFolded))) then.push(index);
  });
  return [...first, ...then];
}

// A letter typed on a physical keyboard, as the search keeps it (a-z), or
// null. Accented letters count as their base letter.
export function typedLetter(key) {
  if (typeof key !== 'string' || key.length !== 1) return null;
  const letter = fold(key);
  return /^[a-z]$/.test(letter) ? letter : null;
}

// Where a query falls on the wheel: the first island whose sort key comes at
// or after it (wrapping to the start), so the wheel can always turn there,
// even when nothing matches. An empty query is the start of the wheel.
export function wheelPlace(wheel, query) {
  const q = fold(query);
  if (!q || !wheel.length) return 0;
  const index = wheel.findIndex((island) => island.key.localeCompare(q) >= 0);
  return index < 0 ? 0 : index;
}
