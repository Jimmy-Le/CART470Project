// The three eras of the chart, turned on the compass's outer ring
// (ChartMarginalia.jsx). Each landmark, landmark name and island tree says in
// which eras it exists (data/mapOrnaments.js, data/islandDecor.js).
//
// The first era is shown as "Autochtone" (Indigenous). Liz: a year such as
// 1535 marks Cartier's arrival, so it still frames the land through
// colonization; the name stays a placeholder while she researches it.
// Its id stays '1535' only as an internal key, used by the landmark data,
// the island trees and mapOrnaments.css, so nothing else needs to change.
// Original: { id: '1535', label: '1535' }.
export const ERAS = [
  { id: '1535', label: 'Autochtone' },
  { id: 'nf', label: 'Nouvelle-France' },
  { id: 'today', label: 'Aujourd’hui' },
];
// The chart opens on today, as Liz asked. Original: 'nf' (New France, the
// era with the most landmarks).
export const DEFAULT_ERA = 'today';
