import * as THREE from 'three'
import { cloudLight,dust,soundField,wakeSheet } from './livingMap.js'
import { FLIGHT as F, CRAFT_LOOK, paceAt } from './flightConfig.js'
import { ramp,inverse } from './channels.js'
import { paperModels } from './paper.js'
import { planCamera,pose,schedule,craneMotion } from './sequence.js'
import { drawInk } from './hud.js'
import { drawMorning,focusDistance,focusBand,makeLens,makeLight } from './lighting.js'
import { cutOuts } from './air.js'
import { makeGround } from './ground.js'
import { makeTerrain } from './terrain.js'
import { makeStreets, makeDistricts } from './streets.js'
import { makeStreetLife } from './streetLife.js'
import { makeTown } from './town.js'
import { makeMoving } from './moving.js'
import { makeSigns } from './signs.js'
import { makeGulls } from './gulls.js'
import { installPaperFibre } from './paperFibre.js'
installPaperFibre()

export function pickQuality(samples,phone){
  if(phone)return 'low'
  const times=samples.filter(v=>v>0&&v<350).sort((a,b)=>a-b)
  if(!times.length)return 'medium'
  const p=times[Math.floor(times.length*.72)]
  return p<=F.budget.high?'high':p<=F.budget.medium?'medium':'low'
}

