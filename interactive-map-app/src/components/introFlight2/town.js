import * as THREE from 'three'
import { FLIGHT as F } from './flightConfig.js'
import { ramp } from './channels.js'
import city from './cityscape.generated.js'
import { nameFootprints, nearName } from './signs.js'

// The paper town (Dec 18): Montréal's east end along the low flight (Dec 19:
// from the Pont Jacques-Cartier to the port; it reached the Stade and the
// refinery before), so the second half of the flight is not over blank paper.
// Rows of plexes (flat roofs with a dark cornice), some pitched and mansard
// roofs, churches with their steeples, the trees of Parc Maisonneuve, the
// Jardin botanique and the Promenade Bellerive, and street trees. Placed on
// the land along Montréal's street grid by generateCityscape.py.
// Each house rises out of the chart a moment before the flight comes near
// it (a ripple running ahead of the camera) and folds back once the camera
// has gone past; as the camera climbs away, the rest fold back, the
// furthest first, so the town only ever stands around the flight and is
// gone before the whole map shows (Dec 18, afternoon: from the climb the
// town showed as a patch with an edge; it stood until the landing, and
// houses away from the flight rose as the camera climbed).
// One mesh for all of it: the rise is done in the vertex shader from each
// vertex's house (attribute home: x, ground height, z, start time; leave:
// when it folds back).

const cream=0xefe1ba, light=0xffefc8, ink=0x493929, shade=0x886342, red=0x934c30, blue=0x426066, umber=0x654a32
const WALLS=[cream,0xe9d8b0,0xf3e6c4,0xd8b48f,0xcfa57f]
const ROOFS=[red,blue,umber,0x7d5a3e]
const LEAVES=[0x536249,0x788060,0x66704f]
const RISE=1.1 // seconds a house takes to stand up
const SINK=.9 // and to fold back

