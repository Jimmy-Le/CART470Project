import * as THREE from 'three'
import city from './cityscape.generated.js'
import { nameFootprints, nearName } from './signs.js'

// Invert the grid in generateCityscape.py. The two rows face away from
// the shared lane. Never infer a new street grid from rounded house centres.
const sin=Math.sin(city.angle),cos=Math.cos(city.angle)
const originA=-1.5*sin+18.8*cos,originC=13.2*cos-18.8*sin
const length=.21,width=.085,street=.032
const pitchA=length+street,pitchC=width+street
export function blockAt(x,z){
  const along=x*sin-z*cos,across=x*cos+z*sin
  const i=Math.floor((along-originA)/pitchA),j=Math.floor((across-originC)/pitchC)
  const a=originA+i*pitchA,c=originC+j*pitchC
  return {a,c,side:across-c<width/2?-1:1,i,j}
}

// Keep complete, neighbouring rows. Repack only within the original
// lots and give every layer the same deterministic street addresses.
export function makeDistricts(H,quality){
  const lean=quality==='low',feet=nameFootprints(lean),blocks=new Map()
  const houses=[],groves=[],cottages=[]
  for(const lot of city.houses){
    const [x,z,,,,,phone]=lot
    if((lean&&!phone)||nearName(feet,x,z)||!H.isLand(x,z,.058))continue
    const {i,j,a,c,side}=blockAt(x,z),key=i*1024+j
    if(!blocks.has(key))blocks.set(key,{a,c,rows:[[],[]]})
    blocks.get(key).rows[side<0?0:1].push(lot)
  }
  const full=new Set()
  for(const [id,b] of blocks)if(b.rows.every(row=>row.length>=4))full.add(id)
  for(const [id,{a,c,rows}] of blocks){
    const adjacent=[1,-1,1024,-1024].some(offset=>full.has(id+offset))
    const [first]=rows[0].length?rows[0]:rows[1]
    const port=first[0]>6&&first[1]>-7
    if(!full.has(id)||(!adjacent&&!(port&&id%3===0))){
      // Keep fragments of the original east-end rows as garden lots.
      // Their detached homes don't require a printed street on every side.
      if(first[1]<-7.4){
        for(const row of rows)for(const [i,lot] of row.entries()){
          const [x,z,w,d,h,,phone,start,end]=lot
          if(city.spires.some(([sx,sz])=>Math.hypot(x-sx,z-sz)<.085))continue
          const seed=Math.abs(Math.sin(x*337+z*129)*951)%1
          if((i+id)%2===0&&seed<(adjacent?.82:.54)){
            cottages.push([x,z,w*.8,d*.81,h*.77,seed<.41?1:2,phone,start-.46,end])
          }else if(seed<.64){
            groves.push([x,z,Math.min(w*.57,.015+seed*.013),phone,start-.27,end])
          }
        }
        continue
      }
      // An occasional grove around an existing clearing, never a road to it.
      if(id%4===0)for(const row of rows)for(const [x,z,,,,,phone,start,end] of row.slice(1,4))
        groves.push([x,z,.017+.009*Math.abs(Math.sin(x*42)),phone,start,end])
      continue
    }
    const packed=[]
    for(const [side,row] of rows.entries()){
      const sum=row.reduce((n,h)=>n+h[2],0)
      const gap=port?.0018:.0028
      const scale=(length-.012-gap*(row.length-1))/sum
      let along=a+.006
      for(const lot of row){
        const [, ,width0,d,h,roof,phone,start,end]=lot
        const w=width0*scale,u=along+w/2,v=c+(side?width-d/2-.002:d/2+.002)
        const x=u*sin+v*cos,z=-u*cos+v*sin
        along+=w+gap
        if(!H.isLand(x,z,.052)||nearName(feet,x,z)||
           city.spires.some(([sx,sz])=>Math.hypot(x-sx,z-sz)<.069))continue
        packed.push([x,z,w,d,h,port&&roof===1&&w<.04?0:roof,phone,start,end])
      }
    }
    if(packed.length===rows[0].length+rows[1].length)houses.push(...packed)
  }
  const backdrop=cityBlocks(H,lean,houses,groves,feet,cottages)
  return {houses,groves,backdrop,cottages}
}

