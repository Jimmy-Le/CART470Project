import * as THREE from 'three'
import city from './cityscape.generated.js'
import { nameFootprints, nearName } from './signs.js'
import { blockAt, makeDistricts } from './streets.js'

// Two printed corner-store signs with a blank margin for solid paper colours.
function shopPrint(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,256)
  ctx.textAlign='center'
  ctx.font='bold 64px Georgia, serif'
  for(const [i,name] of ['DÉPANNEUR','ÉPICERIE'].entries()){
    ctx.fillStyle=i?'#345959':'#923e2d'
    ctx.fillRect(0,i*96,512,96)
    ctx.fillStyle='#fff0cc'
    ctx.fillText(name,256,i*96+70,472)
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  return map
}

export function makeStreetLife(scene,H,quality,{houses}=makeDistricts(H,quality)){
  const lean=quality==='low',feet=nameFootprints(lean)
  const s=Math.sin(city.angle),c=Math.cos(city.angle)
  const pos=[],colors=[],uv=[],times=[],color=new THREE.Color()
  let start,end,base
  const world=(u,v)=>[u*s+v*c,-u*c+v*s]
  const paper=(u,v,y)=>{
    const [x,z]=world(u,v)
    return [x,y,z]
  }
  const safe=(u,v,r)=>{
    const [x,z]=world(u,v)
    return !nearName(feet,x,z)&&H.isLand(x,z,r)
  }
  function tri(a,b,d,tint){
    pos.push(...a,...b,...d)
    color.setHex(tint)
    for(let i=0;i<3;i++){
      colors.push(color.r,color.g,color.b)
      uv.push(.5,.10);times.push(base,start,end)
    }
  }
  function quad(a,b,c,d,tint){
    tri(a,b,c,tint);tri(c,d,a,tint)
  }
  // Crown cut from two slotted, folded cards. Dark and light faces
  // along the centre crease keep the tree readable against the roof.
  function tree(u,v,seed){
    base=H(...world(u,v))-.002
    const h=.022+.011*seed,r=h*(seed>.65?.25:.34)
    const tint=seed>.65?0x607664:seed>.3?0x879154:0xaea04c
    for(const a of [0,Math.PI/2]){
      const p=(x,y,z=0)=>paper(u+r*(Math.cos(a)*x-Math.sin(a)*z),v+r*(Math.sin(a)*x+Math.cos(a)*z),base+y*h)
      quad(p(-.11,0),p(.11,0),p(.08,.55),p(-.08,.55),0x684b34)
      const tip=p(0,1),heel=p(0,.29)
      for(const side of [-1,1]){
        const edge=p(side,.58,.22),upper=p(.66*side,.89,.12)
        quad(heel,edge,upper,tip,side>0?tint:0x586340)
      }
    }
  }
  function car(u,v,seed){
    // Every wheel corner meets the local slope, including on the phone mesh.
    const body=[0x98442d,0x356267,0xe8d7b2,0xc08a47][Math.floor(seed*4)]
    const deck=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>world(u+a*.0062,v+b*.00275))
    const heights=deck.map(([x,z])=>H(x,z))
    base=Math.min(...heights)-.0007
    const sill=deck.map(([x,z],i)=>[x,heights[i]-.0007,z])
    const top=deck.map(([x,z],i)=>[x,heights[i]+.0024,z])
    const cab=deck.map(([x,z],i)=>{
      const [cx,cz]=world(u,v)
      return [cx+(x-cx)*.56,heights[i]+.0042,cz+(z-cz)*.82]
    })
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(sill[i],sill[j],top[j],top[i],body)
      quad(top[i],top[j],cab[j],cab[i],0x424742)
    }
    quad(...cab,body)
  }
  function shop(u,v,side,w,d,h,style){
    // End wall faces the cross street, leaving the outside stair clear.
    const x=u+side*(w/2+.0003)
    if(!safe(x+side*.005,v,d/2))return
    const corners=[-1,1].flatMap(a=>[-1,1].map(b=>H(...world(u+a*w/2,v+b*d/2))))
    base=Math.min(...corners)-(lean?.003:.006)
    const y=Math.max(...corners),storey=h/(h<.029?2:3)
    const p=(a,b,out=0)=>paper(x+side*out,v-side*d*.46*a,y+b*storey)
    const red=style?0x366660:0xad4631
    quad(p(-1,0),p(1,0),p(1,.6),p(-1,.6),0x3f5051)
    for(const k of [-1,-.36,.36,1])quad(p(k-.03,0,.0001),p(k+.03,0,.0001),p(k+.03,.6,.0001),p(k-.03,.6,.0001),0xe6c993)
    quad(p(-1,.6),p(1,.6),p(1,1),p(-1,1),0xffffff)
    const hi=1-(96*style+2)/256,lo=hi-92/256
    uv.length-=12
    uv.push(0,lo,1,lo,1,hi,1,hi,0,hi,0,lo)
    for(let i=0;i<7;i++){
      const a=-1+i*2/7,b=a+2/7
      quad(p(a,.6),p(b,.6),p(b,.45,.005),p(a,.45,.005),i%2?0xfce7be:red)
    }
    quad(p(-1,.45,.005),p(1,.45,.005),p(1,.34,.005),p(-1,.34,.005),red)
  }
  let first=Infinity,last=0
  for(const [x,z,w,d,h,roof,phone,rise,leave] of houses){
    if((lean&&!phone)||nearName(feet,x,z))continue
    start=rise;end=leave
    first=Math.min(first,start);last=Math.max(last,end+.9)
    const {a,c:cross,side}=blockAt(x,z)
    const u=x*s-z*c,v=x*c+z*s,edge=cross+(side>0?.085:0)
    const seed=Math.abs(Math.sin(x*347+z*197)*15839)%1
    const corner=u-a-w/2<.009?-1:u-a+w/2>.194?1:0
    if(corner&&roof===0&&seed<.22)shop(u,v,corner,w,d,h,seed<.14?0:1)
    if(!lean&&corner&&seed>.38&&seed<.71&&safe(u,edge+side*.006,.005)){
      const curb=edge+side*.006
      base=H(...world(u,curb))-.001
      const p=(x,y)=>paper(u+x,curb,base+y)
      quad(p(-.0006,0),p(.0006,0),p(.0004,.016),p(-.0004,.016),0x41392e)
      quad(p(-.001,.016),p(.001,.016),p(.0017,.019),p(-.0017,.019),0xe8c781)
      tri(p(-.002,.019),p(.002,.019),p(0,.021),0x443c30)
    }
    const treeU=u+w*.35,treeV=edge+side*.009
    if(seed<(lean?.21:.32)&&safe(treeU,treeV,.01))tree(treeU,treeV,seed*3)
    const carV=edge+side*.013
    if(seed>(lean?.93:.84)&&safe(u,carV,.009))car(u,carV,(seed*7)%1)
  }

  const geo=new THREE.BufferGeometry()
  for(const [name,array,size] of [['position',pos,3],['color',colors,3],['uv',uv,2],['schedule',times,3]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(array,size))
  geo.computeVertexNormals()
  const time={value:0},map=shopPrint()
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true,map})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.streetTime=time
    shader.vertexShader='uniform float streetTime;attribute vec3 schedule;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float growth=clamp((streetTime-schedule.y)/1.1,0.,1.)*(1.-clamp((streetTime-schedule.z)/.9,0.,1.));
      transformed.y=mix(schedule.x,position.y,smoothstep(0.,1.,growth));
      if(growth<=0.)transformed=vec3(0.);
    `)
  }
  mat.customProgramCacheKey=()=>'street-life'
  const mesh=new THREE.Mesh(geo,mat)
  mesh.receiveShadow=!lean
  scene.add(mesh)
  return {
    draw(t){time.value=t;mesh.visible=t>first&&t<last},
    dispose(){geo.dispose();map.dispose();mat.dispose()}
  }
}
