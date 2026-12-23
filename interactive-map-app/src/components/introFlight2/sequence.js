import { FLIGHT as F, standing, CRAFT_LOOK } from './flightConfig.js'
import { frame, mix, clamp, ramp, xy, solarTurn } from './channels.js'
import { makeInertia } from './cameraInertia.js'
import { shotLens } from './shotLens.js'

const rad = Math.PI/180

// One cable motion drives both the spreader and the camera's pan.
export function craneMotion(t){
  const travel=ramp(18.08,18.64,t)
  const lower=ramp(18.64,19.03,t)
  const lift=.071*ramp(17.65,18.12,t)*(1-lower)-.012*lower
  return {travel,lift}
}

// Seconds the opening map has been waiting, for its slow drift.
let idle=0
export function setIdle(s){idle=s}

// Reframe the bridge trusses and the crane on the water side of
// the quay. Keep the same key times and the original approach/handoff.
const craftShots={
  11:[[9.72,.68,4.55],[10.16,.09,2.12]],
  12.02:[[9.69,.63,3.48],[10.15,.075,2.08]],
  15.6:[[9.12,.61,.98],[8.52,.18,-.12]],
  16.3:[[9.09,.63,.91],[8.58,.18,-.22]],
  17.7:[[9.05,.76,-3.79],[9.95,.085,-4.94]],
  19.1:[[9.18,.72,-3.94],[9.96,.075,-4.96]],
  27:[[.62,.58,-8.92],[-.36,.085,-7.53]],
  27.8:[[.48,.52,-8.65],[-.37,.08,-7.49]]
}

// Short portrait pans toward the tower, dome, truss, gantry and basins.
// The eye stays on the same rail. Blend the shortest angular correction.
const portraitStops=[
  [9.45,11.37,5.78,1.05],[11.5,10.18,2.09,.85],
  [14.6,9.07,.5,.8],[15.9,8.48,-.16,.62],
  [18.6,10,-5,1.6],[22.8,10.84,-17.07,.72]
]

// The stage, type layout and street generator all sample the same two rails.
// Only the precomputed curves are shared. Each call still returns a fresh view.
const rails=new Map()
export function planCamera(phone=false){
  if(!rails.has(phone))rails.set(phone,buildRail(phone))
  return rails.get(phone)
}

