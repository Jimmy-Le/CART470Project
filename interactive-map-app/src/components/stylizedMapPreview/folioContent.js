// Turns a database island record into what the folio shows, in reading
// order: a short first screen (title, lead, key facts, photo), then the
// story, the linked islands, and the geographic details.
//
// The folio only reads the object returned here, so new backend fields
// (summary, facts, captions...) only need to be added in this file.
import { FOLIO_SAMPLES } from "./folioSample.js";
import { findLinkedRecord, islandMapName } from "./islandCatalog.js";
import { islandName } from "./islandNames.js";
import { photosOf, photoSrc } from "../islandPhotos.js";
import { soundName, soundsOf, soundSrc } from "../islandSounds.js";

// Temporary local preview: repeat Sainte-Hélène's existing photo once.
const PREVIEW_SAINTE_HELENE_PHOTOS = import.meta.env.DEV;

// Split a description into a lead (its first sentence) and the following
// paragraphs. Used while records have no separate summary field.
// Moved here from IslandFolio.jsx; same result.
function paragraphsOf(text) {
  return (text || "").split(/\n+/).map((paragraph) => paragraph.trim()).filter(Boolean);
}
export function splitDescription(text) {
  const paragraphs = paragraphsOf(text);
  if (!paragraphs.length) return { lead: "", body: [] };
  const [first, ...rest] = paragraphs;
  const sentence = first.match(/^(.{40,}?[.!?…])\s+(.+)$/s);
  if (!sentence) return { lead: first, body: rest };
  return { lead: sentence[1], body: [sentence[2], ...rest] };
}

export function formatCoordinates(lat, lon) {
  return [lat, lon]
    .map((v, i) =>
      Number.isFinite(v)
        ? Math.abs(v).toFixed(4).replace(".", ",") +
          "° " +
          (i ? (v < 0 ? "O" : "E") : v < 0 ? "S" : "N")
        : "",
    )
    .filter(Boolean)
    .join(" · ");
}

// Enabled connections of one language of a record, each with its target
// island resolved once, so the folio list, the Liens card and the lines on
// the map all point at the same island.
export function linksOf(record, lang, databaseIslands) {
  return (record?.[lang]?.connections ?? [])
    .filter((connection) => connection?.enabled)
    .map((connection) => {
      const target = findLinkedRecord(connection.linkedIsland, databaseIslands);
      const targetMapID = target?.mapID || "";
      return {
        id: connection._id,
        category: connection.category,
        name: connection.name,
        description: connection.description,
        targetMapID,
        // In the language of the folio (Dec 18). Original: the French map name.
        targetName: islandName(islandMapName(targetMapID), lang) || target?.[lang]?.name || "",
        // A line can only be drawn to an island that is on the map.
        onMap: Boolean(islandMapName(targetMapID)),
      };
    });
}

export function toFolioContent({ record, lang, feature, databaseIslands }) {
  const entry = record?.[lang] ?? {};
  const sample = FOLIO_SAMPLES[feature.properties.projectIslandId]?.[lang] ?? {};
  const { lead, body } = splitDescription(entry.description);

  const links = linksOf(record, lang, databaseIslands);
  const photos = photosOf(record).map((photo, index) => ({
    key: photo.driveFileId,
    src: photoSrc(photo.driveFileId),
    caption: photo.caption?.[lang] || (index === 0 ? entry.imageCaption || sample.imageCaption || "" : ""),
  }));
  if (PREVIEW_SAINTE_HELENE_PHOTOS && feature.properties.projectIslandId === "sainte-helene" && photos.length === 1) {
    photos.push({
      ...photos[0],
      key: `${photos[0].key}-preview`,
      caption: photos[0].caption || (lang === "EN" ? "View of the island" : "Vue de l’île"),
    });
  }

  return {
    title: entry.name || islandName(feature.properties.projectName, lang),
    alias: entry.alias || sample.alias || "",
    lead: entry.summary || lead,
    facts: entry.facts?.length ? entry.facts : sample.facts ?? [],
    // Every photograph, in order, with its caption in this language (Dec 18).
    // The first one falls back on the sample caption, as the one photo did.
    // Original: photo, the record's one imageID.
    photos,
    // Every recording, named in this language (Dec 18, SoundCard.jsx).
    sounds: soundsOf(record).map((sound) => ({
      key: sound.driveFileId,
      src: soundSrc(sound.driveFileId),
      name: soundName(sound, lang),
      kind: sound.kind,
      volume: sound.volume,
    })),
    vignette: record?.decorationImageID ? `/api/images/${record.decorationImageID}` : "",
    // With a written summary, the whole description is the story; without
    // one, its first sentence became the lead and the rest is the story.
    body: entry.summary ? paragraphsOf(entry.description) : body,
    links,
    coordinates: formatCoordinates(feature.properties.referenceLat, feature.properties.referenceLon),
  };
}
