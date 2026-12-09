// The Liens view's card: the selected island's links, in the upper left of
// the map while the camera shows the island with its linked islands.
// Set like the title cartouche: an engraved frame, links grouped by
// category, each line read as "name . . . . target", like the dial key.
// Choosing a link highlights its line; its target can then be visited.
import EngravedFrame from "./EngravedFrame.jsx";
import { CATEGORY_ICONS, DEFAULT_ICON } from "./connectionIcons.jsx";

const LABELS = {
  FR: { title: "Liens", back: "Retour à l’île", visit: "Aller à", offMap: "hors carte", hint: "Choisissez un lien pour le suivre sur la carte" },
  EN: { title: "Links", back: "Back to the island", visit: "Go to", offMap: "off the map", hint: "Choose a link to follow it on the map" },
};
// Category names as printed in the card; unknown categories go last.
const CATEGORIES = {
  FR: { Threat: "Menaces", Communities: "Communautés", Paths: "Chemins", other: "Autres liens" },
  EN: { Threat: "Threats", Communities: "Communities", Paths: "Paths", other: "Other links" },
};
const ORDER = ["Threat", "Communities", "Paths"];

function groupByCategory(links) {
  const groups = new Map();
  for (const link of links) {
    const key = ORDER.includes(link.category) ? link.category : "other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(link);
  }
  return [...groups].sort(([a], [b]) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
}

export default function IslandLinksCard({ islandName, links, lang, activeID, onActivate, onVisit, onBack }) {
  const labels = LABELS[lang] ?? LABELS.FR;
  const names = CATEGORIES[lang] ?? CATEGORIES.FR;
  return (
    <aside className="smp-links-card" aria-labelledby="smp-links-card-title" lang={lang.toLowerCase()}>
      <EngravedFrame />
      <header>
        <p className="smp-links-card-kicker"><span />{labels.title}<span /></p>
        <h2 id="smp-links-card-title">{islandName}</h2>
        {/* Says the lines below can be chosen (no arrows, Dec 7). */}
        {links.some((link) => link.onMap) && <p className="smp-links-card-hint">{labels.hint}</p>}
      </header>
      {groupByCategory(links).map(([category, group]) => (
        <section key={category} className="smp-links-card-group">
          <h3>
            <svg viewBox="0 0 24 24" aria-hidden="true">{CATEGORY_ICONS[category] ?? DEFAULT_ICON}</svg>
            {names[category] ?? names.other}
          </h3>
          <ul>
            {group.map((link) => {
              const active = link.id === activeID;
              return (
                <li key={link.id} data-active={active || undefined} data-off-map={!link.onMap || undefined}>
                  <button
                    type="button"
                    className="smp-links-card-row"
                    aria-pressed={link.onMap ? active : undefined}
                    disabled={!link.onMap}
                    onClick={() => onActivate(active ? null : link.id)}
                  >
                    {/* The chosen link is starred, with the map's "Détail" star. */}
                    {active && (
                      <svg className="smp-links-card-star" viewBox="-7 -7 14 14" aria-hidden="true">
                        <path d="M0,-7 L1.8,-1.8 6,0 1.8,1.8 0,7 -1.8,1.8 -6,0 -1.8,-1.8 Z" />
                      </svg>
                    )}
                    <span className="smp-links-card-name">{link.name}</span>
                    <span className="smp-links-card-leader" aria-hidden="true" />
                    <span className="smp-links-card-target">{link.onMap ? link.targetName : labels.offMap}</span>
                  </button>
                  {(active || !link.onMap) && link.description && (
                    <p className="smp-links-card-text">{link.description}</p>
                  )}
                  {active && (
                    <button type="button" className="smp-links-card-visit" onClick={() => onVisit(link)}>
                      {labels.visit} {link.targetName}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {/* A small box in the card's own engraved frame. */}
      <button type="button" className="smp-links-card-back" onClick={onBack}>
        <EngravedFrame radius={6} hairline={3} />
        {labels.back}
      </button>
    </aside>
  );
}
