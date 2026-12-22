import * as THREE from 'three'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { FLIGHT as F, standing, CRAFT_LOOK } from './flightConfig.js'
import { ramp } from './channels.js'
import { planCamera } from './sequence.js'
import letters from './letters.generated.json'

// Names in 3D letters (Dec 19, Tianshun), in the chart's typeface (IM Fell,
// letters.generated.json from generateLetters.py), cut from thick paper: ink
// on the face, paper on the edges, casting shadows. Each stands on the
// ground or on the water where the camera will look, large enough to read,
// facing the camera as it comes. At the start the names of the two rivers
// stand on Lac Saint-Louis, brown over the Ottawa's water and green over the
// St. Lawrence's, and "Tiohtià:ke" stands in the outlet where they meet.
// They replace the screen labels for the landmarks (hud.js). Both languages
// are built; the visit's language shows. (Earlier on Dec 19 the names hung
// in mid-air across the camera's path and unfolded there; it looked
// unnatural.)

const font=new Font(letters)
const ink=0x3f3125, edge=0xe9d8b0

// [French, English]; '|' starts a second line.
// Every name is there before the camera sees it (Dec 19, Tianshun: names
// unfolding in mid-air looked unnatural), standing on the ground or on the
// water where the camera will look, facing the camera at the moment `at`
// (flight seconds), and folds down once the camera has passed (with its
// landmark, `leave`). spot: where it stands [x, z] (km). stand: [x, z] of a
// landmark it stands just beyond, as seen from the camera at `at`.
// Positions (Dec 19, late) from a search over each reading stop (the
// slow stretches of FLIGHT.pace): on screen throughout, the right size, and
// overlapping no landmark or other name in the picture. Houses are kept
// clear in front of each name (town.js, nameFootprints).
export const NAMES=[
  {at:4.6,spot:[-7.0,10.9],text:['Rivière des Outaouais','Ottawa River'],colour:0x6e4b2c,size:.19,leave:7.2},
  {at:4.6,spot:[-6.6,12.7],text:['Fleuve Saint-Laurent','St. Lawrence River'],colour:0x2d5257,size:.19,leave:7.2},
  {at:6.1,meeting:true,spot:[-2.6,10.9],text:['Tiohtià:ke','Tiohtià:ke'],size:.26,track:.45,leave:8.4},
  {kind:'champlain',at:9.0,spot:[11.36,4.29],size:.13,leave:10.6,text:['Pont Samuel-De Champlain','Samuel De Champlain Bridge']},
  {kind:'lock',at:10.9,spot:[9.46,2.04],size:CRAFT_LOOK ? .094:.12,text:['Écluse de Saint-Lambert','Saint-Lambert Lock']},
  {kind:'biosphere',at:13.2,spot:[8.59,.6],size:.1,text:['La Biosphère','The Biosphere']},
  {kind:'cartier',at:15.4,spot:[8.66,.24],size:.085,text:['Pont|Jacques-Cartier','Jacques Cartier|Bridge']},
  {kind:'port',at:18.35,spot:[9.82,-6.56],size:.13,text:['Port de Montréal','Port of Montréal']},
  {kind:'marcotte',at:22.5,spot:[10.12,-17.15],size:.1,text:["Station d'épuration|Jean-R.-Marcotte",'Jean-R.-Marcotte|Wastewater Plant']},
  {kind:'centrale',at:27.35,spot:[-.67,-7.09],size:.15,text:['Centrale de la|Rivière-des-Prairies','Rivière-des-Prairies|Generating Station']}
]

