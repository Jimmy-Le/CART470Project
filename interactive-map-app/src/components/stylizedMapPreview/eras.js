// The three eras of the chart, turned on the compass's outer ring
// (ChartMarginalia.jsx). Each landmark, landmark name and island tree says in
// which eras it exists (data/mapOrnaments.js, data/islandDecor.js).
//
// Era names (Dec 8, Liz): Tiohtià:ke / Colonial / Today.
// - Tiohtià:ke, "where the currents meet": the place's name, not a period,
//   so it does not suggest that Indigenous presence ended. Same in French
//   and English.
// - Colonial: French and British rule together (1642-1867), instead of New
//   France alone; colonization is also still ongoing.
// The names stay open: where the history begins, dates or not, and whether
// eras end are still to be discussed with Liz.
// The ids ('1535', 'nf', 'today') are only internal keys, used by the
// landmark data, the island trees and mapOrnaments.css, so nothing else
// needs to change.
// Before: { id: '1535', label: '1535' }, then 'Autochtone' / 'Indigenous'
// (Dec 6); { id: 'nf', label: 'Nouvelle-France', labelEN: 'New France' }.
// labelEN: the name in the English interface (Dec 7).
export const ERAS = [
  { id: '1535', label: 'Tiohtià:ke', labelEN: 'Tiohtià:ke' },
  { id: 'nf', label: 'Époque coloniale', labelEN: 'Colonial' },
  { id: 'today', label: 'Aujourd’hui', labelEN: 'Today' },
];
// An era's name in the interface language ("FR" or "EN").
export const eraLabel = (entry, lang) => (lang === 'EN' ? entry.labelEN : entry.label);
// The chart opens on today, as Liz asked. Original: 'nf' (New France, the
// era with the most landmarks).
export const DEFAULT_ERA = 'today';
