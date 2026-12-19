import * as THREE from 'three'
import { ramp, clock } from './channels.js'

// Gulls right by the camera (Dec 18), as the flight passes the port and the
// gulls call: a few Ring-billed Gulls fly alongside for a moment, crossing
// the view at a few hundred metres down to a few dozen, one of them so close
// it sweeps past large. They keep pace with the camera (placed in its
// frame, as birds flying beside a boat), each with its own flaps and glides.
// White body, grey wings with black tips, a yellow bill; paper, like the rest.

const WHITE=0xf3f0e6,BELLY=0xdcd7ca,GREY=0x9aa2a4,DARK=0x7c8588,TIP=0x2b2b2b,BILL=0xd9a43a

// Dec 19: all windows 0.7 s later (the camera reaches the port later).
// time window, distance ahead (km), across (in distances: from, to), up (from, to), size, flap rate
const FLOCK=[
  {from:15.95,to:17.70,d:.14,x:[1.05,-1.1],y:[.1,.22],size:.021,rate:5.6,phase:0},
  {from:16.20,to:17.90,d:.09,x:[1.1,-1.05],y:[-.08,.1],size:.016,rate:6.3,phase:1.3},
  {from:16.65,to:17.55,d:.06,x:[1.15,-1.2],y:[.2,.05],size:.013,rate:7.2,phase:2.1},
  {from:17.00,to:18.70,d:.21,x:[-1.05,.95],y:[.14,.26],size:.026,rate:5.1,phase:.7},
  {from:17.45,to:18.90,d:.11,x:[1.05,-1.05],y:[-.12,.04],size:.018,rate:6,phase:2.7},
  {from:17.75,to:18.85,d:.07,x:[-1.15,1.1],y:[.04,.18],size:.014,rate:6.8,phase:1.9},
  // Dec 19: gulls working the white water below the Rivière-des-Prairies
  // dam, crossing slowly as the camera comes up to it.
  {from:26.1,to:28.3,d:.18,x:[-1.05,1.0],y:[-.05,.08],size:.022,rate:5.2,phase:.4},
  {from:26.5,to:28.1,d:.12,x:[1.1,-1.0],y:[.12,.2],size:.017,rate:6.1,phase:1.6},
  {from:26.9,to:28.6,d:.27,x:[-1.0,.9],y:[.18,.1],size:.028,rate:4.9,phase:2.4}
]

function geometry(build){
  const pos=[],col=[],color=new THREE.Color()
  const tri=(a,b,c,hex)=>{pos.push(...a,...b,...c);color.setHex(hex);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b)}
  build(tri)
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  geo.computeVertexNormals();geo.computeBoundingSphere()
  return geo
}

export function makeGulls(scene,quality){
  const lean=quality==='low'
  // The bird faces -z, wings along x, wingspan 2.
  const body=geometry(tri=>{
    const nose=[0,.02,-.42],head=[0,.07,-.3],tail=[0,.02,.5],l=[-.08,.02,-.05],r=[.08,.02,-.05],top=[0,.09,0],under=[0,-.06,-.02]
    tri(head,l,top,WHITE);tri(head,top,r,WHITE);tri(top,l,tail,WHITE);tri(top,tail,r,WHITE)
    tri(head,under,l,BELLY);tri(head,r,under,BELLY);tri(under,tail,l,BELLY);tri(under,r,tail,BELLY)
    tri(nose,head,l,WHITE);tri(nose,r,head,WHITE);tri(nose,l,under,BELLY);tri(nose,under,r,BELLY)
    tri([0,.03,-.42],[-.012,.02,-.5],[.012,.02,-.5],BILL)
    tri([0,.02,.42],[-.13,.02,.6],[.13,.02,.6],WHITE)
  })
  // Inner wing, from the body to the elbow (x 0 to .52).
  const inner=geometry(tri=>{
    tri([.04,0,-.12],[.52,.02,-.1],[.52,.02,.16],GREY)
    tri([.04,0,-.12],[.52,.02,.16],[.04,0,.2],DARK)
  })
  // Outer wing, from the elbow: grey, then the black tip.
  const outer=geometry(tri=>{
    tri([0,0,-.1],[.3,-.01,-.02],[0,0,.16],GREY)
    tri([.3,-.01,-.02],[.46,-.03,.1],[0,0,.16],TIP)
  })
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  const birds=(lean?FLOCK.slice(0,3):FLOCK).map(spec=>{
    const bird=new THREE.Group(),wings=[]
    bird.add(new THREE.Mesh(body,material))
    for(const side of [-1,1]){
      const shoulder=new THREE.Group(),elbow=new THREE.Group()
      shoulder.scale.x=side
      shoulder.add(new THREE.Mesh(inner,material))
      elbow.position.x=.52;elbow.add(new THREE.Mesh(outer,material))
      shoulder.add(elbow);bird.add(shoulder)
      wings.push({shoulder,elbow,side})
    }
    bird.visible=false
    bird.matrixAutoUpdate=false
    scene.add(bird)
    return {bird,wings,spec}
  })
  const m=new THREE.Matrix4(),x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3(),p=new THREE.Vector3()

  return {draw(t,view){
    const w=clock.wall
    for(const {bird,wings,spec} of birds){
      const k=(t-spec.from)/(spec.to-spec.from)
      bird.visible=!!view&&k>0&&k<1&&!view.ortho
      if(!bird.visible)continue
      const s=ramp(0,1,k),across=spec.x[0]+(spec.x[1]-spec.x[0])*s,up=spec.y[0]+(spec.y[1]-spec.y[0])*s
      const {eye,right,forward}=view,cu=view.up
      // Where it is in the camera's frame, with a gentle rise and fall.
      const bob=.012*spec.d*Math.sin(w*1.7+spec.phase)
      p.fromArray(eye)
        .addScaledVector(z.fromArray(forward),spec.d)
        .addScaledVector(x.fromArray(right),across*spec.d*.72)
        .addScaledVector(y.fromArray(cu),(up+bob)*spec.d*.6)
      // Heading: mostly the camera's way, turned towards its crossing.
      const turn=.55*Math.sign(spec.x[1]-spec.x[0])
      const f=z.fromArray(forward).multiplyScalar(Math.cos(turn)).addScaledVector(x.fromArray(right),Math.sin(turn)).normalize()
      const u=y.fromArray(cu)
      const r=new THREE.Vector3().crossVectors(f,u).normalize()
      u.crossVectors(r,f).normalize()
      // Bank into the turn a little.
      const bank=-.25*Math.sign(turn)
      const rb=r.clone().multiplyScalar(Math.cos(bank)).addScaledVector(u,Math.sin(bank))
      const ub=u.clone().multiplyScalar(Math.cos(bank)).addScaledVector(r,-Math.sin(bank))
      const size=spec.size
      m.makeBasis(rb.multiplyScalar(size),ub.multiplyScalar(size),f.multiplyScalar(-size)).setPosition(p)
      bird.matrix.copy(m);bird.matrixWorldNeedsUpdate=true
      // Flapping, with glides now and then; the outer wing follows late.
      const glide=.35+.65*Math.max(0,Math.sin(w*.9+spec.phase*2))
      const beat=Math.sin(w*spec.rate+spec.phase)
      for(const g of wings){
        g.shoulder.rotation.z=g.side*(.18+.55*glide*beat)
        g.elbow.rotation.z=.4*glide*Math.sin(w*spec.rate+spec.phase-.9)-.08
      }
    }
  },dispose(){body.dispose();inner.dispose();outer.dispose();material.dispose()}}
}
