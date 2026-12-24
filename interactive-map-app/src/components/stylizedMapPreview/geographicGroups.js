// Editorial exploration regions based on local island IDs, not official boundaries.
export const OVERVIEW_GROUP_ZOOM = 1.5;
export const GEOGRAPHIC_GROUPS = [
  { id: 'jesus-north', ids: ['saint-joseph','vaches','foin','pruches','saint-pierre','moutons'], direction: [-.35,-1] },
  { id: 'jesus-montreal-channel', ids: ['roxboro','tremblay','chats','paton','perry','visitation','lapierre','gagne','pierre','moulin-saint-francois','migneron','mitan'], direction: [.76,-.65], tipIds: ['mitan','migneron'], corridor: true },
  { id: 'repentigny', ids: ['bonfoin','bourdon','serre','bois-blanc','canards','aigle','truie','deslauriers','annexe','cerfeuils','saint-laurent'], direction: [1,-.35], corridor: true },
  { id: 'boucherville', ids: ['tourte-blanche','saint-jean','pinard','raisins','lafontaine','dufault','montbrun','sainte-marguerite','grosbois','commune','charron'], direction: [1,.12] },
  { id: 'bizard-shores', ids: ['bizard','roussin','bigras','ronde','verte','pariseau','mercier','menard','jasmin','barwick'],
    direction: [-1,-.1], tipIds: ['mercier','roussin'] },
  { id: 'perrot-shores', ids: ['perrot','cadieux','todd','tourtes','wight','hiam','sunset','avelle','hog','plaines',
    'claude','lamontagne','bellevue','beique','pins','daoust','dowker','madore'],
    landmarkIds: ['perrot'], direction: [-1,.12], tipIds: ['cadieux','avelle','beique'] },
  { id: 'south-rapids', ids: ['herons','chevres','diable','sept-soeurs'], direction: [.65,1] },
];

export const CHANNEL_GROUP = GEOGRAPHIC_GROUPS.find(group => group.id === 'jesus-montreal-channel');

export function isChannelRegion(ids) {
  return Boolean(ids?.length) && ids.every(id => CHANNEL_GROUP.ids.includes(id));
}