const advanceOf=(ch,size)=>((letters.glyphs[ch]?.ha??letters.resolution*.3)/letters.resolution)*size
// Where each name stands, which way it faces and how wide it is (km), for
// keeping houses out of the way (town.js) and for the names themselves.
export function nameFootprints(lean=false){
  const cam=planCamera(lean)
  return NAMES.map(entry=>{
    // Stack the bilingual lock label beside the channel on compact screens.
    let n=entry
    if(CRAFT_LOOK&&lean&&entry.kind==='champlain')
      n={...entry,size:.099,spot:[12.37,4.47],text:['Pont Samuel-|De Champlain','Samuel De|Champlain Bridge']}
    else if(CRAFT_LOOK&&lean&&entry.kind==='marcotte')
      n={...entry,size:.087,spot:[10.15,-17.95]}
    else if(lean&&entry.kind==='lock')
      n={...entry,size:.066,spot:CRAFT_LOOK?[10.79,2.21]:[9.76,1.77],text:entry.text.map(t=>t.replace(/ (?!.* )/,'|'))}
    else if(CRAFT_LOOK&&lean&&entry.kind==='biosphere')
      n={...entry,size:.074,spot:[9.6,.16]}
    else if(CRAFT_LOOK&&lean&&entry.kind==='port')
      n={...entry,size:.106,spot:[10.96,-6.33],text:['Port de|Montréal','Port of|Montréal']}
    else if(CRAFT_LOOK){
      if(entry.kind==='cartier')n={...entry,size:lean?.066:.074,spot:[8.695,.242]}
      if(entry.kind==='port')n={...entry,size:.115,spot:[9.77,-6.22]}
      if(entry.kind==='marcotte')n={...entry,size:.092,spot:[9.74,-16.37]}
      if(entry.kind==='lock')n={...entry,size:.084,spot:[9.56,2.02]}
    }
    const size=n.size??(lean?.13:.12),[sx,sz]=n.spot,eye=cam(n.at,16/9).eye
    const half=Math.max(...n.text.flatMap(t=>t.split('|')).map(l=>[...l].reduce((w,c)=>w+advanceOf(c,size),0)+size*(n.track??0)*([...l].length-1)))/2
    const lines=n.text[0].split('|').length
    return {n,size,sx,sz,yaw:Math.atan2(eye[0]-sx,eye[2]-sz),half,flat:!!n.flat,deep:size*lines*1.5}
  })
}
// True if a point (x, z) is on a name or just in front of it.
export function nearName(feet,x,z){
  for(const f of feet){
    const dx=x-f.sx,dz=z-f.sz,c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    const along=dx*c-dz*s,across=dx*s+dz*c
    // Standing: the name and a strip in front of it; lying: the name itself.
    const [near,far]=f.flat?[.08,-f.deep-.08]:[.45,CRAFT_LOOK&&f.n.kind==='port'?-.71:-.08]
    if(Math.abs(along)<f.half+.07&&across>far&&across<near)return true
  }
  return false
}

