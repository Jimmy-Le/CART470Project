import { useEffect, useLayoutEffect, useRef, useState } from "react";
import InkScroll from "./InkScroll.jsx";
import IslandChart from "./IslandChart.jsx";
import "./islandFolio.css";
import { useDatabase } from "../Database.jsx";
import IslandFolioConnections from "./IslandFolioConnections.jsx";
import { findLinkedRecord, islandMapName, storyLanguage } from "./islandCatalog.js";

// Languages the reader can switch between in the folio header.
const LANGUAGES = ["FR", "EN"];

const LABELS = {
  FR: {
    close: "Fermer ×",
    loading: "Chargement…",
    unavailable: "Île non-disponible",
    chart: "L’île et ses abords",
    photo: "Vue de l’île",
    links: "Liens",
    alias: "dite",
  },
  EN: {
    close: "Close ×",
    loading: "Loading…",
    unavailable: "Island unavailable",
    chart: "The island and its surroundings",
    photo: "View of the island",
    links: "Connections",
    alias: "known as",
  },
};

// Split a stored description into a short lead (its first sentence) and
// the following paragraphs. Blank lines or line breaks start a paragraph.
function splitDescription(text) {
  const paragraphs = (text || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (!paragraphs.length) return { lead: "", body: [] };
  const [first, ...rest] = paragraphs;
  const sentence = first.match(/^(.{40,}?[.!?…])\s+(.+)$/s);
  if (!sentence) return { lead: first, body: rest };
  return { lead: sentence[1], body: [sentence[2], ...rest] };
}

function formatCoordinates(lat, lon) {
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

export default function IslandFolio({
  feature,
  islands,
  water,
  closing,
  onClosed,
  onClose,
}) {
  const panelRef = useRef(null);
  useLayoutEffect(() => {
    if (!closing) return;
    let active = true;
    const motion = panelRef.current
      .getAnimations()
      .filter((a) => a.transitionProperty === "transform");
    Promise.allSettled(motion.map((a) => a.finished)).then(() => {
      if (active) onClosed();
    });
    return () => {
      active = false;
    };
  }, [closing, onClosed]);
  const closeButtonRef = useRef(null);
  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });
  }, []);

  // gets the islands records from the database, and keeps track with a boolean if it is still searching or not (loading)
  const { islands: databaseIslands, loading } = useDatabase();

  //gets the island ID passed on in the props
  const islandId = feature.properties.projectIslandId;

  //find the specific island we need from the database islands (compares the id in the database to the islandID prop)
  const databaseIsland = databaseIslands.find(
    (island) => island.mapID === islandId,
  );

  //---------description--------------
  // Opens in the first language that has something to read, so an island
  // written only in English opens in English. Original: always "FR".
  const [lang, setLang] = useState(() => storyLanguage(databaseIsland) ?? "FR");
  const labels = LABELS[lang] ?? LABELS.FR;

  // DISABLED ISLANDS
  let islandEnabled = false;
  if (!loading && databaseIsland?.[lang]?.enabled) {
    islandEnabled = databaseIsland.enabled && databaseIsland[lang].enabled;
  }

  // Description, split into a lead sentence and body paragraphs.
  const { lead, body } = splitDescription(
    loading ? "" : databaseIsland?.[lang]?.description,
  );

  // connections
  const databaseConnections = loading
    ? []
    : (databaseIsland?.[lang]?.connections ?? []).filter(
        (connection) => connection.enabled,
      );

  // Name of a linked island. A connection stores the target's database
  // record _id, not its map ID, so find that record first, then its name on
  // the map (any of the 85 islands), then its name in the database.
  // Original: matched the _id against the 23 map features' IDs, so the name
  // was never found.
  function islandName(linkedIsland) {
    const record = findLinkedRecord(linkedIsland, databaseIslands);
    if (!record) return "";
    return islandMapName(record.mapID) || record[lang]?.name || "";
  }

  const name = feature.properties.projectName;
  const coordinates = formatCoordinates(
    feature.properties.referenceLat,
    feature.properties.referenceLon,
  );
  const alias = islandId === "deslauriers" ? "Seagull Island" : "";

  return (
    <>
      <aside
        ref={panelRef}
        data-closing={closing || undefined}
        className="smp-folio"
        aria-labelledby="smp-folio-title"
        lang={lang.toLowerCase()}
      >
        {/* -------TOP BAR: atlas name, language, close------ */}
        <div className="smp-folio-top">
          <i>Archipel d’Hochelaga</i>
          <div className="smp-folio-actions">
            <div className="smp-folio-lang" role="group" aria-label="Langue / Language">
              {LANGUAGES.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={lang === code}
                  onClick={() => setLang(code)}
                >
                  {code}
                </button>
              ))}
            </div>
            <button type="button" ref={closeButtonRef} onClick={onClose}>
              {labels.close}
            </button>
          </div>
        </div>

        {/* -------ENTRY HEADER------ */}
        <header className="smp-folio-head">
          <h2 id="smp-folio-title">{name}</h2>
          {alias && (
            <p className="smp-folio-alias">
              {labels.alias} <i lang="en">{alias}</i>
            </p>
          )}
          {coordinates && <p className="smp-folio-meta">{coordinates}</p>}
        </header>

        {!islandEnabled && (
          <p className="smp-folio-status" role="status">
            {loading ? labels.loading : labels.unavailable}
          </p>
        )}
        {islandEnabled && (
          <>
            {/* Plate I: the island chart. */}
            <figure className="smp-folio-plate smp-folio-plate--chart">
              <IslandChart feature={feature} islands={islands} water={water} />
              <figcaption>
                <span>Pl. I</span> {labels.chart}
              </figcaption>
            </figure>

            {/* Lead sentence, then the body of the entry. */}
            {lead && <p className="smp-folio-lead">{lead}</p>}
            {(body.length > 0 || databaseIsland.decorationImageID) && (
              <div className="smp-folio-copy">
                {databaseIsland.decorationImageID && (
                  <img
                    className="smp-folio-vignette"
                    src={`/api/images/${databaseIsland.decorationImageID}`}
                    alt=""
                  />
                )}
                {body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            {/* Plate II: photograph of the island. */}
            {databaseIsland.imageID && (
              <figure className="smp-folio-plate smp-folio-plate--photo">
                <div className="smp-folio-frame">
                  <img src={`/api/images/${databaseIsland.imageID}`} alt="" />
                </div>
                <figcaption>
                  <span>Pl. II</span> {labels.photo}
                </figcaption>
              </figure>
            )}

            {/* CONNECTIONS */}
            {databaseConnections.length > 0 && (
              <section className="smp-folio-links" aria-labelledby="smp-folio-links-title">
                <h3 id="smp-folio-links-title">{labels.links}</h3>
                <ul>
                  {databaseConnections.map((connection) => (
                    <IslandFolioConnections
                      key={connection._id}
                      connectionName={connection.name}
                      connectionDescription={connection.description}
                      connectionCategory={connection.category}
                      linkedIslandName={islandName(connection.linkedIsland)}
                    />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </aside>
      <InkScroll />
    </>
  );
}
