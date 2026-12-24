import * as THREE from 'three'
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { ramp, mix, clamp, xy, solarTurn } from './channels.js'
import { FLIGHT as F, PAPER_LOOK, CRAFT_LOOK } from './flightConfig.js'
import { NAMES } from './signs.js'
import { craneMotion } from './sequence.js'

// A stylised low seasonal arc. Rotate the orbital plane so its rising
// limb meets the river bearing exactly when we leave the compass.
export const morningZ=-.19,morningY=.035
const tilt=32*Math.PI/180
const dawnPhase=Math.asin(morningY/(Math.hypot(1,morningZ,morningY)*Math.sin(tilt)))
const bearing=Math.atan(morningZ)-Math.atan2(Math.cos(tilt)*Math.sin(dawnPhase),Math.cos(dawnPhase))
const solarPhase=t=>solarTurn(t)*.875+dawnPhase
const altitude=t=>Math.sin(tilt)*Math.sin(solarPhase(t))
function daylight(t){
  if(!CRAFT_LOOK||t>=4.5)return 1
  const twilight=ramp(-.51,.46,altitude(t))
  const floor=.62-.29*ramp(-2*Math.PI,-Math.PI,solarPhase(t))
  return mix(mix(floor,1,twilight),1,ramp(2.85,4.5,t))
}

// Hold the sun on the river bearing as the camera banks away.
function morningProjection(view,t){
  if(t<=3.6||view.ortho)return [0,0,0]
  const [x,y,z]=view.eye
  const [u,v,d]=view.project(x+1,y+morningY,z+morningZ)
  const beam=.83*ramp(3.6,4.42,t)*ramp(.15,.65,d)
  return [u,v,beam]
}

// The low preset skips the lens pass. Project the same sun onto its canvas.
export function drawMorning(ctx,view,t,W,H){
  const [u,v,beam]=morningProjection(view,t)
  if(!beam)return
  const a=u*W,b=v*H,r=.43*H
  const glow=ctx.createRadialGradient(a,b,0,a,b,r)
  glow.addColorStop(0,'#fff9d2')
  glow.addColorStop(.04,'#fff9d2')
  glow.addColorStop(.055,'rgba(255,213,131,.5)')
  glow.addColorStop(1,'rgba(255,195,104,0)')
  ctx.save()
  ctx.globalAlpha=beam
  ctx.fillStyle=glow
  ctx.fillRect(a-r,b-r,2*r,2*r)
  ctx.restore()
}

// Pull between the two distinct depth planes while both are in shot.
const bridgePull=t=>ramp(14.48,15.22,t)
export function focusDistance(t,view,atlas){
  let y=view.eye[1],focus=mix(y-.12,Math.max(2.8,y*3.5),ramp(2.75,4.81,t))
  for(const p of atlas.places){
    const [begin,dt]=F.landmarks[p.kind],a=begin+.78*dt
    const k=CRAFT_LOOK?ramp(a-.92,a+.12,t)*(1-ramp(a+1.18,a+2.08,t))
      :ramp(a-.68,a+.06,t)*(1-ramp(a+1,a+1.72,t))
    if(!k)continue
    const [px,pz]=xy(p.ll)
    // The crane is on the quay, offset from the port's map pin.
    const quay=CRAFT_LOOK&&p.kind==='port'
    let d=view.project(px,.127,pz)[2]
    if(quay){
      const {travel,lift}=craneMotion(t)
      const arm=.4+.25*(1-travel),yaw=1.1
      d=view.project(px+arm*Math.sin(yaw)+.18*Math.cos(yaw),.061+lift,
        pz+arm*Math.cos(yaw)-.18*Math.sin(yaw))[2]
    }
    let weight=k
    if(CRAFT_LOOK&&p.kind==='biosphere')weight=Math.max(k,ramp(13.65,14.3,t)*(1-bridgePull(t)))
    if(CRAFT_LOOK&&p.kind==='cartier')weight=bridgePull(t)*(1-ramp(15.94,16.46,t))
    if(d>.14)focus=mix(focus,d,weight*(CRAFT_LOOK?ramp(.14,.38,d):1))
  }
  if(CRAFT_LOOK)focus=mix(focus,1.05,ramp(19.25,19.92,t)*(1-ramp(20.17,21.15,t)))
  return Math.max(.21,focus)
}

