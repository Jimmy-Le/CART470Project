// Overview callout directions are in projected map axes (east = +x, north = -y).
// Lengths are in the counter-scaled SVG label units.
export const OVERVIEW_ISLAND_CALLOUTS = {
  kennedy: { direction: [-.68,-.73], reach: 36 },
  beauregard: { direction: [1,-.16], reach: 46 },
  'sainte-therese': { direction: [.94,-.34], reach: 52 },
  'sainte-helene': { direction: [1,.11], reach: 44, anchorFraction: .46, crossingIds: ['notre-dame'] },
  'notre-dame': { direction: [.73,.69], reach: 48 },
  soeurs: { direction: [.84,.54], reach: 68 },
  dorval: { direction: [-.62,.78], reach: 30 },
  dixie: { direction: [.16,.99], reach: 66, minReach: 64, maxReach: 92 },
  tambault: { direction: [-.94,.34], reach: 55 },
  veaux: { direction: [.86,.5], reach: 30 },
};

export const OVERVIEW_GROUP_CALLOUTS = {
  'jesus-north': { ids: ['vaches'], direction: [-.16,-1], reach: 32, sign: -1, anchorX: .56 },
  'jesus-montreal-channel': { ids: ['mitan','migneron'], direction: [.50,-.86], reach: 54, sign: -1 },
  repentigny: { ids: ['deslauriers'], direction: [1,-.14], reach: 40, sign: 1 },
  boucherville: { ids: ['commune','raisins','pinard'], direction: [1,.14], reach: 42, sign: 1 },
  'bizard-shores': { ids: ['bizard'], direction: [-.95,-.31], reach: 58, sign: -1 },
  'perrot-shores': { ids: ['perrot'], direction: [-.93,.37], reach: 50, sign: -1 },
  'south-rapids': { ids: ['herons','chevres'], direction: [.30,.95], reach: 44, sign: 1 },
};

function cross(a, b) { return a[0]*b[1]-a[1]*b[0]; }

// Find the outer intersection of a ray starting at the real island anchor.
// This keeps the drawn leader attached to its projected shoreline.
export function shorelineAttachment(island, direction, origin = island.anchor) {
  let distance = 0;
  for (const part of island.path.split('Z')) {
    const ring = [...part.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [Number(m[1]), Number(m[2])]);
    for (let i=0; i<ring.length; i++) {
      const a=ring[i], b=ring[(i+1)%ring.length];
      const edge=[b[0]-a[0],b[1]-a[1]], delta=[a[0]-origin[0],a[1]-origin[1]];
      const denominator=cross(direction,edge);
      if (Math.abs(denominator)<1e-8) continue;
      const t=cross(delta,edge)/denominator, u=cross(delta,direction)/denominator;
      if (t>=0 && u>=0 && u<=1) distance=Math.max(distance,t);
    }
  }
  return [origin[0]+direction[0]*distance,origin[1]+direction[1]*distance];
}

export function preferredDirections(direction) {
  const angle = Math.atan2(direction[1],direction[0]);
  return [0,-12,12,-25,25,-40,40].map(turn => {
    const a=angle+turn*Math.PI/180;
    return [Math.cos(a),Math.sin(a)];
  });
}

export function preferredIslandSlots(island, half, zoom) {
  const config=OVERVIEW_ISLAND_CALLOUTS[island.id];
  if (!config) return [];
  const candidates=[];
  for (const [index,direction] of preferredDirections(config.direction).entries()) {
    // A specified fraction locates the reference attachment along the eastern shore.
    const origin = config.anchorFraction == null ? island.anchor : [
      island.bounds.left - 1,
      island.bounds.top + (island.bounds.bottom-island.bounds.top)*config.anchorFraction,
    ];
    const attachment=shorelineAttachment(island,direction,origin);
    const start=attachment.map((v,i)=>(v-island.anchor[i])*zoom);
    const side=direction[0]<0?-1:1;
    for (const reach of [config.reach,config.reach+12,Math.max(18,config.reach-10),config.reach+26]) {
      if (reach < (config.minReach ?? 0)) continue;
      const end=start.map((v,i)=>v+direction[i]*reach);
      const offset=[end[0]+side*(half+5),end[1]];
      candidates.push({offset, crossingIds: config.crossingIds ?? [], maxReach: config.maxReach, points:[start,start.map((v,i)=>(v+end[i])/2),end],
        score:index*7+Math.abs(reach-config.reach)});
    }
  }
  return candidates.sort((a,b)=>a.score-b.score);
}
