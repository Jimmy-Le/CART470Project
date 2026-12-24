// Each camera key is time in seconds, eye and target in km east/up/south from Montréal.
const key=(time,position,target)=>({time,position,target})

// Dec 19 (Liz's notes, second round): the flight follows the water round
// Montréal and visits the archipelago's infrastructure as the main map shows
// it today (the Saint-Lambert lock, the port, the Jean-R.-Marcotte plant, the
// Rivière-des-Prairies generating station and its dam), then climbs from the
// dam. That added 6.5 s of flight before the climb, so every time from the
// climb on is 6.5 s later than on Dec 18 (LATE below): 37 -> 43.5, 40 -> 46.5.
export const LATE=6.5

export const FLIGHT={
  duration:46.5,fov:43,
  // Opening act (Dec 17, for the museum): the whole map waits for a tap,
  // then the camera dives for this many seconds down to the compass (t=0).
  prelude:5.5,
  frames:[
    key(0,[-12.15,2.95,13.45],[-12.15,0,13.45]),
    key(1.8,[-12.15,2.67,13.45],[-12.15,0,13.45]),
    key(3,[-12.74,2.34,13.56],[-11.68,0,13.45]),
    // Over Lac Saint-Louis and down the Lachine rapids, where the currents
    // meet (the Tiohtià:ke line and the current lines, hud.js).
    key(4.9,[-11.1,.94,13.27],[-4.3,0,12.7]),
    key(6.65,[-4.3,.69,12.91],[2.8,0,10.58]),
    key(8,[4.2,.78,10.12],[9,0,6.2]),
    // The Pont Samuel-De Champlain and the Saint-Lambert lock.
    key(9.15,[9.84,.51,6.88],[11.20,.12,5.77]),
    key(10,[10.41,.40,6.52],[11.28,.14,5.79]),
    key(11.0,[9.3,.55,5.6],[10.06,.1,3.97]),
    key(12.02,[7.90,.43,4.03],[8.08,.098,3.00]),
    key(12.83,[8.01,.305,3.74],[8.08,.086,2.99]),
    // Biosphère, then the Pont Jacques-Cartier.
    key(13.6,[8.97,.46,1.97],[9.08,.10,.53]),
    key(14.7,[9.145,.30,1.12],[9.105,.13,.50]),
    key(15.6,[8.98,.50,.80],[8.52,.15,-.12]),
    key(16.3,[8.93,.48,.62],[8.58,.15,-.22]),
    // The port's container terminal.
    key(17.7,[9.30,.50,-4.02],[9.82,.14,-4.98]),
    key(19.1,[9.36,.44,-4.30],[9.86,.13,-5.02]),
    // Down the St. Lawrence, a little higher, past the Îles de Boucherville,
    // to the Jean-R.-Marcotte wastewater plant at the island's east end.
    key(20.5,[10.9,1.9,-9.4],[10.2,0,-13.3]),
    key(22.3,[12.4,.8,-16.0],[10.84,.06,-17.07]),
    key(23.0,[12.45,.78,-16.54],[10.7,.06,-17.1]),
    // Over the end of the island to the Rivière des Prairies, then up the
    // river, above the water (the heading turns evenly from the port's,
    // about 25 deg east of north, to the dam's, about 140 deg west)...
    key(24.4,[8.6,1.5,-17.6],[4.66,0,-16.9]),
    key(25.7,[3.6,1.1,-14.1],[.32,0,-11.8]),
    // ...to the generating station and its dam, seen from downstream, with
    // the water pouring through the gates towards the camera.
    key(27.0,[1.05,.8,-9.35],[-.38,.05,-7.6]),
    key(27.8,[.85,.7,-9.05],[-.42,.05,-7.55]),
    // The climb: back from the dam, then over the east end and round to
    // the whole map (the last three keys are the Dec 18 ones, LATE later).
    key(28.9,[2.4,3.4,-11.0],[-.6,0,-7.2]),
    key(30.7,[8.5,15,-16.5],[-1.5,0,-6.5]),
    key(33,[16,36,4],[0,0,-2.5]),
    key(36.1,[1,58,12],[-3.7,0,-3.5]),
    key(40.2,[-3.55,65,-2.7],[-4.08,0,-3.5]),
    key(43.5,[-4.08,73,-3.5],[-4.08,0,-3.5])
  ],
  // Beginning and duration of each fold. (habitat, stade and refinery are
  // no longer in the atlas, so their entries are unused.)
  landmarks:{champlain:[7.52,1.47],lock:[9.2,1.13],habitat:[10.71,1.26],
    biosphere:[12.42,1.25],cartier:[14.3,1.22],stade:[14.2,1.35],
    port:[16.35,1.4],refinery:[17.62,1.37],
    marcotte:[20.95,1.4],centrale:[25.55,1.45]},
  // When each folds back into the chart (Dec 19), like the town's houses:
  // once the camera has gone past it, or (the generating station) as the
  // camera climbs away. Each takes FOLD seconds.
  leave:{champlain:12.4,lock:13.25,biosphere:16.2,cartier:17.35,port:20.7,
    marcotte:24.5,centrale:28.65},
  fold:1.15,
  // Model space placement in the narrow channel on the printed chart.
  stationSite:{yaw:-1.083,mid:[-.4373,-7.5362],house:[-.205,-7.248]},
  lockSite:{x:10.184,z:2.09,yaw:.235,scale:.68},
  level:[10.47,11.18],gates:[11.08,11.58],lift:[10.73,11.48],ship:[11.29,12.83],hills:[4.1,8.2],
  // Wait for the dam to settle before drawing over the river.
  ink:{first:30.55,last:36.5,stagger:.14,starts:[30.55,32.15,33.65,35],shore:1.24},
  pulse:{delay:.12,travel:.52,tail:.54},
  // Let the page settle under the last glint, before the title fades in.
  pageLight:[28.6,36.5],pageStill:[35.15,39.24],
  // Montréal's shore is traced, and its name shown, as the camera climbs.
  montreal:30.55,
  flatten:[30.55,35.75],dissolve:[43.75,46.45],
  // The title and the two lines come in a little more slowly (Dec 19).
  title:[41,42.5],lines:[[42.9,44.3],[44.8,46.1]],explore:[45.5,46.5],
  // Times that were written out in the code before (Dec 18 value + LATE).
  fit:[27.5,36.4],land:[36.6,43.5],smoothEnd:[35,36.5],end:43.5,
  fxOut:[33.8,39.55],inkOut:[39.55,41.15],contactOut:[30.25,33.55],noon:[25.5,40.5],
  clouds:[26,27.5],aperture:[26.4,30.5],hillNames:[30.5,33.5],
  // away (Dec 18): the camera climbs away from the river; the sounds fade.
  cues:{rotor:.22,daybreak:3.02,river:4.08,away:28.3,arrive:41},
  bridges:{champlain:[-73.504,45.468],cartier:[-73.5411,45.5214]},
  budget:{high:18.7,medium:27,probeMs:890},
  // Flight seconds per real second. Keep cues, subjects and lens moves in
  // flight time. Long speed ramps let each action finish before the next turn.
  pace:[
    // Descent, compass, dawn and Tiohtià:ke.
    [-5.5,.62],[-3.4,.55],[0,.59],[2.45,.64],[3.6,.78],[3.7,.78],
    [4.2,.5],[6.4,.5],[6.9,.78],
    // Gather speed along the cables, then match the boat through the gates.
    [7.6,.78],[8.68,.51],[9.22,.51],[9.93,.61],
    [10.79,.48],[11.69,.48],[12.33,.61],
    // Carry a continuous arc past the dome. Give the lead gull time to cross
    // the truss before accelerating gently toward the quay.
    [13.13,.52],[14.18,.48],[14.82,.55],
    [15.48,.46],[16.23,.46],[17.14,.58],
    // Let pickup, traverse and set-down read as one action.
    [18.04,.43],[18.72,.43],[19.72,.51],[20.62,.74],[21.08,.76],
    // Slide past the plume, then open out above the river.
    [22.15,.53],[22.88,.53],[24.08,.82],[25.25,.82],
    // Settle as the gates open. Release the climb after the last spill.
    [26.67,.43],[27.3,.4],[27.86,.4],[29.18,.85],
    [31,.85],[37,.95],[41,.8],[46.5,.8]
  ]
}

