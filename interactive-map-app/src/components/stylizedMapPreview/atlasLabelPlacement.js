import { GEOGRAPHIC_GROUPS, OVERVIEW_GROUP_ZOOM } from './geographicGroups.js';

const majorIds = new Set(['montreal', 'jesus', 'perrot']);
const directions = new Map(GEOGRAPHIC_GROUPS.flatMap(group => group.ids.map(id => [id, group.direction])));
const unit = ([x,y]) => {
  const length = Math.hypot(x,y);
  return length ? [x/length,y/length] : [0,0];
};

// Use the nearby shore segment, or an editorial corridor's preferred exit.
export function outwardDirection(island, land) {
  if (directions.has(island.id)) return unit(directions.get(island.id));
  const [x,y] = island.anchor;
  let nearest = [0,0], distance = Infinity;
  for (const shore of land) {
    if (!majorIds.has(shore.id) || shore.id === island.id) continue;
    for (const ring of shore.rings) for (let i=0; i<ring.length; i++) {
      const a=ring[i], b=ring[(i+1)%ring.length];
      const dx=b[0]-a[0], dy=b[1]-a[1], length=dx*dx+dy*dy;
      const t=length ? Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)) : 0;
      const vector=[x-a[0]-t*dx,y-a[1]-t*dy], d=Math.hypot(...vector);
      if (d<distance) { distance=d; nearest=vector; }
    }
  }
  return unit(nearest);
}

export function orderLabelSlots(slots,island,land,zoom,region,preferred) {
  const order=slots.map((_,i)=>i);
  if (region || zoom>OVERVIEW_GROUP_ZOOM) {
    if (preferred!=null && order.includes(preferred)) order.unshift(...order.splice(preferred,1));
    return order;
  }
  const direction=outwardDirection(island,land);
  const score=i=>{
    const p=slots[i], u=unit(p);
    return Math.hypot(...p)+(1-u[0]*direction[0]-u[1]*direction[1])*52-(preferred===i?5:0);
  };
  return order.sort((a,b)=>score(a)-score(b)||a-b);
}