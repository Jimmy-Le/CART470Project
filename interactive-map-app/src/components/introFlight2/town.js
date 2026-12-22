import * as THREE from 'three'
import { FLIGHT as F } from './flightConfig.js'
import { ramp } from './channels.js'
import { masonry, printFacades } from './facades.js'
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
const ROOF_PAPER=[0x807466,0xbfac8e,0x9c9485,0x736c64,0xa09d8e]
const ROOFS=[red,blue,umber,0x7d5a3e]
const LEAVES=[0x536249,0x788060,0x66704f,0x909261,0x777447]
const CROWNS=[
  [[0,.42],[.5,.65],[.42,.95],[.57,1.16],[.24,1.18],[0,1.55],[-.24,1.18],[-.57,1.16],[-.42,.95],[-.5,.65]],
  [[0,.55],[.33,.77],[.38,1.21],[0,1.8],[-.38,1.21],[-.33,.77]],
  [[0,.28],[.49,.36],[.24,.74],[.38,.72],[0,1.59],[-.38,.72],[-.24,.74],[-.49,.36]]
]
const RISE=1.1 // seconds a house takes to stand up
const SINK=.9 // and to fold back

export function makeTown(scene,H,quality,camAt,{houses=city.houses,groves=[],backdrop=[],cottages=[]}={}){
  const lean=quality==='low'
  const facades=printFacades()
  // Only fold balconies and stairs on the blocks passed at close range.
  const views=Array.from({length:76},(_,i)=>{
    const t=13.5+i*.2
    return {t,view:camAt(t,1.85)}
  })
  const A=city.angle,ax=[Math.sin(A),-Math.cos(A)],cx=[Math.cos(A),Math.sin(A)]
  const bases=[],times=[],corners=[],marks=[]
  const pos=[],uv=[],col=[],home=[],leaves=[]
  let at=[0,0,0,0],gone=0
  const color=new THREE.Color()
  function tri(a,b,c,hex){
    pos.push(...a,...b,...c)
    uv.push(.94,.08,.94,.08,.94,.08)
    color.setHex(hex)
    for(let i=0;i<3;i++){col.push(color.r,color.g,color.b);home.push(...at);leaves.push(gone)}
  }
  const quad=(a,b,c,d,hex)=>{tri(a,b,c,hex);tri(c,d,a,hex)}
  // A point of the current house: u along the street, v across, y up.
  let ox=0,oy=0,oz=0
  const P=(u,y,v)=>[ox+u*ax[0]+v*cx[0],oy+y,oz+u*ax[1]+v*cx[1]]
  // Fit the footing below all four corners, leaving the roof level.
  let foot=0
  function site(x,z,w,d,start,end,tree=false){
    ox=x;oz=z;oy=H(x,z)
    let low=oy,high=oy
    for(const a of [-1,1])for(const b of [-1,1]){
      const [px,,pz]=P(a*w/2,0,b*d/2),y=H(px,pz)
      // The outside stairs extend up to eight metres beyond the wall.
      const [sx,,sz]=P(a*w/2,0,b*(d/2+.008))
      low=Math.min(low,y,H(sx,sz));high=Math.max(high,y)
    }
    oy=high
    // Keep the base embedded when the finer coastline texture arrives.
    foot=low-high-(lean?.003:.006)
    // The final trees settle just after the houses on the same block.
    if(tree&&end>26.8)end+=.26
    // The sign tags flexible cards without another per-vertex attribute.
    at=[x,oy+foot,z,start];gone=tree?-end:end
    // Soft contact print under each lot, including when shadow maps are off.
    for(const a of [-1,1])for(const b of [-1,1]){
      const [u,,v]=P(a*(w/2+.008),0,b*(d/2+.008))
      bases.push(u,H(u,v)+.00045,v)
      times.push(start,end);corners.push(a,b);marks.push(tree?0:1)
    }
  }
  function printWall(a,b,c,d,style,floors,end=false){
    quad(a,b,c,d,0xffffff)
    const left=(style*128+(end?46:7))/1024,right=left+(end?75:114)/1024
    // Bury the printed foundation, keeping the door threshold above grade.
    const top=1-((floors-1)*128+6)/512
    const bottom=top-(116+Math.min(5,-foot*800))/512
    uv.length-=12
    uv.push(left,bottom,right,bottom,right,top,right,top,left,top,left,bottom)
  }
  // A box with no floor, centred on (u, v), from y0 to y1.
  function block(u,v,w,d,y0,y1,wall,side,top,style=null,floors=1){
    if(y0===0)y0=foot
    const a=P(u-w/2,y0,v-d/2),b=P(u+w/2,y0,v-d/2),c=P(u+w/2,y0,v+d/2),k=P(u-w/2,y0,v+d/2)
    const A=P(u-w/2,y1,v-d/2),B=P(u+w/2,y1,v-d/2),C=P(u+w/2,y1,v+d/2),K=P(u-w/2,y1,v+d/2)
    if(style===null){
      quad(a,b,B,A,wall);quad(c,k,K,C,wall)
    }else{
      printWall(a,b,B,A,style,floors)
      printWall(c,k,K,C,style,floors)
    }
    if(style===null){
      quad(b,c,C,B,side);quad(k,a,A,K,side)
    }else{
      printWall(b,c,C,B,style,floors,true)
      printWall(k,a,A,K,style,floors,true)
    }
    if(top!=null)quad(A,B,C,K,top)
  }
  const pick=(list,seed)=>list[Math.abs(Math.floor(seed))%list.length]

  // Dec 19: no house, tree or church on a 3D name or just in front of it.
  const feet=nameFootprints(lean)
  // Fold the distant blocks into the same vertex buffers as the close-ups.
  for(const {x,z,type,start,end,seed} of backdrop){
    site(x,z,.2,.08,start,end)
    const tone=pick(ROOF_PAPER,seed*37)
    if(type==='centre'){
      // Stepped stone podiums and narrow, muted glass towers.
      const height=.071+.15*(seed*13%1)**2
      block(0,0,.182,.075,0,.034,cream,shade,tone,1,3)
      const glass=pick([0x6c8083,0x9b9482,0x717a76,0xb1a590],seed*19)
      const offset=(seed-.35)*.122
      block(offset,0,.068,.056,.034,height,glass,0x576162,cream)
      block(offset,0,.049,.04,height,height+.012,glass,0x535959,tone)
      if(!lean)for(let h=.048;h<height-.003;h+=.017)
        for(const side of [-1,1]){
          const v=side*.0281
          quad(P(offset-.034,h,v),P(offset+.034,h,v),P(offset+.034,h+.002,v),P(offset-.034,h+.002,v),0xd5c5a2)
        }
    }else if(type==='works'){
      // Sawtooth warehouse roof and two folded cylindrical storage tanks.
      if(seed>.21){
        const h=.021+.017*(seed*11%1)
        block(0,-.008,.18,.059,0,h,cream,shade,tone,seed>.36?4:1,1)
        for(const u of [-.055,0,.055])
          block(u,-.008,.014,.048,h,h+.002,ink,shade,blue)
        // A loading spur follows the terrain along the warehouse wall.
        for(const v of [.028,.034]){
          const rail=(u,d)=>{
            const [px,,pz]=P(u,0,v+d)
            return [px,H(px,pz)+.001,pz]
          }
          for(let j=-2;j<2;j++){
            const a=j*.05,b=a+.05
            quad(rail(a,0),rail(b,0),rail(b,.0013),rail(a,.0013),umber)
          }
        }
        if(!lean&&seed>.45)for(const u of [-.044,.003]){
          block(u,.031,.041,.011,0,.005,ink,umber,ink)
          block(u,.031,.039,.011,.005,.016,u<0?red:blue,umber,shade)
        }
        continue
      }
      block(-.034,0,.119,.071,0,.029,cream,shade,tone,4,1)
      for(let i=0;i<3;i++){
        const u=-.093+.039*i
        quad(P(u,.029,-.036),P(u+.039,.043,-.036),P(u+.039,.043,.036),P(u,.029,.036),blue)
        quad(P(u+.039,.043,-.036),P(u+.039,.029,-.036),P(u+.039,.029,.036),P(u+.039,.043,.036),cream)
      }
      for(const v of [-.021,.021]){
        const p=(i,y)=>P(.063+.018*Math.cos(i*Math.PI/4),y,v+.018*Math.sin(i*Math.PI/4))
        for(let i=0;i<8;i++){
          quad(p(i,foot),p(i+1,foot),p(i+1,.044),p(i,.044),i%2?0xc7bdab:0xd4caba)
          tri(p(i,.044),p(i+1,.044),P(.063,.048,v),light)
        }
      }
    }else{
      const stone=type==='stone',garden=type==='garden'
      const count=garden?3:lean?2:4
      for(let i=0;i<count;i++){
        const u=.19*((i+.5)/count-.5),w=.19/count-(garden?.018:.002)
        const h=(stone?.047:garden?.019:.029)+.012*((seed*31+i*.63)%1)
        const style=stone?(i%2?1:4):pick([0,1,2,3,4,5],seed*41+i)
        block(u,0,w,.058,0,h,cream,shade,stone?null:tone,style,garden?1:3)
        if(stone)for(const side of [-1,1]){
          const v=side*.03
          quad(P(u-w/2,h,v),P(u+w/2,h,v),P(u+w/2,h+.017,0),P(u-w/2,h+.017,0),blue)
        }
        if(!lean&&!garden&&i%2===0)
          block(u-.01,.014,.006,.006,h,h+(stone?.022:.007),red,umber,cream)
        if(!lean&&!garden&&!stone){
          for(const side of [-1,1])for(const y of [h*.34,h*.67])
            block(u,.031*side,w*.74,.004,y,y+.0016,ink,shade,cream)
        }
      }
    }
  }
  for(const [x,z,w,d,h,roof,phone,start,end] of houses.concat(cottages)){
    if(lean&&!phone)continue
    if(nearName(feet,x,z))continue
    site(x,z,w,d,start,end)
    const seed=x*977+z*613,style=Math.abs(Math.floor(seed))%masonry.length
    const wall=masonry[style],top=pick(ROOF_PAPER,seed*1.37)
    const detail=views.some(({t,view})=>{
      if(t<start||t>end+.5||Math.abs(x-view.eye[0])>2||Math.abs(z-view.eye[2])>2)return false
      const [u,v,depth]=view.project(x,oy+h/2,z)
      return depth>0&&depth<(lean?1:1.75)&&u>-.1&&u<1.1&&v>-.12&&v<1.12
    })
    const floors=h<.029?2:3
    if(roof===0){
      block(0,0,w,d,0,h,wall,shade,top,style,floors)
      if(detail){
        // Street side follows the two opposing rows in generateCityscape.py.
        const c=x*cx[0]+z*cx[1]
        const origin=13.2*cx[0]-18.8*cx[1]
        const side=(c-origin)%.117<.0425?-1:1
        const lip=side*(d/2+.004)
        block(0,0,w+.001,d+.001,h-.002,h,ink,umber,null)
        block(w*.27,-side*d*.3,.004,.005,h,h+.005,red,umber,cream)
        if(style%2===0)block(-w*.16,0,w*.31,.007,h,h+.0025,shade,ink,blue)
        for(let j=1;j<floors;j++){
          const y=h*j/floors
          // A narrow printed shadow beneath the folded balcony.
          const back=side*(d/2+.00015)
          quad(P(-w*.43,y-.002,back),P(w*.43,y-.002,back),
            P(w*.43,y-.00095,back),P(-w*.43,y-.00095,back),umber)
          block(0,side*(d/2+.002),w*.86,.004,y-.001,y,ink,umber,cream)
          if(!lean&&style%3===0&&j===1){
            block(-w*.21,lip,.006,.0016,y,y+.002,red,shade,red)
            block(-w*.21,lip,.0066,.002,y+.002,y+.0034,0x596849,0x586340,0x879154)
          }
          quad(P(-w*.43,y+.002,lip),P(w*.43,y+.002,lip),P(w*.43,y+.0028,lip),P(-w*.43,y+.0028,lip),ink)
          for(const u of [-.42,0,.42])quad(P(w*u,y,lip),P(w*u+.0006,y,lip),P(w*u+.0006,y+.002,lip),P(w*u,y+.002,lip),ink)
        }
        // Some plexes have a curved exterior stair and a dark iron railing.
        const landing=side*w*.29,run=-side*w*.54,rise=h/floors
        if(!lean&&style===2&&w>.02){
          const stair=(i,r,lift=0)=>{
            const a=Math.PI*i/10
            return P(.004*side+r*Math.cos(a),rise+(foot-rise)*i/10+lift,lip+side*r*Math.sin(a))
          }
          for(let i=0;i<10;i++){
            quad(stair(i,.001),stair(i,.004),stair(i+1,.004),stair(i+1,.001),i%2?shade:cream)
            quad(stair(i,.004,.003),stair(i+1,.004,.003),stair(i+1,.004,.0036),stair(i,.004,.0036),ink)
            if(i%2===0)quad(stair(i,.004),stair(i+.26,.004),stair(i+.26,.004,.003),stair(i,.004,.003),ink)
          }
          continue
        }
        const step=(i,across,extra=0)=>P(landing+run*i,rise+(foot-rise)*i+extra,lip+side*across)
        quad(step(0,0),step(0,.004),step(1,.004),step(1,0),shade)
        quad(step(0,.004,.002),step(0,.004,.003),step(1,.004,.003),step(1,.004,.002),ink)
        for(let i=0;i<6;i++){
          const k=i/6
          quad(step(k,0),step(k,.004),step(k+.06,.004,.001),step(k+.06,0,.001),cream)
        }
      }
    }else if(roof===1){
      // Pitched roof, ridge along the street.
      const body=h*.72,ridge=h+.006,r=pick(ROOFS,seed*1.7)
      block(0,0,w,d,0,body,wall,shade,null,style,floors-1)
      quad(P(-w/2,body,-d/2),P(w/2,body,-d/2),P(w/2,ridge,0),P(-w/2,ridge,0),r)
      quad(P(w/2,body,d/2),P(-w/2,body,d/2),P(-w/2,ridge,0),P(w/2,ridge,0),r)
      tri(P(-w/2,body,-d/2),P(-w/2,ridge,0),P(-w/2,body,d/2),wall)
      tri(P(w/2,body,d/2),P(w/2,ridge,0),P(w/2,body,-d/2),wall)
    }else{
      // Mansard: a slate storey set back on the walls.
      const body=h*.7
      block(0,0,w,d,0,body,wall,shade,null,style,floors-1)
      for(const s of [-1,1]){
        quad(P(-w/2,body,s*d/2),P(w/2,body,s*d/2),P(.43*w,h,s*.34*d),P(-.43*w,h,s*.34*d),blue)
        quad(P(s*w/2,body,-d/2),P(s*w/2,body,d/2),P(s*.43*w,h,.34*d),P(s*.43*w,h,-.34*d),0x36504f)
        if(detail)for(const u of [-.22,.22])block(u*w,s*d*.402,.006,.006,body,h-.001,cream,shade,ink)
      }
      quad(P(-.43*w,h,-.34*d),P(.43*w,h,-.34*d),P(.43*w,h,.34*d),P(-.43*w,h,.34*d),top)
    }
  }

  for(const [x,z,s,phone,start,end] of city.trees.concat(groves)){
    if(lean&&!phone)continue
    if(nearName(feet,x,z))continue
    site(x,z,s*.84,s*.84,start,end,true)
    const seed=x*1531+z*829
    // Folded maple, paper birch and spruce silhouettes interlock at the stem.
    const variant=Math.abs(seed%1),species=variant<.5?0:variant<.77?1:2
    const crown=CROWNS[species],trunk=species===1?0xd1c6a8:0x765039
    const pigment=variant<.05?0x9e482b:variant<.11?0xb4873c:species===2?0x455a45:pick(LEAVES,seed)
    for(const a of [seed,seed+Math.PI/2]){
      const dx=Math.cos(a)*s,dz=Math.sin(a)*s
      const point=(u,h,v=0)=>[x+dx*u-dz*v,oy+s*h,z+dz*u+dx*v]
      quad(point(-.041,foot/s),point(.041,foot/s),point(.041,.78),point(-.041,.78),trunk)
      const ridge=point(0,.94,.14)
      for(let j=0;j<crown.length;j++){
        tri(ridge,point(...crown[j]),point(...crown[(j+1)%crown.length]),pigment)
      }
    }
  }

  for(const [x,z,h,start,end] of city.spires){
    if(nearName(feet,x,z))continue
    site(x,z,.14,.05,start,end)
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
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  geo.setAttribute('home',new THREE.Float32BufferAttribute(home,4))
  geo.setAttribute('leave',new THREE.Float32BufferAttribute(leaves,1))
  geo.computeVertexNormals();geo.computeBoundingSphere()

  const U={townTime:{value:-99},townRelief:{value:1}}
  // Each vertex stands up with its house: its footprint opens out from the
  // house's centre, then it grows to its height. Flattened, it sinks back
  // and shrinks away.
  const contact=new THREE.BufferGeometry()
  contact.setAttribute('position',new THREE.Float32BufferAttribute(bases,3))
  contact.setAttribute('mark',new THREE.Float32BufferAttribute(marks,1))
  contact.setAttribute('span',new THREE.Float32BufferAttribute(times,2))
  contact.setAttribute('uv',new THREE.Float32BufferAttribute(corners,2))
  const indices=[]
  for(let i=0;i<bases.length/3;i+=4)indices.push(i,i+1,i+2,i+1,i+3,i+2)
  contact.setIndex(indices)
  const wash=new THREE.ShaderMaterial({
    uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`uniform float townTime;
      uniform float townRelief;
      attribute vec2 span;
      attribute float mark;
      varying float printAmount;
      varying float amount;
      varying vec2 edge;
      void main(){
        edge=uv;
        amount=smoothstep(span.x,span.x+.65,townTime)*(1.-smoothstep(span.y,span.y+.8,townTime));
        float dt=townTime-span.y;
        printAmount=mark*smoothstep(26.5,27.6,span.y)*smoothstep(.12,.85,dt)
          *(1.-smoothstep(1.25,3.05,dt));
        vec3 page=position;
        page.y=position.y*townRelief+.0002;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(page,1.);
      }`,
    fragmentShader:`varying float amount;
      varying float printAmount;
      varying vec2 edge;
      void main(){
        vec2 fade=1.-smoothstep(vec2(.46),vec2(1.),abs(edge));
        float boxEdge=max(abs(edge.x),abs(edge.y));
        float aa=clamp(fwidth(boxEdge)*.55,.025,.6);
        float outline=1.-smoothstep(.045,.07+aa,abs(boxEdge-.71));
        float stamp=(.12+.51*outline)*(1.-smoothstep(.76,.76+aa,boxEdge));
        gl_FragColor=vec4(.16,.089,.046,.56*fade.x*fade.y*amount+stamp*printAmount);
        #include <colorspace_fragment>
      }`
  })
  wash.forceSinglePass=true
  const shadows=new THREE.Mesh(contact,wash)
  scene.add(shadows)
  const rise=s=>{
    Object.assign(s.uniforms,U)
    s.vertexShader='uniform float townTime,townRelief;\nattribute vec4 home;\nattribute float leave;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float depart=abs(leave);
      float grow=clamp((townTime-home.w)/${RISE.toFixed(2)},0.,1.)*(1.-clamp((townTime-depart)/${SINK.toFixed(2)},0.,1.));
      float up=grow*grow*(3.-2.*grow)*townRelief;
      float spread=smoothstep(0.,.3,grow)*smoothstep(0.,.25,townRelief);
      float ground=home.y*townRelief;
      transformed.xz=home.xz+(transformed.xz-home.xz)*spread;
      // Hinge the last rows toward the river, keeping the foot fixed.
      if(leave<0. && up>0.){
        float gust=sin(townTime*3.3+dot(home.xz,vec2(7.,3.)));
        transformed.xz+=vec2(.033,-.012)*gust*up*(transformed.y-home.y);
      }
      float fold=smoothstep(26.5,27.6,depart)*smoothstep(depart,depart+${SINK.toFixed(2)},townTime);
      float hinge=fold*1.5707963;
      transformed.xz+=vec2(.62,.21)*(transformed.y-home.y)*sin(hinge)*spread;
      transformed.y=ground+(transformed.y-home.y)*up*cos(hinge);`)
  }
  const material=new THREE.MeshLambertMaterial({map:facades,vertexColors:true,side:THREE.DoubleSide})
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
  const first=Math.min(...backdrop.map(b=>b.start),...city.houses.map(h=>h[7]),...city.trees.map(t=>t[4]))
  const last=Math.max(...backdrop.map(b=>b.end),...city.houses.map(h=>h[8]),...city.trees.map(t=>t[5]),...city.spires.map(s=>s[4]))+SINK

  return {
    draw(t){
      const relief=1-ramp(...F.flatten,t)
      mesh.visible=t>first&&t<last+.26&&relief>.001
      shadows.visible=t>first&&t<last+2.2&&relief>.001
      U.townTime.value=t
      U.townRelief.value=relief
    },
    dispose(){wash.dispose();contact.dispose();facades.dispose();geo.dispose();material.dispose();depth.dispose()}
  }
}
