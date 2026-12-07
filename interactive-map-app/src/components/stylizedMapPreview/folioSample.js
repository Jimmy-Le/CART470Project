// TEMPORARY per-island values the database does not have yet, keyed by map
// ID. Only the alias is left: the original IslandFolio.jsx already printed
// "Seagull Island" for Île Deslauriers, hard-coded. Once the backend has an
// alias field, folioContent.js reads it from the record and this file can be
// removed.
export const FOLIO_SAMPLES = {
  deslauriers: {
    FR: { alias: "Seagull Island" },
    EN: { alias: "Seagull Island" },
  },
};
