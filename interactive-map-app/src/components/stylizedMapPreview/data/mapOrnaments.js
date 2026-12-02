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

export const hills = [
  { id: 'mont-royal', at: [-73.59204,45.50173], width: 46, height: 11,
    profile: [[-1,0],[-.82,-.2],[-.64,-.46],[-.5,-.54],[-.36,-.5],[-.2,-.66],[-.02,-.94],[.1,-1],[.24,-.86],[.4,-.62],[.58,-.38],[.78,-.16],[1,0]] },
  { id: 'westmount', at: [-73.60022,45.498], width: 20, height: 5,
    profile: [[-1,0],[-.6,-.45],[-.2,-.9],[.05,-1],[.4,-.72],[.7,-.36],[1,0]] },
];

export const landmarks = [
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85826,45.36631], size: 6, reveal: 5 },
];

export const shoreLines = [
  { distance: 1.4, reveal: 1 },
  { distance: 2.9, reveal: 1.8 },
  { distance: 4.6, reveal: 3 },
];

export const landNames = [
  { name: 'MONT ROYAL', tier: 2, reveal: 2.2, size: 1.1, points: [[-73.61413,45.48969],[-73.59695,45.48797],[-73.57978,45.48969]] },
  { name: 'Pointe-du-Moulin', tier: 3, reveal: 5, size: .95, points: [[-73.84886,45.36373],[-73.84068,45.36316],[-73.8325,45.36373]] },
];
