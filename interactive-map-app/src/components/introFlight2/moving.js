import * as THREE from 'three'
import { FLIGHT as F } from './flightConfig.js'
import { ramp, xy, mix } from './channels.js'
import city from './cityscape.generated.js'

// Small things that move (Dec 18), so the east end is alive as the flight
// passes: cars crossing the Pont Jacques-Cartier (with the car sound), a
// laker going down the river past the port, and paper smoke from the
// refinery's stack and flare. All paper, like the landmarks; they come with
// their landmark and sink with it before the landing.

const red=0x934c30, ink=0x493929, cream=0xefe1ba, shade=0x886342, blue=0x426066, light=0xffefc8

function paperMesh(build){
  const pos=[],col=[],color=new THREE.Color()
  const tri=(a,b,c,hex)=>{pos.push(...a,...b,...c);color.setHex(hex);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b)}
  const quad=(a,b,c,d,hex)=>{tri(a,b,c,hex);tri(c,d,a,hex)}
  const box=(x,y,z,w,h,d,wall=cream,side=shade,top=light)=>{
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],k=[x-w/2,y,z+d/2]
    const [A,B,C,K]=[a,b,c,k].map(p=>[p[0],p[1]+h,p[2]])
    quad(a,b,B,A,wall);quad(b,c,C,B,side);quad(c,k,K,C,wall);quad(k,a,A,K,side);quad(A,B,C,K,top);quad(a,b,c,k,side)
  }
  build({tri,quad,box})
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  geo.computeVertexNormals();geo.computeBoundingSphere()
  return geo
}

