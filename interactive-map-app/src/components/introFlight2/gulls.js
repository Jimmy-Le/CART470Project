import * as THREE from 'three'
import { CRAFT_LOOK } from './flightConfig.js'
import { ramp, clock, xy } from './channels.js'

// One low crossing under the span, followed by a single close glide.

const WHITE=0xf3f0e6,BELLY=0xdcd7ca,GREY=0x9aa2a4,DARK=0x7c8588,TIP=0x2b2b2b,BILL=0xd9a43a

const glideBy={from:15.32,to:16.22,d:.108,y:[.19,.39],size:.019,rate:5.6,phase:0}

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

export function makeGulls(scene,quality,atlas){
  // The bird faces -z, wings along x, wingspan 2.
  const body=geometry(tri=>{
    const nose=[0,.02,-.42],head=[0,.07,-.3],tail=[0,.02,.5],l=[-.08,.02,-.05],r=[.08,.02,-.05],top=[0,.09,0],under=[0,-.06,-.02]
    tri(head,l,top,WHITE);tri(head,top,r,WHITE);tri(top,l,tail,WHITE);tri(top,tail,r,WHITE)
    tri(head,under,l,BELLY);tri(head,r,under,BELLY);tri(under,tail,l,BELLY);tri(under,r,tail,BELLY)
    tri(nose,head,l,WHITE);tri(nose,r,head,WHITE);tri(nose,l,under,BELLY);tri(nose,under,r,BELLY)
    tri([0,.03,-.42],[-.012,.02,-.5],[.012,.02,-.5],BILL)
    tri([0,.02,.42],[-.13,.02,.6],[.13,.02,.6],WHITE)
  })
  // Shared hinge edges keep both panels joined throughout the stroke.
  const inner=geometry(tri=>{
    const a=[0,0,-.12],b=[0,0,.18],c=[.52,.02,-.1],d=[.52,.02,.16]
    const ridge=[.32,.065,.005]
    tri(a,c,ridge,WHITE);tri(c,d,ridge,GREY)
    tri(d,b,ridge,DARK);tri(b,a,ridge,GREY)
  })
  const outer=geometry(tri=>{
    const a=[0,0,-.1],b=[0,0,.16],c=[.30,-.015,-.02],d=[.25,-.04,.17]
    const tip=[.48,-.065,.19]
    tri(a,c,b,WHITE);tri(c,d,b,GREY)
    tri(c,tip,d,TIP)
  })
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  const flock=[glideBy]
  const bridge=atlas.places.find(p=>p.kind==='cartier')
  if(CRAFT_LOOK&&bridge){
    const [x,z]=xy(bridge.ll)
    const y=.016+(atlas.heightAt?.(x,z)??0)
    flock.push({from:14.98,to:15.84,under:[x,y,z],size:.034,phase:1.2,rate:6.8})
  }
  const birds=flock.map(spec=>{
    const bird=new THREE.Group(),wings=[]
    bird.add(new THREE.Mesh(body,material))
    for(const side of [-1,1]){
      const shoulder=new THREE.Group(),elbow=new THREE.Group()
      shoulder.scale.x=side
      shoulder.add(new THREE.Mesh(inner,material))
      elbow.position.set(.52,.02,0);elbow.add(new THREE.Mesh(outer,material))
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
      if(spec.under){
        // Fly through the clear central span, below the .118 km keel.
        const [bx,by,bz]=spec.under,yaw=-.205
        const along=(k-.44)*1.08,across=-.045-.28*k
        const scale=spec.size*ramp(0,.18,k)*(1-ramp(.82,1,k))
        m.makeRotationY(Math.PI+yaw-.22).scale(x.setScalar(scale))
        m.setPosition(bx+across*Math.cos(yaw)+along*Math.sin(yaw),
          by+.065+.012*Math.sin(k*7),bz-across*Math.sin(yaw)+along*Math.cos(yaw))
      }else{
        const across=2*k-1,up=spec.y[0]+(spec.y[1]-spec.y[0])*k
        const {eye,right,forward}=view,cu=view.up
        // Where it is in the camera's frame, with a gentle rise and fall.
        const arc=Math.sin(Math.PI*k)
        const bob=.012*Math.sin(w*1.7+spec.phase)+.09*arc
        const span=.5*view.aspect/view.f+.31
        const depth=spec.d*(1.62-.74*arc+.24*k)
        p.fromArray(eye)
          .addScaledVector(z.fromArray(forward),depth)
          .addScaledVector(x.fromArray(right),across*depth*span)
          .addScaledVector(y.fromArray(cu),(up+bob)*depth*.6)
        // Heading: mostly the camera's way, turned towards its crossing.
        const turn=.55
        const f=z.fromArray(forward).multiplyScalar(Math.cos(turn)).addScaledVector(x.fromArray(right),Math.sin(turn)).normalize()
        const u=y.fromArray(cu)
        // Show the folded upper surfaces as the flock descends toward the water.
        f.addScaledVector(u,-.46).normalize()
        const r=new THREE.Vector3().crossVectors(f,u).normalize()
        u.crossVectors(r,f).normalize()
        // Bank into the turn a little.
        const bank=-.22+.19*Math.cos(Math.PI*k)
        const rb=r.clone().multiplyScalar(Math.cos(bank)).addScaledVector(u,Math.sin(bank))
        const ub=u.clone().multiplyScalar(Math.cos(bank)).addScaledVector(r,-Math.sin(bank))
        const size=spec.size*(CRAFT_LOOK ? .70+.13*arc : 1)
        m.makeBasis(rb.multiplyScalar(size),ub.multiplyScalar(size),f.multiplyScalar(-size)).setPosition(p)
      }
      bird.matrix.copy(m);bird.matrixWorldNeedsUpdate=true
      // Flapping, with glides now and then; the outer wing follows late.
      const glide=spec.under?.75:1-ramp(.05,.32,k)+.45*ramp(.78,1,k)
      const beat=Math.sin(w*spec.rate+spec.phase)
      for(const g of wings){
        g.shoulder.rotation.z=g.side*(.24+.55*glide*beat)
        g.elbow.rotation.z=.4*glide*Math.sin(w*spec.rate+spec.phase-.9)-.31
      }
    }
  },dispose(){body.dispose();inner.dispose();outer.dispose();material.dispose()}}
}