export function paceAt(t){
  const k=FLIGHT.pace
  if(t<=k[0][0])return k[0][1]
  for(let i=1;i<k.length;i++)if(t<=k[i][0]){
    const [a,x]=k[i-1],[b,y]=k[i],u=(t-a)/(b-a)
    return x+(y-x)*u*u*(3-2*u) // eased, so the camera slows and speeds up smoothly
  }
  return k.at(-1)[1]
}

// Real seconds the flight takes from flight time a to b.
export function realSeconds(a,b){
  let t=a,s=0
  while(t<b){t+=.01*paceAt(t);s+=.01}
  return s
}

// How far a landmark stands (0 folded flat, 1 standing), before the final
// flattening: it unfolds at FLIGHT.landmarks and folds back at FLIGHT.leave.
export function standing(kind,t,delay=0){
  const [start,duration]=FLIGHT.landmarks[kind]
  const s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  const back=FLIGHT.leave[kind]
  const x=(t-start-delay)/duration
  // Paper look (test, ?look=paper, Dec 19): the card springs up past
  // upright (~13 %), quivers and settles, like a pop-up page.
  // A damped crease with a smooth start and a quiet second rebound.
  const spring=x=>1-Math.exp(-6.8*x)*(Math.cos(10*x)+.68*Math.sin(10*x))
  const up=CRAFT_LOOK?spring(Math.max(0,Math.min(1,x)))/spring(1):PAPER_LOOK?(x<=0?0:x>=1?1:1-Math.exp(-5*x)*Math.cos(2.5*Math.PI*x)):s(x)
  return up*(back==null?1:1-s((t-back-delay*.5)/FLIGHT.fold))
}

// The opening uses the finished look on both development and production.
// Keep the two previous render modes available for visual comparisons.
const lookParam=typeof location!=='undefined'?new URLSearchParams(location.search).get('look'):null
export const CRAFT_LOOK=lookParam!=='paper'&&lookParam!=='plain'
export const PAPER_LOOK=lookParam!=='plain'
