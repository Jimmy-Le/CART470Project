import * as THREE from 'three'
import { FLIGHT as F } from './flightConfig.js'
import { ramp } from './channels.js'
import { paperModels } from './paper.js'
import { planCamera,pose,schedule } from './sequence.js'
import { drawInk } from './hud.js'
import { focusDistance,makeLens,makeLight } from './lighting.js'
import { cutOuts } from './air.js'
import { makeGround } from './ground.js'
import { makeTerrain } from './terrain.js'

export function pickQuality(samples,phone){
  if(phone)return 'low'
  const times=samples.filter(v=>v>0&&v<350).sort((a,b)=>a-b)
  if(!times.length)return 'medium'
  const p=times[Math.floor(times.length*.72)]
  return p<=F.budget.high?'high':p<=F.budget.medium?'medium':'low'
}

export function makeStage(host,atlas,opts){
  const {base,phone,quality,capture,onFailure}=opts
  const plan=schedule(atlas)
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
  let disposed=false,active=quality,chart,mask,wide,maskWide,terrain,ground,light,lens,air,pieces=[],camAt,W,H,ratio
  const paper=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
  const linear=new Float32Array(256)
  for(let i=0;i<256;i++)linear[i]=new THREE.Color().setRGB(i/255,0,0,THREE.SRGBColorSpace).r

  function clearScene(){
    pieces.forEach(o=>o.mesh.geometry.dispose())
    lens?.dispose();light?.dispose();ground?.dispose();air?.dispose()
    scene.clear()
  }
  function resize(){
    W=Math.max(1,host.clientWidth);H=Math.max(1,host.clientHeight)
    // Pixel budget per quality (Dec 17: raised, the picture was soft on
    // large screens; was 2.52M / 1.7M / 0.875M and at most 1.5x).
    const cap=active==='high'?8300000:active==='medium'?3700000:1200000
    ratio=capture?1:Math.min(window.devicePixelRatio||1,phone?1.25:active==='high'?2:1.5,Math.sqrt(cap/(W*H)))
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
    light=makeLight(scene,active);ground=makeGround(scene,atlas,active,chart,mask,terrain,wide,maskWide)
    lens=lean?null:makeLens(renderer,active)
    air=cutOuts(scene,active)
    pieces=paperModels(atlas,lean).map(part=>{
      const geo=new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(part.verts,3))
      geo.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(part.colors,c=>linear[c]),3))
      geo.computeVertexNormals();geo.computeBoundingSphere()
      const mesh=new THREE.Mesh(geo,paper)
      mesh.matrixAutoUpdate=false;mesh.castShadow=!lean;mesh.receiveShadow=!lean
      scene.add(mesh)
      const {verts,colors,...moving}=part;return {mesh,part:moving}
    })
  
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
  let large=null
  function upgrade(){
    if(active!=='high'||!atlas.big||renderer.capabilities.maxTextureSize<5600)return Promise.resolve(false)
    if(!large)large=loadTex(base+atlas.big,true).then(tex=>{
      if(!tex)return false
      renderer.initTexture(tex)
      ground.swap(tex);chart.dispose();chart=tex
      host.dataset.texture='5600'
      return true
    }).catch(err=>{console.warn(err);return false})
    return large
  }
  const ready=Promise.all([loadTex(base+atlas.small,true).then(tex=>chart=tex),loadTex(base+atlas.mask,false).then(tex=>mask=tex),
    loadTex(base+atlas.wide,true).then(tex=>wide=tex),loadTex(base+atlas.maskWide,false).then(tex=>maskWide=tex)]).then(()=>{
    if(disposed)return
    host.dataset.texture='2800'
    terrain=makeTerrain(maskWide.image,atlas)
    atlas.heightAt=terrain.heightAt
    configure(active)
  })
  function draw(t,lang='en'){
    if(disposed||!ground)return
    if(host.clientWidth!==W||host.clientHeight!==H)resize()
    const view=camAt(t,W/H)
    // Keep the camera clear of the (higher) relief: at least 300 m above
    // the ground under it (Dec 17).
    if(atlas.heightAt){
      const g=atlas.heightAt(view.eye[0],view.eye[2])*(1-ramp(...F.flatten,t))*ramp(5,8,t)
      if(view.eye[1]<g+.3)view.eye[1]=g+.3
    }
    const [x,y,z]=view.eye,[dx,dy,dz]=view.forward
    const cam=view.ortho?ortho:camera
    if(view.ortho){
      const {width,height}=view.end
      Object.assign(cam,{left:-width*.5,right:width*.5,top:height*.5,bottom:-height*.5,far:360})
    }else{camera.aspect=W/H;camera.fov=view.fov*180/Math.PI}
    cam.near=Math.max(.008,y*.052);cam.position.set(x,y,z);cam.up.fromArray(view.up)
    cam.lookAt(x+dx,y+dy,z+dz);cam.updateProjectionMatrix()
    const focus=focusDistance(t,view,atlas),sun=light.set(t,view,focus)
    ground.draw(t);air.draw(t)
    for(const {part,mesh} of pieces){
      const m=pose(part,t)
      mesh.visible=!!m
      if(m){mesh.matrix.fromArray(m);mesh.matrixWorldNeedsUpdate=true}
    }
    if(lens&&t<40)lens.draw(scene,cam,t,view,focus,sun)
    else renderer.render(scene,cam)
    ctx.clearRect(0,0,W,H)
    drawInk(ctx,view,atlas,plan,t,W,H,active==='low',lang)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    clearScene();paper.dispose();chart?.dispose();mask?.dispose();wide?.dispose();maskWide?.dispose();terrain?.dispose()
    renderer.dispose();renderer.domElement.remove();overlay.remove()
  }
  return {ready,draw,plan,configure,upgrade,dispose,get quality(){return active}}
}