function buildRail(phone){
  // Keys left out on phones (Dec 18: 11 and 20.15 replace 11.19 and 19.94;
  // Dec 19: the stops keep both their keys on phones too, so phones get the
  // same slow pauses).
  const keys=F.frames.filter(k=>!phone||![3,6.65,10,11,12.83].includes(k.time))
  let yaw=0
  // Unwrap bearing before interpolation. At the pole we explicitly return to north.
  const rows=keys.map(k=>{
    const [p,q]=(CRAFT_LOOK&&craftShots[k.time])||[k.position,k.target]
    const x=q[0]-p[0],z=q[2]-p[2]
    let a=Math.hypot(x,z)<.00001?0:Math.atan2(x,-z)
    while(a-yaw>Math.PI)a-=2*Math.PI
    while(a-yaw< -Math.PI)a+=2*Math.PI
    yaw=a
    return [k.time,...p,a,Math.atan2(p[1]-q[1],Math.hypot(x,z))]
  })
  // Smooth the first bearing change while pointing straight down.
  rows[1][4]=rows[2][4]*.38
  const velocity=rows.map((r,i)=>r.map((v,k)=>{
    if(!i||i===rows.length-1)return 0
    const l=rows[i-1],n=rows[i+1],a=(v-l[k])/(r[0]-l[0]),b=(n[k]-v)/(n[0]-r[0])
    return a*b<=0?0:2*a*b/(a+b)
  }))
  function raw(t){
    let i=0
    while(i<rows.length-2 && rows[i+1][0]<t)i++
    const l=rows[i],r=rows[i+1],d=r[0]-l[0],s=clamp((t-l[0])/d)
    return l.map((a,k)=>mix(a,r[k],s*s*(3-2*s))+d*s*(1-s)*((1-s)*velocity[i][k]-s*velocity[i+1][k]))
  }
  // Steadier camera (Dec 17): the key-to-key path is sampled at 60 Hz and
  // smoothed with a Gaussian (sigma 0.45 s) through the low flight, so the
  // turns between landmarks become one continuous glide instead of jerks.
  // The opening over the compass and the climb/landing keep the raw path.
  const HZ=60,N=Math.ceil(F.duration*HZ)+1,table=Array.from({length:N},(_,i)=>raw(i/HZ))
  // Dec 18: sigma 0.6 s (was 0.45), with the Habitat stop gone.
  const sigma=.6*HZ,reach=Math.ceil(sigma*3),kernel=Array.from({length:2*reach+1},(_,i)=>Math.exp(-.5*((i-reach)/sigma)**2))
  const smooth=table.map((row,i)=>{
    const w=ramp(3.2,4.4,i/HZ)*(1-ramp(...F.smoothEnd,i/HZ))
    if(!w)return row
    const out=row.map(()=>0);let sum=0
    for(let k=-reach;k<=reach;k++){
      const q=table[Math.max(0,Math.min(N-1,i+k))],g=kernel[k+reach]
      for(let c=1;c<row.length;c++)out[c]+=q[c]*g
      sum+=g
    }
    return row.map((v,c)=>c?mix(v,out[c]/sum,w):v)
  })
  // Ease through each viewing position without freezing or retiming cues.
  // The derivative at the edges is 1, so the original rail joins smoothly.
  // Most of the change in speed comes from the playback clock. Leave a
  // little drift in the tracking shots and reserve a true hold for the dam.
  const holds=[[9.18,.86,.16],[11.4,.9,.29],[14.22,.83,.19],[15.6,.78,.25],
    [22.65,1.12,.24],[27.38,1.14,.85]]
  // Filter the portrait pan on the same time grid as the rail. Release
  // landmarks before they pass behind the camera and their bearing wraps.
  if(CRAFT_LOOK){
    const pan=smooth.map(([t,x,,z,az])=>{
      let correction=0
      for(const [at,px,pz,span] of portraitStops){
        const w=1-ramp(.25,span,Math.abs(t-at))
        if(!w)continue
        const delta=Math.atan2(px-x,z-pz)-az
        correction+=w*ramp(0,.65,Math.cos(delta))*Math.sin(delta)
      }
      return correction
    })
    smooth.forEach((row,i)=>{
      // Ease the compact framing through both bridge exits and the quay.
      const transition=ramp(8.3,9.4,row[0])*(1-ramp(10.75,11.75,row[0]))
        +ramp(14.93,15.92,row[0])*(1-ramp(16.88,17.8,row[0]))
        +ramp(18.44,19.22,row[0])*(1-ramp(19.96,20.74,row[0]))
      const width=HZ*(.19+.19*transition),radius=Math.ceil(3*width)
      let total=0,weight=0
      for(let j=-radius;j<=radius;j++){
        const w=Math.exp(-.5*(j/width)**2)
        total+=(pan[i+j]??0)*w
        weight+=w
      }
      row.push(total/weight)
    })
  }
  function path(t){
    if(CRAFT_LOOK)for(const [at,span,depth] of holds){
      const u=(t-at)/span
      if(Math.abs(u)<1)t-=depth*(t-at)*(1-u*u)**3
    }
    const f=Math.max(0,Math.min(N-1,t*HZ)),i=Math.min(N-2,Math.floor(f)),s=f-i
    return smooth[i].map((v,c)=>mix(v,smooth[i+1][c],s))
  }
  function track(t,aspect){
    // The camera nearly parks while the hoist crosses. The load itself
    // always follows flight time, independent of camera motion.
    const quay=CRAFT_LOOK?ramp(16.86,18.08,t)*(1-ramp(18.7,19.92,t)):0
    const railTime=mix(t,18.43,.88*quay)
    let [,x,y,z,az,pitch,pan=0]=path(Math.max(0,railTime))
    if(CRAFT_LOOK){
      const compact=1-ramp(.48,1.25,aspect)
      const windowAt=(a,b,c,d)=>ramp(a,b,t)*(1-ramp(c,d,t))
      // Approach along the deck, letting the cable fan pass on the right.
      const approach=windowAt(8.12,9.96,10.08,11.55)
      const tower=windowAt(9.05,10.21,10.27,11.42)
      x+=tower*(.99-.16*compact)
      z-=.24*approach
      y-=.108*approach
      az+=.077*approach-(.16-.08*compact)*tower
      pitch-=.046*approach
      // Settle lower beside the lock and follow the bow as it leaves.
      const lock=windowAt(10.38,11.25,11.94,12.92)
      const ship=ramp(...F.ship,t)
      y-=.128*lock
      pitch-=lock*(.047+.035*ship)
      az+=lock*(.022-.058*ship)
      az-=(.178-.095*compact)*windowAt(10.18,10.96,11.05,11.64)
      // Rotate the eye and its bearing through the same arc about the dome.
      const orbit=windowAt(12.22,13.17,14.38,15.46)
      const angle=orbit*(ramp(13.05,14.53,t)-.5)*(.409-.14*compact)
      const dx=x-9.1052,dz=z-.4981
      x+=dx*(Math.cos(angle)-1)+dz*Math.sin(angle)
      z+=dz*(Math.cos(angle)-1)-dx*Math.sin(angle)
      az-=angle
      // Keep a safe gap above the east truss, then skim the waterfront.
      const pass=ramp(15.55,16.28,t)*(1-ramp(16.28,17.26,t))
      x-=.142*pass
      y-=.17*pass
      pitch+=.094*pass
      // Skim the existing waterfront row on the approach to the crane.
      const street=ramp(16.34,16.99,t)*(1-ramp(17.01,17.76,t))
      x-=.072*street
      y-=.083*street
      const {travel,lift}=craneMotion(t)
      // Look downriver before the dolly picks up speed again.
      if(t>18.69&&quay>0){
        const lead=ramp(18.69,19.45,t)
        const next=path(t)
        az=mix(az,next[4],lead)
        pitch=mix(pitch,next[5],lead)
        pan=mix(pan,next[6],lead)
      }
      const slide=(.52-.09*compact)*windowAt(16.85,18.04,18.93,20.66)
      x+=.891*slide
      z+=.454*slide
      az-=Math.atan2(slide,1.45)
      pitch+=.028*slide
      az+=quay*(.092-.101*travel)*(1-.3*compact)
      pitch+=quay*(.014-.54*lift+.021*travel)
      // Cross the actual park and plex roofs just beyond the docks.
      const grove=windowAt(19.01,19.98,20.11,21.58)
      y=mix(y,.42+.075*compact,grove)
      pitch-=.16*grove
      x-=.103*grove
      // A lateral move separates the high paper plume from the tank roofs.
      const plant=windowAt(21.26,22.06,23.18,24.03)
      const drift=plant*(ramp(21.93,23.37,t)-.5)
      x+=.16*drift
      z-=.45*drift
      az-=.17*drift
      y-=.115*plant
      pitch-=.055*plant
      // Pass the plume sideways. Carry one shallow arc across the river
      // instead of diving to chimney height and climbing back out.
      z+=.125*windowAt(22.92,23.58,23.76,24.87)
      const crossing=windowAt(22.62,23.42,26.08,27.19)
      const height=.77+.34*ramp(22.85,24.97,t)-.45*ramp(24.97,27.18,t)
      y=mix(y,height,crossing)
      // Hold the dam level through the last gate, then release the climb.
      const settle=windowAt(26.32,27.15,27.76,28.79)
      y=mix(y,.638-.046*ramp(26.8,27.75,t),settle*.93)
      pitch=mix(pitch,.288,settle*.86)
    }
    return [t,x,y,z,az,pitch,pan]
  }
  const inertia=CRAFT_LOOK?makeInertia(t=>track(t,phone?.46:16/9),phone):null
  return (t,aspect)=>{
    const end=frame(aspect)
    let [,x,y,z,az,pitch,pan]=track(t,aspect)
    const {yaw,pitch:nod,bank}=inertia?.(t,aspect)??{yaw:0,pitch:0,bank:0}
    az+=yaw
    pitch+=nod
    const lens=CRAFT_LOOK?shotLens(t,aspect,phone):{fov:F.fov*rad,shift:0}
    // Keep the horizon steady through the wide-to-telephoto lens change.
    // Use the unexpanded lens angle so portrait keeps its extra headroom.
    if(CRAFT_LOOK&&t>22.58&&t<27.36){
      const blend=ramp(22.58,23.35,t)*(1-ramp(26.68,27.36,t))
      const horizon=.02+.085*ramp(22.73,24.94,t)-.126*ramp(24.94,27.22,t)
      pitch=mix(pitch,Math.atan((1-2*horizon)*Math.tan(lens.fov/2)),blend)
    }
    const wide=Math.min(2,Math.max(1,1/aspect))
    const baseF=.5/(Math.tan(F.fov*rad/2)*wide)
    // Before t=0: the whole map from above (as at the end, but higher and
    // with no connections), drifting slowly; then a dive into the compass,
    // the height easing down geometrically, around the compass point.
    if(t<0){
      const top=end.height*baseF*1.08,ox=end.x+.9*Math.sin(idle*.11),oz=end.z+.6*Math.sin(idle*.083+1)
      const s=clamp(1+t/F.prelude),e=s*s*s*(s*(6*s-15)+10)
      const h=Math.exp(mix(Math.log(top),Math.log(y),e)),k=(h-y)/(top-y)
      x=x+(ox-x)*k;z=z+(oz-z)*k;y=h
    }
    const fov=2*Math.atan(Math.tan(lens.fov/2)*wide)
    const f=.5/Math.tan(fov*.5)
    const fit=ramp(...F.fit,t), land=ramp(...(CRAFT_LOOK?F.pageStill:F.land),t)
    const h=Math.max(46,58/aspect)*baseF
    az+=pan*ramp(0,.45,1-aspect)
    const a=mix(az,0,land)
    const b=mix(pitch,Math.PI*.5,land)
    const eye=[mix(x,end.x,land),mix(y+Math.max(0,h-56)*fit,end.height*f,land),mix(z,end.z,land)]
    const sn=Math.sin(a),cs=Math.cos(a),sp=Math.sin(b),cp=Math.cos(b)
    // Bank into the signed turn. Apply the same basis to the camera,
    // overlay projection and nearby paper birds.
    const cb=Math.cos(bank),sb=Math.sin(bank)
    const right=[cs*cb-sn*sp*sb,-cp*sb,sn*cb+cs*sp*sb]
    const up=[sn*sp*cb+cs*sb,cp*cb,-cs*sp*cb+sn*sb],forward=[sn*cp,-sp,-cs*cp]
    for(let i=0;i<3;i++)eye[i]-=forward[i]*lens.shift
    const view={eye,right,up,forward,f,fov,aspect,ortho:t>=F.end,end,project(x,y,z){
      const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],depth=dx*forward[0]+dy*forward[1]+dz*forward[2]
      return [.5+(dx*right[0]+dy*right[1]+dz*right[2])*view.f/(depth*aspect),.5-(dx*up[0]+dy*up[1]+dz*up[2])*view.f/depth,depth]
    }}
    return view
  }
}

