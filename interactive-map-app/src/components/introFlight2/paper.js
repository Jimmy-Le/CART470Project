import { xy } from './channels.js'
import { FLIGHT as F, CRAFT_LOOK } from './flightConfig.js'

// Kilometre units, exaggerated vertical relief. A part is one merged mesh with
// vertex colours, even when there are hundreds of engraved rules on its face.
const tau=2*Math.PI, {cos,sin}=Math
const cream=0xefe1ba, light=0xffefc8, red=0x934c30, ink=0x493929,
      brass=0xb08a4a, gold=0xe0bd76, blue=0x426066, shade=0x886342, umber=0x654a32
// Infrastructure in the main map's colours (Dec 19, Liz: which
// infrastructure, and what colour): the chart's cream paper, its sepia
// shades and its ink, with water in the chart's grey-green. Only the ships
// keep their red.
const water=0x6c9294, steelInk=0x5b4c3e, kraft=[0xd9c6a0,0xc4ad88,0xb39872,0xe9d8b0,0x9c8159,0xcdb48c,0x8a6e52]
const pt=(r,a,y=0)=>[r*sin(a),y,-r*cos(a)]
const minus=(a,b)=>a.map((x,i)=>x-b[i])
const add=(a,b)=>a.map((x,i)=>x+b[i])
const mult=(a,n)=>a.map(x=>x*n)
const unit=a=>mult(a,1/(Math.hypot(...a)||1))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]

// Where a bridge's deck ends on each side (Dec 19: the Champlain's east end
// stood in the air over the shore). From the middle outwards the deck runs
// on until the land under it comes up to within 3 cm of the road, or to
// 2.5 km; past that it ramps down to the ground over RAMP km. Distances
// along the bridge (local x); heights relative to the bridge's base.
export const RAMP=.55
export function bridgeSpan(atlas,kind,yaw){
  const spot=atlas.places?.find(p=>p.kind===kind),H=atlas.heightAt??(()=>0)
  if(!spot)return null
  const [cx,cz]=xy(spot.ll),base=H(cx,cz),c=Math.cos(yaw),s=Math.sin(yaw)
  const ground=lx=>H(cx+lx*c,cz-lx*s)-base
  const ends=[-1,1].map(side=>{
    let lx=0
    while(Math.abs(lx)<2.5){
      if(ground(lx)>.152-.03)return {end:lx,ramp:null}
      lx+=side*.04
    }
    return {end:lx,ramp:ground(lx+side*RAMP)}
  })
  return {ends,ground}
}

