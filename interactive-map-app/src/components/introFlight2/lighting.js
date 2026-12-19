import * as THREE from 'three'
import { ramp, mix, clamp, xy } from './channels.js'
import { FLIGHT as F } from './flightConfig.js'

export function focusDistance(t,view,atlas){
  let y=view.eye[1],focus=mix(y-.12,Math.max(2.8,y*3.5),ramp(2.75,4.81,t))
  for(const p of atlas.places){
    const [begin,dt]=F.landmarks[p.kind],a=begin+.78*dt
    const k=ramp(a-.68,a+.06,t)*(1-ramp(a+1,a+1.72,t))
    if(!k)continue
    const [px,pz]=xy(p.ll)
    const d=view.project(px,.127,pz)[2]
    if(d>.14)focus=mix(focus,d,k)
  }
  return Math.max(.21,focus)
}

export function makeLens(renderer,quality){
  const high=quality==='high'
  // Multisampled, so edges stay smooth through the lens pass (Dec 17).
  const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,samples:high?4:2})
  target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType)
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const U={source:{value:target.texture},depths:{value:target.depthTexture},
    lens:{value:new THREE.Vector4()},pixel:{value:new THREE.Vector2()},sunUV:{value:new THREE.Vector3()},
    daylight:{value:0},amount:{value:1},seconds:{value:0}}
  const material=new THREE.ShaderMaterial({
    uniforms:U,depthTest:false,depthWrite:false,defines:{TAPS:high?10:5,SHAFTS:high?1:0},
    vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 tc;
    uniform sampler2D source,depths;
    uniform vec4 lens;
    uniform vec3 sunUV;
    uniform vec2 pixel;
    uniform float seconds,daylight,amount;
    float linearDepth(vec2 q){
      float z=texture2D(depths,q).r;
      return lens.x*lens.y/max(.00001,lens.y-z*(lens.y-lens.x));
    }
    float slots(vec2 p){
      float k=p.x*14.+seconds*.26;
      return smoothstep(-.34,.47,sin(k)+.5*sin(k*2.7+p.y*7.)+.34*cos(k*5.7+p.y*9.));
    }
    void main(){
      vec3 rgb=texture2D(source,tc).rgb;
      float d=linearDepth(tc);
      float radius=lens.w*min(1.,abs(1.-lens.z/max(d,.01)));
      if(radius>.28){
        float sum=1.;
        for(int i=0;i<TAPS;i++){
          float n=float(i)+.5;
          vec2 off=vec2(cos(n*2.39996),sin(n*2.39996))*sqrt(n/float(TAPS));
          vec2 p=tc+off*pixel*radius;
          float w=1.-.7*step(.2*lens.z,abs(d-linearDepth(p)));
          rgb+=w*texture2D(source,p).rgb;sum+=w;
        }
        rgb/=sum;
      }
      float ratio=pixel.y/pixel.x;
      vec2 toSun=sunUV.xy-tc;
      float r=length(toSun*vec2(ratio,1.));
      float disc=(.58*exp(-r*85.)+.25*exp(-r*6.2))*sunUV.z;
      vec3 rays=vec3(0.);
      #if SHAFTS == 1
      if(sunUV.z>.001){
        float light=0.,fade=1.;
        for(int i=0;i<12;i++){
          float s=(float(i)+.5)/12.;
          vec2 p=tc+toSun*s*.87;
          float gap=slots(p*vec2(1.,.24));
          light+=gap*fade*smoothstep(2.,14.,linearDepth(clamp(p,0.,1.)));
          fade*=.91;
        }
        rays=vec3(1.,.68,.32)*sunUV.z*light*.025*(1.-smoothstep(.1,1.28,r))*smoothstep(.1,3.,d);
      }
      #endif
      float Y=dot(rgb,vec3(.2126,.7152,.0722));
      vec3 warm=rgb*mix(vec3(.89,1.005,1.045),vec3(1.075,1.012,.918),smoothstep(.1,.79,Y));
      vec3 grade=mix(rgb*vec3(.62,.78,1.07),warm,daylight);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      vec2 q=tc*2.-1.;
      float vignette=1.-.25*smoothstep(.26,1.97,dot(q,q));
      vec3 printTone=(grade+vec3(1.,.66,.30)*disc+rays)*vignette+.018*noise;
      gl_FragColor=vec4(mix(rgb,printTone,amount),1.);
      #include <colorspace_fragment>
    }`
  })
  const geo=new THREE.PlaneGeometry(2,2),quad=new THREE.Mesh(geo,material)
  quad.frustumCulled=false;scene.add(quad)
  return {
    resize(w,h){target.setSize(w,h);U.pixel.value.set(1/w,1/h)},
    draw(world,cam,t,view,focus,sun){
      renderer.setRenderTarget(target);renderer.render(world,cam);renderer.setRenderTarget(null)
      const aperture=1-ramp(...F.aperture,t)
      // Less depth-of-field blur (Dec 17, sharper picture); was 4.3 / 2.5.
      U.lens.value.set(cam.near,cam.far,focus,aperture*(high?1.:.7))
      // Daylight throughout (Dec 17): the opening is the day-lit map (was a
      // blue night before dawn, ramp(1.7,5.8,t)).
      U.daylight.value=1;U.amount.value=1-ramp(...F.fxOut,t);U.seconds.value=t
      const [x,y,z]=view.eye,[a,b,d]=view.project(x+sun.x,y+sun.y,z+sun.z)
      const beam=ramp(3.75,4.82,t)*(1-ramp(6.35,9.2,t))
      U.sunUV.value.set(d>.01?a:0,d>.01?1-b:0,d>.01?beam:0)
      renderer.render(scene,camera)
    },
    dispose(){target.dispose();geo.dispose();material.dispose()}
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
  const endWhite=new THREE.Color(0xffffff)
  scene.background=dawn.clone();scene.fog=new THREE.Fog(dawn,5,43)
  const dir=new THREE.Vector3()
  return {
    set(t,view,focus){
      const [x,y,z]=view.eye,[u,,v]=view.forward
      // Opening map (t<0): a high, even light like the end, so it reads as a
      // map; it lowers to the morning sun as the camera dives (Dec 17).
      const morning=1,noon=Math.max(ramp(...F.noon,t),1-ramp(-F.prelude*.55,0,t)),plain=ramp(...F.fxOut,t)
      const near=1.6+2*y+focus*.98
      scene.background.copy(dawn).lerp(dusk,morning).lerp(day,noon)
      scene.fog.color.copy(scene.background)
      scene.fog.near=near+300*plain;scene.fog.far=near+10+5.8*y+300*plain
      const reach=Math.min(12,focus),span=Math.max(t<4?1.75:1.57,Math.min(45,y*2.6))
      const cell=2*span/N,a=Math.round((x+u*reach)/cell)*cell,b=Math.round((z+v*reach)/cell)*cell
      // The sun comes round the compass at dawn, so the rose's shadows sweep
      // across it like a sundial's (Dec 17); it settles in the old direction.
      const turn=ramp(.5,4.2,t),swing=-2.7*(1-turn*turn*(3-2*turn)),cw=Math.cos(swing),sw=Math.sin(swing)
      // ...and climbs while it does, so the fin's shadow falls across the face
      // (a flat face gets almost no light from a sun on the horizon).
      const climb=.5*ramp(.6,3,t)*(1-ramp(3.7,5.6,t))
      dir.set(cw+.34*sw,mix(.119,.38,ramp(4.5,10,t))+climb+.62*noon,sw-.34*cw).normalize()
      key.target.position.set(a,0,b)
      key.position.copy(key.target.position).addScaledVector(dir,65)
      key.color.copy(sunBlue).lerp(sunGold,morning).lerp(sunWhite,noon)
      key.intensity=(1.13+2.12*morning-1.47*noon)*(1-plain)
      sky.intensity=mix(1.6+.17*noon,Math.PI,plain)
      sky.color.set(0xc4d7e9).lerp(endWhite,plain)
      sky.groundColor.set(0xe5bc91).lerp(endWhite,plain)
      rim.position.set(a-u*20,4,b-v*20)
      rim.target.position.copy(key.target.position)
      rim.intensity=(1-plain)*morning*(.24+.47*clamp(u*dir.x+v*dir.z))
      // More normal bias since the ground has relief (Dec 17): stripes of
      // self-shadow showed on the slopes from high up. Was min(.012, span/N*.75).
      key.shadow.normalBias=Math.min(.06,span/N*2.2)
      Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:150})
      key.shadow.camera.updateProjectionMatrix()
      return dir
    },dispose(){key.shadow.dispose()}
  }
}
