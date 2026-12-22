import * as THREE from 'three'
import { FLIGHT as F } from './flightConfig.js'
import {ramp,xy} from './channels.js'

// Project the same drifting field onto the chart, letters and folded models.
// Wrap each Lambert material only once, including across quality changes.
export function cloudLight(){
  const time={value:0},seen=new WeakSet()
  function wrap(mat){
    if(!mat?.isMeshLambertMaterial||seen.has(mat))return
    seen.add(mat)
    const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-cloud'
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.uniforms.cloudTime=time
      shader.fragmentShader='uniform float cloudTime;\n'+shader.fragmentShader.replace(
        '#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        // The first gap in the cloud travels from the east rim to the hub.
        if(cloudTime>2.82&&cloudTime<4.55){
          vec2 local=vPaperWorld.xz-vec2(${F.frames[0].position[0]},${F.frames[0].position[2]});
          float sweep=dot(local,vec2(1.,-.19))-mix(1.52,-1.7,smoothstep(2.82,4.55,cloudTime));
          float stripe=1.-smoothstep(.04,.86,abs(sweep+.15*paperNoise(vec3(local,3.))));
          float gate=smoothstep(2.82,3.25,cloudTime)*(1.-smoothstep(3.94,4.55,cloudTime));
          reflectedLight.indirectDiffuse*=1.+vec3(.65,.31,.06)*stripe*gate;
          totalEmissiveRadiance+=vec3(.13,.067,.012)*stripe*gate*diffuseColor.rgb;
        }
        // Wind in map space. Keep the diffuse skylight in the shaded areas.
        float cloudWeight=smoothstep(4.,6.,cloudTime)*(1.-smoothstep(${F.clouds[0].toFixed(2)},${F.clouds[1].toFixed(2)},cloudTime));
        if(cloudWeight>.001){
          vec2 skyP=(vPaperWorld.xz-vec2(.205,-.09)*cloudTime)*vec2(.64,.91);
          float shade=paperNoise(vec3(skyP,8.2))+.25*paperNoise(vec3(skyP*2.7,2.1));
          float cover=smoothstep(.49,.86,shade);
          float sunBreak=1.-smoothstep(.27,.49,shade);
          reflectedLight.directDiffuse*=1.+cloudWeight*(
            vec3(.13,.095,.045)*sunBreak-vec3(.46,.39,.29)*cover);
        }`)
    }
  }
  return {time,apply(scene){scene.traverse(o=>{
    if(Array.isArray(o.material))o.material.forEach(wrap)
    else wrap(o.material)
  })}}
}

// Downstream is local +Z, from the stern or from the edge of a pier.
export function wakeSheet(scene,kind='boat'){
  const pier=kind==='pier',lock=kind==='lock'
  const geo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5)
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},amount:{value:1}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float time,amount;
      void main(){
        float t=1.-st.y,x=abs(st.x-.5);
        float phase=24.*t-time*3.2;
        ${pier?`
        // The stream splits around the foot, then curls back into its lee.
        float bend=.124+.17*sin(t*3.7)+.037*t*sin(phase);
        float u=x-bend;
        float curl=length(vec2((x-.152)*1.35,t-.52))-.082-.029*sin(phase+st.x);
        float wash=.32*(1.-smoothstep(.009,.02+fwidth(curl),abs(curl)))
                  *smoothstep(.32,.55,t+.07*sin(phase+st.x*9.));
        `:`
        float u=x-mix(${lock?'.27':'.105'},.46,t)+.009*sin(phase);
        // Churn astern broadens, breaks up and dies away before the crests.
        float wash=.31*(1.-smoothstep(.02,.095+.09*t,x))*(1.-smoothstep(.06,.61,t))
                   *(.54+.46*cos(phase*1.7+sin(st.x*40.)));
        `}
        float w=max(.009,fwidth(u));
        float edge=1.-smoothstep(.006,.006+w,abs(u));
        float ripple=1.-smoothstep(.003,.003+w,abs(u+.046+.009*sin(phase*.73)));
        float broken=.68+.32*sin(phase*1.45+st.x*7.);
        float fade=smoothstep(0.,.05,t)*(1.-smoothstep(.29,1.,t));
        fade*=1.-smoothstep(.42,.5,x);
        float foam=broken*(.71*edge+.34*ripple)+wash;
        gl_FragColor=vec4(.94,.9,.78,amount*fade*min(1.,foam));
      }`
  })
  const mesh=new THREE.Mesh(geo,mat)
  scene.add(mesh)
  return {draw(t,x,z,yaw,width,length,stern,strength,height=.002){
    mesh.visible=strength>.001
    if(!mesh.visible)return
    mesh.position.set(x+stern*Math.sin(yaw),height,z+stern*Math.cos(yaw))
    mesh.rotation.y=yaw
    mesh.scale.set(width,1,length)
    mat.uniforms.time.value=t
    mat.uniforms.amount.value=strength
  },dispose(){geo.dispose();mat.dispose()}}
}

// A sparse layer of backlit fibre. Use flight time for reproducible stills.
export function dust(ctx,t,w,h,view,sun){
  const light=Math.max(0,view.forward[0]*sun.x+view.forward[2]*sun.z)
  const strength=ramp(2,5,t)*(1-ramp(26,29,t))*(.18+.58*light)
  if(!strength)return
  ctx.save()
  ctx.fillStyle='#ffefd1'
  for(let i=1;i<=48;i++){
    const depth=.5+.5*Math.sin(i*31.1),speed=.006+.008*depth
    const x=i*.618+t*speed-view.eye[0]*speed+.014*Math.sin(i+t*.7)
    const y=i*.413-t*speed+view.eye[2]*speed+.018*Math.cos(i*.7+t*.5)
    ctx.globalAlpha=strength*(.45+.4*Math.cos(i+t*1.3))
    ctx.beginPath()
    ctx.ellipse((x-Math.floor(x))*w,(y-Math.floor(y))*h,.6+depth*1.3,.58,i+t*.4,0,Math.PI*2)
    ctx.fill()
  }
  ctx.restore()
}

export function soundField(atlas){
  const sites=atlas.places.map(p=>[p.kind,...xy(p.ll)])
  return view=>{
    let near=0,pan=0,river=0
    for(const [kind,x,z] of sites){
      const dx=x-view.eye[0],dz=z-view.eye[2]
      const dist=Math.hypot(dx,dz,view.eye[1])
      const weight=1-ramp(.35,2.8,dist)
      if(weight<=near)continue
      near=weight
      pan=(dx*view.right[0]+dz*view.right[2])/Math.max(.1,dist)
      river=['lock','port','centrale'].includes(kind)?1:.45
    }
    return {pan:pan*near*.62,water:river*near}
  }
}
