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
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85826,45.36631], size: 6, reveal: 2.5 },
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
  { name: 'Pointe-du-Moulin', tier: 3, reveal: 3, size: .95, points: [[-73.84886,45.36373],[-73.84068,45.36316],[-73.8325,45.36373]] },
];
