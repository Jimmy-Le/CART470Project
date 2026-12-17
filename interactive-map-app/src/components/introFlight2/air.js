import * as THREE from 'three'
import { ramp } from './channels.js'

export function cutOuts(scene,quality){
  const low=quality==='low',objects=[]
  const paper=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true})
  const shape=cloud=>{
    const points=[],rgb=[]
    const tri=(a,b,c,col)=>{
      points.push(...a,...b,...c)
      const u=new THREE.Color(col)
      for(let i=0;i<3;i++)rgb.push(u.r,u.g,u.b)
    }
    if(cloud){
      const rim=[[-1,0,0],[-.79,.063,.01],[-.64,.05,0],[-.5,.124,0],[-.305,.128,0],[-.22,.201,0],[.03,.253,.02],[.18,.156,0],[.4,.128,0],[.512,.060,0],[.84,.03,0],[1,0,0]]
      for(let i=1;i<rim.length;i++){
        tri([0,-.03,.084],rim[i-1],rim[i],i%3?0xdaccb2:0xefe3c4)
        tri([0,-.03,.084],rim[i],[0,-.04,-.024],0x897b65)
      }
    }else{
      tri([0,0,0],[.37,.23,.13],[.62,.25,0],0xf5e6bf)
      tri([0,0,0],[.62,.25,0],[.27,.102,-.12],0x998977)
      tri([.62,.25,0],[.99,-.066,-.12],[.37,.23,.13],0x564c42)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
    return g
  }
  const wing=shape(false),cloud=shape(true)
  if(!low)for(let i=0;i<5;i++){
    const obj=new THREE.Mesh(cloud,paper);scene.add(obj)
    objects.push({obj,i,cloud:true})
  }
  for(let i=0;i<(low?2:5);i++){
    const obj=new THREE.Group()
    for(const sign of [-1,1]){
      const mesh=new THREE.Mesh(wing,paper);mesh.scale.x=sign;obj.add(mesh)
    }
    scene.add(obj);objects.push({obj,i})
  }
  return {draw(t){
    for(const {obj,i,cloud} of objects){
      if(cloud){
        obj.visible=t>3.3&&t<24
        const fade=ramp(3.3,4.65,t)*(1-ramp(19.5,24,t))
        obj.scale.setScalar((1.2+i*.32)*fade)
        obj.position.set(-3+5*i+.059*t,1.26+i*.115,10-i*3.83+Math.cos(i*7)*3.7)
        obj.rotation.y=-1.17+i*.36
      }else{
        const a=i<3?5.37+.19*i:17.85+(i-3)*.19,f=t-a
        obj.visible=f>0&&f<2.07
        obj.scale.setScalar(.044*ramp(0,.3,f)*(1-ramp(1.69,2.07,f)))
        obj.position.set(i<3?-4.92+1.4*f:10.22+.96*f,i<3?.67+.06*i+.075*Math.sin(t*4):.79+.081*i,
          i<3?11.31+1.77*f:-9.95+.74*f)
        obj.rotation.y=i<3?1.27:.16
        obj.children.forEach(m=>{m.rotation.z=m.scale.x*.34*Math.sin(t*9.3+i)})
      }
    }
  },dispose(){wing.dispose();cloud.dispose();paper.dispose()}}
}
