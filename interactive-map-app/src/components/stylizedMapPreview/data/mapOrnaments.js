export const forests = [
  {
    id: 'bizard', seed: 11, conifers: .3,
    clumps: [
      { at: [-73.92738,45.48797], radius: 9 },
      { at: [-73.91511,45.49714], radius: 10 },
      { at: [-73.8963,45.50288], radius: 8.5 },
      { at: [-73.87749,45.50459], radius: 7 },
      { at: [-73.9331,45.47937], radius: 6 },
    ],
    clearings: [{ at: [-73.90284,45.48855], radius: 9 }],
  },
  {
    id: 'perrot', seed: 23, conifers: 0,
    clumps: [
      { at: [-73.88239,45.36459], radius: 8.5 },
      { at: [-73.86849,45.36689], radius: 6 },
      { at: [-73.89793,45.35885], radius: 7.5 },
    ],
    clearings: [],
  },
];

export const hills = [];

export const landmarks = [
  // Positions found by textureGenerate/placeLandmarks.py (run it again after
  // adding a landmark or changing the islands, names or villages):
  // each drawing and its name sit fully on land, at least one map unit from
  // any coast, clear of island, village and river names and of each other.
  // A landmark moved only as far as needed from its OpenStreetMap point.
  // site: [lon, lat] of the real place, for a shore landmark whose drawing
  // would reach into the water there: the drawing stands on the nearest land
  // wide enough, and a small circle on the real place is joined to it by a
  // thin line (MapOrnamentLayer.jsx, siteLeader). Added Dec 7 for Habitat 67,
  // the Tour de l'Horloge, the two watermills, the Pointe-Claire windmill and
  // the Maison Le Ber-Le Moyne, each 0.3 to 0.8 km from its place before.
  // Fort Senneville instead moved onto its real place (the drawing now covers
  // it, touching the shore). Original Senneville at: [-73.97049,45.42657].
  // Hochelaga's real site is unknown: the mark stands at its commemorative
  // stone by McGill's gates, where it is usually placed.
  // focus: false: shown by zoom only, not when Montréal is selected.
  // eras: the eras in which the drawing exists (see eras.js).
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85996,45.36562], size: 6, reveal: 2.5, eras: ['nf', 'today'] },
  { id: 'hochelaga', symbol: 'village', at: [-73.577,45.5045], size: 7, reveal: 1.6, focus: false, eras: ['1535'] },
  { id: 'fort-montagne', symbol: 'towers', at: [-73.58573,45.49392], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'senneville', symbol: 'ruin', at: [-73.9715,45.42569], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'sault-au-recollet', symbol: 'watermill', at: [-73.65767,45.57071], site: [-73.66111,45.57488], size: 6.5, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'pointe-claire', symbol: 'windmill', at: [-73.82559,45.42921], site: [-73.82559,45.42509], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'ile-des-moulins', symbol: 'watermill', at: [-73.63985,45.69919], site: [-73.63985,45.69369], size: 6.5, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'pointe-aux-trembles', symbol: 'windmill', at: [-73.4949,45.63347], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'le-ber-le-moyne', symbol: 'manor', at: [-73.66881,45.43297], site: [-73.66636,45.42999], size: 6.5, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  // The same places as they stood in New France (eras: in which eras each
  // drawing exists; a place can have one drawing per era). Same positions as
  // their present-day drawings, checked to sit on land just the same.
  { id: 'fort-montagne-nf', symbol: 'fort4', at: [-73.58573,45.49392], size: 6.5, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'senneville-nf', symbol: 'stonefort', at: [-73.9715,45.42569], size: 6, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'sault-au-recollet-today', symbol: 'millruin', at: [-73.65767,45.57071], site: [-73.66111,45.57488], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  // Added Dec 5: Château Ramezay (1705, New France and today), and four
  // present-day landmarks so today's chart is not bare. The two on narrow
  // Île Sainte-Hélène are smaller, with their names running up the island.
  { id: 'ramezay', symbol: 'ramezay', at: [-73.55317,45.50876], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  // Moved north, between the fort and the island's name (which sits at the
  // island's reference point), so the name is never drawn over it.
  // Original: at: [-73.53313,45.5134].
  { id: 'biosphere', symbol: 'biosphere', at: [-73.53307,45.51552], size: 4.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'fort-sainte-helene', symbol: 'arsenal', at: [-73.53499,45.51985], size: 4.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'stade-olympique', symbol: 'stadium', at: [-73.55165,45.5578], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  // Added Dec 7 (today only), placed by placeLandmarks.py like the others.
  // Present-day landmarks with no tie to colonial history. Habitat 67 stands
  // on the narrow Cité du Havre, too narrow on this map for the drawing: it
  // sits about 0.7 km away on the nearest shore wide enough, by the Cité;
  // its site circle marks the real place (Dec 7).
  { id: 'habitat-67', symbol: 'habitat', at: [-73.54624,45.49306], site: [-73.5437,45.4997], size: 4, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'tour-horloge', symbol: 'clocktower', at: [-73.54973,45.5125], site: [-73.5458,45.5125], size: 4.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'aeroport', symbol: 'airport', at: [-73.7408,45.4706], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  // Unnamed vignettes that stand for the built-up town of today: downtown
  // towers, rows of Montréal plexes, suburban houses. Decorative: each marks
  // a district, not a particular building.
  { id: 'centre-ville', symbol: 'skyline', at: [-73.569,45.5015], size: 9, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'plateau', symbol: 'rowhouses', at: [-73.58,45.526], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'verdun', symbol: 'rowhouses', at: [-73.57,45.458], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'ahuntsic', symbol: 'rowhouses', at: [-73.66,45.553], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'laval-des-rapides', symbol: 'rowhouses', at: [-73.7,45.555], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'saint-laurent', symbol: 'suburb', at: [-73.695,45.505], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'pointe-claire-town', symbol: 'suburb', at: [-73.8,45.46], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'pierrefonds', symbol: 'suburb', at: [-73.85445,45.48611], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'montreal-nord', symbol: 'suburb', at: [-73.61,45.6], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'chomedey', symbol: 'suburb', at: [-73.75,45.54], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'laval-est', symbol: 'suburb', at: [-73.65,45.625], size: 8, reveal: 1.6, focus: false, eras: ['today'] },
  // Dec 15 (Liz's notes): the infrastructure of the archipelago today.
  // Positions from textureGenerate/placeLandmarks.py. The generating station
  // stands at the Montréal end of its dam, half over the water as the real
  // powerhouse does, so the dam runs into its wall (the dam: bridges below).
  // Placed by hand (Dec 15); placeLandmarks.py had put it 2.4 units inland.
  { id: 'centrale-rdp', symbol: 'powerstation', at: [-73.65151,45.58512], size: 5.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'jean-r-marcotte', symbol: 'wastewater', at: [-73.5108,45.6735], size: 5.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'raffinerie', symbol: 'refinery', at: [-73.513,45.64], size: 5.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'port', symbol: 'containerport', at: [-73.5265,45.5655], size: 5.5, reveal: 1.6, focus: false, eras: ['today'] },
  // site: beside the Saint-Lambert lock, which is drawn in the channel (bridges below).
  { id: 'voie-maritime', symbol: 'seaway', at: [-73.5113,45.5], site: [-73.51625,45.4941], size: 5.5, reveal: 1.6, focus: false, eras: ['today'] },
];

// Bridges of today's chart, drawn only over the water (the parts over land
// were cut off with the water geometry, so no island outline is covered).
// [lon, lat] points of each stretch over the water. From OpenStreetMap.
export const bridges = [
  { id: 'jacques-cartier', name: 'Pont Jacques-Cartier', reveal: 1.6, eras: ['today'], segments: [
    [[-73.54449, 45.52194], [-73.542, 45.5212], [-73.53897, 45.52085]],
    [[-73.53133, 45.52089], [-73.53, 45.521], [-73.529, 45.5211]],
    [[-73.52617, 45.52137], [-73.52532, 45.52145]],
  ] },
  { id: 'victoria', name: 'Pont Victoria', reveal: 1.6, eras: ['today'], segments: [
    [[-73.53911, 45.48838], [-73.5367, 45.4892], [-73.5236, 45.4936], [-73.5192, 45.49516]],
  ] },
  // Added Dec 7. A straight line between its two ends (Structurae), cut to
  // the stretches over the water of this map (the gaps are the Seaway dike).
  { id: 'samuel-de-champlain', name: 'Pont Samuel-De Champlain', reveal: 1.6, eras: ['today'], segments: [
    [[-73.534, 45.47035], [-73.50548, 45.46798]],
    [[-73.50476, 45.46792], [-73.50314, 45.46779]],
    [[-73.50282, 45.46776], [-73.49753, 45.46732]],
  ] },
  // Added Dec 15: the Rivière-des-Prairies dam (1930), drawn like a bridge but
  // heavier, shore to shore through the generating station's point (Wikipedia
  // 45.58806, -73.65583), square to the river. Downstream (north-east) side: -1.
  // Added Dec 15: the Saint-Lambert lock of the Seaway, from its lower to its
  // upper lift bridge (Waterway Guide: 45.49561, -73.51776 and 45.49242,
  // -73.51682). On this chart the chamber is the thin channel along the dike.
  { id: 'ecluse-saint-lambert', name: 'Écluse de Saint-Lambert', kind: 'lock', reveal: 1.6, eras: ['today'], segments: [
    [[-73.51776, 45.49561], [-73.51682, 45.49242]],
  ] },
  { id: 'barrage-rdp', name: 'Barrage de la Rivière-des-Prairies', kind: 'dam', downstream: -1, abutments: [true, false], reveal: 1.6, eras: ['today'], segments: [
    [[-73.65755, 45.59032], [-73.65368, 45.58523]],
  ] },
];

// Engraved waterlines around every coast, drawn by WatercolorShorelines.jsx.
// distance: screen pixels from the coast at overview (spreads a little when zoomed in)
// opacity: ink strength of the ring; reveal: first zoom level that shows it.
// Reveal > 1 keeps the overview (main page) free of waterlines.
export const shoreLines = [
  { distance: 3.6, opacity: .4, reveal: 1.5 },
  { distance: 7.4, opacity: .24, reveal: 1.5 },
  { distance: 12, opacity: .13, reveal: 1.8 },
];

export const landNames = [
  // Landmark names, each centred where the placement check found room for it
  // ([name, centre, first zoom, eras]). About 0.001° of longitude per letter, with a
  // slight smile, like the original Pointe-du-Moulin name.
  ...[
    ['Hochelaga', [-73.577,45.50336], 2.6, ['1535']],
    ['Fort de la Montagne', [-73.58573,45.49302], 2.6],
    ['Fort Senneville', [-73.95974,45.42786], 2.6],
    ['Sault-au-Récollet', [-73.64593,45.57183], 2.6],
    ['Moulin de Pointe-Claire', [-73.83928,45.43107], 2.6],
    ['Île-des-Moulins', [-73.63985,45.70284], 2.6],
    ['Moulin de Pointe-aux-Trembles', [-73.51126,45.63532], 2.6],
    ['Maison Le Ber-Le Moyne', [-73.66881,45.43651], 2.6],
    ['Château Ramezay', [-73.56408,45.51], 2.6],
    // West of the moved drawing, letters set closer (spacing .000242) so it
    // ends above the island's name. Original: [-73.53662,45.51608], spacing .00035.
    ['Biosphère', [-73.53643,45.5173], 2.6, ['today'], 'up', .000242],
    // In the channel west of the island, south of the Jacques-Cartier bridge
    // so it does not cross it. Original: [-73.54091,45.51648] (on the bridge).
    ['Fort de l’Île Sainte-Hélène', [-73.54093,45.5114], 2.6, ['today'], 'up'],
    ['Stade olympique', [-73.55165,45.5569], 2.6, ['today']],
    ['Habitat 67', [-73.54624,45.48989], 2.6, ['today']],
    ['Tour de l’Horloge', [-73.55932,45.51381], 2.6, ['today']],
    ['Aéroport Montréal-Trudeau', [-73.7408,45.46944], 2.6, ['today']],
    ['Centrale de la Rivière-des-Prairies', [-73.63053,45.586], 2.6, ['today']],
    ['Station Jean-R.-Marcotte', [-73.5108,45.67261], 2.6, ['today']],
    ['Raffinerie de Montréal-Est', [-73.513,45.63911], 2.6, ['today']],
    ['Port de Montréal', [-73.5265,45.56853], 2.6, ['today']],
    ['Voie maritime du Saint-Laurent', [-73.49365,45.50074], 2.6, ['today']],
  ].map(([name, [lon, lat], reveal, eras = ['nf', 'today'], direction, spacing = .00035]) => {
    // 'up': the name runs up the map, along a narrow north-south island.
    if (direction === 'up') {
      const halfUp = name.length * spacing;
      return { name, tier: 3, reveal, size: .95, focus: false, eras,
        points: [[lon, lat - halfUp], [lon - .00035, lat], [lon, lat + halfUp]] };
    }
    const half = name.length * .0005;
    // focus: false: shown by zoom only (selecting an island would otherwise
    // show names far too small to read).
    return { name, tier: 3, reveal, size: .95, focus: false, eras,
      points: [[lon - half, lat + .00025], [lon, lat - .00025], [lon + half, lat + .00025]] };
  }),
  // Pointe-du-Moulin keeps its original place in the water east of the point
  // (fully in the water and clear of the windmill; checked like the others).
  { name: 'Pointe-du-Moulin', tier: 3, reveal: 3, size: .95, focus: false, eras: ['nf', 'today'],
    points: [[-73.84886,45.36373],[-73.84068,45.36316],[-73.8325,45.36373]] },
];
