import { useEffect, useLayoutEffect, useRef, useState } from "react";
import InkScroll from "./InkScroll.jsx";
import IslandChart from "./IslandChart.jsx";
import "./islandFolio.css";
import { useDatabase } from "../Database.jsx";
import IslandFolioConnections from "./IslandFolioConnections.jsx";
import { storyLanguage } from "./islandCatalog.js";
import { toFolioContent } from "./folioContent.js";
import PhotoStack from "./PhotoStack.jsx";
import SoundCard from "./SoundCard.jsx";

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
    nextPhoto: "Photographie suivante",
    enlarge: "Agrandir",
    previous: "Précédente",
    next: "Suivante",
    of: "sur",
    sounds: "Les sons de l’île",
    listen: "Écouter l’île",
    listening: "L’île joue",
    stop: "Toucher pour arrêter",
    voice: "voix",
    voices: "voix ensemble",
    soundsHint: "Chaque étiquette est une voix de l’île. Touchez-en une pour l’entendre seule, ou écoutez-les toutes ensemble.",
    soundsHintSolo: "Une voix seule. Touchez une autre étiquette, ou écoutez-les toutes ensemble.",
    soundsHintPlaying: "Touchez une étiquette pour faire taire sa voix ou la rappeler ; tirez-la vers le bas pour la faire monter.",
    tapSolo: "Toucher pour l’entendre seule",
    tapSilence: "Toucher pour la faire taire",
    tapBack: "Toucher pour la rappeler",
    allSilenced: "Toutes les voix se taisent. Touchez une étiquette pour en rappeler une.",
    loadingSound: "chargement…",
    failedSound: "introuvable",
    volume: "Volume",
    ambient: "ambiance",
    occasional: "par moments",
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
    nextPhoto: "Next photograph",
    enlarge: "Enlarge",
    previous: "Previous",
    next: "Next",
    of: "of",
    sounds: "Sounds of the island",
    listen: "Listen to the island",
    listening: "The island is playing",
    stop: "Touch to stop",
    voice: "voice",
    voices: "voices together",
    soundsHint: "Each tag is one of the island’s voices. Touch one to hear it alone, or listen to them all together.",
    soundsHintSolo: "One voice alone. Touch another tag, or listen to them all together.",
    soundsHintPlaying: "Touch a tag to silence its voice or call it back; pull it down to bring it up.",
    tapSolo: "Touch to hear it alone",
    tapSilence: "Touch to silence it",
    tapBack: "Touch to call it back",
    allSilenced: "Every voice is silent. Touch a tag to call one back.",
    loadingSound: "loading…",
    failedSound: "not found",
    volume: "Volume",
    ambient: "ambience",
    occasional: "now and then",
    unfold: "Unfold",
    fold: "Fold",
  },
};

// One page, read from top to bottom like a field notebook: title, alias,
// lead; the photograph pasted in, lying on the folded island chart (which
// opens when clicked); the story; the linked islands.
// Before Dec 7 the photograph and chart came after the story, and bookmarks
// on the folio's left edge (Récit, Images, Liens) jumped to each part; the
// map's "Voir les liens" ribbon now leads to the links.
// Original: one long page (title, coordinates, chart, lead, story, photo,
// links), no bookmarks.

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
  uiLang = "FR",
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
  // Opens in the interface language (uiLang, switched on the map) when the
  // island has something to read in it, else in the first language that has,
  // so an island written only in English opens in English.
  // Original: always "FR"; then (before Dec 7) the first language with a story.
  const [lang, setLang] = useState(() => storyLanguage(databaseIsland, uiLang) ?? uiLang);
  const labels = LABELS[lang] ?? LABELS.FR;
  // Switching the interface language on the map switches the folio too...
  const shownUiLang = useRef(uiLang);
  useEffect(() => {
    if (shownUiLang.current === uiLang) return;
    shownUiLang.current = uiLang;
    setLang(uiLang);
  }, [uiLang]);
  // ...and the folio's own FR / EN buttons switch the whole interface.
  // Original: every change of lang was passed up, so the map drew that
  // language's connections.
  function chooseLanguage(code) {
    setLang(code);
    shownUiLang.current = code;
    onLanguageChange?.(code);
  }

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


  return (
    <>
      <aside
        ref={panelRef}
        data-closing={closing || undefined}
        className="smp-folio"
        aria-labelledby="smp-folio-title"
        lang={lang.toLowerCase()}
      >
        {/* -------TOP BAR: atlas name, language, close (stays at the top)------ */}
        <div className="smp-folio-top">
          <i>{lang === "EN" ? "Hochelaga Archipelago" : "Archipel d’Hochelaga"}</i>
          <div className="smp-folio-actions">
            <div className="smp-folio-lang" role="group" aria-label="Langue / Language">
              {LANGUAGES.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={lang === code}
                  onClick={() => chooseLanguage(code)}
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

        {/* -------RÉCIT: title, lead, then the photo lying on the folded
            chart, then the story------ */}
        {islandEnabled && (
          <section className="smp-folio-part">
            <header className="smp-folio-head">
              <h2 id="smp-folio-title">{content.title}</h2>
              {content.alias && (
                <p className="smp-folio-alias">
                  {labels.alias} <i lang="en">{content.alias}</i>
                </p>
              )}
            </header>
            {content.lead && <p className="smp-folio-lead">{content.lead}</p>}
            <div className="smp-folio-plates">
              {/* Dec 18: every photograph, as a pile of prints (PhotoStack.jsx).
                  Original: the one photograph, as a single print. */}
              {content.photos.length > 0 && (
                <PhotoStack key={islandId} photos={content.photos} labels={labels} />
              )}
              <FoldedChart labels={labels} coordinates={content.coordinates} underPhoto={content.photos.length > 0}>
                <IslandChart feature={feature} islands={islands} water={water} lang={lang} />
              </FoldedChart>
            </div>
            {/* Dec 18: the island's recordings, mixed live. */}
            {content.sounds.length > 0 && (
              <SoundCard key={islandId} sounds={content.sounds} labels={labels} closing={closing} />
            )}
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

        {/* -------LIENS------ */}
        {islandEnabled && content.links.length > 0 && (
          <section className="smp-folio-part smp-folio-links" aria-labelledby="smp-folio-links-title">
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