export function makeSigns(scene,atlas,quality){
  const lean=quality==='low'
  const H=atlas.heightAt??(()=>0)
  const cam=planCamera(lean)
  const disposables=[],words=[]
  // The moving shadow frustum can clip a word while it is still readable.
  // Print its front-face silhouettes on the terrain instead of a baseline.
  function letterShadow(bottom,size,base,sx,sz,c,s,river){
    const positions=[]
    for(const {mesh} of bottom.letters){
      const geo=mesh.geometry,attr=geo.attributes.position
      const {start,count}=geo.groups[0]
      for(let i=start;i<start+count;i++){
        if(attr.getZ(i)<=0)continue // back face duplicates the same shape
        const offset=attr.getY(i)+size*.215
        const x=mesh.position.x+attr.getX(i)-offset*.43
        const z=(river?.67:-.57)*offset
        const y=H(sx+x*c+z*s,sz-x*s+z*c)-base+.003
        positions.push(x,y,z)
      }
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    const material=new THREE.MeshBasicMaterial({color:0x422c21,side:THREE.DoubleSide,
      transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
    material.forceSinglePass=true
    disposables.push(geometry,material)
    return new THREE.Mesh(geometry,material)
  }
  const sides=new THREE.MeshLambertMaterial({color:edge})
  disposables.push(sides)
  const faces={}
  const faceOf=c=>faces[c]??=(m=>(disposables.push(m),m))(new THREE.MeshLambertMaterial({color:c}))

  // Letters, one mesh each (cached per character and size), so each can
  // stand on the ground under it (Dec 19: long names sank into the swells
  // of the land, which rose and fell under them).
  const cache={}
  const letter=(ch,size)=>{
    const key=ch+'@'+size
    if(!cache[key]){
      const geo=new TextGeometry(ch,{font,size,depth:size*.14,curveSegments:lean?1:2,bevelEnabled:false})
      geo.computeBoundingBox()
      disposables.push(geo);cache[key]=geo
    }
    return cache[key]
  }
  const advance=advanceOf
  // One line of letters laid out by the font's advances (track: extra
  // space between letters, in letter heights), centred on x=0.
  function line(text,size,colour,track=0){
    const chars=[...text],gaps=size*track
    const width=chars.reduce((w,c)=>w+advance(c,size),0)+gaps*(chars.length-1)
    let x=-width/2
    const out=[]
    for(const c of chars){
      if(c!==' '){
        const mesh=new THREE.Mesh(letter(c,size),[faceOf(colour),sides])
        mesh.castShadow=!lean&&!CRAFT_LOOK
        out.push({mesh,x:x+advance(c,size)*.5,left:x,right:x+advance(c,size)})
        mesh.position.x=x
      }
      x+=advance(c,size)+gaps
    }
    return {letters:out,width}
  }

  for(const f of nameFootprints(lean)){
    const {n,size,sx,sz}=f
    if(n.kind&&!atlas.places?.some(p=>p.kind===n.kind))continue
    const gap=size*.45
    const eye=cam(n.at,16/9).eye
    // Each language: one or two lines.
    const layouts=n.text.map(t=>t.split('|').map(s=>line(s,size,n.colour??ink,n.track??0)))
    const yaw=Math.atan2(eye[0]-sx,eye[2]-sz),c=Math.cos(yaw),s=Math.sin(yaw)
    // A point along the name (local x) in the world.
    const at=x=>[sx+x*c,sz-x*s]
    const groundAt=(a,b)=>{
      // The highest ground under a letter (its two ends and middle).
      let g=0
      for(const x of [a,a*.75+b*.25,(a+b)/2,a*.25+b*.75,b])for(const z of [-.03,0,.03]){
        const [wx,wz]=at(x),ox=z*s,oz=z*c
        g=Math.max(g,H(wx+ox,wz+oz))
      }
      return g
    }
    const base=Math.max(0,H(sx,sz))
    const root=new THREE.Group()
    root.position.set(sx,.016+base,sz)
    root.rotation.y=yaw
    const langs=layouts.map(lines=>{
      const group=new THREE.Group(),parts=[]
      if(n.flat){
        // Lying on the ground or the water in front of its landmark, like a
        // chart's label, the tops of the letters away from the camera, so
        // the camera reads the name and then comes to the place (Dec 19).
        let g=0
        const deep=size*(lines.length*1.5)
        for(const L of lines.flatMap(l=>l.letters))for(const z of [0,-deep*.5,-deep]){
          const [wx,wz]=at(L.x);g=Math.max(g,H(wx+z*s,wz+z*c))
        }
        group.rotation.x=-Math.PI/2
        group.position.y=g-base+.006
        lines.forEach((l,i)=>{
          for(const L of l.letters){
            L.mesh.castShadow=false
            L.mesh.position.set(L.mesh.position.x,(lines.length-1-i)*size*1.35,0)
            group.add(L.mesh);parts.push(L.mesh)
          }
        })
        group.visible=false;root.add(group)
        return {group,parts}
      }
      // Raised by the descenders (J, q, g, p go below the line) and a
      // margin, so no letter dips into the ground.
      const lift=(CRAFT_LOOK?size*.215:.02+size*.3)+(n.lift??0)
      // The bottom line stands on the ground under each letter; a top line
      // sits above the bottom line's highest letter.
      const bottom=lines.at(-1)
      let top=0
      for(const L of bottom.letters){
        const g=groundAt(L.left,L.right)-base
        L.mesh.position.set(L.mesh.position.x,g+lift,-size*.07)
        top=Math.max(top,g)
        group.add(L.mesh);parts.push(L.mesh)
      }
      const shadow=CRAFT_LOOK?letterShadow(bottom,size,base,sx,sz,c,s,!n.kind):null
      if(shadow)group.add(shadow)
      if(lines.length>1)for(const L of lines[0].letters){
        // No shadow from the top line: it fell between the lines as a
        // second, mirrored copy of the name.
        L.mesh.castShadow=false
        L.mesh.position.set(L.mesh.position.x,top+lift+size+gap*.5,-size*.07)
        group.add(L.mesh);parts.push(L.mesh)
      }
      group.visible=false;root.add(group)
      if(!CRAFT_LOOK)return {group,parts,shadow}
      // All letters pivot about the paper at their own local ground height.
      // Small folded feet sit inside the type, never across the whole word.
      const tabs=[],hinges=[]
      for(const [i,m] of parts.entries()){
        const bottomLine=i<bottom.letters.length
        const baseY=bottomLine?m.position.y-lift:top
        const arm=m.position.y-baseY
        hinges.push({m,baseY,arm,order:i/Math.max(1,parts.length-1)})
        if(!bottomLine)continue
        const {min,max}=m.geometry.boundingBox
        const x=m.position.x+(min.x+max.x)/2
        const w=Math.min(.034*size,(max.x-min.x)*.18)
        const h=baseY+Math.max(.03*size,lift+min.y+.035*size)
        tabs.push(x-w,baseY,-size*.14,x+w,baseY,-size*.14,x,h,0)
      }
      const tabGeo=new THREE.BufferGeometry()
      tabGeo.setAttribute('position',new THREE.Float32BufferAttribute(tabs,3))
      tabGeo.computeVertexNormals()
      const tabMat=new THREE.MeshLambertMaterial({color:0xc5a876,side:THREE.DoubleSide})
      const feet=new THREE.Mesh(tabGeo,tabMat)
      disposables.push(tabGeo,tabMat)
      group.add(feet)
      return {group,parts,shadow,hinges,feet}
    })
    root.visible=false;scene.add(root)
    const meeting=n.meeting
    const start=n.kind?F.landmarks[n.kind][0]-.52:-5
    const open=meeting?4.86:n.kind==='cartier'?14.64:start
    const leave=({champlain:9.32,lock:11.97,biosphere:14.37,cartier:15.82})[n.kind]??n.leave??F.leave[n.kind]??99
    words.push({root,langs,kind:n.kind,leave,open,meeting,size})
  }

  return {
    draw(t,view,lang='en'){
      const l=lang==='fr'?0:1
      const relief=1-ramp(...F.flatten,t)
      for(const w of words){
        const layout=w.langs[l]
        if(layout.hinges){
          const dt=t-w.open,off=t-w.leave
          const duration=w.meeting?.79:w.kind==='cartier'?.39:.64
          const stagger=w.meeting?.43:.14
          const passing=w.kind==='biosphere'||w.kind==='champlain'||w.kind==='cartier'
          const close=passing?.42:.72
          const hold=passing?.08:.54
          const print=ramp(0,.18,dt)*(1-ramp(close+hold,close+hold+(passing?.18:.34),off))
          w.root.visible=dt>=0&&print>.001&&relief>.01
          if(!w.root.visible)continue
          w.langs.forEach((g,i)=>{g.group.visible=i===l})
          const {hinges,feet,shadow}=layout
          const up=ramp(0,duration,dt)*(1-ramp(0,close,off))
          feet.visible=up>.92
          shadow.material.opacity=.34*ramp(.05,.69,up)
          for(const {m,baseY,arm,order} of hinges){
            const k=ramp(0,duration,dt-order*stagger)*(1-ramp(0,close,off-order*.08))
            const angle=(k-1)*Math.PI*.5
            const thickness=.015+.985*k
            m.rotation.x=angle
            m.scale.set(1,print,thickness*print)
            m.position.y=baseY+.002+arm*Math.cos(angle)
            m.position.z=arm*Math.sin(angle)*print-w.size*.07*thickness
          }
          continue
        }
        // A landmark's name unfolds out of the chart just before its
        // landmark does (name first, then the place), and folds back with
        // it. The river names and Tiohtià:ke stand from the start. All
        // flatten with the chart before the landing.
        const k=(w.kind?Math.min(1,standing(w.kind,t,-.5)):1-ramp(w.leave,w.leave+F.fold,t))*relief
        w.root.visible=k>.01
        if(!w.root.visible)continue
        w.langs.forEach((g,i)=>{g.group.visible=i===l})
        const {parts}=layout
        for(const m of parts)m.scale.set(1,k,k)
      }
    },
    dispose(){disposables.forEach(d=>d.dispose())}
  }
}
