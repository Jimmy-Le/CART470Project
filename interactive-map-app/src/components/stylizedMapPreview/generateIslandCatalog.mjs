/**
 * Generates data/island-catalog.json: one entry ({ mapID, name }) for every
 * island drawn on the map, the original islands and the extra islands from
 * Liz's sheet together. The admin page and the island folio both read it, so
 * a new island only has to be added to the GeoJSON files.
 *
 * Run this script offline after changing either GeoJSON file.
 * It does not need to run when the website is running.
 */

// Run from the app: node src/components/stylizedMapPreview/generateIslandCatalog.mjs
import fs from 'node:fs';

const sources = ['hochelaga-target-islands-filtered.geojson', 'hochelaga-extra-islands.geojson'];
const catalog = new Map();
for (const file of sources) {
  const { features } = JSON.parse(fs.readFileSync(new URL('./data/' + file, import.meta.url)));
  for (const { properties } of features) {
    const mapID = properties.projectIslandId;
    // One entry per mapID; the first file wins if an ID appears twice.
    if (mapID && !catalog.has(mapID)) catalog.set(mapID, { mapID, name: properties.projectName });
  }
}
// Sorted by name, so the admin dropdown is easy to scan.
const entries = [...catalog.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
fs.writeFileSync(new URL('./data/island-catalog.json', import.meta.url), JSON.stringify(entries, null, 2) + '\n');
console.log('Generated island catalog:', entries.length, 'islands.');