export function schedule(atlas){
  const {first,last,stagger}=F.ink
  const waves=[...new Set(atlas.routes.map(e=>e.wave))].sort((a,b)=>a-b)
  const step=(last-first)/waves.length, arrivals={montreal:first}
  const cues=Object.entries(F.cues).map(([name,t])=>({t,name}))
  if(CRAFT_LOOK){
    if(waves.length)cues.push({name:'echo',t:last+F.pulse.delay+waves.length*F.pulse.travel})
    for(const [t,kind] of [[9.83,'cables'],[11.18,'wake'],[15.28,'call'],[15.49,'wing'],
      [16.21,'steel'],[18.98,'cargo'],[19.83,'leaves'],[23.29,'steam'],[26.31,'spill']]){
      cues.push({t,name:'foley',kind})
    }
  }
  // The compass rose's clicks (Dec 18): it turns in nine steps over the
  // first 3 s (pose, tick); each sound starts as a step begins (the gear
  // runs) and its catch lands as the step ends, 0.2 s later.
  // Dec 22: the takes last as long as a step does at this pace; the machine
  // also winds up as the rose rises, and runs down as it sinks (pose).
  for(let k=0;k<9;k++)cues.push({t:(k+.04)/3,name:'tick',step:k})
  cues.push({t:-3.6,name:'gear',part:'rise'},{t:2.52+Math.PI/19-.01,name:'gear',part:'needle'},{t:3.33,name:'gear',part:'sink'})
  // Each landmark's cue says which it is (Dec 18, for the intro sounds).
  const shown=new Set(atlas.places?.map(p=>p.kind))
  for(const [kind,[t]] of Object.entries(F.landmarks))if(!atlas.places||shown.has(kind))cues.push({t,name:'landmark',kind})
  const isle=Object.fromEntries(atlas.islands.map(a=>[a.id,a]))
  const routes=atlas.routes.map((e,i)=>{
    const order=waves.indexOf(e.wave)
    const siblings=atlas.routes.filter(s=>s.wave===e.wave)
    const delay=Math.min(stagger,step*.36/siblings.length)*siblings.indexOf(e)
    const waveTime=k=>F.ink.starts[k]??last
    const begin=waveTime(order)+delay
    const end=Math.min(last,waveTime(order+1)-.16+delay*.42)
    arrivals[e.b]=Math.min(arrivals[e.b]??Infinity,end)
    arrivals[e.a]??=begin
    cues.push({name:'connect',t:begin})
    // Each connection is an arc from one island's dot to the other's (Dec 17;
    // it traced the channels, and overlapped where islands sit close).
    const A=xy(isle[e.a].ll),B=xy(isle[e.b].ll),dx=B[0]-A[0],dz=B[1]-A[1]
    const bend=.2*(e.group==='cross'?-1:1)
    const arc=Array.from({length:41},(_,j)=>{
      const s=j/40,c=[A[0]+dx*.5-dz*bend,A[1]+dz*.5+dx*bend]
      return [(1-s)*(1-s)*A[0]+2*s*(1-s)*c[0]+s*s*B[0],(1-s)*(1-s)*A[1]+2*s*(1-s)*c[1]+s*s*B[1]]
    })
    let total=0
    const points=arc.map(([x,z],j)=>{
      if(j)total+=Math.hypot(x-arc[j-1][0],z-arc[j-1][1])
      return [x,z,total]
    })
    for(const p of points)p[2]/=total||1
    return {...e,points,begin,end,index:i,pulseAt:last+F.pulse.delay+order*F.pulse.travel}
  })
  // Notre-Dame has no edge in the supplied graph.
  arrivals['notre-dame']=arrivals['sainte-helene']+.15
  const coasts={}
  for(const [id,loop] of Object.entries(atlas.coasts)){
    const e=routes.find(e=>e.b===id)||routes.find(e=>e.a===id)
    if(!loop.length)continue
    const [x,z]=e?(e.b===id?e.points.at(-1):e.points[0]):loop[0]
    let start=0,d=Infinity
    for(let j=0;j<loop.length;j++){
      const delta=Math.hypot(loop[j][0]-x,loop[j][1]-z)
      if(delta<d){d=delta;start=j}
    }
    coasts[id]=loop.slice(start).concat(loop.slice(0,start+1))
  }
  return {routes,arrivals,coasts,cues:cues.sort((a,b)=>a.t-b.t)}
}

