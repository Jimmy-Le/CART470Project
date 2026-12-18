import SoundHub from "./SoundHub";
import { useState } from "react";
import ImageHub from "./ImageHub";
// Original: island-ids.json, which only listed the first 23 islands.
// The catalog lists every island on the map (85), from the same GeoJSON.
import { ISLAND_CATALOG } from "../stylizedMapPreview/islandCatalog.js";
import { rowId } from "./rowId.js";
import { photoSrc } from "../islandPhotos.js";
import { soundName } from "../islandSounds.js";

// Map islands in alphabetical order (accents ignored), for the dropdown.
const SORTED_CATALOG = [...ISLAND_CATALOG].sort((a, b) =>
  a.name.localeCompare(b.name, "fr", { sensitivity: "base" }),
);

// One island record as a row of the admin list (pages/Admin.jsx, styled in
// admin.css).
// usedBy: Map of mapID -> identifier of the other records, so a map island
// that already has a record cannot be chosen again (Dec 7).
// Before Dec 7: a plain checkbox, a bare identifier input, an unsorted
// dropdown of all map islands, and the actions behind a "..." menu
// (ActionsMenu.jsx, now unused here).
export default function IslandRow({
  island,
  onUpdate,
  // onUpdateNested: no longer used here (the sounds are a list, Dec 18).
  openLanguagePanel,
  onSave,
  onDelete,
  isDirty,
  usedBy,
}) {
  const [isImageSetterOpen, setIsImageSetterOpen] = useState(false);
  const photoCount = island.images?.length ?? 0;
  const [isSoundSetterOpen, setIsSoundSetterOpen] = useState(false);
  const soundCount = island.sounds?.length ?? 0;
  // Saved rows by their _id, new ones by their temporary ID (Admin.jsx).
  const id = rowId(island);
  const available = SORTED_CATALOG.filter((isl) => !usedBy.has(isl.mapID) || isl.mapID === island.mapID);
  const taken = SORTED_CATALOG.filter((isl) => usedBy.has(isl.mapID) && isl.mapID !== island.mapID);
  const names = ["FR", "EN", "IN"]
    .map((lang) => [lang, island[lang]?.name?.trim()])
    .filter(([, name]) => name);

  return (
    <tr data-dirty={isDirty || undefined} data-hidden={!island.enabled || undefined}>
      {/* Shown on the map */}
      <td>
        <label className="adm-switch" title={island.enabled ? "Shown on the map" : "Hidden from the map"}>
          <input
            type="checkbox"
            checked={island.enabled}
            onChange={(event) => onUpdate(id, "enabled", event.target.checked)}
          />
          <span className="adm-switch-track" aria-hidden="true" />
          <span className="sr-only">Shown on the map</span>
        </label>
      </td>

      {/* Record name, with the island's name in each language under it */}
      <td>
        <input
          className="adm-ident"
          aria-label="Record name"
          value={island.identifier}
          onChange={(event) => onUpdate(id, "identifier", event.target.value)}
        />
        <p className="adm-names">
          {names.length > 0
            ? names.map(([lang, name]) => (
                <span key={lang} className="adm-name"><b>{lang}</b>{name}</span>
              ))
            : <span className="adm-name adm-name--none">No name yet</span>}
        </p>
      </td>

      {/* Map island: islands that already have a record are listed apart and
          cannot be chosen. */}
      <td>
        <select
          className="adm-map-select"
          aria-label="Map island"
          value={island.mapID || ""}
          onChange={(event) => onUpdate(id, "mapID", event.target.value)}
        >
          <option value="">Choose a map island…</option>
          <optgroup label="Available">
            {available.map((isl) => (
              <option key={isl.mapID} value={isl.mapID}>{isl.name}</option>
            ))}
          </optgroup>
          {taken.length > 0 && (
            <optgroup label="Already has a record">
              {taken.map((isl) => (
                <option key={isl.mapID} value={isl.mapID} disabled>
                  {isl.name} — {usedBy.get(isl.mapID)}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        {island.mapID && <p className="adm-mapid">{island.mapID}</p>}
      </td>

      {/* Images: the first photograph, and how many there are. The photographs
          and the decoration are set in ImageHub.jsx (Dec 18). Original: the
          unused "Island Image", and a table of four single images. */}
      <td>
        <button
          className="adm-thumb"
          type="button"
          title="Photographs and decoration"
          onClick={() => setIsImageSetterOpen(true)}
        >
          {photoCount > 0
            ? <img src={photoSrc(island.images[0].driveFileId)} alt={island.identifier} loading="lazy" />
            : <span>No image</span>}
          {photoCount > 1 && <b className="adm-thumb-count">{photoCount}</b>}
        </button>

        {isImageSetterOpen && (
          <ImageHub island={island} onUpdate={onUpdate} onClose={() => setIsImageSetterOpen(false)} />
        )}
      </td>

      {/* Sounds: how many recordings, and the first names. They are set in
          SoundHub.jsx (Dec 18). Original: AudioCell.jsx, one recording with a
          player. */}
      <td>
        <button
          type="button"
          className="adm-sound-cell"
          title="Sounds of the island"
          data-empty={soundCount === 0 || undefined}
          onClick={() => setIsSoundSetterOpen(true)}
        >
          {soundCount === 0 ? (
            "Add sounds"
          ) : (
            <>
              <b>♪ {soundCount} sound{soundCount > 1 ? "s" : ""}</b>
              <span>{island.sounds.slice(0, 2).map((sound) => soundName(sound, "EN")).join(", ")}{soundCount > 2 ? "…" : ""}</span>
            </>
          )}
        </button>
        {isSoundSetterOpen && (
          <SoundHub island={island} onUpdate={onUpdate} onClose={() => setIsSoundSetterOpen(false)} />
        )}
      </td>

      {/* State of the record */}
      <td>
        {!island._id
          ? <span className="adm-status adm-status--new">New · not saved</span>
          : isDirty
            ? <span className="adm-status adm-status--dirty">Unsaved changes</span>
            : <span className="adm-status adm-status--saved">Saved</span>}
      </td>

      {/* Actions, all in view */}
      <td>
        <div className="adm-row-actions">
          <button type="button" className="adm-btn adm-btn--small" onClick={() => openLanguagePanel(id)}>
            Edit
          </button>
          <button type="button" className="adm-btn adm-btn--small adm-btn--primary" disabled={!isDirty} onClick={() => onSave(island)}>
            Save
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--small adm-btn--danger"
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this island? This cannot be undone.")) onDelete(island);
            }}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
