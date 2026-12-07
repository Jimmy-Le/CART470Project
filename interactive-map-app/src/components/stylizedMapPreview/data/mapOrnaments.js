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
  // Hochelaga's real site is unknown: the mark stands at its commemorative
  // stone by McGill's gates, where it is usually placed.
  // focus: false: shown by zoom only, not when Montréal is selected.
  // eras: the eras in which the drawing exists (see eras.js).
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85996,45.36562], size: 6, reveal: 2.5, eras: ['nf', 'today'] },
  { id: 'hochelaga', symbol: 'village', at: [-73.577,45.5045], size: 7, reveal: 1.6, focus: false, eras: ['1535'] },
  { id: 'fort-montagne', symbol: 'towers', at: [-73.58573,45.49392], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'senneville', symbol: 'ruin', at: [-73.97049,45.42657], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'sault-au-recollet', symbol: 'watermill', at: [-73.65767,45.57071], size: 6.5, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'pointe-claire', symbol: 'windmill', at: [-73.82559,45.42921], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'ile-des-moulins', symbol: 'watermill', at: [-73.63985,45.69919], size: 6.5, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'pointe-aux-trembles', symbol: 'windmill', at: [-73.4949,45.63347], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'le-ber-le-moyne', symbol: 'manor', at: [-73.66881,45.43297], size: 6.5, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  // The same places as they stood in New France (eras: in which eras each
  // drawing exists; a place can have one drawing per era). Same positions as
  // their present-day drawings, checked to sit on land just the same.
  { id: 'fort-montagne-nf', symbol: 'fort4', at: [-73.58573,45.49392], size: 6.5, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'senneville-nf', symbol: 'stonefort', at: [-73.97049,45.42657], size: 6, reveal: 1.6, focus: false, eras: ['nf'] },
  { id: 'sault-au-recollet-today', symbol: 'millruin', at: [-73.65767,45.57071], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
  // Added Dec 5: Château Ramezay (1705, New France and today), and four
  // present-day landmarks so today's chart is not bare. The two on narrow
  // Île Sainte-Hélène are smaller, with their names running up the island.
  { id: 'ramezay', symbol: 'ramezay', at: [-73.55317,45.50876], size: 6, reveal: 1.6, focus: false, eras: ['nf', 'today'] },
  { id: 'biosphere', symbol: 'biosphere', at: [-73.53313,45.5134], size: 4.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'fort-sainte-helene', symbol: 'arsenal', at: [-73.53499,45.51985], size: 4.5, reveal: 1.6, focus: false, eras: ['today'] },
  { id: 'stade-olympique', symbol: 'stadium', at: [-73.55165,45.5578], size: 6.5, reveal: 1.6, focus: false, eras: ['today'] },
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
    ['Biosphère', [-73.53662,45.51608], 2.6, ['today'], 'up'],
    ['Fort de l’Île Sainte-Hélène', [-73.54091,45.51648], 2.6, ['today'], 'up'],
    ['Stade olympique', [-73.55165,45.5569], 2.6, ['today']],
  ].map(([name, [lon, lat], reveal, eras = ['nf', 'today'], direction]) => {
    // 'up': the name runs up the map, along a narrow north-south island.
    if (direction === 'up') {
      const halfUp = name.length * .00035;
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
