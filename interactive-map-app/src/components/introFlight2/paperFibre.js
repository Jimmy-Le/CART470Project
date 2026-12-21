import * as THREE from 'three'
import { CRAFT_LOOK, PAPER_LOOK } from './flightConfig.js'

// Paper look (test, Dec 19): every lit model gets the quiet fibre of
// cardstock, fixed to the model in world space (so it doesn't swim like a
// filter over the frame), and a little ink density at the base of each
// face. Patches three's shared shader chunks once, before any material
// compiles; nothing changes unless /intro?look=paper.
let done=false
export function installPaperFibre(){
  if(!PAPER_LOOK||done)return
  done=true
  const C=THREE.ShaderChunk
  C.common=C.common+'\nvarying vec3 vPaperWorld;\n'
  C.project_vertex=C.project_vertex+`
#ifdef USE_INSTANCING
  vPaperWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
  vPaperWorld=(modelMatrix*vec4(transformed,1.)).xyz;
#endif
`
  C.dithering_pars_fragment=C.dithering_pars_fragment+`
float paperHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float paperNoise(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(paperHash(i),paperHash(i+vec3(1,0,0)),f.x),mix(paperHash(i+vec3(0,1,0)),paperHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(paperHash(i+vec3(0,0,1)),paperHash(i+vec3(1,0,1)),f.x),mix(paperHash(i+vec3(0,1,1)),paperHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`
  C.dithering_fragment=`
  {
    // Fibre: long soft streaks plus a fine tooth; fades with distance so it
    // never shimmers.
    vec3 w=vPaperWorld*vec3(380.,380.,95.);
    float fibre=paperNoise(w)*.6+paperNoise(w*2.7+3.1)*.4;
    float tooth=paperNoise(vPaperWorld*1400.);
    float far=1.-smoothstep(1.5,5.,length(vPaperWorld-cameraPosition));
    gl_FragColor.rgb*=1.+far*(${CRAFT_LOOK?'.125':'.07'}*(fibre-.5)+${CRAFT_LOOK?'.055':'.035'}*(tooth-.5));
  }
`+C.dithering_fragment
}
