import { FLIGHT as F } from './flightConfig.js'
import { mix, ramp } from './channels.js'

const rad=Math.PI/180
const normal=Math.tan(F.fov*rad/2)

// Flight time, vertical angle in degrees, compensated subject depth in km.
// Depth is measured along the unshifted rail. Leave part of the change in
// scale visible, and taper the compensation before crossing either bridge.
const keys=[
  [-F.prelude,F.fov,0],[-3.8,F.fov,0],[-.6,38,2.18],[2.3,38,2.18],
  [3.5,43,1.63],[5.1,52,1.78],[6.1,52,1.68],
  [8.6,48,1.05],[9.42,48,.78],[10.16,48,.06],
  [11.44,40,1.26],[12.08,40,1.36],
  [13.24,34,1.52],[13.72,34,1.19],[14.32,35,.81],
  [15.43,44,.47],[16.24,48,.06],[16.64,48,.06],
  [17.99,36,1.24],[18.63,36,1.19],[19.21,39,.88],
  [20.4,46,.85],[22.2,38,1.3],[22.97,38,1.3],
  [24.62,46,1.35],[26.16,40,1.64],
  [27.17,32,1.66],[27.83,32,1.66],[28.6,35,2.19],
  [30.7,F.fov,0]
]

// Monotone Hermite tangents keep focus changes continuous, including when
// interpolating unequal key intervals on the two sides of a landmark.
const slopes=keys.map(([t,...values],i)=>values.map((v,k)=>{
  if(!i||i===keys.length-1)return 0
  const a=keys[i-1],b=keys[i+1]
  const left=(v-a[k+1])/(t-a[0]),right=(b[k+1]-v)/(b[0]-t)
  return left*right>0?2*left*right/(left+right):0
}))

export function shotLens(t,aspect,phone){
  if(t<=keys[0][0]||t>=keys.at(-1)[0])return {fov:F.fov*rad,shift:0}
  let i=0
  while(keys[i+1][0]<t)i++
  const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=(t-a[0])/dt
  const curve=k=>mix(a[k+1],b[k+1],u*u*(3-2*u))
    +dt*u*(1-u)*((1-u)*slopes[i][k]-u*slopes[i+1][k])
  // The portrait projection already widens vertically. Keep room for the
  // longer bilingual labels, especially near the dome and the dam.
  const compact=1-ramp(.5,1.25,aspect)
  const fov=mix(curve(0),F.fov,compact*(phone?.47:.39))*rad
  const shift=curve(1)*(normal/Math.tan(.5*fov)-1)
  return {fov,shift}
}
