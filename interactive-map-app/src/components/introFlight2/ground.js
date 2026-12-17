import * as THREE from 'three'
import { ramp,frame,xy } from './channels.js'
import { wideFrame } from './terrain.js'
import { FLIGHT as F } from './flightConfig.js'

// Signed distance to the shore, in map units (land > 0): the detailed chart
// field inside the chart, the wide one beyond it, blended at the chart's
// edge (Dec 17). Chart field: 16 code units per map unit; wide: 8.
const shoreFn=`
  float sdAt(vec2 xz){
    vec2 uc=(xz-frame.xy)/frame.zw+.5; vec2 pc=vec2(uc.x,1.-uc.y); vec2 lc=min(pc,1.-pc);
    float ec=smoothstep(0.,.012,min(lc.x,lc.y));
    vec2 uw=(xz-wideFrame.xy)/wideFrame.zw+.5; vec2 pw=vec2(uw.x,1.-uw.y); vec2 lw=min(pw,1.-pw);
    float sw=min(lw.x,lw.y)>0.?(texture2D(wetWide,pw).r*255.-128.)/8.:99.;
    float sc=(texture2D(wet,pc).r*255.-128.)/16.;
    return mix(sw,sc,ec);
  }
`
const surface=`
  vec2 uvChart=(chartXZ-frame.xy)/frame.zw+0.5;
  vec2 paperUV=vec2(uvChart.x,1.0-uvChart.y);
  vec2 lip=min(paperUV,1.0-paperUV);
  float inside=step(0.,min(lip.x,lip.y));
  // Beyond the chart: the wide map, so far views are not blank (Dec 17).
  vec2 uvW=(chartXZ-wideFrame.xy)/wideFrame.zw+0.5;
  vec2 wideUV=vec2(uvW.x,1.0-uvW.y);
  vec2 lipW=min(wideUV,1.0-wideUV);
  float insideW=step(0.,min(lipW.x,lipW.y));
  float onChart=smoothstep(0.,.012,min(lip.x,lip.y));
  if(hole>.5&&abs(chartXZ.x)<69.6&&abs(chartXZ.y)<49.6)discard;
  // Smooth shores: signed distance fields, so the shore is a smooth curve at
  // any zoom, with an anti-aliased edge one pixel wide (fwidth).
  float sd=sdAt(chartXZ);
  float aw=max(fwidth(sd)*.7,.01);
  float landA=smoothstep(-aw,aw,sd);
  float water=(1.-landA)*insideW;
  // No pictures (Dec 17): the whole chart is drawn here from the shore's
  // distance field, so it stays sharp at any distance. Land is paper, water
  // a wash that deepens offshore, with an ink shoreline and engraved water
  // lines that follow the coast (each at least a pixel wide, and fading out
  // where they would get finer than the screen can show).
  float fwd=max(fwidth(sd),1e-4);
  vec3 landInk=vec3(.80,.775,.70);
  vec3 wash=mix(vec3(.575,.655,.655),vec3(.43,.535,.555),smoothstep(.3,9.,-sd));
  vec3 base=mix(wash,landInk,landA);
  float lines=0.;
  for(int i=1;i<=4;i++){
    float fi=float(i),at=1.1*fi+.18*fi*fi;
    float w=max(.07,fwd*.6);
    float l=1.-smoothstep(w-fwd*.5,w+fwd*.5,abs(-sd-at));
    lines+=l*(.07/w)*(1.15-.22*fi);
  }
  lines*=1.-smoothstep(.25,.9,fwd);
  base=mix(base,vec3(.33,.42,.45),clamp(lines,0.,1.)*.55*(1.-landA));
  float shoreW=max(.09,fwd*.65);
  float shore=1.-smoothstep(shoreW-fwd*.5,shoreW+fwd*.5,abs(sd-.04));
  base=mix(base,vec3(.26,.22,.18),shore*min(1.,.09/shoreW*1.4)*.9);
  // Paper grain in world space, so close views have fibre, not blur.
  vec2 g=chartXZ*vec2(31.,37.);
  float grain=fract(sin(dot(floor(g),vec2(12.9898,78.233)))*43758.5453);
  float grainFade=1.-smoothstep(.02,.06,fwidth(g.x)*.03);
  float fib=sin(chartXZ.x*190.+sin(chartXZ.y*23.)*3.)*sin(chartXZ.y*61.+chartXZ.x*7.);
  base*=1.+(.028*(grain-.5)+.02*fib)*(1.-smoothstep(.004,.03,fwidth(chartXZ.x)));
  float landAlpha=landA;
  if(level>.5&&landAlpha<.004)discard;
  vec2 p=chartXZ;
  if(level<.5){
    // The paper's cut edge, as a thin shadow on the water. Capped: at grazing
    // views it grew into wide dark bands (Dec 17).
    vec2 shift=(cameraPosition.xz-chartXZ)*elevation/max(.02,cameraPosition.y);
    shift*=min(1.,.03/max(1e-4,length(shift)));
    float sds=sdAt(chartXZ+shift*.5);
    float aws=max(fwidth(sds)*.7,.01);
    float side=smoothstep(-aws,aws,sds);
    float phase=p.y*92.0+sin(p.x*7.+p.y)*2.2+clockTime*.83;
    float fine=1.-smoothstep(.014,.083,fwidth(p.y));
    float shine=pow(max(0.,sin(phase)),8.)*pow(max(0.,cos(p.x*14.8+sin(p.y*11.)+clockTime*.81)),6.);
    vec3 viewDir=normalize(vec3(p.x,0.,p.y)-cameraPosition);
    float alignment=pow(max(0.,dot(viewDir,normalize(vec3(1.,-.19,-.34)))),8.);
    base+=vec3(1.,.82,.51)*shine*(.026+.62*alignment)*water*fine*fx;
    base*=1.-.32*side*(1.-landA)*fx*insideW;
  }
  float fronts=sin(p.x*.48+p.y*.48-clockTime*.131+sin(p.y*.79))+.74*cos(p.y*.72-p.x*.23-clockTime*.178+cos(p.x*.88));
  // Drifting cloud shadows: softer, and gone before the camera climbs, where
  // they read as diagonal stripes from high up (Dec 17; was .092, until 18-29 s).
  base*=1.-.05*smoothstep(.28,1.49,fronts)*fx*(1.-smoothstep(12.,17.,clockTime));
  float line=sin(p.y*252.+sin(p.x*29.1)*2.5+sin(p.x*63.));
  float tooth=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  base*=1.+fx*(.035*(tooth-.5)+.014*line*(1.-smoothstep(.002,.018,fwidth(p.y))));
  base*=1.-contact*texture2D(contactMap,paperUV).r*inside;
  float fold=length(p-rose)-roll;
  base=mix(base,vec3(.36,.302,.224),smoothstep(-.06,.19,fold));
  base+=vec3(.19,.157,.09)*exp(-abs(fold)*11.);
  // (No contour lines: the relief shows by its light and shade alone, Dec 17.)
  diffuseColor.rgb=base;
  if(level>.5)diffuseColor.a=landAlpha;
`
function sheet(level,uniforms,hole=0){
  const mat=new THREE.MeshLambertMaterial({color:0xffffff,depthFunc:THREE.LessDepth})
  // Anti-aliased shore edge of the raised land (needs MSAA, stage.js).
  if(level>.5)mat.alphaToCoverage=true
  mat.customProgramCacheKey=()=> 'intro-chart-v7-'+level+'-'+hole
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{level:{value:level},hole:{value:hole}})
    // Relief (terrain.js): the height field lifts the sheet, and its slope
    // gives the normals, so the low sun shades the land.
    s.vertexShader=`varying vec2 chartXZ;varying float vRelief;uniform float roll;uniform vec2 rose;
      uniform sampler2D terrainMap;uniform float tScale,relief,tShade;uniform vec2 texel;uniform vec4 frame,wideFrame;
      uniform float roseFlat;
      uniform sampler2D wet,wetWide;
      // Height meets the water exactly on the vector shore (the coarse height
      // grid alone left steps along the coast, Dec 17).
`+shoreFn+`
      // Flat under the compass rose at the start (it stood buried in the relief).
      float terrainH(vec2 xz){vec2 u=(xz-wideFrame.xy)/wideFrame.zw+0.5;float k=1.-roseFlat*(1.-smoothstep(1.4,3.,length(xz-rose)));return texture2D(terrainMap,vec2(u.x,1.0-u.y)).r*tScale*relief*k*smoothstep(0.,5.,sdAt(xz));}
    `+s.vertexShader.replace('#include <beginnormal_vertex>',
      `vec2 eps=texel*wideFrame.zw;
       float hx=terrainH(position.xz+vec2(eps.x,0.))-terrainH(position.xz-vec2(eps.x,0.));
       float hz=terrainH(position.xz+vec2(0.,eps.y))-terrainH(position.xz-vec2(0.,eps.y));
       vec3 objectNormal=normalize(vec3(-hx*tShade/(2.*eps.x),1.,-hz*tShade/(2.*eps.y)));`)
      .replace('#include <begin_vertex>',
      '#include <begin_vertex>\n chartXZ=position.xz;float fd=length(position.xz-rose)-roll; transformed.y+=.27*exp(-abs(fd)*4.1)+terrainH(position.xz);vRelief=terrainH(position.xz);')
    s.fragmentShader=`
      varying vec2 chartXZ;
      varying float vRelief;
      uniform sampler2D wet,chart,contactMap,wetWide,chartWide;
      uniform vec2 rose;
      uniform vec4 frame,wideFrame;
      uniform float elevation,clockTime,level,roll,fx,contact,hole;
    `+shoreFn+s.fragmentShader.replace('#include <map_fragment>',surface)
  }
  return mat
}


