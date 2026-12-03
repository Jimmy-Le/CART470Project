import { useId, useState } from "react";

// Small ink marks for each connection category, drawn in the same pen as
// the map (24 x 24 box, stroke only).
const CATEGORY_ICONS = {
  // A dotted route between two points, like the connection lines on the map.
  Paths: (
    <>
      <circle cx="5" cy="17" r="2" />
      <circle cx="19" cy="7" r="2" />
      <path d="M7 16c4-1 4-7 10-8" strokeDasharray="2 2.2" />
    </>
  ),
  // Two small houses side by side.
  Communities: (
    <>
      <path d="M3 20v-6l4-3.5 4 3.5v6" />
      <path d="M13 20v-7l4-3.5 4 3.5v7" />
      <path d="M6 20v-2.5h2V20M16 20v-2.5h2V20" />
    </>
  ),
  // A warning mark.
  Threat: (
    <>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v5M12 17.4v.1" />
    </>
  ),
};
// Any other category: a small compass star.
const DEFAULT_ICON = (
  <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
);

function IslandFolioConnections({
  connectionName,
  connectionDescription,
  connectionCategory,
  linkedIslandName,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const icon = CATEGORY_ICONS[connectionCategory] ?? DEFAULT_ICON;

  return (
    <li className="smp-link" data-open={isOpen || undefined}>
      <button
        type="button"
        className="smp-link-toggle"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg className="smp-link-icon" viewBox="0 0 24 24" aria-hidden="true">
          {icon}
        </svg>
        <span className="smp-link-name">
          {connectionName}
          {linkedIslandName && (
            <small className="smp-link-target">→ {linkedIslandName}</small>
          )}
        </span>
        <svg className="smp-link-chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5L6 8l3.5-3.5" />
        </svg>
      </button>
      {isOpen && (
        <p id={panelId} className="smp-link-text">
          {connectionDescription}
        </p>
      )}
    </li>
  );
}

export default IslandFolioConnections;
