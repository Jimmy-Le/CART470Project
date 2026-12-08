// Shared lookups for islands, used by the map, the folio and the admin page.
import catalog from "./data/island-catalog.json";

// Every island drawn on the map ({ mapID, name }), generated from the two
// GeoJSON files by generateIslandCatalog.mjs.
export const ISLAND_CATALOG = catalog;

const namesByMapID = new Map(catalog.map((island) => [island.mapID, island.name]));

// Map name of an island, or "" if the map has no island with that ID.
export function islandMapName(mapID) {
  return namesByMapID.get(mapID) ?? "";
}

// A connection stores its target island as the database record's _id
// (linkedIsland). Returns that record, or undefined.
export function findLinkedRecord(linkedIsland, databaseIslands) {
  if (!linkedIsland || !Array.isArray(databaseIslands)) return undefined;
  return databaseIslands.find((island) => island?._id === linkedIsland);
}

// Map ID of a connection's target island, or undefined.
export function linkedMapID(linkedIsland, databaseIslands) {
  return findLinkedRecord(linkedIsland, databaseIslands)?.mapID || undefined;
}

// Languages the folio can show, in order of preference.
export const STORY_LANGUAGES = ["FR", "EN"];

// True when a language of a record has something to read: the record and
// that language are enabled, and it has a description or an enabled connection.
function hasStoryIn(record, lang) {
  const entry = record?.[lang];
  if (!record?.enabled || !entry?.enabled) return false;
  return Boolean(entry.description?.trim()) ||
    (entry.connections ?? []).some((connection) => connection?.enabled);
}

// First language with something to read, or undefined when the island has
// no story yet. Used to decide whether "Explorer l'île" is offered, and which
// language the folio opens in. preferred: the interface language, chosen
// when the island has something to read in it (Dec 7).
export function storyLanguage(record, preferred) {
  if (preferred && hasStoryIn(record, preferred)) return preferred;
  return STORY_LANGUAGES.find((lang) => hasStoryIn(record, lang));
}