export function makeStage(host,source,opts){
  // Reposition only the intro model and its dependent effects, never the map data.
  const site=F.lockSite
  const atlas={...source,places:source.places.map(p=>p.kind==='lock'
    ?{...p,ll:inverse([site.x,site.z])}:p)}
  const {base,phone,quality,capture,onFailure}=opts
  const hoistMatrix=new THREE.Matrix4()
  const plan=schedule(atlas)
  const clouds=CRAFT_LOOK?cloudLight():null
  const spatial=CRAFT_LOOK&&!capture?soundField(atlas):null
  // antialias: MSAA on (Dec 17; was off, edges and shores were jagged).
  const renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:'default',preserveDrawingBuffer:capture})
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    throw Error('Intro shader: '+[gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs),gl.getProgramInfoLog(program)].join(' '))
  }
  const lost=e=>{e.preventDefault();onFailure(Error('WebGL context lost'))}
  renderer.domElement.addEventListener('webglcontextlost',lost)
  const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
  host.append(renderer.domElement,overlay)
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,1,.012,340),ortho=new THREE.OrthographicCamera()
  let lockWake,streets,streetLife
  let disposed=false,active=quality,mask,maskWide,terrain,ground,light,lens,air,town,traffic,gulls,signs,pieces=[],camAt,W,H,ratio
  const paper=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  // The compass rose's own material (Dec 17): while flat it is printed on
  // the chart in sepia ink, and takes its brass colours as it rises.
  const printed={value:1}
  const foilSun={value:new THREE.Vector3()}
  const rose=paper.clone()
  rose.onBeforeCompile=s=>{
    s.uniforms.printed=printed
    s.uniforms.foilSun=foilSun
    s.fragmentShader='uniform float printed;\n'+s.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
      vec3 sepia=mix(vec3(.075,.05,.035),vec3(.62,.56,.43),smoothstep(.02,.5,lum));
      diffuseColor.rgb=mix(diffuseColor.rgb,sepia,printed);`)
    if(CRAFT_LOOK){
      // Only the metallic inks catch light. The concentric print has a
      // brushed finish with opposing highlights on the compass rim.
      s.fragmentShader='uniform vec3 foilSun;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 pigment=vColor.rgb;
        float brass=step(.34,pigment.r)*step(.19,pigment.g)*step(pigment.b,.215);
        vec2 radial=vPaperWorld.xz-vec2(${F.frames[0].position[0]},${F.frames[0].position[2]});
        // Grazing light picks out the sunward teeth of the embossed rose.
        float rake=smoothstep(.0,.2,foilSun.y)*(1.-smoothstep(.2,.53,foilSun.y));
        float edgeLight=smoothstep(-.24,.94,dot(radial,foilSun.xz));
        totalEmissiveRadiance+=vec3(.31,.158,.032)*rake*edgeLight*(1.-printed)
          *(.68*brass+.32*pigment.r);
        radial/=max(.001,length(radial));
        vec3 halfLight=normalize(foilSun+normalize(cameraPosition-vPaperWorld));
        float sheen=pow(abs(dot(radial,normalize(halfLight.xz+vec2(.0001)))),12.);
        float glint=smoothstep(.0,.29,foilSun.y)*(1.-printed)*brass;
        float brush=dot(vPaperWorld.xz,vec2(124.,-37.));
        float leaf=1.+.13*sin(brush+sin(brush*.23))*(1.-smoothstep(.45,2.,fwidth(brush)));
        totalEmissiveRadiance+=vec3(.55,.325,.075)*glint*(.085+.915*sheen)*leaf;
      `)
    }
  }
  rose.customProgramCacheKey=()=>'intro-rose-print'
  const linear=new Float32Array(256)
  for(let i=0;i<256;i++)linear[i]=new THREE.Color().setRGB(i/255,0,0,THREE.SRGBColorSpace).r

  function clearScene(){
    lockWake?.dispose()
    streets?.dispose();streetLife?.dispose()
    for(const {mesh,eddies} of pieces){
      mesh.geometry.dispose()
      eddies?.forEach(e=>e.wake.dispose())
    }
    lens?.dispose();light?.dispose();ground?.dispose();air?.dispose();town?.dispose();traffic?.dispose();gulls?.dispose();signs?.dispose()
    scene.clear()
  }
  function resize(){
    W=Math.max(1,host.clientWidth);H=Math.max(1,host.clientHeight)
    // Pixel budget per quality (Dec 17: raised, the picture was soft on
    // large screens; was 2.52M / 1.7M / 0.875M and at most 1.5x).
    const cap=active==='high'?8300000:active==='medium'?3700000:1200000
    // Phones skip the lens pass. Use their spare pixel budget on fine geometry.
    ratio=capture?1:Math.min(window.devicePixelRatio||1,phone?1.6:active==='high'?2:1.5,Math.sqrt(cap/(W*H)))
    renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)
    overlay.width=renderer.domElement.width;overlay.height=renderer.domElement.height
    ctx.setTransform(ratio,0,0,ratio,0,0)
    lens?.resize(overlay.width,overlay.height)
  }
  function configure(level){
    if(disposed)return
    clearScene()
    active=level;host.dataset.quality=active
    const lean=active==='low'
    renderer.shadowMap.enabled=!lean
    renderer.shadowMap.type=THREE.PCFSoftShadowMap
    camAt=planCamera(lean)
    light=makeLight(scene,active);ground=makeGround(scene,atlas,active,null,mask,terrain,null,maskWide)
    if(detailMask&&!lean)ground.swap(detailMask)
    lens=lean?null:makeLens(renderer,active)
    air=cutOuts(scene,active)
    // The east end's houses, parks and moving things (Dec 18).
    const streetHeight=ground.streetSampler()
    const district=CRAFT_LOOK?makeDistricts(streetHeight,active):undefined
    town=makeTown(scene,streetHeight,active,camAt,district)
    if(CRAFT_LOOK){
      streets=makeStreets(scene,streetHeight,active,district)
      streetLife=makeStreetLife(scene,streetHeight,active,district)
    }
    traffic=makeMoving(scene,atlas,active);gulls=makeGulls(scene,active,atlas)
    // Paper name signs and the two river names (Dec 19).
    signs=makeSigns(scene,atlas,active)
    let parts=0
    pieces=paperModels(atlas,lean).map(part=>{
      const geo=new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(part.verts,3))
      geo.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(part.colors,c=>linear[c]),3))
      geo.computeVertexNormals();geo.computeBoundingSphere()
      const mesh=new THREE.Mesh(geo,part.kind==='rose'?rose:paper)
      mesh.matrixAutoUpdate=false;mesh.castShadow=!lean;mesh.receiveShadow=!lean
      // Rose layers in order: drawn flat, they would fight in the depth buffer.
      if(part.kind==='rose')mesh.renderOrder=10+parts++
      scene.add(mesh)
      // Release the source arrays now that the typed buffers own the data.
      delete part.verts
      delete part.colors
      // Use the pier list from the actual bridge builder, skipping dry land.
      const eddies=part.piers?.flatMap(offset=>{
        const yaw=part.yaw||0
        const x=part.center[0]+offset*Math.cos(yaw),z=part.center[2]-offset*Math.sin(yaw)
        if(atlas.heightAt(x,z)>.001)return []
        return [{x,z,yaw,wake:wakeSheet(scene,'pier')}]
      })
      return {mesh,part,eddies}
    })
  
    if(CRAFT_LOOK)lockWake=wakeSheet(scene,'lock')
    clouds?.apply(scene)
    resize()
  }
  function loadTex(url,color){
    return new Promise((resolve,reject)=>{
      new THREE.TextureLoader().load(url,tex=>{
        if(disposed){tex.dispose();resolve(null);return}
        if(color)tex.colorSpace=THREE.SRGBColorSpace
        else {tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter}
        tex.anisotropy=color?Math.min(16,renderer.capabilities.getMaxAnisotropy()):1
        resolve(tex)
      },undefined,()=>reject(Error('Could not load '+url)))
    })
  }
  let large=null,detailMask
  function upgrade(){
    if(active==='low'||!atlas.big||renderer.capabilities.maxTextureSize<5600)return Promise.resolve(false)
    // The 5600-wide shore field (no chart picture any more, Dec 17).
    if(!large)large=loadTex(base+atlas.big,false).then(tex=>{
      if(!tex)return false
      renderer.initTexture(tex)
      ground.swap(tex);detailMask=tex
      host.dataset.texture='5600'
      return true
    }).catch(err=>{console.warn(err);return false})
    return large
  }
  const ready=Promise.all([loadTex(base+atlas.mask,false).then(tex=>mask=tex),loadTex(base+atlas.maskWide,false).then(tex=>maskWide=tex)]).then(()=>{
    if(disposed)return
    host.dataset.texture='2800'
    terrain=makeTerrain(maskWide.image,atlas)
    atlas.heightAt=terrain.heightAt
    configure(active)
  })
  function cameraView(t){
    const view=camAt(t,W/H)
    // Keep the camera clear of the (higher) relief: at least 300 m above
    // the ground under it (Dec 17).
    if(atlas.heightAt){
      const g=atlas.heightAt(view.eye[0],view.eye[2])*(1-ramp(...F.flatten,t))*ramp(5,8,t)
      if(view.eye[1]<g+.3)view.eye[1]=g+.3
    }
    view.focus=focusDistance(t,view,atlas)
    if(CRAFT_LOOK&&t>5&&t<29){
      // A closer focus narrows the field by at most 0.55 percent.
      const weight=ramp(5,7,t)*(1-ramp(27,29,t))
      view.f*=1+.0055*weight*(1-ramp(.45,3.4,view.focus))
      view.fov=2*Math.atan(.5/view.f)
    }
    return view
  }
  function draw(t,lang='en'){
    if(disposed||!ground)return
    if(host.clientWidth!==W||host.clientHeight!==H)resize()
    const view=cameraView(t)
    const [x,y,z]=view.eye,[dx,dy,dz]=view.forward
    const cam=view.ortho?ortho:camera
    if(view.ortho){
      const {width,height}=view.end
      Object.assign(cam,{left:-width*.5,right:width*.5,top:height*.5,bottom:-height*.5,far:360})
    }else{camera.aspect=W/H;camera.fov=view.fov*180/Math.PI}
    cam.near=Math.max(.008,y*.052);cam.position.set(x,y,z);cam.up.fromArray(view.up)
    cam.lookAt(x+dx,y+dy,z+dz);cam.updateProjectionMatrix()
    const focus=view.focus,sun=light.set(t,view,focus)
    foilSun.value.copy(sun)
    if(clouds)clouds.time.value=t
    ground.draw(t,sun);air.draw(t,view);town.draw(t)
    streets?.draw(t);streetLife?.draw(t)
    traffic.draw(t,view);gulls.draw(t,view);signs.draw(t,view,lang)
    // Printed while flat; the layers draw in order, ignoring depth, until it
    // has some height.
    printed.value=Math.max(1-ramp(-3.3,-1.5,t),ramp(3.5,4.5,t))
    rose.depthTest=!(t<-2.6||t>4.2)
    for(const {part,mesh,eddies} of pieces){
      const m=pose(part,t)
      if(eddies){
        const [begin,duration]=F.landmarks[part.kind]
        const flow=ramp(begin+.57*duration,begin+duration,t)*(1-ramp(F.leave[part.kind]-.2,F.leave[part.kind]+.06,t))
        eddies.forEach(({x,z,yaw,wake},i)=>wake.draw(t+i*.43,x,z,yaw+Math.PI,.31,.23,.018,flow*.86))
      }
      if(lockWake&&part.ship){
        const strength=ramp(F.ship[0],F.ship[0]+.24,t)*(1-ramp(F.ship[1]-.18,F.ship[1],t))
        lockWake.draw(t,m?.[12]??0,m?.[14]??0,part.yaw,.108*site.scale,.24*site.scale,.277*site.scale,m?strength:0,(m?.[13]??0)+.007*site.scale)
      }
      mesh.visible=!!m
      if(m){
        mesh.matrix.fromArray(m)
        if(part.hoist){
          // Move the spreader and both suspension cables in crane-local space.
          const {travel,lift:pickup}=craneMotion(t)
          const release=part.hoist==='cargo'?0:.056*ramp(19.06,19.36,t)
          const lift=pickup+release
          const local=hoistMatrix.makeTranslation(0,part.hoist==='cable'?0:lift,-.25*travel)
          if(part.hoist==='cable'){
            local.elements[5]=1-lift/.105
            local.elements[13]=.2*(1-local.elements[5])
          }
          mesh.matrix.multiply(local)
        }
        mesh.matrixWorldNeedsUpdate=true
      }
    }
    if(lens&&t<F.duration){
      // Sample the same rail a short shutter interval earlier. This also
      // works for seeks, and never reuses a stale frame after a replay.
      const before=CRAFT_LOOK&&t>4&&t<30?cameraView(t-paceAt(t)/90):null
      lens.draw(scene,cam,t,view,focus,sun,focusBand(t,view,atlas),before)
    }
    else renderer.render(scene,cam)
    ctx.clearRect(0,0,W,H)
    if(!lens)drawMorning(ctx,view,t,W,H)
    if(CRAFT_LOOK&&active!=='low')dust(ctx,t,W,H,view,sun)
    drawInk(ctx,view,atlas,plan,t,W,H,active==='low',lang)
    if(spatial&&t>1.3&&t<=F.cues.river){
      const hush=ramp(1.3,2.21,t)*(1-ramp(2.7,4.04,t))
      return {pan:0,water:0,breeze:1-.68*hush}
    }
    if(spatial&&t>F.cues.river&&t<F.cues.away)return spatial(view)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    clearScene();paper.dispose();rose.dispose();mask?.dispose();detailMask?.dispose();maskWide?.dispose();terrain?.dispose()
    renderer.dispose();renderer.domElement.remove();overlay.remove()
  }
  return {ready,draw,plan,configure,upgrade,dispose,get quality(){return active}}
}
