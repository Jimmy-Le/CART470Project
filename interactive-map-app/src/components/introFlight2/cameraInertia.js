import { mix, ramp } from './channels.js'
import { paceAt } from './flightConfig.js'

const rad=Math.PI/180
const visits=[9.35,11.45,14.22,15.55,18.4,22.65]
const level={yaw:0,pitch:0,bank:0}

// Work from the rail, never the previous rendered frame. Seeking, slow devices
// and the motion-blur pass must all get exactly the same camera orientation.
export function makeInertia(sample,phone){
  const start=6.3,end=27.2,hz=24
  const count=Math.ceil((end-start)*hz)+1
  const rail=Array.from({length:count+2*hz},(_,i)=>sample(start+i/hz-1))
  const at=(index,channel)=>{
    const j=Math.floor(index)
    return mix(rail[j][channel],rail[j+1][channel],index-j)
  }
  const curve=Array.from({length:count},(_,i)=>{
    const t=start+i/hz,pace=paceAt(t)
    const index=i+hz,now=rail[index]
    // Heading is already unwrapped by planCamera. Lead the turn by 400 ms
    // on approach, then briefly follow the previous bearing on departure.
    let linger=0
    for(const at of visits){
      const dt=t-at
      linger=Math.max(linger,ramp(-.43,.08,dt)*(1-ramp(.26,.83,dt)))
    }
    const future=at(index+.4*pace*hz,4),past=at(index-.31*pace*hz,4)
    const gaze=mix(future,past,linger)-now[4]

    // Horizontal acceleration from the incoming and outgoing velocities.
    // The signed cross product divided by speed gives speed² × curvature.
    // A soft floor damps changes of heading while hovering over a landmark.
    const span=.56
    const a=index-hz*span*paceAt(t-.5*span*pace)
    const b=index+hz*span*paceAt(t+.5*span*pace)
    const vx=(now[1]-at(a,1))/span,vz=(now[3]-at(a,3))/span
    const wx=(at(b,1)-now[1])/span,wz=(at(b,3)-now[3])/span
    const incoming=Math.hypot(vx,vz),outgoing=Math.hypot(wx,wz)
    const speed=.5*(incoming+outgoing)
    const lateral=(vx*wz-vz*wx)/(span*Math.hypot(speed,.42))
    const acceleration=(outgoing-incoming)/span
    return {
      yaw:1.65*rad*Math.tanh(gaze*.65/(1.65*rad)),
      pitch:.62*rad*Math.tanh(acceleration*.49),
      bank:1.55*rad*Math.tanh(lateral*.92)
    }
  })

  // Smooth both sides of the keys once. No per-frame filter state or lag.
  const weights=Array.from({length:13},(_,i)=>Math.exp(-.5*(i/4)**2))
  const eased=curve.map((_,i)=>{
    let yaw=0,pitch=0,bank=0,sum=0
    for(let j=-12;j<=12;j++){
      const v=curve[i+j]
      if(!v)continue
      const w=weights[Math.abs(j)]
      yaw+=v.yaw*w;pitch+=v.pitch*w;bank+=v.bank*w;sum+=w
    }
    return {yaw:yaw/sum,pitch:pitch/sum,bank:bank/sum}
  })
  return (t,aspect)=>{
    if(t<=start||t>=end)return level
    const k=(t-start)*hz,i=Math.floor(k),a=eased[i],b=eased[i+1]
    const strength=ramp(start,7.71,t)*(1-ramp(25.9,end,t))
      *(phone?.62:mix(.62,1,ramp(.52,1.36,aspect)))
    return {
      yaw:strength*mix(a.yaw,b.yaw,k-i),
      pitch:strength*mix(a.pitch,b.pitch,k-i),
      bank:strength*mix(a.bank,b.bank,k-i)
    }
  }
}