export function makeMoving(scene,atlas,quality){
  const lean=quality==='low'
  const H=atlas.heightAt??(()=>0)
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  const geometries=[]
  const add=(geo,shadow)=>{
    geometries.push(geo)
    const mesh=new THREE.Mesh(geo,material)
    mesh.castShadow=shadow&&!lean;mesh.receiveShadow=!lean
    mesh.visible=false
    scene.add(mesh)
    return mesh
  }
  const place=kind=>atlas.places.find(p=>p.kind===kind)

  // The laker: hull, hatch covers, the bridge house aft (as at the lock).
  const laker=paperMesh(({tri,box})=>{
    box(0,.006,0,.076,.023,.564,red,ink,cream)
    tri([-.038,.029,-.282],[.038,.029,-.282],[0,.029,-.34],cream)
    for(let j=0;j<8;j++)box(0,.029,-.241+j*.055,.065,.009,.047,shade,blue,0xab6547)
    box(0,.029,.231,.069,.049,.065,cream,shade,cream)
    box(0,.07,.215,.08,.011,.055,blue,blue,light)
  })
  const ship=add(laker,true)
  const path=city.ship.path,[shipFrom,shipTo]=city.ship.time
  const lengths=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1]))
  const total=lengths.reduce((a,b)=>a+b,0)
  function along(s){
    let d=s*total
    for(let i=0;i<lengths.length;i++){
      if(d<=lengths[i]||i===lengths.length-1){
        const k=Math.min(1,d/lengths[i]),a=path[i],b=path[i+1]
        return [mix(a[0],b[0],k),mix(a[1],b[1],k),b[0]-a[0],b[1]-a[1]]
      }
      d-=lengths[i]
    }
  }

  // Cars on the Pont Jacques-Cartier: two lanes, opposite ways.
  const bridge=place('cartier'),[bx,bz]=bridge?xy(bridge.ll):[0,0],by=.016+H(bx,bz),yaw=-.205
  const [cartierStart,cartierLength]=F.landmarks.cartier
  const cars=[]
  const carColors=[[red,0x7a3b26],[blue,0x2f4a4f],[cream,shade],[0x6f7a5a,0x4e5740]]
  const carCount=lean?4:10
  for(let i=0;i<carCount;i++){
    const [body,roof]=carColors[i%carColors.length]
    const geo=paperMesh(({box})=>{box(0,0,0,.05,.012,.024,body,ink,body);box(-.004,.012,0,.026,.008,.021,roof,ink,light)})
    cars.push({mesh:add(geo,false),lane:i%2?1:-1,phase:i/carCount+(i%2)*.37,speed:.42+.06*(i%3)})
  }

  // Smoke from the refinery: paper puffs rising and drifting with the wind.
  const refinery=place('refinery'),[rx,rz]=refinery?xy(refinery.ll):[0,0],ry=.016+H(rx,rz)
  const [refineryStart,refineryLength]=F.landmarks.refinery
  const puffGeo=new THREE.IcosahedronGeometry(1,0).toNonIndexed()
  {
    const n=puffGeo.attributes.position.count,c=new Float32Array(n*3),color=new THREE.Color()
    for(let f=0;f<n/3;f++){color.setHex([0xf7f1e2,0xece3cf,0xe0d6c0][f%3]);for(let k=0;k<3;k++)c.set([color.r,color.g,color.b],(f*3+k)*3)}
    puffGeo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));puffGeo.computeVertexNormals()
  }
  geometries.push(puffGeo)
  const stacks=[[-.033,.414,0],[.201,.54,-.134]]
  const puffs=[]
  for(let i=0;i<(lean?5:14);i++){
    const mesh=new THREE.Mesh(puffGeo,material)
    mesh.castShadow=!lean;mesh.visible=false;scene.add(mesh)
    puffs.push({mesh,stack:stacks[i%2],phase:i/(lean?5:14),turn:i*1.7})
  }

  return {draw(t){
    const relief=1-ramp(...F.flatten,t)

    // Laker.
    const sail=ramp(shipFrom-.6,shipFrom+.4,t)*relief
    ship.visible=!!bridge&&sail>.01
    if(ship.visible){
      const [x,z,dx,dz]=along(Math.min(1,Math.max(0,(t-shipFrom)/(shipTo-shipFrom))))
      ship.position.set(x,.004,z)
      ship.rotation.set(0,Math.atan2(-dx,-dz),0)
      ship.scale.set(1,sail,1)
    }

    // Cars, once the bridge stands.
    const open=ramp(cartierStart,cartierStart+cartierLength,t)*relief
    const shown=ramp(.85,1,open)
    const c=Math.cos(yaw),u=Math.sin(yaw)
    for(const car of cars){
      car.mesh.visible=!!bridge&&shown>.01
      if(!car.mesh.visible)continue
      const span=4.2,s=((car.phase+t*car.speed/span)%1)*span-span/2
      const lx=car.lane>0?s:-s,lz=car.lane*.021,ly=.152
      car.mesh.position.set(bx+lx*c+lz*u,by*relief+ly*ramp(0,.45,open),bz-lx*u+lz*c)
      car.mesh.rotation.set(0,yaw+(car.lane>0?0:Math.PI),0)
      car.mesh.scale.setScalar(shown)
    }

    // Smoke.
    const standing=ramp(refineryStart,refineryStart+refineryLength,t)*relief
    const lit=ramp(refineryStart+.8,refineryStart+refineryLength+.6,t)*relief
    for(const puff of puffs){
      puff.mesh.visible=!!refinery&&lit>.01
      if(!puff.mesh.visible)continue
      const k=(t/3.4+puff.phase)%1,[sx,sy,sz]=puff.stack
      const size=(.012+.034*k)*Math.sin(Math.PI*Math.min(1,k*1.1))*lit
      puff.mesh.position.set(rx+sx+.16*k*k,ry*relief+sy*ramp(0,.45,standing)+.32*k,rz+sz-.05*k)
      puff.mesh.rotation.set(puff.turn+k*1.4,puff.turn*2+k,0)
      puff.mesh.scale.set(size*1.5,size*.65,size*1.15)
    }
  },dispose(){geometries.forEach(g=>g.dispose());material.dispose()}}
}
