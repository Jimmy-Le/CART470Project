import { useEffect, useLayoutEffect, useRef, useState } from "react";
import InkScroll from "./InkScroll.jsx";
import IslandChart from "./IslandChart.jsx";
import "./islandFolio.css";
import { useDatabase } from "../Database.jsx";
import IslandFolioConnections from "./IslandFolioConnections.jsx";
import { storyLanguage } from "./islandCatalog.js";
import { toFolioContent } from "./folioContent.js";

// Languages the reader can switch between in the folio header.
const LANGUAGES = ["FR", "EN"];

const LABELS = {
  FR: {
    close: "Fermer ×",
    loading: "Chargement…",
    unavailable: "Île non-disponible",
    chart: "L’île et ses abords",
    links: "Îles liées",
    showLinks: "Voir les liens sur la carte",
    showLink: "Voir sur la carte",
    offMap: "Hors de la carte",
    archive: "Repères géographiques",
    alias: "dite",
    tabs: { story: "Récit", images: "Images", chart: "Carte", links: "Liens" },
    photo: "Vue de l’île",
    unfold: "Déplier",
    fold: "Replier",
  },
  EN: {
    close: "Close ×",
    loading: "Loading…",
    unavailable: "Island unavailable",
    chart: "The island and its surroundings",
    links: "Linked islands",
    showLinks: "Show the links on the map",
    showLink: "Show on the map",
    offMap: "Not on the map",
    archive: "Geographic details",
    alias: "known as",
    tabs: { story: "Story", images: "Images", chart: "Map", links: "Links" },
    photo: "View of the island",
    unfold: "Unfold",
    fold: "Fold",
  },
};

// One page, read from top to bottom like a field notebook:
//   Récit   title, alias, lead, the story
//   Images  the photograph pasted in, lying on the folded island chart
//           (the chart is secondary: it opens when clicked)
//   Liens   linked islands, each able to show its line on the map
// Bookmarks on the folio's left edge jump to each part and show where the
// reader is. Original: one long page (title, coordinates, chart, lead,
// story, photo, links), no bookmarks.

// The island chart, folded under the photograph; a click opens it.
function FoldedChart({ labels, coordinates, underPhoto, children }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className="smp-chart-sheet" data-open={open || undefined} data-under-photo={underPhoto || undefined}>
      <button type="button" className="smp-chart-sheet-paper" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="smp-chart-sheet-map">{children}</span>
        <span className="smp-chart-sheet-label">
          {labels.chart} · <i>{open ? labels.fold : labels.unfold}</i> {open ? "▴" : "▾"}
        </span>
      </button>
      {open && coordinates && <figcaption>{coordinates}</figcaption>}
    </figure>
  );
}

