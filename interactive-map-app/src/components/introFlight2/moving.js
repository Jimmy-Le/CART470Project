import * as THREE from 'three'
import { wakeSheet } from './livingMap.js'
import { FLIGHT as F, CRAFT_LOOK, standing as stands } from './flightConfig.js'
import { ramp, xy, mix, clock, revealer } from './channels.js'
import city from './cityscape.generated.js'
import { bridgeSpan } from './paper.js'

// Small things that move (Dec 18), so the east end is alive as the flight
// passes: cars crossing the Pont Jacques-Cartier (with the car sound), a
// laker going down the river past the port, and paper smoke from the
// refinery's stack and flare. All paper, like the landmarks; they come with
// their landmark and sink with it before the landing.
// Dec 19: the refinery left the flight; its paper smoke now rises as steam
// from the Jean-R.-Marcotte plant's stack. Sailboats drift on Lac
// Saint-Louis at the start. The cars go when the bridge folds back.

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
        return [mix(a[0],b[0],k),mix(a[1],b[1],k)]
      }
      d-=lengths[i]
    }
  }

  // Traffic on both bridges (Dec 19: the Champlain too, and buses and
  // trucks among the cars): two lanes, opposite ways, moving in real time.
  const bridge=place('cartier')
  const carColors=[[red,0x7a3b26],[blue,0x2f4a4f],[cream,shade],[0x6f7a5a,0x4e5740],[0xb98d5a,0x7d5a3e]]
  const kinds=[
    ({box},[body,roof])=>{box(0,0,0,.05,.012,.024,body,ink,body);box(-.004,.012,0,.026,.008,.021,roof,ink,light)},
    ({box})=>{box(0,0,0,.11,.02,.026,0xd8a548,ink,0xe9c77a);box(.045,.02,0,.018,.003,.024,ink,ink,ink)},          // a bus
    ({box},[body])=>{box(-.031,0,0,.098,.029,.027,cream,shade,light);box(-.031,.005,.014,.094,.006,.001,red,ink,red);box(.034,0,0,.026,.016,.025,body,ink,body)}   // a truck
  ]
  const crossings=[]
  for(const [kind,yaw] of [['cartier',-.205],['champlain',0]]){
    const spot=place(kind)
    if(!spot)continue
    const [x,z]=xy(spot.ll),list=[]
    const count=lean?4:kind==='cartier'?12:10
    for(let i=0;i<count;i++){
      const shape=i%6===5?1:i%7===3||(kind==='champlain'&&i===8)?2:0
      const geo=paperMesh(api=>kinds[shape](api,carColors[i%carColors.length]))
      list.push({mesh:add(geo,false),lane:i%2?1:-1,phase:i/count+(i%2)*.37,speed:(.42+.06*(i%3))*(shape?.8:1)})
    }
    const span=bridgeSpan(atlas,kind,yaw)
    crossings.push({kind,x,z,y:.016+H(x,z),yaw,cars:list,from:span.ends[0].end,to:span.ends[1].end})
  }

  // Smoke from the refinery: paper puffs rising and drifting with the wind.
  const plant=place('marcotte'),[rx,rz]=plant?xy(plant.ll):[0,0],ry=.016+H(rx,rz)
  const [plantStart,plantLength]=F.landmarks.marcotte
  const puffGeo=new THREE.IcosahedronGeometry(1,0).toNonIndexed()
  {
    const n=puffGeo.attributes.position.count,c=new Float32Array(n*3),color=new THREE.Color()
    for(let f=0;f<n/3;f++){color.setHex([0xf7f1e2,0xece3cf,0xe0d6c0][f%3]);for(let k=0;k<3;k++)c.set([color.r,color.g,color.b],(f*3+k)*3)}
    puffGeo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));puffGeo.computeVertexNormals()
  }
  geometries.push(puffGeo)
  // The stack in paper.js stands at (-.36, .2, .17) in the plant's frame, turned .62.
  const stackAt=(u,y,v)=>[u*Math.cos(.62)+v*Math.sin(.62),y,-u*Math.sin(.62)+v*Math.cos(.62)]
  const stacks=[stackAt(-.36,.205,.17),stackAt(-.36,.205,.17)]
  const puffs=[]
  for(let i=0;i<(lean?5:14);i++){
    const mesh=new THREE.Mesh(puffGeo,material)
    mesh.castShadow=!lean;mesh.visible=false;scene.add(mesh)
    puffs.push({mesh,stack:stacks[i%2],phase:i/(lean?5:14),turn:i*1.7})
  }

  // Sailboats on Lac Saint-Louis (Dec 19), drifting and leaning in the
  // wind while the flight crosses the lake.
  const boatGeo=paperMesh(({tri,box})=>{
    box(0,0,0,.05,.009,.016,cream,shade,light)
    tri([-.004,.009,0],[.016,.009,0],[-.002,.075,0],0xfbf5e6)
    tri([.018,.009,0],[.03,.009,0],[.018,.05,0],0xe9dfc8)
    tri([-.004,.009,.0004],[.016,.009,.0004],[-.002,.075,.0004],0xe2d6bd)
  })
  const boats=[[-11.3,12.3],[-9.4,11.1],[-7.6,12.7],[-5.7,11.4],[-8.7,13.1],[-10.4,10.6],[-6.6,10.5]]
    .slice(0,lean?4:7).map(([x,z],i)=>({mesh:add(boatGeo,true),x,z,heading:.9+.25*Math.sin(i*2.3),phase:i*1.9,seen:revealer()}))
  const lakerSeen=revealer()
  const stern=CRAFT_LOOK?wakeSheet(scene):null
  if(CRAFT_LOOK)for(const boat of boats)boat.wake=wakeSheet(scene)

  return {draw(t,view){
    const relief=1-ramp(...F.flatten,t)
    const wall=clock.wall

    // Sailboats: on the lake from the start; each goes only once it is off
    // screen after the rapids (no popping up or vanishing in view).
    for(const b of boats){
      const drift=.012*wall,x=b.x+drift*Math.sin(b.heading),z=b.z-drift*Math.cos(b.heading)
      b.mesh.visible=b.seen(t<10.4,view,t,x,.04,z,.08)&&relief>.01
      b.wake?.draw(t,x,z,-b.heading,.12,.16,.012,b.mesh.visible ? .57:0)
      if(!b.mesh.visible)continue
      b.mesh.position.set(x,.006+.0015*Math.sin(wall*1.3+b.phase),z)
      b.mesh.rotation.set(.06*Math.sin(wall*.9+b.phase),b.heading,.12+.05*Math.sin(wall*.7+b.phase))
      b.mesh.scale.set(1.6,1.6*relief,1.6)
    }

    // Laker.
    // It comes and goes off screen (Dec 19; it rose in place before).
    const progress=Math.min(1,Math.max(0,(t-shipFrom)/(shipTo-shipFrom)))
    const [lx,lz]=along(progress)
    // Span the route's corners with the hull so the wash doesn't snap sideways.
    const [ax,az]=along(Math.max(0,progress-.28/total)),[bx,bz]=along(Math.min(1,progress+.28/total))
    const heading=Math.atan2(ax-bx,az-bz)
    const sail=lakerSeen(t>shipFrom-.6&&t<shipTo+.6,view,t,lx,.03,lz,.3)?relief:0
    ship.visible=!!bridge&&sail>.01
    const wash=ramp(shipFrom,shipFrom+.35,t)*(1-ramp(shipTo,shipTo+.6,t))
    stern?.draw(t,lx,lz,heading,.38,.83,.276,ship.visible?wash:0)
    if(ship.visible){
      ship.position.set(lx,.004,lz)
      ship.rotation.set(0,heading,0)
      ship.scale.set(1,sail,1)
    }

    // Traffic, once each bridge stands; it goes as the bridge folds back.
    for(const {kind,x:bx,z:bz,y:by,yaw,cars,from,to} of crossings){
      const open=stands(kind,t)*relief
      const shown=ramp(.85,1,open)
      const c=Math.cos(yaw),u=Math.sin(yaw)
      for(const car of cars){
        car.mesh.visible=shown>.01
        if(!car.mesh.visible)continue
        // Along the deck between its ends; cars fade in and out at the ends.
        const span=to-from,s=from+((car.phase+wall*.6*car.speed/span)%1)*span
        const lx=car.lane>0?s:from+to-s,lz=car.lane*.021,ly=.152
        const ends=ramp(0,.15,lx-from)*ramp(0,.15,to-lx)
        car.mesh.position.set(bx+lx*c+lz*u,by*relief+ly*ramp(0,.45,open),bz-lx*u+lz*c)
        car.mesh.rotation.set(0,yaw+(car.lane>0?0:Math.PI),0)
        car.mesh.scale.setScalar(shown*ends)
        car.mesh.visible=shown*ends>.01
      }
    }

    // Smoke.
    const standing=Math.min(1,stands('marcotte',t))*relief
    const lit=ramp(plantStart+.8,plantStart+plantLength+.6,t)*standing
    for(const puff of puffs){
      puff.mesh.visible=!!plant&&lit>.01
      if(!puff.mesh.visible)continue
      const k=(wall/4.2+puff.phase)%1,[sx,sy,sz]=puff.stack
      const size=(.012+.034*k)*Math.sin(Math.PI*Math.min(1,k*1.1))*lit
      // Older puffs respond later to the same gust.
      const wind=-.32+.58*Math.sin(1.15*(wall-1.7*k))
      const drift=(.19+.23*ramp(22.8,23.56,t))*k*k
      puff.mesh.position.set(rx+sx+drift*Math.cos(wind),ry*relief+sy*ramp(0,.45,standing)+.32*k,rz+sz+drift*Math.sin(wind))
      puff.mesh.rotation.set(puff.turn+k*1.4,puff.turn*2+k,0)
      puff.mesh.scale.set(size*1.5,size*.65,size*1.15)
    }
  },dispose(){stern?.dispose();boats.forEach(b=>b.wake?.dispose());geometries.forEach(g=>g.dispose());material.dispose()}}
}