// Paper-look test: where the tilt-shift band sits (0 bottom, 1 top of the
// frame). It follows the landmark being shown, and its name next to it.
export function focusBand(t,view,atlas){
  // [centre, half-height]: covers the landmark and its standing name.
  let band=.55,half=.2
  for(const p of atlas.places){
    const [begin,dt]=F.landmarks[p.kind],a=begin+.78*dt
    let k=CRAFT_LOOK&&p.kind==='cartier'
      ?bridgePull(t)*(1-ramp(15.94,16.46,t))
      :ramp(a-1.4,a-(CRAFT_LOOK ? .15:.4),t)*(1-ramp(a+1.2,a+2,t))
    if(!k)continue
    const [px,pz]=xy(p.ll)
    const [,b,d]=view.project(px,.127,pz)
    if(d<=.14)continue
    if(CRAFT_LOOK)k*=ramp(.14,.37,d)
    const on=v=>Math.min(.95,Math.max(.05,v))
    let lo=on(1-b),hi=on(1-b+.08)
    if(CRAFT_LOOK){
      // Keep both the foot and crown sharp as the camera passes overhead.
      const height={champlain:.45,lock:.29,biosphere:.20,cartier:.39,port:.33,marcotte:.21,centrale:.09}[p.kind]
      const ground=.016+(atlas.heightAt?.(px,pz)??0)
      if(height){
        lo=Math.min(lo,on(1-view.project(px,ground,pz)[1]))
        hi=Math.max(hi,on(1-view.project(px,ground+height,pz)[1]))
      }
    }
    const n=NAMES.find(n=>n.kind===p.kind)
    if(n){
      const [,nb,nd]=view.project(n.spot[0],.17,n.spot[1])
      if(nd>.14){lo=Math.min(lo,on(1-nb-.04));hi=Math.max(hi,on(1-nb+.06))}
    }
    band=mix(band,Math.min(.85,Math.max(.3,(lo+hi)/2)),k)
    half=mix(half,Math.min(.34,Math.max(.2,(hi-lo)/2+.06)),k)
  }
  return [band,half]
}