export default function IslandFolio({
  feature,
  islands,
  water,
  closing,
  onClosed,
  onClose,
  onLanguageChange,
  onShowLinks,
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

  //---------language--------------
  // Opens in the first language that has something to read, so an island
  // written only in English opens in English. Original: always "FR".
  const [lang, setLang] = useState(() => storyLanguage(databaseIsland) ?? "FR");
  const labels = LABELS[lang] ?? LABELS.FR;
  // The map draws the connections of the language being read.
  useEffect(() => {
    onLanguageChange?.(lang);
  }, [lang, onLanguageChange]);

  // DISABLED ISLANDS
  let islandEnabled = false;
  if (!loading && databaseIsland?.[lang]?.enabled) {
    islandEnabled = databaseIsland.enabled && databaseIsland[lang].enabled;
  }

  const content = toFolioContent({
    record: loading ? undefined : databaseIsland,
    lang,
    feature,
    databaseIslands,
  });
  const linksOnMap = content.links.filter((link) => link.onMap);

  // Bookmarks: the parts of the page, each one scrolled to on click; the
  // one being read is marked.
  const sectionRefs = useRef({});
  const parts = ["story", content.photo ? "images" : "chart", content.links.length > 0 && "links"].filter(Boolean);
  const [currentPart, setCurrentPart] = useState("story");
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    function track() {
      let current = parts[0];
      for (const name of parts) {
        const section = sectionRefs.current[name];
        if (section && section.offsetTop - panel.scrollTop < panel.clientHeight * .4) current = name;
      }
      // At the very bottom, the last part counts as read.
      if (panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 4) current = parts[parts.length - 1];
      setCurrentPart(current);
    }
    track();
    panel.addEventListener("scroll", track, { passive: true });
    return () => panel.removeEventListener("scroll", track);
  }, [parts.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps
  function jumpTo(name) {
    const section = sectionRefs.current[name];
    const panel = panelRef.current;
    if (!section || !panel) return;
    const top = name === parts[0] ? 0 : section.offsetTop - 80;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
  }

  return (
    <>
      {/* Bookmarks, outside the folio so they can stick out over the map.
          Placed before it: InkScroll reads the element just before itself. */}
      {islandEnabled && parts.length > 1 && (
        <nav className="smp-folio-tabs" data-closing={closing || undefined} aria-label={content.title}>
          {parts.map((name) => (
            <button
              key={name}
              type="button"
              className="smp-folio-tab"
              aria-current={currentPart === name ? "location" : undefined}
              onClick={() => jumpTo(name)}
            >
              {labels.tabs[name]}
            </button>
          ))}
        </nav>
      )}
      <aside
        ref={panelRef}
        data-closing={closing || undefined}
        className="smp-folio"
        aria-labelledby="smp-folio-title"
        lang={lang.toLowerCase()}
      >
        {/* -------TOP BAR: atlas name, language, close (stays at the top)------ */}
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

        {!islandEnabled && (
          <>
            <header className="smp-folio-head">
              <h2 id="smp-folio-title">{content.title}</h2>
            </header>
            <p className="smp-folio-status" role="status">
              {loading ? labels.loading : labels.unavailable}
            </p>
          </>
        )}

        {/* -------RÉCIT------ */}
        {islandEnabled && (
          <section className="smp-folio-part" ref={(node) => { sectionRefs.current.story = node; }}>
            <header className="smp-folio-head">
              <h2 id="smp-folio-title">{content.title}</h2>
              {content.alias && (
                <p className="smp-folio-alias">
                  {labels.alias} <i lang="en">{content.alias}</i>
                </p>
              )}
            </header>
            {content.lead && <p className="smp-folio-lead">{content.lead}</p>}
            {(content.body.length > 0 || content.vignette) && (
              <div className="smp-folio-copy">
                {content.vignette && (
                  <img className="smp-folio-vignette" src={content.vignette} alt="" />
                )}
                {content.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </section>
        )}

        {/* -------IMAGES: the photo, lying on the folded chart------ */}
        {islandEnabled && (
          <section
            className="smp-folio-part smp-folio-plates"
            ref={(node) => { sectionRefs.current[content.photo ? "images" : "chart"] = node; }}
          >
            {content.photo && (
              <figure className="smp-photo-print">
                <span className="smp-photo-tape smp-photo-tape--left" aria-hidden="true" />
                <span className="smp-photo-tape smp-photo-tape--right" aria-hidden="true" />
                <span className="smp-photo-mount">
                  <img src={content.photo.src} alt={content.photo.caption || labels.photo} />
                </span>
                <figcaption>
                  <span>Pl. I</span> {content.photo.caption || labels.photo}
                </figcaption>
              </figure>
            )}
            <FoldedChart labels={labels} coordinates={content.coordinates} underPhoto={Boolean(content.photo)}>
              <IslandChart feature={feature} islands={islands} water={water} />
            </FoldedChart>
          </section>
        )}

        {/* -------LIENS------ */}
        {islandEnabled && content.links.length > 0 && (
          <section
            className="smp-folio-part smp-folio-links"
            aria-labelledby="smp-folio-links-title"
            ref={(node) => { sectionRefs.current.links = node; }}
          >
            <h3 id="smp-folio-links-title">{labels.links}</h3>
            <ul>
              {content.links.map((link) => (
                <IslandFolioConnections
                  key={link.id}
                  connectionName={link.name}
                  connectionDescription={link.description}
                  connectionCategory={link.category}
                  linkedIslandName={link.targetName}
                  offMapLabel={link.onMap ? "" : labels.offMap}
                  showLabel={labels.showLink}
                  onShow={link.onMap && onShowLinks ? () => onShowLinks(link.id) : null}
                />
              ))}
            </ul>
            {linksOnMap.length > 1 && onShowLinks && (
              <button type="button" className="smp-folio-maplink" onClick={() => onShowLinks(null)}>
                {labels.showLinks} →
              </button>
            )}
          </section>
        )}
      </aside>
      <InkScroll />
    </>
  );
}
