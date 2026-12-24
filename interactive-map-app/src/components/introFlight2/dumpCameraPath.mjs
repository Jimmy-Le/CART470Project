// Writes campath.json for generateCityscape.py (Dec 18): where the camera is
// and where it looks on the ground, every 0.05 s from 10 to 32 s.
// Run from interactive-map-app: node src/components/introFlight2/dumpCameraPath.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { planCamera } from './sequence.js'

const cam=planCamera(false),out=[]
for(let t=10;t<=32.001;t+=.05){ // Dec 19: to 32 s (was 24)
  const c=cam(t,16/9),[x,y,z]=c.eye,[dx,dy,dz]=c.forward
  const s=dy<-.01?Math.min(y/-dy,6):6
  out.push([+t.toFixed(2),x,y,z,x+dx*s,z+dz*s])
}
writeFileSync(fileURLToPath(new URL('./campath.json',import.meta.url)),JSON.stringify(out))
console.log(out.length,'samples')