export function makeLens(renderer,quality){
  const high=quality==='high'
  // Multisampled, so edges stay smooth through the lens pass (Dec 17).
  const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,samples:high?4:2})
  target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType)
  // MSAA covers geometry, but the depth-based paper ink is added afterwards.
  // Resolve that last edge in display space, before the separate 2D labels.
  const graded=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false})
  const aa=new THREE.ShaderMaterial({
    ...FXAAShader,uniforms:THREE.UniformsUtils.clone(FXAAShader.uniforms),
    // Preserve narrow bars and serifs while still smoothing diagonal steps.
    fragmentShader:FXAAShader.fragmentShader.replace('_SubpixelBlending = 1.0','_SubpixelBlending = 0.42'),
    depthTest:false,depthWrite:false
  })
  aa.uniforms.tDiffuse.value=graded.texture
  const finalQuad=new FullScreenQuad(aa)
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const prior=new THREE.PerspectiveCamera()
  const U={shutter:{value:0},reproject:{value:new THREE.Matrix4()},source:{value:target.texture},depths:{value:target.depthTexture},
    lens:{value:new THREE.Vector4()},pixel:{value:new THREE.Vector2()},sunUV:{value:new THREE.Vector3()},keyUV:{value:new THREE.Vector2()},
    daylight:{value:0},amount:{value:1},seconds:{value:0},tilt:{value:new THREE.Vector3()},ink:{value:0}}
  const material=new THREE.ShaderMaterial({
    uniforms:U,depthTest:false,depthWrite:false,defines:{TAPS:high?10:5,TILT_TAPS:high?18:9,CRAFT:CRAFT_LOOK?1:0,PAPER:PAPER_LOOK?1:0},
    vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 tc;
    uniform sampler2D source,depths;
    uniform vec4 lens;
    uniform float shutter;
    uniform mat4 reproject;
    uniform vec3 sunUV;
    uniform vec2 keyUV;
    uniform vec2 pixel;
    uniform float seconds,daylight,amount,ink;
    uniform vec3 tilt;
    float linearDepth(vec2 q){
      float z=texture2D(depths,q).r;
      return lens.x*lens.y/max(.00001,lens.y-z*(lens.y-lens.x));
    }

    void main(){
      vec3 rgb=texture2D(source,tc).rgb;
      float d=linearDepth(tc);
      float radius=lens.w*min(1.,abs(1.-lens.z/max(d,.01)));
      // Reproject the visible surface, not a flat image. Limit exposure
      // at depth breaks and keep the extra taps off during slow holds.
      vec2 trail=vec2(0.);
      #if CRAFT == 1
      if(shutter>0.){
        vec4 prev=reproject*vec4(tc*2.-1.,texture2D(depths,tc).r*2.-1.,1.);
        vec2 delta=(prev.xy/max(.01,prev.w)*.5+.5-tc)/pixel;
        float speed=length(delta);
        trail=delta/max(1.,speed)*min(speed,8.)*smoothstep(2.,9.,speed)*shutter;
      }
      #endif
      if(radius>.28||length(trail)>.6){
        float sum=1.;
        for(int i=0;i<TAPS;i++){
          float n=float(i)+.5;
          vec2 off=vec2(cos(n*2.39996),sin(n*2.39996))*sqrt(n/float(TAPS));
          vec2 p=tc+pixel*(off*radius+trail*(n/float(TAPS)-.5));
          float w=1.-.7*step(.2*lens.z,abs(d-linearDepth(p)));
          rgb+=w*texture2D(source,p).rgb;sum+=w;
        }
        rgb/=sum;
      }
      #if PAPER == 1
      // Tilt-shift (paper-look test): one sharp band across the middle,
      // blur growing above and below, as in a macro photo of a model.
      float band=abs(tc.y-tilt.x);
      float tiltR=tilt.z*smoothstep(tilt.y,tilt.y+.2,band);
      if(tiltR>radius+.6){
        vec3 acc=vec3(0.);float sum2=0.;
        float spin=6.2832*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
        for(int i=0;i<TILT_TAPS;i++){
          float n=float(i)+.5;
          float ang=n*2.39996+spin;
          vec2 p=tc+vec2(cos(ang),sin(ang))*sqrt(n/float(TILT_TAPS))*pixel*tiltR;
          acc+=texture2D(source,p).rgb;sum2+=1.;
        }
        rgb=mix(rgb,acc/sum2,smoothstep(radius+.6,radius+2.,tiltR));
      }
      // Cut edges: a thin dark-brown line where depth jumps (a card's
      // silhouette against what is behind it), never on folds.
      if(ink>.001){
        float dl=linearDepth(tc-vec2(pixel.x,0.)),dr=linearDepth(tc+vec2(pixel.x,0.));
        float du=linearDepth(tc+vec2(0.,pixel.y)),dd=linearDepth(tc-vec2(0.,pixel.y));
        // A single-pixel wire has background on both sides. Keep its MSAA
        // coverage instead of stamping a full ink line over the whole wire.
        vec4 dz=(vec4(dl,dr,du,dd)-d)/max(d,.01);
        vec4 border=smoothstep(vec4(.022),vec4(.06),dz);
        float nearSide=smoothstep(-.05,-.01,min(min(dz.x,dz.y),min(dz.z,dz.w)));
        float wire=max(border.x*border.y,border.z*border.w);
        float edge=max(max(border.x,border.y),max(border.z,border.w))*nearSide;
        edge*=1.-smoothstep(4.,9.,d);
        float fade=ink*(1.-.82*wire)*(1.-smoothstep(2.,6.,max(tiltR,radius)));
        // A pale lip just inside the top edge (the edge facing the light).
        #if CRAFT == 1
        vec2 litDir=normalize(keyUV-vec2(.5)+vec2(0.,.0001));
        float above=linearDepth(tc+litDir*pixel*2.2);
        #else
        float above=linearDepth(tc+vec2(0.,2.*pixel.y));
        #endif
        float lip=smoothstep(.022,.06,(above-d)/max(d,.01))*(1.-edge)*(1.-smoothstep(4.,9.,d));
        rgb=mix(rgb,min(vec3(1.),rgb*1.18+.06),lip*fade*.7);
        #if CRAFT == 1
        // Warm transmitted light is confined to the thin sun-facing lip.
        rgb+=vec3(.12,.066,.022)*lip*fade*sunUV.z;
        // Opposed samples cancel a flat slope. Only darken the recessed
        // side of a small step, never the distant chart behind a silhouette.
        if(d<4.&&fade>.01){
        vec2 stepUV=pixel*clamp(8./max(d,.1),2.,6.);
        vec4 deltaZ=d-vec4(linearDepth(tc+stepUV.xy*vec2(1.,0.)),
          linearDepth(tc-stepUV.xy*vec2(1.,0.)),linearDepth(tc+stepUV.xy*vec2(0.,1.)),
          linearDepth(tc-stepUV.xy*vec2(0.,1.)));
        vec4 cavity=smoothstep(vec4(.0015),vec4(.007),deltaZ)
          *(1.-smoothstep(vec4(.022),vec4(.065),abs(deltaZ)));
        vec2 recess=smoothstep(vec2(.001),vec2(.008),deltaZ.xz+deltaZ.yw);
        float occlusion=dot(recess,cavity.xz+cavity.yw);
        rgb*=1.-min(.22,.105*occlusion)*fade*(1.-smoothstep(2.5,4.,d));
        }
        #endif
        rgb=mix(rgb,vec3(.29,.2,.14),edge*fade*.85);
      }
      #endif
      #if CRAFT == 1
      // Aerial perspective only beyond the subject. Clear on the map pullback.
      float air=smoothstep(4.2,6.5,seconds)*(1.-smoothstep(27.85,30.,seconds));
      float farLayer=smoothstep(1.18,4.5,d/max(1.,lens.z));
      float cityAir=smoothstep(15.7,17.,seconds)*(1.-smoothstep(26.4,28.,seconds));
      rgb=mix(rgb,vec3(.76,.685,.555),(.225+.095*cityAir)*air*farLayer);
      #endif
      float ratio=pixel.y/pixel.x;
      vec2 toSun=sunUV.xy-tc;
      float r=length(toSun*vec2(ratio,1.));
      float transmission=smoothstep(1.,8.,d);
      float disc=(.67*(1.-smoothstep(.015,.022,r))*transmission
        +.34*exp(-r*24.)+.21*exp(-r*5.8))*sunUV.z;

      float Y=dot(rgb,vec3(.2126,.7152,.0722));
      vec3 warm=rgb*mix(vec3(.89,1.005,1.045),vec3(1.075,1.012,.918),smoothstep(.1,.79,Y));
      vec3 grade=mix(rgb*vec3(.71,.84,1.055),warm,daylight);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      vec2 q=tc*2.-1.;
      float vignette=1.-(.25+.045*sunUV.z)*smoothstep(.26,1.97,dot(q,q));
      vec3 printTone=(grade+vec3(1.,.78,.42)*disc)*vignette+.018*noise;
      gl_FragColor=vec4(mix(rgb,printTone,amount),1.);
      gl_FragColor=sRGBTransferOETF(gl_FragColor);
    }`
  })
  const geo=new THREE.PlaneGeometry(2,2),quad=new THREE.Mesh(geo,material)
  quad.frustumCulled=false;scene.add(quad)
  return {
    resize(w,h){
      target.setSize(w,h);graded.setSize(w,h)
      U.pixel.value.set(1/w,1/h)
      aa.uniforms.resolution.value.copy(U.pixel.value)
    },
    draw(world,cam,t,view,focus,sun,band=[.55,.2],before=null){
      renderer.setRenderTarget(target);renderer.render(world,cam)
      U.shutter.value=before?ramp(4,5,t)*(1-ramp(28.5,30,t)):0
      if(before){
        prior.fov=before.fov*180/Math.PI
        prior.aspect=before.aspect;prior.near=cam.near;prior.far=cam.far
        prior.updateProjectionMatrix()
        prior.position.fromArray(before.eye)
        prior.up.fromArray(before.up)
        prior.lookAt(...before.eye.map((v,i)=>v+before.forward[i]))
        prior.updateMatrixWorld()
        U.reproject.value.copy(prior.projectionMatrix).multiply(prior.matrixWorldInverse)
          .multiply(cam.matrixWorld).multiply(cam.projectionMatrixInverse)
      }
      const aperture=1-ramp(...F.aperture,t)
      const rack=ramp(13.68,14.42,t)*(1-ramp(15.54,16.24,t))
      const scale=Math.min(1,1/(1080*U.pixel.value.y))
      U.lens.value.set(cam.near,cam.far,focus,aperture*(high?1.:.7)*(CRAFT_LOOK?1+scale*(3.3+5.7*rack)*ramp(5,8,t)*(1-ramp(28,31,t)):1))
      U.daylight.value=daylight(t);U.amount.value=1-ramp(...F.fxOut,t);U.seconds.value=t
      if(PAPER_LOOK){
        // On while low over the water, off before the climb to the map.
        const on=ramp(4.6,6.2,t)*(1-ramp(28.4,30.4,t))
        const px=18*U.pixel.value.y**-1/1080
        const streets=ramp(16,16.7,t)*(1-ramp(27.6,28.4,t))
        U.tilt.value.set(band[0],band[1]+.075*streets,px*on*(1-.48*streets))
        U.ink.value=ramp(4.2,5.4,t)*(1-ramp(29,31,t))
      }
      const [x,y,z]=view.eye,[a,b,d]=view.project(x+sun.x,y+sun.y,z+sun.z)
      U.keyUV.value.set(d>.01?a:0,d>.01?1-b:0)
      const [u,v,beam]=morningProjection(view,t)
      U.sunUV.value.set(beam?u:0,beam?1-v:0,beam)
      renderer.setRenderTarget(graded)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      finalQuad.render(renderer)
    },
    dispose(){
      target.dispose();geo.dispose();material.dispose()
      graded.dispose();aa.dispose();finalQuad.dispose()
    }
  }
}

export function makeLight(scene,quality){
  const high=quality==='high',low=quality==='low'
  const key=new THREE.DirectionalLight(),sky=new THREE.HemisphereLight(0xc9d9e6,0xe9be8e,1.63)
  const rim=new THREE.DirectionalLight(0xffd59f,.5)
  scene.add(key,sky,key.target,rim,rim.target)
  // Bigger shadow maps (Dec 17): the shadows on the ground showed stair steps.
  // Was 1536 / 768.
  const N=high?4096:2048
  key.castShadow=!low;key.shadow.mapSize.set(N,N);key.shadow.bias=-.0004
  key.shadow.radius=high?2.6:1.45
  const dawn=new THREE.Color(0x909fb4),dusk=new THREE.Color(0xe0c6a1),day=new THREE.Color(0xc9c3b2)
  const sunBlue=new THREE.Color(0xb6caed),sunGold=new THREE.Color(0xffc27b),sunWhite=new THREE.Color(0xfff1db)
  const nightSky=new THREE.Color(0x879dc3),nightFloor=new THREE.Color(0x605a75)
  const endWhite=new THREE.Color(0xffffff)
  const amber=new THREE.Color(0xffab72),peach=new THREE.Color(0xffd29f)
  const honey=new THREE.Color(0xffb545),ochre=new THREE.Color(0xe7a958)
  const dawnSky=new THREE.Color(0xd1e1ee),eveningSky=new THREE.Color(0xffda91)
  scene.background=dawn.clone();scene.fog=new THREE.Fog(dawn,5,43)
  const dir=new THREE.Vector3(),paperDir=new THREE.Vector3()
  const paperKey=new THREE.Color(0xffe6c4),paperSky=new THREE.Color(0xe7c9a6),paperFloor=new THREE.Color(0xc9925e)
  return {
    set(t,view,focus){
      const [x,y,z]=view.eye,[u,,v]=view.forward
      // Opening map (t<0): a high, even light like the end, so it reads as a
      // map; it lowers to the morning sun as the camera dives (Dec 17).
      const morning=daylight(t),plain=ramp(...(CRAFT_LOOK?F.pageLight:F.fxOut),t)
      const crossing=CRAFT_LOOK&&t<3
      const height=crossing?altitude(t):morningY
      const noon=Math.max(ramp(...F.noon,t),crossing?ramp(.05,.57,height):0)
      const sunUp=CRAFT_LOOK?mix(ramp(0,.31,height),1,ramp(3,4.48,t)):1
      // Solar elevation alone cannot tell a rising sun from a setting one.
      // Warmth peaks just above the horizon and lingers after direct light stops.
      const horizon=CRAFT_LOOK?ramp(-.39,.085,height)*(1-ramp(.085,.53,height))
        *(1-ramp(4.6,7.4,t)):0
      const sunset=horizon*(1-ramp(-.4,.4,Math.cos(solarPhase(t))))
      const sunrise=horizon-sunset
      const near=1.6+2*y+focus*.98
      scene.background.copy(dawn).lerp(dusk,morning).lerp(day,noon)
        .lerp(peach,.52*sunrise).lerp(ochre,.69*sunset)
      scene.fog.color.copy(scene.background)
      const veil=CRAFT_LOOK?ramp(3.2,4.25,t)*(1-ramp(4.25,5.7,t)):0
      scene.fog.near=near+300*plain;scene.fog.far=near+(10+5.8*y)*(1-.39*veil)+300*plain
      const reach=Math.min(12,focus),span=Math.max(t<4?1.75:1.57,Math.min(45,y*2.6))
      const cell=2*span/N,a=Math.round((x+u*reach)/cell)*cell,b=Math.round((z+v*reach)/cell)*cell
      if(crossing){
        const phase=solarPhase(t)
        dir.set(Math.cos(phase),height,Math.cos(tilt)*Math.sin(phase))
          .applyAxisAngle(THREE.Object3D.DEFAULT_UP,-bearing)
      }else{
        dir.set(1,mix(morningY,.38,ramp(5.6,10,t))+.62*noon,morningZ).normalize()
      }
      // Paper look (test): one low key 55 deg off the camera axis and ~50 deg
      // up, a little toward the camera, so shadows fall sideways and behind
      // where the lens sees them; shadows tinted warm amber by the fill.
      const pw=PAPER_LOOK?ramp(6.2,8.2,t)*(CRAFT_LOOK?1-ramp(28.1,33.6,t):1-ramp(27.7,29.9,t)):0
      if(pw>0){
        const h=Math.hypot(u,v)||1,bx=-u/h,bz=-v/h,c=Math.cos(.96),q=Math.sin(.96)
        const side=paperDir.set((bx*c-bz*q)*.64,.77,(bx*q+bz*c)*.64).normalize()
        dir.lerp(side,pw).normalize()
      }
      // Sweep the actual lattice shadow across the paper during the dome hold.
      const dome=CRAFT_LOOK?ramp(13.06,13.95,t)*(1-ramp(14.04,15.59,t)):0
      if(dome){
        dir.applyAxisAngle(THREE.Object3D.DEFAULT_UP,1.12*dome)
        dir.y*=1-.39*dome
        dir.normalize()
      }
      key.shadow.intensity=mix(.32,1,Math.max(noon,ramp(6.2,8.1,t),.84*ramp(-3,-1.8,t)*(1-ramp(1.2,3.3,t))))
      key.shadow.intensity*=1-plain
      key.shadow.radius=(high?2.6:1.45)*(1-.62*dome)
      key.target.position.set(a,0,b)
      key.position.copy(key.target.position).addScaledVector(dir,65)
      key.color.copy(sunBlue).lerp(sunGold,morning).lerp(sunWhite,noon)
        .lerp(amber,.41*sunrise).lerp(honey,.91*sunset)
      const descent=CRAFT_LOOK?1-ramp(3,4.5,t):0
      key.intensity=sunUp*(1.13+2.12*morning-1.47*noon+descent*(.48*sunset-.31*noon))*(1-plain)
      sky.intensity=mix(1.6+.17*noon-descent*(.19*noon+.12*horizon),Math.PI,plain)
      sky.color.set(0xc4d7e9).lerp(nightSky,1-morning).lerp(endWhite,plain)
      sky.groundColor.set(0xe5bc91).lerp(nightFloor,1-morning).lerp(endWhite,plain)
      sky.color.lerp(dawnSky,.42*sunrise).lerp(eveningSky,.67*sunset)
      sky.groundColor.lerp(peach,.43*sunrise).lerp(ochre,.72*sunset)
      if(pw>0){
        key.color.lerp(paperKey,pw);key.intensity=mix(key.intensity,CRAFT_LOOK?2.03:1.85,pw)
        sky.intensity=mix(sky.intensity,CRAFT_LOOK ? .88:1.0,pw)
        sky.color.lerp(paperSky,pw);sky.groundColor.lerp(paperFloor,pw)
      }
      rim.position.set(a-u*20,4,b-v*20)
      rim.target.position.copy(key.target.position)
      rim.intensity=sunUp*(1-plain)*morning*(.24+.47*clamp(u*dir.x+v*dir.z))
      // More normal bias since the ground has relief (Dec 17): stripes of
      // self-shadow showed on the slopes from high up. Was min(.012, span/N*.75).
      key.shadow.normalBias=Math.min(.06,span/N*2.2)
      Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:150})
      key.shadow.camera.updateProjectionMatrix()
      return dir
    },dispose(){key.shadow.dispose()}
  }
}