// Background paper blocks use the same grid as the street-level models.
// Reserve lots first, so the skyline never replaces an existing home or park.
function cityBlocks(H,lean,houses,groves,feet,cottages){
  const cells=new Set(),occupied=new Set(),result=[]
  const key=(i,j)=>i*1024+j
  for(const [x,z] of houses){
    const {i,j}=blockAt(x,z)
    cells.add(key(i,j));occupied.add(key(i,j))
  }
  for(const [x,z] of [...city.spires,...city.trees,...groves,...cottages]){
    const {i,j}=blockAt(x,z)
    occupied.add(key(i,j))
  }
  const grid=(a,c)=>[a*sin+c*cos,-a*cos+c*sin]
  function add(i,j,type,start,end,density){
    const id=key(i,j)
    if(occupied.has(id))return
    const seed=Math.abs(Math.sin(i*39.81+j*17.14)*739.1)%1
    if(seed>density*(lean?.67:1))return
    const a=originA+i*pitchA+length/2,c=originC+j*pitchC+width/2
    const [x,z]=grid(a,c)
    // Keep the apron of the container terminal clear.
    const dx=x-9.973,dz=z+4.878
    if(Math.abs(dx*.454-dz*.891)<.94&&Math.abs(dx*.891+dz*.454+.2)<.38)return
    if(!H.isLand(x,z,.145)||nearName(feet,x,z))return
    for(const da of [-.104,.104])for(const dc of [-.042,.042]){
      const [u,v]=grid(a+da,c+dc)
      if(!H.isLand(u,v,.048)||nearName(feet,u,v)||Math.abs(H(x,z)-H(u,v))>.028)return
    }
    occupied.add(id)
    result.push({x,z,type,start:start+seed*.36,end:end+seed*.28,seed})
  }
  // Approximate districts, not individual surveyed buildings.
  for(const [cx,cz,rx,rz,type,density] of [
    [5.03,1.93,.86,.59,'centre',.71],
    [6.92,1.65,.69,.65,'stone',.68],
    [5.93,-1.28,1.12,1.36,'plex',.48],
    [7.36,-.78,.91,1.16,'plex',.53],
    [8.16,-2.81,.75,1.29,'plex',.48],
    [8.99,-5.58,.76,1.37,'works',.52],
    [9.58,-12.54,.68,1.26,'works',.47]
  ]){
    const centre=blockAt(cx,cz)
    const r=Math.hypot(rx,rz)
    for(let i=centre.i-Math.ceil(r/pitchA);i<=centre.i+r/pitchA+1;i++)
      for(let j=centre.j-Math.ceil(r/pitchC);j<=centre.j+r/pitchC+1;j++){
        const [x,z]=grid(originA+i*pitchA+length/2,originC+j*pitchC+width/2)
        if(Math.hypot((x-cx)/rx,(z-cz)/rz)>1)continue
        const port=type==='works'
        if(cz< -10)add(i,j,type,18.85,22.48,density)
        else add(i,j,type,port?15.35:9.9,port?20.2:17.1,density)
      }
  }
  // Stitch together neighbouring groups without filling the whole island.
  for(const [x,z,,,,,,start,end] of houses){
    const {i,j}=blockAt(x,z)
    const id=key(i,j)
    if(!cells.delete(id))continue
    for(const [di,dj] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const u=i+di,v=j+dj
      if(occupied.has(key(u,v)))continue
      add(u,v,z< -10?'garden':'plex',start-.25,end,z< -10?.63:.43)
    }
  }
  // Windbreaks with occasional detached pairs along the two banks.
  // Test each footprint against the shoreline and reserve its whole cell.
  for(const [x,z,,,,,,start,end] of [...houses,...cottages]){
    if(z> -7.5||x>9||Math.hypot(x+.38,z+7.6)<1.25)continue
    const {i,j}=blockAt(x,z)
    for(const side of [-1,1]){
      const col=j+side*2,id=key(i,col)
      if(occupied.has(id))continue
      occupied.add(id)
      const seed=Math.abs(Math.sin(id*1.278)*3743)%1
      if(seed>(lean?.36:.58))continue
      const a=originA+i*pitchA,c=originC+col*pitchC
      for(let n=0;n<4;n++){
        const k=(seed*53+n*.618)%1
        const [u,v]=grid(a+.03+n*.049,c+.022+.041*k)
        if(nearName(feet,u,v)||!H.isLand(u,v,.048)||H.isLand(u,v,1.18))continue
        if(k<.43&&seed<.34)cottages.push([u,v,.032,.024,.023,1,1,start-.65,end])
        else groves.push([u,v,.016+k*.014,1,start-.45+k*.21,end])
      }
    }
  }
  return result
}

