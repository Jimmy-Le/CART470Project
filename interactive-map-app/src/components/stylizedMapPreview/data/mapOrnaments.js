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
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85996,45.36562], size: 6, reveal: 2.5 },
  { id: 'hochelaga', symbol: 'village', at: [-73.577,45.5045], size: 7, reveal: 1.6, focus: false },
  { id: 'fort-montagne', symbol: 'towers', at: [-73.58573,45.49392], size: 6.5, reveal: 1.6, focus: false },
  { id: 'senneville', symbol: 'ruin', at: [-73.97049,45.42657], size: 6.5, reveal: 1.6, focus: false },
  { id: 'sault-au-recollet', symbol: 'watermill', at: [-73.65767,45.57071], size: 6.5, reveal: 1.6, focus: false },
  { id: 'pointe-claire', symbol: 'windmill', at: [-73.82559,45.42921], size: 6, reveal: 1.6, focus: false },
  { id: 'ile-des-moulins', symbol: 'watermill', at: [-73.63985,45.69919], size: 6.5, reveal: 1.6, focus: false },
  { id: 'pointe-aux-trembles', symbol: 'windmill', at: [-73.4949,45.63347], size: 6, reveal: 1.6, focus: false },
  { id: 'le-ber-le-moyne', symbol: 'manor', at: [-73.66881,45.43297], size: 6.5, reveal: 1.6, focus: false },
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
  // ([name, centre, first zoom]). About 0.001° of longitude per letter, with a
  // slight smile, like the original Pointe-du-Moulin name.
  ...[
    ['Hochelaga', [-73.577,45.50336], 2.6],
    ['Fort de la Montagne', [-73.58573,45.49302], 2.6],
    ['Fort Senneville', [-73.95974,45.42786], 2.6],
    ['Sault-au-Récollet', [-73.64593,45.57183], 2.6],
    ['Moulin de Pointe-Claire', [-73.83928,45.43107], 2.6],
    ['Île-des-Moulins', [-73.63985,45.70284], 2.6],
    ['Moulin de Pointe-aux-Trembles', [-73.51126,45.63532], 2.6],
    ['Maison Le Ber-Le Moyne', [-73.66881,45.43651], 2.6],
  ].map(([name, [lon, lat], reveal]) => {
    const half = name.length * .0005;
    // focus: false: shown by zoom only (selecting an island would otherwise
    // show names far too small to read).
    return { name, tier: 3, reveal, size: .95, focus: false,
      points: [[lon - half, lat + .00025], [lon, lat - .00025], [lon + half, lat + .00025]] };
  }),
  // Pointe-du-Moulin keeps its original place in the water east of the point
  // (fully in the water and clear of the windmill; checked like the others).
  { name: 'Pointe-du-Moulin', tier: 3, reveal: 3, size: .95, focus: false,
    points: [[-73.84886,45.36373],[-73.84068,45.36316],[-73.8325,45.36373]] },
];
