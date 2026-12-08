import ConnectionTable from "./ConnectionTable";
import { rowId } from "./rowId.js";

const categories = [
	{label: "Threat", value: "Threat"},
	{label: "Paths", value: "Paths"},
	{label: "Communities", value: "Communities"},
];

// The texts of one island in one language, with its connections.
// Dec 7: set in the admin page's paper style (admin.css); the title names the
// island (its database ID underneath) and the fields have clear labels.
// Original: a white box titled with the database ID, blue language buttons.
// (The unused imports NameInput, DescriptionInput, Categories and
// ActionButton were removed.)
export default function LanguagePanel({island, language, onLanguageChange, onUpdateLanguage, onClose, onAddConnection, onUpdateConnection, onRemoveConnection, islands, onSave}){
	const availableLanguages = ["EN", "FR", "IN"];

	const languageData = island[language] ?? {
		name: "",
		description: "",
		connections: [],
		enabled: true,
	};
	// Saved rows by their _id, new ones by their temporary ID (Admin.jsx).
	const id = rowId(island);
	const title = island.FR?.name || island.EN?.name || island.identifier || "Island";

	return (
		<div className="adm-panel-backdrop" onClick={onClose}>
			<div className="adm-panel" role="dialog" aria-modal="true" aria-labelledby="adm-panel-title" onClick={(event) => event.stopPropagation()}>
				<div className="adm-panel-head">
					<div>
						<p className="adm-kicker">Texts · {language}</p>
						<h2 id="adm-panel-title">{title}</h2>
						{island._id && <p>{island._id}</p>}
					</div>
					<div className="adm-row-actions">
						<button type="button" className="adm-btn adm-btn--primary" onClick={() => onSave(island)}>Save</button>
						<button type="button" className="adm-btn" onClick={onClose}>Close</button>
					</div>
				</div>

				<div className="adm-tabs" role="group" aria-label="Language">
					{availableLanguages.map((lang) => (
						<button key={lang} type="button" className="adm-chip" aria-pressed={language === lang} onClick={() => onLanguageChange(lang)}>
							{lang}
						</button>
					))}
				</div>

				<label className="adm-switch">
					<input type="checkbox" checked={languageData.enabled} onChange={(event) => onUpdateLanguage(id, language, "enabled", event.target.checked)}/>
					<span className="adm-switch-track" aria-hidden="true" />
					Show this language on the map
				</label>

				<label className="adm-field">
					<span>Island name</span>
					<input value={languageData.name} onChange={(event) => onUpdateLanguage(id, language, "name", event.target.value)}/>
				</label>

				<label className="adm-field">
					<span>Description</span>
					<textarea value={languageData.description} onChange={(event) => onUpdateLanguage(id, language, "description", event.target.value)}/>
				</label>

				<h3>Connections</h3>
				<div>
					<ConnectionTable connections={languageData.connections} islandId={id} language={language} categories={categories} onAddConnection={onAddConnection} onUpdateConnection={onUpdateConnection} onRemoveConnection={onRemoveConnection} islands={islands}/>
				</div>

				<div className="adm-panel-foot">
					<button type="button" className="adm-btn" onClick={onClose}>Done</button>
				</div>
			</div>
		</div>
	);
}
