import * as THREE from 'three'
import { ramp, clock, revealer } from './channels.js'
import { FLIGHT as F } from './flightConfig.js'

// Two shallow, offset paper silhouettes with long, tapered edges.
function cloudStock(index){
  const points=[],colors=[]
  const layer=(width,height,dx,y,z,tint)=>{
    const shape=new THREE.Shape()
    shape.moveTo(-1,0)
    shape.bezierCurveTo(-.92,.16,-.78,.13,-.7,.17)
    shape.bezierCurveTo(-.62,.47,-.47,.59,-.32,.51)
    shape.bezierCurveTo(-.14,1.1,.16,.98,.28,.53)
    shape.bezierCurveTo(.51,.67,.59,.29,.68,.23)
    shape.bezierCurveTo(.78,.19,.92,.18,1,.035)
    shape.bezierCurveTo(.58,-.09,-.63,-.11,-1,0)
    const rim=shape.getPoints(6),color=new THREE.Color(tint)
    for(const face of THREE.ShapeUtils.triangulateShape(rim,[])){
      for(const i of face){
        const p=rim[i]
        points.push(dx+width*p.x,y+height*p.y,z+.028*p.y)
        colors.push(color.r,color.g,color.b)
      }
    }
  }
  layer(.94,.134+.031*index,0,0,0,0xfff4d9)
  layer(.69,.083,index===1?.24:-.24,-.017,.044,0xe7d9bf)
  const stock=new THREE.BufferGeometry()
  stock.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  stock.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  stock.computeVertexNormals()
  return stock
}

export function cutOuts(scene,quality){
  const low=quality==='low',objects=[]
  const paper=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true})
  const cloudPaper=paper.clone()
  cloudPaper.emissive.setHex(0x605643)
  cloudPaper.transparent=true
  cloudPaper.depthWrite=false
  const wingShape=()=>{
    const points=[],rgb=[]
    const tri=(a,b,c,col)=>{
      points.push(...a,...b,...c)
      const u=new THREE.Color(col)
      for(let i=0;i<3;i++)rgb.push(u.r,u.g,u.b)
    }
    tri([0,0,0],[.37,.23,.13],[.62,.25,0],0xf5e6bf)
    tri([0,0,0],[.62,.25,0],[.27,.102,-.12],0x998977)
    tri([.62,.25,0],[.99,-.066,-.12],[.37,.23,.13],0x564c42)
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
    return g
  }
  const wing=wingShape(),clouds=[cloudStock(0),cloudStock(1),cloudStock(2)]
  if(!low)for(let i=0;i<5;i++){
    const obj=new THREE.Mesh(clouds[i%3],cloudPaper);scene.add(obj)
    objects.push({obj,i,cloud:true,seen:revealer()})
  }
  for(let i=0;i<(low?2:5);i++){
    const obj=new THREE.Group()
    for(const sign of [-1,1]){
      const mesh=new THREE.Mesh(wing,paper);mesh.scale.x=sign;obj.add(mesh)
    }
    scene.add(obj);objects.push({obj,i,seen:revealer()})
  }
  return {draw(t,view){
    // The pullback keeps clouds in frame, so don't wait for an offscreen exit.
    cloudPaper.opacity=.73*(1-ramp(...F.clouds,t))
    for(const {obj,i,cloud,seen} of objects){
      if(cloud){
        const size=1.06+i*.28
        obj.position.set(-3+5*i+.059*t,1.26+i*.115,10-i*3.83+Math.cos(i*7)*3.7)
        obj.scale.set(size,size*(.8+.12*(i%3)),size)
        obj.rotation.y=-1.27+i*.36
        obj.visible=cloudPaper.opacity>0&&seen(t>3.3,view,t,...obj.position.toArray(),size)
      }else{
        // Dec 19: the second three cross as the camera leaves the port (was
        // 17.85); their flights run longer either side, off screen.
        const a=i<3?5.37+.19*i:19.75+(i-3)*.19,f=t-a
        obj.scale.setScalar(.044)
        obj.position.set(i<3?-4.92+1.4*f:10.22+.96*f,i<3?.67+.06*i+.075*Math.sin(clock.wall*4):.79+.081*i,
          i<3?11.31+1.77*f:-9.95+.74*f)
        obj.rotation.y=i<3?1.27:.16
        obj.visible=seen(f>-1.5&&f<3.6,view,t,...obj.position.toArray(),.08)
        obj.children.forEach(m=>{m.rotation.z=m.scale.x*.34*Math.sin(clock.wall*9.3+i)})
      }
    }
  },dispose(){wing.dispose();clouds.forEach(g=>g.dispose());paper.dispose();cloudPaper.dispose()}}
}