// Every moving paper part is rigid. Each matrix is also used by the still renderer.
export function pose(part,t){
  let [x,y,z]=part.center, rx=0,ry=part.yaw||0,s,leaf=1
  const relief=1-ramp(...F.flatten,t)
  if(part.kind==='rose'){
    if(t>6.4)return null
    const tick=v=>Math.floor(v)+ramp(.04,.68,v%1)+.095*Math.sin(Math.PI*ramp(.59,.98,v%1))
    // Before the first click only the needle moves. Negative steps would
    // jump the engraved dial a full tooth at each integer during the dive.
    ry+=part.rate*tick(Math.max(0,Math.min(t,3))*3)
    if(part.needle&&CRAFT_LOOK)ry-=solarTurn(t)
    if(part.needle)ry+=.75*Math.exp(-6*Math.max(0,t-2.52))*Math.sin(19*Math.max(0,t-2.52))
    // From the printed rose on the chart (flat, sepia) it grows its height and
    // its brass colours where the ink lines meet; it sinks back into print as
    // the flight leaves (Dec 17).
    const up=ramp(-3.6,-1.4,t),rise=up*up*(3-2*up)
    s=Math.max(.012,rise*(1-ramp(3.33,4.6,t)))
    y*=s
  } else if(part.kind==='hill'){
    const amount=ramp(F.hills[0]+part.delay,F.hills[1]+part.delay,t)*relief
    s=amount
    // The layers rise from the ground under the hill (part.ground, the relief).
    const g=.014+(part.ground||0)
    y=g*relief+(y-g)*amount
  } else {
    // Unfolds at F.landmarks, folds back at F.leave (Dec 19).
    const open=standing(part.kind,t,part.delay)*relief
    if(open<.002)return null
    rx=-Math.PI*.49*(1-open)
    s=ramp(0,.45,open)
    leaf=ramp(.03,.94,open)
    y*=relief
    if(part.gate)ry+=part.gate*((1-ramp(...F.gates,t))*.32-ramp(...F.gates,t)*1.545)
    if(part.lift)y+=F.lockSite.scale*.146*ramp(...F.lift,t)*relief
    if(CRAFT_LOOK&&(part.chamber||part.ship))
      y+=F.lockSite.scale*.023*(1-ramp(...F.level,t))*open
    if(part.spill)y+=.012*ramp(part.spill,part.spill+.36,t)*open
    if(part.foam){
      const flow=ramp(part.foam,part.foam+.46,t)
      if(!flow)return null
      leaf*=flow*(1+.13*Math.sin(12*(t-part.foam)))
    }
    if(part.ship){
      const slide=F.lockSite.scale*mix(.117,-.79,ramp(...F.ship,t))
      x+=slide*Math.sin(ry);z+=slide*Math.cos(ry)
    }
  }
  if(s<.0001)return null
  const c=Math.cos(ry),u=Math.sin(ry),a=Math.cos(rx),b=Math.sin(rx)
  const k=part.kind==='lock'?F.lockSite.scale:1
  return [c*k,0,-u*k,0, u*b*s*k,a*s*k,c*b*s*k,0, u*a*leaf*k,-b*leaf*k,c*a*leaf*k,0, x,y,z,1]
}