export function makeStreets(scene,H,quality,{houses}=makeDistricts(H,quality)){
  const lean=quality==='low',feet=nameFootprints(lean),blocks=new Map()
  const point=(a,c)=>[a*sin+c*cos,-a*cos+c*sin]
  const clear=(x,z,r)=>!nearName(feet,x,z)&&H.isLand(x,z,r+.026)
  for(const [x,z,w,d,,,phone,start,end] of houses){
    if((lean&&!phone)||nearName(feet,x,z))continue
    const {a,c,side,i,j}=blockAt(x,z),id=i*1024+j
    let block=blocks.get(id)
    if(!block){
      block={a,c,i,j,start,end,lots:[],tone:Math.abs((i*31+j*47)%7)/6}
      blocks.set(id,block)
    }
    block.start=Math.min(block.start,start)
    block.end=Math.max(block.end,end)
    block.lots.push({side,u:x*sin-z*cos-a+w/2,d})
  }

  // Print each road once. Continue through short vacant lots on the
  // same alignment, but don't outline every isolated row with a box.
  const routes=[new Map(),new Map()]
  function road(axis,i,j,{start,end}){
    const key=i*1024+j,row=routes[axis],prior=row.get(key)
    if(!prior)row.set(key,{i,j,start,end})
    else{
      prior.start=Math.min(prior.start,start)
      prior.end=Math.max(prior.end,end)
    }
  }
  for(const b of blocks.values()){
    const {i,j,lots}=b
    if(lots.some(l=>l.side<0))road(0,i,j,b)
    if(lots.some(l=>l.side>0))road(0,i,j+1,b)
    // Join only occupied neighbours. The end of a row opens into paper.
    if(blocks.has((i-1)*1024+j))road(1,i,j,b)
  }
  const positions=[],local=[],intervals=[],indices=[]
  const n=lean?6:10,m=lean?3:5
  let first=Infinity,last=-Infinity
  for(const {a,c,start,end,lots,tone} of blocks.values()){
    first=Math.min(first,start)
    last=Math.max(last,end+.9)
    function vertex(u,v,height=0){
      const [x,z]=point(a+u,c+v)
      const idx=positions.length/3
      positions.push(x,H(x,z)+.00032+height,z)
      local.push(u,v,tone)
      intervals.push(start,end)
      return idx
    }
    const base=positions.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      vertex(i*pitchA/n-street/2,j*pitchC/m-street/2)
    }
    const margin=Math.hypot(pitchA/n,pitchC/m)/2
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const u=(i+.5)*pitchA/n-street/2,v=(j+.5)*pitchC/m-street/2
      if(!clear(...point(a+u,c+v),margin))continue
      const k=base+j*(n+1)+i
      indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
    }
    // Short folded partitions between adjoining rear gardens. Leave the
    // central ruelle open, including beside the deeper triplex lots.
    if(!lean)for(const {u,side,d} of lots){
      const edge=width/2+side*.004
      const rear=side<0?d+.002:width-d-.002
      if(Math.abs(edge-rear)<.004||!clear(...point(a+u,c+edge),.016))continue
      const k=vertex(u,rear)
      vertex(u,edge);vertex(u,edge,.0026);vertex(u,rear,.0026)
      for(let i=k;i<k+4;i++)local[3*i+2]=-1
      indices.push(k,k+1,k+2,k,k+2,k+3)
    }
  }

  for(const [axis,row] of routes.entries())for(const {i,j,start,end} of row.values()){
    const a=originA+i*pitchA-street/2,c=originC+j*pitchC-street/2
    const count=axis?m:n,step=(axis?pitchC:pitchA)/count
    const coordinate=(s,r)=>point(a+(axis?r:s),c+(axis?s:r))
    const base=positions.length/3
    for(let k=0;k<=count;k++)for(const side of [-1,1]){
      const [x,z]=coordinate(k*step,side*.0065)
      positions.push(x,H(x,z)+.0005,z)
      local.push(side,0,-2)
      intervals.push(start,end)
    }
    for(let k=0;k<count;k++){
      if(!clear(...coordinate((k+.5)*step,0),Math.hypot(step/2,.0065)))continue
      const p=base+k*2
      indices.push(p,p+1,p+2,p+2,p+1,p+3)
    }
  }
  // Small paved forecourts beside the church towers. Keep them local
  // to the spire footprint instead of extending a road to every clearing.
  for(const [x,z,,start,end] of city.spires){
    const a=x*sin-z*cos-.069,c=x*cos+z*sin
    if(!clear(...point(a,c),.05))continue
    first=Math.min(first,start);last=Math.max(last,end+.9)
    const base=positions.length/3
    for(const u of [-1,0,1])for(const v of [-1,0,1]){
      const [px,pz]=point(a+u*.024,c+v*.036)
      positions.push(px,H(px,pz)+.00051,pz)
      local.push(u,v,-3)
      intervals.push(start,end)
    }
    for(const offset of [0,1,3,4]){
      const k=base+offset
      indices.push(k,k+1,k+3,k+3,k+1,k+4)
    }
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('lot',new THREE.Float32BufferAttribute(local,3))
  geometry.setAttribute('interval',new THREE.Float32BufferAttribute(intervals,2))
  geometry.setIndex(indices)
  const seconds={value:0}
  const material=new THREE.ShaderMaterial({
    uniforms:{seconds},side:THREE.DoubleSide,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      uniform float seconds;
      attribute vec2 interval;
      attribute vec3 lot;
      varying vec3 block;
      varying float opacity;
      void main(){
        block=lot;
        opacity=smoothstep(interval.x-.06,interval.x+.65,seconds)
          *(1.-smoothstep(interval.y,interval.y+.9,seconds));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 block;
      varying float opacity;
      void main(){
        vec2 p=abs(block.xy-vec2(.105,.0425));
        float curb=max(p.x-.105,p.y-.0425);
        float aa=max(.00035,fwidth(curb)*.48);
        vec3 garden=mix(vec3(.335,.305,.182),vec3(.475,.395,.247),block.z);
        float lane=(1.-smoothstep(.003-aa,.003+aa,p.y))*(1.-smoothstep(.101,.105,p.x));
        vec3 paper=mix(garden,vec3(.34,.238,.146),lane);
        float walk=smoothstep(-.002-aa,-.002+aa,curb);
        paper=mix(paper,vec3(.77,.63,.43),walk);
        float density=.54*(1.-smoothstep(.006,.011,curb));
        if(block.z< -2.5){
          float border=smoothstep(.74,.92,max(abs(block.x),abs(block.y)));
          paper=mix(vec3(.67,.54,.37),vec3(.32,.24,.15),border);
          density=.48;
        }else if(block.z< -1.5){
          paper=vec3(.266,.222,.168);
          density=.48-.16*smoothstep(.72,1.,abs(block.x));
        }else if(block.z<0.){paper=vec3(.15,.094,.052);density=.85;}
        gl_FragColor=vec4(paper,density*opacity);
        #include <colorspace_fragment>
      }`
  })
  material.forceSinglePass=true
  const mesh=new THREE.Mesh(geometry,material)
  mesh.renderOrder=-2
  scene.add(mesh)
  return {
    draw(t){seconds.value=t;mesh.visible=t>first-.06&&t<last},
    dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}
  }
}