export function paperModels(atlas,phone=false){
  const parts=[]
  let p
  function part(kind,center,props={}){
    p={kind,center,delay:0,verts:[],colors:[],...props}
    parts.push(p)
  }
  function tri(a,b,c,color){
    p.verts.push(...a,...b,...c)
    const rgb=[color>>16,(color>>8)&255,color&255]
    p.colors.push(...rgb,...rgb,...rgb)
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
  function box(x,y,z,w,h,d,col=cream,side=shade,top=light){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],k=[x-w/2,y,z+d/2]
    const [A,B,C,D]=[a,b,c,k].map(t=>add(t,[0,h,0]))
    quad(a,b,B,A,col);quad(b,c,C,B,side);quad(c,k,D,C,col)
    quad(k,a,A,D,side);quad(A,B,C,D,top);quad(a,b,c,k,side)
  }
  function beam(a,b,r,col=ink){
    const v=unit(minus(b,a)),u=mult(unit(cross(v,Math.abs(v[1])>.95?[1,0,0]:[0,1,0])),r)
    const w=cross(v,u),s=[u,w,mult(u,-1),mult(w,-1),u]
    for(let i=0;i<4;i++)quad(add(a,s[i]),add(b,s[i]),add(b,s[i+1]),add(a,s[i+1]),col)
  }
  function ring(outer,inner,y,col,n=96,at=[0,0,0]){
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n
      const q=(r,t)=>add(at,pt(r,t,y))
      if(!inner)tri(q(outer,a),q(outer,b),q(0,0),col)
      else quad(q(outer,a),q(outer,b),q(inner,b),q(inner,a),col)
    }
  }
  function drum(x,y,z,r,h,col,lid=cream,n=24){
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n
      const q=(t,u)=>add([x,y+u,z],pt(r,t))
      quad(q(a,0),q(b,0),q(b,h),q(a,h),col)
      tri(q(a,h),q(b,h),[x,y+h,z],lid)
    }
  }
  function trace(points,r,col){for(let i=1;i<points.length;i++)beam(points[i-1],points[i],r,col)}

  // Wind rose. Separate wheel, hour track, needle and pivot heights create parallax.
  const [cx,,cz]=F.frames[0].position, base=[cx,.045,cz]
  part('rose',base,{rate:0})
  drum(0,0,0,.937,.037,umber,ink,144)
  drum(0,.037,0,.919,.024,brass,cream,144)
  ring(.904,.896,.062,ink);ring(.876,.866,.063,red)
  for(let i=0;i<32;i++){
    const a=tau*i/32
    for(const sign of [-1,1])tri(pt(1.42,a,.008),pt(.942,a+sign*.009,.008),pt(.942,a,.008),i%4?shade:gold)
    if(i%4===0)drum(...pt(.888,a,.061),.015,.014,umber,gold,10)
  }
  part('rose',base,{rate:tau/72})
  ring(.86,.726,.069,brass);ring(.845,.737,.070,0xd3ad69);ring(.811,.753,.071,ink)
  for(let i=0;i<180;i++){
    const a=tau*i/180,d=i%5?.002:.006
    const r=i%5?.789:.753
    quad(pt(.836,a-d,.072),pt(.836,a+d,.072),pt(r,a+d,.072),pt(r,a-d,.072),i%5?cream:gold)
    if(i%5===0)tri(pt(.724,a-.036,.073),pt(.699,a,.073),pt(.724,a+.036,.073),red)
  }
  part('rose',base,{rate:-tau/36})
  for(let i=0;i<32;i++){
    const a=tau*i/32,r=i%2?.55:.65
    tri(pt(r,a,.081),pt(.26,a-.135,.081),pt(.24,a,.081),brass)
    tri(pt(r,a,.081),pt(.26,a+.135,.081),pt(.24,a,.081),shade)
  }
  ring(.694,.687,.082,ink);ring(.666,.662,.083,shade)
  for(let i=0;i<144;i++){
    const a=tau*i/144
    tri(pt(.664,a,.084),pt(.684,a-.009,.084),pt(.684,a+.009,.084),ink)
  }
  part('rose',base,{rate:0})
  // Raised small-cap cardinal letters, O for ouest.
  const letters=[
    [[-1,1],[-1,-1],[1,1],[1,-1]],
    [[1,-1],[-1,-1],[-1,0],[.6,0],[-1,0],[-1,1],[1,1]],
    [[1,-.78],[.48,-1],[-.55,-1],[-1,-.6],[-.72,-.21],[.66,.13],[1,.53],[.57,1],[-.65,1],[-1,.8]],
    Array.from({length:17},(_,i)=>[cos(i*tau/16),sin(i*tau/16)])
  ]
  for(let i=0;i<4;i++)trace(letters[i].map(([x,z])=>add(pt(.606,i*tau/4,.106),[x*.034,0,z*.043])),.006,ink)
  part('rose',base,{rate:0,needle:true})
  for(let i=0;i<16;i++){
    const a=tau*i/16,r=i%2?.34:i%4?.58:.535,w=i%2?.26:.39
    const tip=pt(r,a,.112),hub=[0,.164,0],l=pt(.202,a-w,.103),k=pt(.202,a+w,.103)
    tri(tip,hub,l,i===0?red:i%2?brass:ink);tri(tip,k,hub,i===0?0xbc7148:i%2?gold:light)
    beam(tip,l,.004,ink);beam(tip,k,.004,ink)
  }
  part('rose',base,{rate:-tau/18})
  drum(0,.153,0,.147,.016,umber,gold,52)
  ring(.13,.104,.171,red);ring(.099,.092,.173,umber)
  drum(0,.174,0,.069,.025,brass,light,32)
  beam([-.042,.201,0],[.042,.201,0],.006,shade)
  // A sundial's gnomon on the rose (Dec 17): a brass fin, high at the hub
  // and sloping to the north point, so the dawn sun sweeps its shadow round.
  part('rose',base,{rate:0})
  {
    const foot=[0,.2,0],top=[0,.52,.02],tip=pt(.5,0,.115),th=.007
    const L=v=>add(v,[-th,0,0]),R=v=>add(v,[th,0,0])
    tri(L(foot),L(top),L(tip),brass);tri(R(foot),R(tip),R(top),gold)
    quad(L(top),R(top),R(tip),L(tip),light)
    beam(top,tip,.006,umber);beam(foot,top,.009,umber)
  }

  // The hills are in the relief now (terrain.js, Dec 17); the stacked paper
  // discs looked odd. Set PAPER_HILLS to true to bring them back.
  const PAPER_HILLS=false
  if(PAPER_HILLS)for(const [i,h] of atlas.hills.entries()){
    const [x,z]=xy(h.ll),n=phone?5:10, slices=phone?36:72
    // Stand on the relief (terrain.js), at the hill's centre.
    const ground=atlas.heightAt?atlas.heightAt(x,z):0
    for(let j=0;j<n;j++){
      const u=j/n,r=h.radius*Math.pow(1-.93*u,.65),dy=h.height/n
      part('hill',[x+h.radius*.19*u,.014+ground+dy*j,z-h.radius*.1*u],{delay:.8*u+.22*i,ground})
      function point(k,y,s=1){
        const a=tau*k/slices,m=r*(1+.09*sin(3*a+i)+.08*cos(5*a+.8*u)+.025*sin(11*a+i))
        return [s*m*(cos(a)+.32*sin(a)),y,s*m*sin(a)*.74]
      }
      for(let k=0;k<slices;k++){
        quad(point(k,0),point(k+1,0),point(k+1,dy),point(k,dy),j%2?0x9c8159:0xb49564)
        quad(point(k,dy),point(k+1,dy),point(k+1,dy,.976),point(k,dy,.976),light)
        quad(point(k,dy,.976),point(k+1,dy,.976),point(k+1,dy,.966),point(k,dy,.966),shade)
        tri(point(k,dy,.966),point(k+1,dy,.966),[0,dy,0],[0xb2aa7f,0xbdb189,0xcbbd98,0xd6c7a5][Math.floor(u*4)])
      }
    }
  }
  for(const spot of atlas.places){
    // Stand on the relief (terrain.js).
    const {kind}=spot,[x,z]=xy(spot.ll), origin=[x,.016+(atlas.heightAt?atlas.heightAt(x,z):0),z]
    const start=(delay=0,yaw=0,change={})=>part(kind,origin,{delay,yaw,...change})
    if(kind==='habitat'){
      // 118 identical units in each cluster. A module spans two cells in one direction.
      const count=[18,16,15,14,12,11,9,8,6,4,3,2]
      for(let j=0;j<12;j++){
        start(.022*j,.49)
        const y=.008+j*.0093
        if(j===0)box(0,0,0,.79,.008,.177,shade,umber,cream)
        for(let m=0;m<3;m++){
          const center=(m-1)*.249,shift=.019*sin(j*2+m*4)
          const slots=[]
          for(let v=0;v<4;v++)for(let u=0;u<6;u++){
            const val=Math.abs(u-2.5+sin(m+j)*.78)+.55*Math.abs(v-1.5)+1.52*cos(u*17+v*13+j*5+m*7)
            slots.push({u,v,val})
          }
          for(const {u,v} of slots.sort((a,b)=>a.val-b.val).slice(0,count[j])){
            const turn=(u+j+v*m)%3===0
            const w=turn?.0159:.0351,d=turn?.0351:.0159
            const a=center+(u-2.5)*.0355+shift,b=(v-1.5)*.0356+.01*cos(j+u)+.006*(m-1)
            box(a,y,b,w,.009,d,0xd3c6ad,0xaa947a,0xf2e6ce)
            // Printed strips on the outside planes.
            for(const side of [-1,1]){
              const edge=b+side*(.00009+d*.5),l=a-w*.37,r=a+w*.37
              quad([l,y+.002,edge],[r,y+.002,edge],[r,y+.006,edge],[l,y+.006,edge],blue)
              const sideX=a+side*(w*.5+.00009)
              quad([sideX,y+.003,b-d*.28],[sideX,y+.003,b+d*.28],[sideX,y+.006,b+d*.28],[sideX,y+.006,b-d*.28],ink)
            }
          }
          if(j===0)box(center-.02,.008,-.011,.018,.109,.024,0xb4a488,shade,cream)
        }
        if(j%3===2&&j<10)box(0,y,0,.584,.003,.015,cream,shade,light)
      }
    }
    if(kind==='biosphere'){
      start(0)
      drum(0,0,0,.094,.013,shade,cream,40)
      for(let j=0;j<3;j++)box(0,.013+.017*j,0,.077,.014,.063,cream,shade,blue)
      const n=phone?16:28,rows=phone?7:11
      function v(i,j,r){
        const angle=-.688+2.2587*j/rows
        return add([0,.085+r*sin(angle),0],pt(r*cos(angle),tau*(i+.5*(j%2))/n))
      }
      for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
        for(const r of (phone?[.114]:[.114,.107])){
          const a=v(i,j,r),w=r===.114?.00108:.00071
          beam(a,v(i+1,j,r),w,ink)
          beam(a,v(i,j+1,r),w,umber)
          if(j!==rows-1)beam(a,v(i+(j%2?1:-1),j+1,r),w,brass)
          if(!phone&&r>.11&&(i+j)%2===0)beam(a,v(i,j,.107),.00066,ink)
        }
      }
      // The ring of paper trees round the dome was removed (Dec 19, Liz).
    }
    if(kind==='stade'){
      start(0,.18)
      const q=(i,a,b,h)=>[sin(tau*i/52)*a,h,cos(tau*i/52)*b]
      for(let i=0;i<52;i++){
        quad(q(i,.25,.193,.015),q(i+1,.25,.193,.015),q(i+1,.321,.241,.116),q(i,.321,.241,.116),0xbfa884)
        quad(q(i,.321,.241,.116),q(i+1,.321,.241,.116),q(i+1,.152,.113,.156),q(i,.152,.113,.156),cream)
        beam(q(i,.23,.161,0),q(i,.332,.252,.115),.008,light)
        beam(q(i,.332,.252,.115),q(i,.151,.114,.161),.005,light)
        tri(q(i,.152,.113,.156),q(i+1,.152,.113,.156),[0,.163,0],0xbd7956)
      }
      start(.14,.18)
      for(const s of [-1,1]){
        const A=[-.565,0,s*.126],B=[-.42,0,s*.126],C=[-.13,.505,s*.046],D=[-.222,.505,s*.046]
        quad(A,B,C,D,cream);beam(A,D,.008,shade);beam(B,C,.005,brass)
      }
      for(let i=0;i<=12;i++){
        const u=i/12,r=.126-.08*u
        beam([-.42+.29*u,.505*u,-r],[-.42+.29*u,.505*u,r],.004,shade)
        if(i!==12)quad([-.42+.29*u,.505*u,-r],[-.42+.29*u,.505*u,r],[-.42+.29*(u+1/12),.505*(u+1/12),r-.0067],[-.42+.29*(u+1/12),.505*(u+1/12),-r+.0067],0xcdba99)
      }
      box(-.185,.499,0,.108,.035,.106,cream,shade,light)
      box(-.185,.509,0,.11,.012,.107,blue)
      for(let j=-6;j<=6;j++)beam([-.134,.493,.004*j],q(13+j*1.66,.189,.153,.144),.0022,ink)
    }
    if(kind==='lock'){
      const {yaw,scale}=F.lockSite
      start(0,yaw)
      box(0,0,0,.131,.006,1.34,blue,ink,0x6c9294)
      for(const sign of [-1,1]){
        box(sign*.077,0,0,.04,.036,1.37,shade,umber,cream)
        for(let i=-9;i<=9;i++)box(sign*.067,.036,i*.073,.009,.012,.011,umber,shade,ink)
        box(sign*.113,.002,.29,.048,.059,.11,cream,umber,shade)
      }
      if(CRAFT_LOOK){
        start(0,yaw,{chamber:true})
        box(0,.006,0,.113,.001,.932,blue,blue,0x80a7a6)
        for(const side of [-1,1])box(.054*side,.007,0,.002,.0006,.923,cream,cream,cream)
      }
      for(const end of [-1,1]){
        const lane=end*.471
        for(const sign of [-1,1]){
          const dist=sign*.057*scale
          start(.035,yaw,{gate:sign*end,center:[x+dist*cos(yaw)+scale*lane*sin(yaw),origin[1]+.008*scale,z-dist*sin(yaw)+scale*lane*cos(yaw)]})
          box(-sign*.0297,0,0,.0596,.045,.007,umber,ink,shade)
          for(let j=1;j<=5;j++)box(-sign*j*.0107,0,.004,.0018,.045,.0018,ink)
        }
        start(.04,yaw)
        for(const side of [-1,1]){
          const u=side*.143
          box(side*.375,.052,lane,.435,.013,.051,shade,steelInk,cream)
          for(const v of [-1,1]){
            const b=lane+.035*v
            for(const k of [-1,1])beam([u+k*.019,0,b],[u+k*.019,.283,b],.006,ink)
            for(let k=0;k<6;k++)beam([u-.019,k*.044,b],[u+.019,k*.044+.044,b],.0025,steelInk)
          }
          box(u,.273,lane,.059,.014,.097,shade,ink,light)
        }
        start(.06,yaw,{lift:true})
        box(0,.055,lane,.268,.012,.05,steelInk,ink,shade)
        for(const v of [-1,1]){
          const b=lane+v*.025
          beam([-.13,.099,b],[.13,.099,b],.004,ink)
          for(let j=0;j<12;j++)beam([-.132+j*.022,j%2?.099:.063,b],[-.11+j*.022,j%2?.063:.099,b],.0025,ink)
        }
      }
      start(.065,yaw,{ship:true})
      box(0,.006,0,.076,.023,.564,red,ink,cream)
      tri([-.038,.029,-.282],[.038,.029,-.282],[0,.029,-.34],cream)
      for(let j=0;j<8;j++)box(0,.029,-.241+j*.055,.065,.009,.047,shade,blue,0xab6547)
      box(0,.029,.231,.069,.049,.065,cream,shade,cream)
      box(0,.07,.215,.08,.011,.055,blue,blue,light)
      drum(.016,.078,.249,.008,.027,red,ink,8)
      beam([0,.029,-.258],[0,.099,-.258],.002,brass)
    }
    if(kind==='port'){
      // Dec 19 (Liz: the port runs along the whole shore; focus on the
      // containers): a long container terminal along the quay, stacks of
      // one to four boxes in two blocks, rising in a wave along the shore,
      // with one gantry crane at the water's edge. Water is on +z, the yard
      // on the land side (-z). Was: three cranes with a few stacks behind,
      // facing south. The terminal is turned to follow the shore (yaw 1.1)
      // and set 0.4 km east of the landmark point, on the water's edge
      // (checked against land-mask.png).
      const yaw=1.1,colours=[...kraft,0xa86a4f,0x6f8a86,0xb98d5a]  // with a few faded reds and teals, so the boxes read as containers
      const ax=origin[0]+.4*sin(yaw),az=origin[2]+.4*cos(yaw)
      // On the level pad under the terminal (terrain.js landmarkPads).
      const at=[ax,.016+(atlas.heightAt?atlas.heightAt(ax,az):0),az]
      const start=(delay,yaw)=>part(kind,at,{delay,yaw})
      start(0,yaw)
      // Quay apron, long along the shore, and its edge.
      box(0,0,-.2,1.62,.006,.5,0xcdbd9c,shade,0xd9cbaa)
      box(0,0,.06,1.62,.012,.03,shade,umber,cream)
      if(CRAFT_LOOK){
        // Two printed rails in the service lane between container stacks.
        if(!phone)for(let i=-48;i<=48;i++)
          box(i*.016,.0061,-.292,.003,.0008,.027,umber,shade,umber)
        for(const z of [-.299,-.285])box(0,.007,z,1.58,.0014,.003,steelInk,ink,light)
      }
      const columns=phone?8:13,rows=phone?[-.13,-.18,-.23,-.33,-.38]:[-.12,-.165,-.21,-.255,-.33,-.375,-.42]
      for(let c=0;c<columns;c++){
        start(.018*c,yaw)
        const x=-.72+1.44*c/(columns-1)
        for(const [r,z] of rows.entries()){
          const n=1+Math.floor(((sin(c*12.9898+r*78.233)*43758.5453)%1+1)%1*4)
          for(let j=0;j<n;j++)box(x,.006+.024*j,z,.088,.023,.034,colours[(c*3+r*5+j*2)%colours.length],shade,cream)
        }
      }
      // One gantry crane on the quay edge.
      start(.12,yaw)
      {
        const u=.18,h=.2,steel=steelInk
        for(const s of [-1,1]){
          const a=u+s*.074
          beam([a,0,-.11],[a,h,.01],.013,steel)
          beam([a,0,.125],[a,h,.01],.013,steel)
          beam([a,h,.01],[u,h+.124,0],.006,steel)
          beam([u,h+.124,0],[a,h,.37],.0025,ink)
          beam([u,h+.124,0],[a,h,-.21],.0025,ink)
          box(a,h,.08,.014,.018,.615,steel,ink,steel)
        }
        box(u,h,.066,.158,.01,.59,steel,ink,shade)
        box(u,h+.01,-.154,.133,.056,.12,cream,shade,steel)
        if(CRAFT_LOOK){
          // A lighter beside the quay supports the cargo until pickup.
          box(u,0,.25,.235,.018,.09,steelInk,ink,shade)
          box(u-.093,.018,.25,.033,.027,.062,cream,shade,steel)
          part(kind,at,{delay:.12,yaw,hoist:'cable'})
        }
        for(let j of [-1,1])beam([u+j*.055,h,.25],[u+j*.055,h-.105,.25],.002,ink)
        if(CRAFT_LOOK)part(kind,at,{delay:.12,yaw,hoist:'load'})
        box(u,h-.128,.25,.124,.026,.042,steel,ink,light)
        if(CRAFT_LOOK){
          part(kind,at,{delay:.12,yaw,hoist:'cargo'})
          box(u,.018,.25,.12,.054,.045,red,umber,0xc4784e)
          for(let j=-5;j<=5;j++)for(const side of [-1,1])
            box(u+j*.01,.021,.25+side*.0225,.002,.048,.002,0xc87951,umber,red)
        }
      }
    }
    if(kind==='marcotte'){
      // Station d'épuration Jean-R.-Marcotte (Dec 19, from Liz's aerial
      // photo): long rows of settling basins with walkways across them, the
      // round treatment building, low brick halls and the incinerator's
      // tall stack. On land at the island's east end.
      const yaw=.62
      start(0,yaw)
      box(0,0,0,.78,.005,.46,0xcdbd9c,shade,0xd9cbaa)
      // Basins: two banks of long tanks; water inside low walls.
      for(const [bank,u0] of [[0,-.02],[1,.25]]){
        start(.05+.06*bank,yaw)
        const n=phone?4:7
        for(let i=0;i<n;i++){
          const z=-.17+.34*i/(n-1),w=.22,d=.036
          box(u0,.005,z,w,.016,d,cream,shade,cream)
          box(u0,.019,z,w-.014,.003,d-.012,water,water,water)
          if(i%2===0)for(const k of [-1,0,1])box(u0+k*.07,.021,z,.006,.006,d,ink,ink,steelInk)
        }
      }
      // The round building and its ring of round tanks.
      start(.11,yaw)
      drum(-.27,.005,-.1,.085,.05,cream,shade,phone?24:40)
      ring(.087,.07,.056,umber,phone?24:40,[-.27,0,-.1])
      for(let i=0;i<(phone?3:5);i++){
        const a=i*1.26+.4,u=-.27+.15*cos(a),b=.06+.11*sin(a)
        drum(u,.005,b,.038,.012,shade,water,20)
      }
      // Halls and the stack.
      start(.16,yaw)
      box(-.3,.005,.14,.12,.045,.07,0xb98a6a,umber,shade)
      box(-.17,.005,.17,.08,.032,.05,0xc49a78,umber,shade)
      drum(-.36,.005,.17,.012,.2,cream,ink,12)
      for(let j=1;j<=4;j++)drum(-.36,j*.045,.17,.014,.004,umber,umber,12)
    }
    if(kind==='centrale'){
      // Centrale de la Rivière-des-Prairies and its dam (Dec 19): the
      // powerhouse at the Montréal end, half over the water, and the dam
      // running from its wall across the river (the same line as the main
      // map's dam: 45.59032, -73.65755 to 45.58523, -73.65368). Local x runs
      // along the dam; downstream (north-east) is -z.
      const {yaw,mid,house}=F.stationSite
      const there=(p,y=.016+(atlas.heightAt?atlas.heightAt(p[0],p[1]):0))=>[p[0],y,p[1]]
      // The powerhouse: a long hall with tall arched windows.
      part(kind,there(house),{delay:0,yaw})
      // Its foundation runs down to the water (Dec 19, Tianshun: the hall
      // looked as if it floated): the half over the river stood on air.
      const plinth=there(house)[1]-.012
      if(plinth>.001)box(0,-plinth,0,.2,plinth,.1,shade,umber,cream)
      box(0,0,0,.2,.012,.1,shade,umber,cream)
      box(0,.012,0,.18,.062,.08,cream,shade,light)
      for(let i=-6;i<=6;i++){
        for(const side of [-1,1]){
          const z=side*.0401
          quad([i*.0125-.0035,.024,z],[i*.0125+.0035,.024,z],[i*.0125+.0035,.064,z],[i*.0125-.0035,.064,z],steelInk)
        }
      }
      box(0,.074,0,.186,.008,.086,umber,ink,shade)
      // The dam: piers and gates across the river, a deck on top.
      part(kind,there(mid,.016),{delay:.12,yaw})
      const L=.6,n=phone?10:16
      box(0,.03,0,L+.04,.008,.03,cream,shade,light)
      for(let i=0;i<=n;i++){
        const u=-L/2+L*i/n
        box(u,-.004,0,.012,.034,.05,cream,shade,cream)
      }
      for(let i=0;i<n;i++){
        const u=-L/2+L*(i+.5)/n
        const spill=26.76+.93*i/n
        if(CRAFT_LOOK)part(kind,there(mid,.016),{delay:.12,yaw,spill})
        box(u,-.004,.004,L/n-.014,.022,.006,steelInk,ink,umber)
        if(CRAFT_LOOK){
          // Pleats unfurl with their own sluice. On the coarse phone
          // terrain the narrow channel interpolates the height of its banks.
          part(kind,there(mid,phone?.029:.016),{delay:.12,yaw,foam:spill})
          const half=(L/n-.014)/2
          quad([u-half,.002,-.005],[u+half,.002,-.005],
            [u+half,-.012,-.046],[u-half,-.012,-.046],0xbdd4d0)
          for(let k=0;k<3;k++){
            const d=.033+.031*k+.006*sin(i*4.7+k*3)
            const w=half*(1+.13*k),v=u+.18*half*sin(i*3+k)
            const a=[v-w,-.013,-d],b=[v+w,-.013,-d]
            const c=[v+.8*w,-.014,-d-.026],e=[v-.72*w,-.014,-d-.023]
            const peak=[v,-.001-.003*k,-d-.009]
            tri(a,b,peak,0xbfd4d1)
            tri(b,c,peak,0xdde6db)
            tri(c,e,peak,k===2?0xe5ede0:0xfffaed)
            tri(e,a,peak,0xf2efdf)
          }
        }else if(!phone)for(let k=0;k<3;k++)quad([u-.012,.0005,-.03-k*.018],[u+.012,.0005,-.03-k*.018],[u+.009,.0005,-.04-k*.018],[u-.009,.0005,-.04-k*.018],k?0xe9e2cc:0xf8f3e2)
      }
    }
    if(kind==='refinery'){
      start(0)
      for(let i=0;i<6;i++){
        const a=i*2.4,u=.246*cos(a),b=.211*sin(a)
        if(i%2){
          const q=(j,k)=>[u+.068*cos(j*tau/16)*sin(k*Math.PI/10),.073+.068*cos(k*Math.PI/10),b+.068*sin(j*tau/16)*sin(k*Math.PI/10)]
          for(let j=0;j<16;j++)for(let k=0;k<10;k++)quad(q(j,k),q(j+1,k),q(j+1,k+1),q(j,k+1),j%3?cream:0xc4ad88)
        }else{
          drum(u,0,b,.078,.124,0xb39872,light)
          for(let j=1;j<=4;j++)drum(u,j*.031,b,.079,.002,shade,cream)
        }
      }
      for(let i=0;i<4;i++){
        start(.062*i)
        const h=[.25,.414,.319,.264][i],u=(i-1.5)*.066
        drum(u,0,0,.027,h,i%2?shade:cream,cream,12)
        for(let j=1;j<=6;j++)drum(u,j*h/6,0,.032,.006,umber,brass,12)
        trace([[u,0,-.088],[u,h*.8,-.088],[u,h*.8,0]],.005,brass)
      }
      for(let j=0;j<7;j++)drum(.201,.068*j,-.134,.012,.068,j%2?red:cream,ink,8)
      tri([.19,.475,-.134],[.222,.54,-.134],[.213,.475,-.134],brass)
    }
    if(kind==='champlain'||kind==='cartier'){
      // Dec 19 (Tianshun: more folded paper, more edges): the bridges are
      // now built from folds. The deck is a strip folded down into a keel
      // (a V underneath), its panels creased at each pier; piers are
      // four-sided tapered folds; members are three-faced paper prisms, each
      // face its own shade. Jacques-Cartier in sepia-grey (Liz: the green
      // stood out; was 0x3d614d), Champlain in cream.
      const cable=kind==='champlain'
      const tones=cable?[light,cream,0xd9c6a0,shade]:[0x8a7864,0x6a5a48,0x54473a,ink]
      // A three-faced prism from a to b, its faces in three tones.
      const prism=(a,b,r,t=tones)=>{
        const v=unit(minus(b,a)),u=unit(cross(v,Math.abs(v[1])>.95?[1,0,0]:[0,1,0])),w=cross(v,u)
        const c=[0,1,2].map(k=>add(mult(u,r*cos(k*tau/3+.5)),mult(w,r*sin(k*tau/3+.5))))
        for(let k=0;k<3;k++)quad(add(a,c[k]),add(b,c[k]),add(b,c[(k+1)%3]),add(a,c[(k+1)%3]),t[k])
      }
      const yaw=cable?0:-.205
      start(.02,yaw)
      // The deck: panels between creases, the top alternately lit, the two
      // underside faces meeting in a keel. It runs to where the land comes
      // up to it, or ramps down to the ground (bridgeSpan).
      const span=bridgeSpan(atlas,kind,yaw),D=.089,top=.152,keel=.118
      const [west,east]=span.ends,x0=west.end,x1=east.end
      const panel=(a,b,ya,yb,j)=>{
        const lit=j%2?tones[0]:tones[1],ka=Math.max(ya-.034,Math.min(ya,keel)),kb=Math.max(yb-.034,Math.min(yb,keel))
        quad([a,ya,-D/2],[b,yb,-D/2],[b,yb,D/2],[a,ya,D/2],lit)
        quad([a,ya,-D/2],[b,yb,-D/2],[b,kb,0],[a,ka,0],tones[2])
        quad([a,ya,D/2],[b,yb,D/2],[b,kb,0],[a,ka,0],tones[3])
        // A thin parapet fold along each edge.
        for(const sd of [-1,1])quad([a,ya,sd*D/2],[b,yb,sd*D/2],[b,yb+.008,sd*D*.47],[a,ya+.008,sd*D*.47],tones[2])
      }
      const n=Math.max(4,Math.round((x1-x0)/.2))
      for(let j=0;j<n;j++)panel(x0+(x1-x0)*j/n,x0+(x1-x0)*(j+1)/n,top,top,j)
      // Ramps down to the ground where the deck ends in the air.
      for(const [e,side] of [[west,-1],[east,1]])if(e.ramp!=null){
        const g=Math.max(0,e.ramp)+.006,steps=4
        for(let k=0;k<steps;k++){
          const a=e.end+side*RAMP*k/steps,b=e.end+side*RAMP*(k+1)/steps
          const ya=top+(g-top)*k/steps,yb=top+(g-top)*(k+1)/steps
          side<0?panel(b,a,yb,ya,k):panel(a,b,ya,yb,k)
        }
      }
      // Piers: tapered, four folded faces, standing on the ground or the
      // river bed, only under the deck.
      for(let i=-6;i<=6;i++)if(i!==0&&.391*i>x0+.05&&.391*i<x1-.05){
        const x=.391*i,bw=.034,tw=.02,bd=.05,td=.03,y1=keel+.004
        if(span.ground(x)>keel-.02)continue
        if(CRAFT_LOOK){
          p.piers??=[]
          p.piers.push(x)
        }
        const B=[[x-bw,0,-bd],[x+bw,0,-bd],[x+bw,0,bd],[x-bw,0,bd]],T=[[x-tw,y1,-td],[x+tw,y1,-td],[x+tw,y1,td],[x-tw,y1,td]]
        for(let k=0;k<4;k++){
          const j=(k+1)%4
          quad(B[k],B[j],T[j],T[k],k%2?shade:cream)
          if(CRAFT_LOOK){
            // Recess where each pier meets the deck.
            const cap=p=>[x+(p[0]-x)*1.08,keel-.009,p[2]*1.09]
            quad(cap(T[k]),cap(T[j]),T[j],T[k],umber)
          }
        }
      }
      if(cable){
        // The pylon: two folded legs leaning together, a capped head.
        for(const sd of [-1,1])prism([0,0,sd*.088],[0,.43,sd*.03],.018,[light,cream,shade])
        prism([0,.43,-.034],[0,.43,.034],.016,[cream,light,shade])
        // Stays: fine paper strips fanning to the deck.
        for(const sd of [-1,1])for(let j=1;j<=22;j++){
          const side=j%2?1:-1,d=Math.ceil(j/2)
          prism([0,.24+.016*d,sd*.044],[side*.068*d,top+.004,sd*.04],.0019,[0xb39d73,0xc9b48a,0x9c8159])
        }
      }else{
        // The cantilever trusses: top chord, posts and diagonals, folded.
        const height=i=>.168+.204*Math.max(0,1-Math.abs(Math.abs(i)-7)/7)**1.56
        for(const sd of [-1,1])for(let i=-14;i<14;i++){
          const q=(m,up)=>[m*.058,up?height(m):top,sd*.043]
          prism(q(i,true),q(i+1,true),.0095)
          prism(q(i,false),q(i,true),.0055)
          prism(q(i,!!(i%2)),q(i+1,!(i%2)),.006)
          if(i%2===0)prism(q(i,true),[i*.058,height(i),-sd*.043],.0042)
        }
      }
    }
  }
  return parts
}
