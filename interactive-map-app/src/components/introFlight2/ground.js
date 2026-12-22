import * as THREE from 'three'
import { ramp,frame,xy,km } from './channels.js'
import { wideFrame } from './terrain.js'
import { morningZ,morningY } from './lighting.js'
import { FLIGHT as F, CRAFT_LOOK } from './flightConfig.js'

// Signed distance to the shore, in map units (land > 0): the detailed chart
// field inside the chart, the wide one beyond it, blended at the chart's
// edge (Dec 17). Chart field: 16 code units per map unit; wide: 8.
const shoreFn=`
  float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
  // Paper noise: octaves finer than a pixel fade out instead of shimmering.
  float fbm(vec2 p,float px){float s=0.,a=.5,f=1.;
    for(int i=0;i<6;i++){s+=a*(vn(p*f)-.5)*(1.-smoothstep(.25,.6,px*f));f*=2.03;a*=.55;p+=vec2(3.1,1.7);}
    return s;}
  float sdAt(vec2 xz){
    vec2 uc=(xz-frame.xy)/frame.zw+.5; vec2 pc=vec2(uc.x,1.-uc.y); vec2 lc=min(pc,1.-pc);
    float ec=smoothstep(0.,.012,min(lc.x,lc.y));
    vec2 uw=(xz-wideFrame.xy)/wideFrame.zw+.5; vec2 pw=vec2(uw.x,1.-uw.y); vec2 lw=min(pw,1.-pw);
    // Continue the saturated land distance across the texture boundary.
    // A jump here makes fwidth(sd) draw a false shoreline on tall screens.
    float sw=min(lw.x,lw.y)>0.?(texture2D(wetWide,pw).r*255.-128.)/8.:127./8.;
    float sc=(texture2D(wet,pc).r*255.-128.)/16.;
    return mix(sw,sc,ec);
  }
`
// Emboss the inked shore without moving the coastline.
const impressions=`
  float living=smoothstep(1.,4.,clockTime)*(1.-smoothstep(29.,36.,clockTime));
  float bevel=(1.-smoothstep(.018,.16,abs(sd)))*fine;
  vec2 sideLight=normalize(vec2(-.82,.57));
  float ridge=dot(normalize(gr+vec2(.00001)),sideLight);
  base*=1.+living*(.19*ridge*bevel*sign(sd)-.08*inkI*islA);
`
// The two existing sheets have the same relief and a 14 m vertical gap.
// For each exposed lower-sheet pixel, trace its sight line up to the land
// sheet. The zero crossing of the signed shoreline gives the cut height.
// This follows the active 2800/5600 mask without tessellating the islands.
const cutFace=`
    float ply=smoothstep(3.4,5.6,clockTime)*(1.-smoothstep(27.45,29.1,clockTime));
    vec2 shift=(cameraPosition.xz-chartXZ)*elevation/max(.025,cameraPosition.y-vRelief);
    // Limit the trace at the horizon, where the layers merge into one pixel.
    shift*=min(1.,.09/max(1e-4,length(shift)));
    float upper=sdAt(chartXZ+shift);
    float footprint=max(fwd,fwidth(upper));
    float span=max(.001,sd-upper);
    float cut=clamp(sd/span,0.,1.);
    float blur=clamp(.55*footprint/span,.022,.48);
    float visible=landA*(1.-smoothstep(-aw,aw,upper))*smoothstep(.4,1.6,span/footprint);
    // Kraft backing, a pale fibre core and a thin layer of cream stock.
    vec3 core=mix(vec3(.29,.18,.10),vec3(.77,.575,.34),smoothstep(.23-blur,.23+blur,cut));
    float seam=1.-smoothstep(.025,.065+blur,abs(cut-.68));
    core*=1.-.32*seam*(1.-smoothstep(.06,.32,blur));
    core=mix(core,vec3(.99,.88,.64),smoothstep(.73-blur,.73+blur,cut));
    // Abrasion belongs to the cut stock only. Preserve the surveyed coast.
    float nick=vn(chartXZ*81.+vec2(2.,13.));
    float fray=smoothstep(.56,.85,nick)*fine;
    core*=.90+.12*ridge+.075*mott+.11*fray;
    core=mix(core,vec3(.81,.65,.45),.28*fray*seam);
    base=mix(base,core,ply*visible*onChart);
    // A short, feathered contact shadow on the water side of the same edge.
    float occlusion=(1.-smoothstep(0.,.31+aw,-sd))*(1.-landA);
    base*=1.-vec3(.38,.31,.24)*occlusion*ply*onChart*fine;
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
  if(hole>.5&&elevation>0.&&abs(chartXZ.x)<69.6&&abs(chartXZ.y)<49.6)discard;
  // Smooth shores: signed distance fields, so the shore is a smooth curve at
  // any zoom, with an anti-aliased edge one pixel wide (fwidth).
  float sd=sdAt(chartXZ);
  float aw=max(fwidth(sd)*.7,.01);
  float landA=smoothstep(-aw,aw,sd);
  float water=(1.-landA)*insideW;
  // The main map's style, drawn from vector data (Dec 17): grey-beige
  // warm mainland stock, cream islands outlined
  // in ink, mottled teal water, and paper blotches and grain over all of it.
  // Nothing is a picture, so close views stay sharp.
  float fwd=max(fwidth(sd),1e-4);
  float px=max(fwidth(chartXZ.x),fwidth(chartXZ.y));
  float si=mix(-9.,(texture2D(wet,paperUV).g*255.-128.)/16.,onChart);
  float fwi=max(fwidth(si),1e-4);
  float islA=smoothstep(-fwi*.7,fwi*.7,si)*landA;
  vec3 mainland=vec3(.70,.68,.62),cream=vec3(.92,.875,.76);
  float mott=fbm(chartXZ*1.7+3.,px);
  vec3 waterCol=mix(vec3(.33,.47,.53),vec3(.41,.535,.565),smoothstep(0.,3.5,-sd));
  waterCol*=1.+.32*mott;
  vec3 base=mix(waterCol,mix(mainland,cream,islA),landA);
  // Shore gradient for the edge of the cut paper.
  vec2 e=vec2(.04,0.);
  vec2 gr=vec2(sdAt(chartXZ+e.xy)-sdAt(chartXZ-e.xy),sdAt(chartXZ+e.yx)-sdAt(chartXZ-e.yx));
  float fine=1.-smoothstep(.01,.03,px);
  // Ink: a strong outline round the islands, a fainter one on the mainland.
  float iw=max(.07,fwi*.65);
  float inkI=(1.-smoothstep(iw-fwi*.5,iw+fwi*.5,abs(si-.03)))*max(.8,min(1.,.07/iw*1.4));
  float sw=max(.05,fwd*.65);
  float inkS=(1.-smoothstep(sw-fwd*.5,sw+fwd*.5,abs(sd-.03)))*max(.6,min(1.,.05/sw*1.4));
  base=mix(base,vec3(.24,.2,.165),max(inkI*.92,inkS*.45));
  // Paper: big soft blotches, then fibre and grain close up.
  base*=1.+.07*fbm(chartXZ*.3+7.,px)+.06*fbm(chartXZ*4.+1.,px);
  // Cut the island stock across the grain of the base sheet.
  vec2 grainDir=mix(vec2(.96,.28),mix(vec2(.76,-.65),vec2(.26,.966),islA),landA);
  vec2 sheet=vec2(dot(chartXZ,grainDir),dot(chartXZ,vec2(-grainDir.y,grainDir.x)));
  float fib=sin(sheet.x*190.+sin(sheet.y*23.)*3.)*sin(sheet.y*61.+sheet.x*7.);
  base*=1.+.012*fib*(1.-smoothstep(.004,.03,px));
  ${CRAFT_LOOK?impressions:''}
  float landAlpha=landA;
  if(level>.5&&landAlpha<.004)discard;
  vec2 p=chartXZ;
  if(level<.5){
    ${CRAFT_LOOK?`
    // Let short, broken crests follow the signed coastline. Lose the
    // detail at grazing angles before it can resolve as a contour line.
    if(water>0.&&sd> -1.85&&clockTime>4.2&&clockTime<29.){
      float shoreLife=smoothstep(4.2,6.,clockTime)*(1.-smoothstep(27.5,29.,clockTime));
      float fringe=smoothstep(.13,.4,-sd)*(1.-smoothstep(.55,1.85,-sd));
      float fleck=vn(chartXZ*7.+vec2(.16,-.08)*clockTime);
      float crest=.5+.5*cos(8.4*sd-2.35*clockTime+3.2*fleck);
      float lace=smoothstep(.64,.99,crest)*smoothstep(.38,.76,fleck);
      float clarity=(1.-smoothstep(.065,.23,fwd))*fine;
      base+=vec3(.21,.204,.16)*lace*shoreLife*fringe*clarity*water;
    }`:''}
    // The reflection follows the same bearing as the projected sun.
    // Sample grain in chart space so it stays on the river as we bank.
    if(clockTime>4.1&&clockTime<9.8&&water>.0){
      vec3 ray=normalize(vec3(chartXZ.x-cameraPosition.x,vRelief-cameraPosition.y,chartXZ.y-cameraPosition.z));
      vec3 sun=normalize(vec3(1.,${morningY},${morningZ}));
      float offAxis=ray.x*sun.z-ray.z*sun.x+.018*mott;
      float vertical=max(0.,-ray.y-sun.y);
      float falloff=exp(-vertical*vertical*5.6);
      vec2 swells=vec2(dot(chartXZ,sun.xz)*19.,dot(chartXZ,vec2(-sun.z,sun.x))*3.7);
      float grain=vn(swells);
      float scatter=mix(.5+.85*grain,.93,smoothstep(.015,.09,px));
      ${CRAFT_LOOK?`
      // Small flecks of gold move across the sun path as facets turn.
      float wave=vn(swells*1.45+vec2(clockTime*1.6,-clockTime*.28));
      scatter+=.85*smoothstep(.55,.91,wave)*smoothstep(.36,.76,grain)*(1.-smoothstep(.009,.028,px));`:''}
      float path=(.43*exp(-55.*offAxis*offAxis)+.57*exp(-490.*offAxis*offAxis))*falloff;
      float sunrise=smoothstep(4.1,5.25,clockTime)*(1.-smoothstep(7.1,9.8,clockTime));
      totalEmissiveRadiance+=vec3(.39,.205,.064)*path*scatter*sunrise*water*max(0.,dot(ray.xz,sun.xz));
    }
    ${CRAFT_LOOK?cutFace:`
    // The paper's cut edge, as a thin shadow on the water. Capped: at grazing
    // views it grew into wide dark bands (Dec 17).
    vec2 shift=(cameraPosition.xz-chartXZ)*elevation/max(.02,cameraPosition.y);
    shift*=min(1.,.03/max(1e-4,length(shift)));
    float sds=sdAt(chartXZ+shift*.5);
    float aws=max(fwidth(sds)*.7,.01);
    float side=smoothstep(-aws,aws,sds);

    base*=1.-.32*side*(1.-landA)*fx*insideW;
    `}
  }
  float fronts=sin(p.x*.48+p.y*.48-clockTime*.131+sin(p.y*.79))+.74*cos(p.y*.72-p.x*.23-clockTime*.178+cos(p.x*.88));
  // Drifting cloud shadows: softer, and gone before the camera climbs, where
  // they read as diagonal stripes from high up (Dec 17; was .092, until 18-29 s).
  ${CRAFT_LOOK?'':'base*=1.-.05*smoothstep(.28,1.49,fronts)*fx*(1.-smoothstep(12.,17.,clockTime));'}
  float tooth=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  base*=1.+fx*.035*(tooth-.5);
  base*=1.-${CRAFT_LOOK?'vec3(.76,1.03,1.32)*':''}contact*texture2D(contactMap,paperUV).r*inside;
  float fold=length(p-rose)-roll;
  base=mix(base,vec3(.36,.302,.224),smoothstep(-.06,.19,fold));
  base+=vec3(.19,.157,.09)*exp(-abs(fold)*11.);
  // (No contour lines: the relief shows by its light and shade alone, Dec 17.)

  // A break in the clouds, oriented with the compass shadows.
  ${CRAFT_LOOK?`
  if(clockTime<4.5 && openingSun.y>0.){
    float rake=smoothstep(0.,.2,openingSun.y)*(1.-smoothstep(.2,.53,openingSun.y))
              *(1.-smoothstep(2.95,4.5,clockTime));
    vec2 field=(chartXZ-rose)/max(2.,cameraPosition.y);
    float facing=dot(field,openingSun.xz);
    float breakLight=smoothstep(-.37,.55,facing+.065*mott);
    base*=mix(vec3(1.),mix(vec3(.72,.81,.92),vec3(1.24,1.12,.98),breakLight),rake);
    totalEmissiveRadiance+=vec3(.155,.078,.014)*rake*breakLight;
  }`:''}
  diffuseColor.rgb=base;
  if(level>.5)diffuseColor.a=landAlpha;
`
function sheet(level,uniforms,hole=0){
  const mat=new THREE.MeshLambertMaterial({color:0xffffff,depthFunc:THREE.LessDepth})
  // Anti-aliased shore edge of the raised land (needs MSAA, stage.js).
  if(level>.5)mat.alphaToCoverage=true
  mat.customProgramCacheKey=()=> 'intro-chart-v10-'+level+'-'+hole
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{level:{value:level},hole:{value:hole}})
    // Relief (terrain.js): the height field lifts the sheet, and its slope
    // gives the normals, so the low sun shades the land.
    s.vertexShader=`varying vec2 chartXZ;varying float vRelief;uniform float roll;uniform vec2 rose;
      uniform sampler2D terrainMap;uniform float tScale,relief,tShade;uniform vec2 texel;uniform vec4 frame,wideFrame;
      uniform float roseFlat;
      // Keep the relief fixed to the same grid used by house foundations.
      // Only the printed contour gets the higher resolution texture.
      uniform sampler2D heightMask,wetWide;
      #define wet heightMask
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
      uniform vec3 openingSun;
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
// Read only the part of the shore field under the town. The land shader
// tapers the terrain at the bank before the grid interpolates its height.
function streetSampler(roll,terrain,image,bounds){
  const {width,height,widthSegments:n,heightSegments:m}=roll.parameters
  const dx=width/n,dz=height/m
  const px=x=>((x-bounds.x)/bounds.width+.5)*image.width-.5
  const pz=z=>((z-bounds.z)/bounds.height+.5)*image.height-.5
  const canvas=document.createElement('canvas')
  const left=Math.floor(px(-3)),top=Math.floor(pz(-21))
  canvas.width=Math.ceil(px(15))-left+2
  canvas.height=Math.ceil(pz(4))-top+2
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,-left,-top)
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data
  const cache=new Map()
  function shore(x,z){
    const a=px(x)-left,b=pz(z)-top,s=Math.floor(a),t=Math.floor(b)
    if(s<0||t<0||s+1>=canvas.width||t+1>=canvas.height)return NaN
    const u=a-s,v=b-t
    const sample=(x,y)=>data[(x+y*canvas.width)*4]
    return (sample(s,t)*(1-u)+sample(s+1,t)*u)*(1-v)
      +(sample(s,t+1)*(1-u)+sample(s+1,t+1)*u)*v
  }
  function vertex(i,j){
    const key=j*(n+1)+i
    if(cache.has(key))return cache.get(key)
    const x=i*dx-width/2,z=j*dz-height/2
    const sdf=shore(x,z)
    const h=terrain.heightAt(x,z)*(Number.isFinite(sdf)?ramp(128,208,sdf):1)
    cache.set(key,h)
    return h
  }
  // PlaneGeometry splits each cell from SW to NE.
  const sampleHeight=(x,z)=>{
    const a=(x+width/2)/dx,b=(z+height/2)/dz
    const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j
    const east=vertex(i+1,j),south=vertex(i,j+1)
    return .014+(u+v<=1?east*u+south*v+vertex(i,j)*(1-u-v)
      :east*(1-v)+south*(1-u)+vertex(i+1,j+1)*(u+v-1))
  }
  // Signed distance uses 16 levels per chart unit. Street margins are in km.
  sampleHeight.isLand=(x,z,margin=0)=>shore(x,z)>128+16*km*margin
  return sampleHeight
}

export function makeGround(scene,atlas,quality,chart,mask,terrain,wide,maskWide){
  const low=quality==='low',b=frame(14/9),wf=wideFrame(),[x,,z]=F.frames[0].position
  const stamps=contactMap(atlas)
  const U={chart:{value:chart},heightMask:{value:mask},wet:{value:mask},contactMap:{value:stamps},
    frame:{value:new THREE.Vector4(b.x,b.z,b.width,b.height)},
    wideFrame:{value:new THREE.Vector4(wf.x,wf.z,wf.width,wf.height)},chartWide:{value:wide},wetWide:{value:maskWide},rose:{value:new THREE.Vector2(x,z)},
    openingSun:{value:new THREE.Vector3()},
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
    streetSampler:()=>streetSampler(roll,terrain,mask.image,b),
    swap(tex){U.wet.value=tex},
    draw(t,sun){
      U.openingSun.value.copy(sun)
      U.clockTime.value=t;U.fx.value=1-ramp(...F.fxOut,t)
      // The map lies open throughout (Dec 17; it was rolled round the rose
      // and unrolled from 2.4 to 8 s).
      U.roll.value=999
      U.contact.value=.23*ramp(7.5,10,t)*(1-ramp(...F.contactOut,t))
      U.elevation.value=.014*(1-ramp(...F.flatten,t))
      U.relief.value=(1-ramp(...F.flatten,t))*(1-.5*(1-ramp(-F.prelude*.55,0,t)))
      U.roseFlat.value=1-ramp(5,8,t)
      layers[1].position.y=U.elevation.value
      layers[1].visible=U.elevation.value>.00002
      // With the relief flat the two tessellations project identically.
      // Use one continuous sheet to avoid a subpixel seam on tall screens.
      layers[0].visible=U.elevation.value>0
      under.position.y=layers[0].visible?-.004:0
      under.visible=t>=8
      if(t>=8)U.roll.value=999
    },
    dispose(){stamps.dispose();layers.forEach(m=>m.material.dispose());under.material.dispose();flat.dispose();roll.dispose()}
  }
}