export function makeTown(scene,atlas,quality){
  const lean=quality==='low'
  const H=atlas.heightAt??(()=>0)
  const A=city.angle,ax=[Math.sin(A),-Math.cos(A)],cx=[Math.cos(A),Math.sin(A)]
  const pos=[],col=[],home=[],leaves=[]
  let at=[0,0,0,0],gone=0
  const color=new THREE.Color()
  function tri(a,b,c,hex){
    pos.push(...a,...b,...c)
    color.setHex(hex)
    for(let i=0;i<3;i++){col.push(color.r,color.g,color.b);home.push(...at);leaves.push(gone)}
  }
  const quad=(a,b,c,d,hex)=>{tri(a,b,c,hex);tri(c,d,a,hex)}
  // A point of the current house: u along the street, v across, y up.
  let ox=0,oy=0,oz=0
  const P=(u,y,v)=>[ox+u*ax[0]+v*cx[0],oy+y,oz+u*ax[1]+v*cx[1]]
  // A box with no floor, centred on (u, v), from y0 to y1.
  function block(u,v,w,d,y0,y1,wall,side,top){
    const a=P(u-w/2,y0,v-d/2),b=P(u+w/2,y0,v-d/2),c=P(u+w/2,y0,v+d/2),k=P(u-w/2,y0,v+d/2)
    const A=P(u-w/2,y1,v-d/2),B=P(u+w/2,y1,v-d/2),C=P(u+w/2,y1,v+d/2),K=P(u-w/2,y1,v+d/2)
    quad(a,b,B,A,wall);quad(b,c,C,B,side);quad(c,k,K,C,wall);quad(k,a,A,K,side)
    if(top!=null)quad(A,B,C,K,top)
  }
  const pick=(list,seed)=>list[Math.abs(Math.floor(seed))%list.length]

  // Dec 19: no house, tree or church on a 3D name or just in front of it.
  const feet=nameFootprints(lean)
  for(const [x,z,w,d,h,roof,phone,start,end] of city.houses){
    if(lean&&!phone)continue
    if(nearName(feet,x,z))continue
    ox=x;oz=z;oy=.016+H(x,z);at=[x,oy,z,start];gone=end
    const seed=x*977+z*613
    const wall=pick(WALLS,seed),top=0xe4d3ab
    if(roof===0){
      // A plex: flat roof, dark cornice, a printed band of windows.
      block(0,0,w,d,0,h,wall,shade,top)
      if(!lean)for(const side of [-1,1]){
        const v=side*(d/2+.0002)
        quad(P(-w/2,h-.004,v),P(w/2,h-.004,v),P(w/2,h,v),P(-w/2,h,v),ink)
        quad(P(-w*.38,h*.45,v),P(w*.38,h*.45,v),P(w*.38,h*.62,v),P(-w*.38,h*.62,v),blue)
      }
    }else if(roof===1){
      // Pitched roof, ridge along the street.
      const body=h*.72,ridge=h+.006,r=pick(ROOFS,seed*1.7)
      block(0,0,w,d,0,body,wall,shade,null)
      quad(P(-w/2,body,-d/2),P(w/2,body,-d/2),P(w/2,ridge,0),P(-w/2,ridge,0),r)
      quad(P(w/2,body,d/2),P(-w/2,body,d/2),P(-w/2,ridge,0),P(w/2,ridge,0),r)
      tri(P(-w/2,body,-d/2),P(-w/2,ridge,0),P(-w/2,body,d/2),wall)
      tri(P(w/2,body,d/2),P(w/2,ridge,0),P(w/2,body,-d/2),wall)
    }else{
      // Mansard: a slate storey set back on the walls.
      const body=h*.7
      block(0,0,w,d,0,body,wall,shade,top)
      block(0,0,w*.86,d*.78,body,h,blue,0x36504f,0x58737a)
    }
  }

  for(const [x,z,s,phone,start,end] of city.trees){
    if(lean&&!phone)continue
    if(nearName(feet,x,z))continue
    ox=x;oz=z;oy=.012+H(x,z);at=[x,oy,z,start];gone=end
    const seed=x*1531+z*829
    // Three crossed paper cut-outs, like the trees by the Biosphère.
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3+seed%1,dx=Math.cos(a)*s*.42,dz=Math.sin(a)*s*.42
      tri([x-dx,oy,z-dz],[x+dx,oy,z+dz],[x,oy+s*1.35,z],pick(LEAVES,seed+i))
    }
  }

  for(const [x,z,h,start,end] of city.spires){
    if(nearName(feet,x,z))continue
    ox=x;oz=z;oy=.016+H(x,z);at=[x,oy,z,start];gone=end
    // A church: nave along the street, a square tower, a tin spire.
    block(.02,0,.1,.05,0,.04,cream,shade,null)
    quad(P(-.03,.04,-.025),P(.07,.04,-.025),P(.07,.058,0),P(-.03,.058,0),0xa9b4ae)
    quad(P(.07,.04,.025),P(-.03,.04,.025),P(-.03,.058,0),P(.07,.058,0),0x8f9b96)
    const tower=h*.55,t=.013
    block(-.045,0,.026,.026,0,tower,light,shade,null)
    const tip=P(-.045,h,0),c=[P(-.045-t,tower,-t),P(-.045+t,tower,-t),P(-.045+t,tower,t),P(-.045-t,tower,t)]
    for(let i=0;i<4;i++)tri(c[i],c[(i+1)%4],tip,i%2?0x8f9b96:0xc3ccc6)
  }

  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  geo.setAttribute('home',new THREE.Float32BufferAttribute(home,4))
  geo.setAttribute('leave',new THREE.Float32BufferAttribute(leaves,1))
  geo.computeVertexNormals();geo.computeBoundingSphere()

  const U={townTime:{value:-99},townRelief:{value:1}}
  // Each vertex stands up with its house: its footprint opens out from the
  // house's centre, then it grows to its height. Flattened, it sinks back
  // and shrinks away.
  const rise=s=>{
    Object.assign(s.uniforms,U)
    s.vertexShader='uniform float townTime,townRelief;\nattribute vec4 home;\nattribute float leave;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float grow=clamp((townTime-home.w)/${RISE.toFixed(2)},0.,1.)*(1.-clamp((townTime-leave)/${SINK.toFixed(2)},0.,1.));
      float up=grow*grow*(3.-2.*grow)*townRelief;
      float spread=smoothstep(0.,.3,grow)*smoothstep(0.,.25,townRelief);
      float ground=home.y*townRelief;
      transformed.xz=home.xz+(transformed.xz-home.xz)*spread;
      transformed.y=ground+(transformed.y-home.y)*up;`)
  }
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  material.onBeforeCompile=rise
  material.customProgramCacheKey=()=>'intro-town'
  const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking})
  depth.onBeforeCompile=rise
  depth.customProgramCacheKey=()=>'intro-town-depth'
  const mesh=new THREE.Mesh(geo,material)
  mesh.customDepthMaterial=depth
  mesh.castShadow=!lean;mesh.receiveShadow=!lean
  mesh.frustumCulled=true
  scene.add(mesh)
  const first=Math.min(...city.houses.map(h=>h[7]),...city.trees.map(t=>t[4]))
  const last=Math.max(...city.houses.map(h=>h[8]),...city.trees.map(t=>t[5]),...city.spires.map(s=>s[4]))+SINK

  return {
    draw(t){
      const relief=1-ramp(...F.flatten,t)
      mesh.visible=t>first&&t<last&&relief>.001
      U.townTime.value=t
      U.townRelief.value=relief
    },
    dispose(){geo.dispose();material.dispose();depth.dispose()}
  }
}
