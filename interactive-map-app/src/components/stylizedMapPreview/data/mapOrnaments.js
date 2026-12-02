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
  { id: 'outremont', at: [-73.5994,45.50746], width: 17, height: 6.5 },
  { id: 'royal', at: [-73.58795,45.50402], width: 26, height: 10.5 },
  { id: 'cote-des-neiges', at: [-73.59613,45.49944], width: 18, height: 6 },
  { id: 'westmount', at: [-73.60677,45.49657], width: 16, height: 5.5 },
];

export const landmarks = [
  { id: 'pointe-du-moulin', symbol: 'windmill', at: [-73.85826,45.36631], size: 6, reveal: 5 },
];

export const shoreLines = {
  region: [[-73.89057,45.40824],[-73.81696,45.43005],[-73.70246,45.42775],[-73.62885,45.41513],[-73.62885,45.39561],[-73.70246,45.37264],[-73.75153,45.32666],[-73.89057,45.32666]],
  rings: [
    { distance: 1.6, reveal: 1 },
    { distance: 3.4, reveal: 1.8 },
    { distance: 5.6, reveal: 3 },
  ],
};

export const landNames = [
  { name: 'MONT ROYAL', tier: 2, reveal: 2.2, size: 1.1, points: [[-73.61086,45.49055],[-73.59532,45.48912],[-73.57978,45.49055]] },
  { name: 'Pointe-du-Moulin', tier: 3, reveal: 5, size: .95, points: [[-73.84886,45.36373],[-73.84068,45.36316],[-73.8325,45.36373]] },
];
