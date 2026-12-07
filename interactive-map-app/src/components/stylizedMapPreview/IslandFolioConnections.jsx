import { CATEGORY_ICONS, DEFAULT_ICON } from "./connectionIcons.jsx";

// One linked island in the folio. The description is shown directly, since
// it is what says why the two places are linked; with a target on the map,
// "Voir sur la carte" shows the line there.
// Original: a button that opened and closed the description.
function IslandFolioConnections({
  connectionName,
  connectionDescription,
  connectionCategory,
  linkedIslandName,
  offMapLabel = "",
  showLabel = "",
  onShow = null,
}) {
  const icon = CATEGORY_ICONS[connectionCategory] ?? DEFAULT_ICON;

  return (
    <li className="smp-link">
      <svg className="smp-link-icon" viewBox="0 0 24 24" aria-hidden="true">
        {icon}
      </svg>
      <div className="smp-link-body">
        <p className="smp-link-name">
          {connectionName}
          {linkedIslandName && (
            <small className="smp-link-target">→ {linkedIslandName}</small>
          )}
          {!linkedIslandName && offMapLabel && (
            <small className="smp-link-target">{offMapLabel}</small>
          )}
        </p>
        {connectionDescription && (
          <p className="smp-link-text">{connectionDescription}</p>
        )}
        {onShow && (
          <button type="button" className="smp-link-show" onClick={onShow}>
            {showLabel} →
          </button>
        )}
      </div>
    </li>
  );
}

export default IslandFolioConnections;
