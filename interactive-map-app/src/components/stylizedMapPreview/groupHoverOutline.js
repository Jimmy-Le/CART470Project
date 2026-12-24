import { groupOutline, prepareGroupShorelines } from './explorationOutline.js';
import { OVERVIEW_HOVER_OUTLINES } from './overviewHoverOutlines.js';

const caches = new WeakMap();
const CORRIDOR = {
  cellSize:.65, padding:2.8, bridgeHalfWidth:8, seamArea:12,
  maxWaterGap:175, searchMargin:22, coastClearance:.27, cornerSmoothing:.4,
};

function boundsOf(members) {
  const x=Math.min(...members.map(i=>i.bounds.left));
  const y=Math.min(...members.map(i=>i.bounds.top));
  return {x,y,width:Math.max(...members.map(i=>i.bounds.right))-x,
    height:Math.max(...members.map(i=>i.bounds.bottom))-y};
}

// Cache the result for fixed projected geometry and member IDs.
export function hoverOutline(group,records,waterGeometry) {
  const ids = new Set(group.members.map(member => member.id));
  const overviewOutline = OVERVIEW_HOVER_OUTLINES[group.config?.id];
  if (overviewOutline && ids.size === group.config.ids.length && group.config.ids.every(id => ids.has(id))) {
    return overviewOutline;
  }
  let cache=caches.get(records);
  if (!cache) {
    cache={shores:prepareGroupShorelines(records),outlines:new Map()};
    caches.set(records,cache);
  }
  const key=[group.config?.id, ...group.members.map(m=>m.id).sort()].join('|');
  if (cache.outlines.has(key)) return cache.outlines.get(key);
  const members = records.filter(record => ids.has(record.id));
  const bounds = boundsOf(members);
  const scale = group.config ? 1 : Math.min(3,350/Math.max(bounds.width,bounds.height,1));
  const water=group.config?.corridor && waterGeometry
    ? {paths:waterGeometry.pathsAt(0),bounds:waterGeometry.bounds} : null;
  function outlineRun(members,options) {
    const extent=boundsOf(members);
    const contour=groupOutline(members,extent,cache.shores,scale,options);
    if (contour) return contour;
    if (members.length===1) return members[0].path;
    // Split into safe envelopes when a continuous bridge would include unrelated land.
    const axis=extent.width>=extent.height?0:1;
    const sorted=[...members].sort((a,b)=>a.anchor[axis]-b.anchor[axis]);
    const middle=Math.ceil(sorted.length/2);
    return outlineRun(sorted.slice(0,middle),undefined)+' '+outlineRun(sorted.slice(middle),undefined);
  }
  // Widen only the full Jésus–Montréal envelope toward its two shores.
  // If an expanded envelope traps unrelated land, reduce the reach.
  const isChannel = group.config?.id === 'jesus-montreal-channel' && members.length > 6;
  let d;
  if (isChannel && water) {
    for (const bankExpansion of [4, 2, 0]) {
      d = groupOutline(members, bounds, cache.shores, scale, {
        ...CORRIDOR, water, bankExpansion, smoothBank: true, simplifyTolerance: 2, cornerSmoothing: .48,
        capIds: group.config.tipIds, capReach: 5,
      });
      if (d) break;
    }
  }
  d ??= outlineRun(members, water ? { ...CORRIDOR, water } : undefined);
  cache.outlines.set(key,d);
  return d;
}