function contactMap(atlas){
  const c=document.createElement('canvas');c.width=2048;c.height=1316
  const ctx=c.getContext('2d'),bounds=frame(14/9)
  ctx.fillStyle='black';ctx.fillRect(0,0,c.width,c.height)
  const stamp=(x,z,r)=>{
    const a=((x-bounds.x)/bounds.width+.5)*c.width,b=((z-bounds.z)/bounds.height+.5)*c.height
    const R=r*c.width/bounds.width,g=ctx.createRadialGradient(a,b,0,a,b,R)
    g.addColorStop(0,'white');g.addColorStop(.73,'rgba(255,255,255,.53)');g.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=g;ctx.fillRect(a-R,b-R,2*R,2*R)
  }
  for(const p of atlas.places)stamp(...xy(p.ll),p.kind==='biosphere'?.19:.48)
  // (No stamps under the hills: they are relief now, not paper models.)
  return new THREE.CanvasTexture(c)
}
export function makeGround(scene,atlas,quality,chart,mask,terrain,wide,maskWide){
  const low=quality==='low',b=frame(14/9),wf=wideFrame(),[x,,z]=F.frames[0].position
  const stamps=contactMap(atlas)
  const U={chart:{value:chart},wet:{value:mask},contactMap:{value:stamps},
    frame:{value:new THREE.Vector4(b.x,b.z,b.width,b.height)},
    wideFrame:{value:new THREE.Vector4(wf.x,wf.z,wf.width,wf.height)},chartWide:{value:wide},wetWide:{value:maskWide},rose:{value:new THREE.Vector2(x,z)},
    elevation:{value:.014},clockTime:{value:0},roll:{value:1},fx:{value:1},contact:{value:0},
    terrainMap:{value:terrain.texture},tScale:{value:terrain.scale},relief:{value:1},roseFlat:{value:1},tShade:{value:terrain.shade},texel:{value:new THREE.Vector2(...terrain.texel)}}
  // The far paper, in a grid so the relief continues beyond the fine sheet
  // (which it does not draw over: hole). Was one flat quad.
  const flat=new THREE.PlaneGeometry(500,500,low?160:320,low?160:320).rotateX(-Math.PI/2)
  // Finer on high quality, for the relief (was 430 x 303 everywhere but low).
  const roll=new THREE.PlaneGeometry(140,100,low?210:quality==='high'?620:430,low?150:quality==='high'?443:303).rotateX(-Math.PI/2)
  const layers=[0,1].map(i=>{
    const mesh=new THREE.Mesh(roll,sheet(i,U))
    mesh.receiveShadow=!low;mesh.renderOrder=i?0:1;scene.add(mesh)
    return mesh
  })
  // The far paper beyond the relief sheet, once the chart has unrolled
  // (was: the sheet itself switched to this flat plane at 8 s).
  const under=new THREE.Mesh(flat,sheet(0,U,1))
  under.position.y=-.004;under.receiveShadow=!low;under.visible=false;scene.add(under)
  return {
    swap(tex){U.wet.value=tex},
    draw(t){
      U.clockTime.value=t;U.fx.value=1-ramp(37,40,t)
      U.roll.value=1.33+104*Math.pow(ramp(2.43,7.95,t),2.25)
      U.contact.value=.23*ramp(7.5,10,t)*(1-ramp(31.5,36.6,t))
      U.elevation.value=.014*(1-ramp(...F.flatten,t))
      U.relief.value=1-ramp(...F.flatten,t)
      U.roseFlat.value=1-ramp(5,8,t)
      layers[1].position.y=U.elevation.value
      layers[1].visible=U.elevation.value>.00002
      under.visible=t>=8
      if(t>=8)U.roll.value=999
    },
    dispose(){stamps.dispose();layers.forEach(m=>m.material.dispose());under.material.dispose();flat.dispose();roll.dispose()}
  }
}
