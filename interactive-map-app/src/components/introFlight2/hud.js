import { xy, clamp, mix, ramp } from './channels.js'
import { FLIGHT as F, CRAFT_LOOK } from './flightConfig.js'

// Labels and nibs live in screen space. They never intersect the 3D mesh.
export function drawInk(ctx,cam,atlas,plan,t,W,H,phone=false,lang='en'){
  const {routes,arrivals}=plan, {eye}=cam
  const inkAlpha=1-ramp(...F.inkOut,t)
  const width=Math.max(1.7,Math.min(4.6,H*.0033)), circle=Math.PI*2
  const project=(x,y,z)=>{const [u,v,d]=cam.project(x,y,z);return [u*W,v*H,d]}
  const pool=(u,v,r,fill,alpha,stroke=false)=>{
    ctx.globalAlpha=clamp(alpha)
    ctx.beginPath();ctx.arc(u,v,r,0,circle)
    if(stroke){ctx.strokeStyle=fill;ctx.lineWidth=1.2;ctx.stroke()}
    else{ctx.fillStyle=fill;ctx.fill()}
  }
  ctx.save()
  ctx.lineJoin=ctx.lineCap='round'
  // A brief architectural imprint at the same world coordinates as the model.
  const settled=t-F.leave.centrale-F.fold
  if(CRAFT_LOOK&&settled>-.52&&settled<1.65){
    const {yaw,house,mid}=F.stationSite,c=Math.cos(yaw),s=Math.sin(yaw)
    const trace=([x,z],w,h)=>{
      const y=.016+(atlas.heightAt?.(x,z)||0)*(1-ramp(...F.flatten,t))
      ctx.beginPath()
      for(const [a,b] of [[-w,-h],[w,-h],[w,h],[-w,h]]){
        const [u,v]=project(x+a*c+b*s,y,z-a*s+b*c)
        ctx.lineTo(u,v)
      }
      ctx.closePath()
      ctx.fill();ctx.stroke()
    }
    ctx.globalAlpha=.72*ramp(-.52,.06,settled)*(1-ramp(.48,1.65,settled))
    ctx.strokeStyle='#66452b';ctx.fillStyle='rgba(123,81,48,.25)';ctx.lineWidth=width*.53
    trace(house,.1,.05);trace(mid,.32,.025)
  }
  if(inkAlpha>0)for(const e of routes){
    if(t<=e.begin)continue
    const progress=ramp(e.begin,e.end,t)
    // Each segment dries independently after the nib has passed.
    const fresh=CRAFT_LOOK&&t<e.end+1.6?[]:null
    let last,draw=false,tip=null
    ctx.beginPath()
    for(const point of e.points){
      let [x,z,s]=point
      if(s>progress&&last){
        const k=(progress-last[2])/(s-last[2]||1)
        x=mix(last[0],x,k);z=mix(last[1],z,k)
      }
      const [u,v,d]=project(x,.04,z)
      if(d>.25&&d<eye[1]*4+10&&u>-W&&v>-H&&u<W*2&&v<H*2){
        if(draw&&fresh){
          const fraction=Math.min(progress,s)
          // Inverse smoothstep gives the time at which this point was drawn.
          const at=.5-Math.sin(Math.asin(1-2*fraction)/3)
          const amount=1-ramp(.04,1.6,t-mix(e.begin,e.end,at))
          if(amount>0)fresh.push([tip[0],tip[1],u,v,amount,s])
        }
        if(draw)ctx.lineTo(u,v)
        else ctx.moveTo(u,v)
        draw=true;tip=[u,v]
      }else{draw=false;tip=null}
      if(s>progress)break
      last=point
    }
    // Clearer lines (Dec 17): wider, with a dark casing and a paper halo
    // under the colour, so even the teal ones read over the blue water.
    // Was: a .61 halo and the colour at the group's opacity, 1.5x thinner.
    const style=atlas.styles[e.group],col=style.color,pen=1.5*width*(.44+.23*style.width)
    // A wet edge expands behind the nib and dries into the final line.
    const wet=CRAFT_LOOK?1-ramp(e.end,e.end+.86,t):0
    if(wet>0){
      ctx.strokeStyle=col
      ctx.globalAlpha=.17*wet*inkAlpha
      ctx.lineWidth=pen+6+width*(1-wet)
      ctx.stroke()
    }
    // All solid (Dec 17: the dashed ones were hard to read).
    ctx.strokeStyle='#2a2017';ctx.lineWidth=pen+5;ctx.globalAlpha=.42*inkAlpha;ctx.stroke()
    ctx.strokeStyle='#fbefcc';ctx.lineWidth=pen+2.8;ctx.globalAlpha=.92*inkAlpha;ctx.stroke()
    ctx.strokeStyle=col;ctx.lineWidth=pen;ctx.globalAlpha=Math.min(1,style.opacity+.15)*inkAlpha;ctx.stroke()
    if(fresh?.length){
      ctx.lineCap='butt'
      ctx.strokeStyle='#30211b'
      for(const [x,y,u,v,amount,s] of fresh){
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
        ctx.lineWidth=pen*(1+.23*amount)
        ctx.globalAlpha=.49*amount*inkAlpha
        ctx.stroke()
        // Anchor feathering to the route sample, so the wet edge never crawls.
        const bleed=.5+.5*Math.sin(s*619+e.begin*23)
        ctx.lineWidth=pen+(.6+1.6*bleed)*amount
        ctx.globalAlpha=.22*amount*inkAlpha
        ctx.stroke()
      }
      ctx.lineCap='round'
    }
    if(tip&&wet>0){
      const radius=width*(1.7+2.6*(1-wet))
      for(let i=0;i<9;i++){
        const a=i*2.39996+e.begin,d=radius*(.75+.2*Math.sin(i*31+e.begin))
        pool(tip[0]+d*Math.cos(a),tip[1]+d*Math.sin(a),radius*.57,col,.21*wet*inkAlpha)
      }
      pool(...tip,radius*.92,col,.84*wet*inkAlpha)
      pool(...tip,radius*.52,'#38271c',.37*wet*inkAlpha)
    }else if(tip&&progress<1){
      if(!phone){
        const [x,y]=tip,g=ctx.createRadialGradient(x,y,0,x,y,24)
        g.addColorStop(0,'rgba(255,233,155,.79)');g.addColorStop(1,'rgba(250,180,90,0)')
        pool(x,y,24,g,.75*inkAlpha)
      }
      pool(...tip,width*4.6,'#f6c568',.24)
      pool(...tip,width*2.1,col,.96)
      pool(...tip,width*1.22,'#ffefbf',1)
    }
  }
  // The quadratic control point lies on the perpendicular bisector, so
  // a gradient along the chord advances evenly in the curve parameter.
  const hits=new Map()
  if(CRAFT_LOOK&&t>=F.ink.last&&inkAlpha>0){
    const {travel,delay,tail}=F.pulse
    for(const e of routes){
      const age=t-e.pulseAt
      if(age< -delay||age>travel+tail)continue
      const mark=(id,dt)=>{
        const glow=ramp(-delay,.06,dt)*(1-ramp(.06,tail,dt))
        if(glow>0)hits.set(id,Math.max(glow,hits.get(id)||0))
      }
      mark(e.a,age);mark(e.b,age-travel)
      const [ax,ay]=project(e.points[0][0],.04,e.points[0][1])
      const [bx,by]=project(e.points.at(-1)[0],.04,e.points.at(-1)[1])
      const dx=bx-ax,dy=by-ay,s=age/travel
      const gold=ctx.createLinearGradient(ax+dx*(s-.88),ay+dy*(s-.88),ax+dx*(s+.26),ay+dy*(s+.26))
      gold.addColorStop(0,'rgba(171,110,44,0)')
      gold.addColorStop(.41,'rgba(185,125,53,.46)')
      gold.addColorStop(.68,'#d9a258')
      gold.addColorStop(.78,'#ffe4a4')
      gold.addColorStop(.88,'rgba(218,160,73,.68)')
      gold.addColorStop(1,'rgba(194,138,57,0)')
      ctx.beginPath();ctx.moveTo(ax,ay)
      for(const [x,z] of e.points){
        const [u,v]=project(x,.04,z)
        ctx.lineTo(u,v)
      }
      ctx.strokeStyle=gold
      ctx.lineWidth=width*3.6;ctx.globalAlpha=.13*inkAlpha;ctx.stroke()
      ctx.lineWidth=width*1.23;ctx.globalAlpha=.92*inkAlpha;ctx.stroke()
    }
  }
  // Opening (Dec 17): the rhumb lines of an old chart run out from the lake
  // across the whole map, and the compass rises where they meet.
  if(t<1.2){
    const k=ramp(-5.3,-3.5,t),reach=1.5+70*k*k*(3-2*k),fade=1-ramp(-1.6,1.1,t)
    const [ox,,oz]=F.frames[0].position
    if(k>0&&fade>0){
      ctx.save();ctx.lineCap='round'
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16,ca=Math.cos(a),sa=Math.sin(a)
        ctx.beginPath();let pen=false
        for(let j=0;j<=40;j++){
          const r=1.5+(reach-1.5)*j/40,[u,v,d]=project(ox+ca*r,.01,oz+sa*r)
          if(d<.2){pen=false;continue}
          if(pen)ctx.lineTo(u,v);else ctx.moveTo(u,v)
          pen=true
        }
        const main=i%4===0,half=i%2===0
        ctx.strokeStyle=main?'#7a3b2b':half?'#4b4338':'#9a6a26'
        ctx.lineWidth=main?1.9:half?1.4:1.1
        ctx.globalAlpha=fade*(main?.85:half?.6:.5)*(1-.56*ramp(-4.4,-1.9,t))
        ctx.stroke()
      }
      ctx.restore()
    }
  }
  // (Dec 19: current arrows on Lac Saint-Louis were tried here and taken
  // out; they did not read as currents. generateCurrents.py and
  // currents.generated.js keep the last version, unused.)
  const labels=[]
  // As the 3D Tiohtià:ke goes by, and gone before the Champlain name
  // stands up at 8.1 (Dec 22; it stayed until 10, over the bridge).
  const story=ramp(6,6.5,t)*(1-ramp(7.5,8.05,t))
  if(story>0){
    ctx.save()
    ctx.globalAlpha=story
    const font=Math.min(38,Math.max(18,W*.023))
    ctx.font='italic '+font+'px "Intro Fell", Georgia, serif'
    ctx.textAlign='center';ctx.lineWidth=4;ctx.fillStyle='#463628';ctx.strokeStyle='rgba(241,226,194,.84)'
    // The name itself is in 3D letters now (signs.js); its meaning follows.
    const lines=lang==='fr'?['là où les courants se rencontrent']:['where the currents meet']
    lines.forEach((s,i)=>{ctx.strokeText(s,W*.5,H*.79+i*font*1.15,W*.87);ctx.fillText(s,W*.5,H*.79+i*font*1.15,W*.87)})
    ctx.restore()
  }
  for(const a of atlas.islands){
    const dt=t-(arrivals[a.id]??F.ink.last-.5)
    const [x,z]=xy(a.ll),[u,v,d]=project(x,.062,z)
    if(d<.3||d>eye[1]*4+10||dt<0)continue
    // The island type belongs to the chart, independent of the moving ink.
    // The title overlay covers it together with the rest of the page.
    const labelTime=a.id==='montreal'?t-F.montreal:dt
    labels.push([a.name,a.label||a.ll,.062,ramp(.08,.64,labelTime),false,a.id])
    if(inkAlpha<=0)continue
    const k=inkAlpha*ramp(0,.31,dt),size=width*1.95
    const coast=plan.coasts[a.id]
    // Montréal's shore is traced as the camera climbs and the whole island
    // shows (Dec 19), with its name (F.montreal), not at 15 s when the first
    // connections leave it: the camera was then low over its shore by the
    // Pont Jacques-Cartier, and a short golden edge flashed along the bank.
    // Dec 19: every island's golden shore is traced during the climb only,
    // when the whole island is in view (low over a shore it read as a stray
    // golden edge); they follow one another from Montréal's.
    const shore=t-Math.max(arrivals[a.id]??F.ink.last-.5,F.montreal+.18*(atlas.islands.indexOf(a)))
    const turn=ramp(0,F.ink.shore,shore)
    if(coast?.length&&shore>=0&&shore<3.2){
      ctx.save();ctx.beginPath()
      let penDown=false
      for(let j=0;j<Math.ceil(coast.length*turn);j++){
        const [ax,az]=coast[j], [px,py,pd]=project(ax,.017,az)
        if(pd<.26||pd>eye[1]*5+10){penDown=false;continue}
        if(!penDown)ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
        penDown=true
      }
      ctx.globalAlpha=inkAlpha*.89*(1-ramp(1.55,3.2,shore))
      if(!phone){ctx.shadowColor='#e7a957';ctx.shadowBlur=8}
      ctx.strokeStyle='#a46432';ctx.lineWidth=width+1.8;ctx.stroke()
      ctx.strokeStyle='#ffedb3';ctx.lineWidth=width;ctx.stroke()
      ctx.restore()
    }
    const phase=ramp(F.ink.shore,F.ink.shore+1.39,shore)
    pool(u,v,size*2.9,'#ffd589',k*.27)
    pool(u,v,size,'#773d29',k);pool(u,v,size*.67,'#ffe7ac',k)
    const hit=hits.get(a.id)
    if(hit){
      const radius=size*(1.9+hit)
      const halo=ctx.createRadialGradient(u,v,0,u,v,radius)
      halo.addColorStop(0,'#ffdc92')
      halo.addColorStop(1,'rgba(208,151,72,0)')
      pool(u,v,radius,halo,k*.68*hit)
      const leaf=ctx.createLinearGradient(u-size,v-size,u+size,v+size)
      leaf.addColorStop(0,'#965d26');leaf.addColorStop(.45,'#ffefb2');leaf.addColorStop(1,'#bc853d')
      pool(u,v,size,leaf,k*hit,true)
      pool(u,v,size*.72,'#fff1c9',k*hit)
    }
    if(phase>0&&phase<1){
      const [rx,ry,rd]=coast?.length?project(coast[0][0],.014,coast[0][1]):[u,v,d]
      if(rd>.4)pool(rx,ry,size*(1+5*phase),'#fff3c5',k*(1-phase),true)
    }
  }
  const river=atlas.captions||[
    {name:'Lac Saint-Louis',ll:[-73.708,45.412],at:[3.6,5.3]},
    {name:'Rapides de Lachine',ll:[-73.581,45.428],at:[7.89,9.29]},
    // Dec 19: along the new route down the river and up the Rivière des
    // Prairies (Boucherville 16.85-21.6 and Varennes 19-23.5 before).
    {name:'Îles de Boucherville',ll:[-73.48,45.608],at:[18.6,22.4]},
    {name:'Varennes',ll:[-73.433,45.681],at:[20.6,24]},
    {name:'Rivière des Prairies',ll:[-73.6205,45.6369],at:[23.8,27.6]}
  ]
  for(const {name,ll,at:[a,b]} of river)
    labels.unshift([name,ll,.06,ramp(a,a+.45,t)*(1-ramp(b-.64,b,t)),true])
  // (Landmark names are paper signs now, signs.js, Dec 19.)
  for(const h of atlas.hills)
    labels.push([h.name,h.ll,(atlas.heightAt?atlas.heightAt(...xy(h.ll)):h.height)+.06,ramp(8,9,t)*(1-ramp(...F.hillNames,t))*.79,false])
  const size=phone?Math.max(11,Math.min(16,W*.034)):Math.max(12,Math.min(23,H*.021)),used=[]
  // Portrait maps have room above and below the channels, little on the sides.
  const portrait={
    montreal:[-1.35,-1.07],jesus:[-2.15,-2.42],bizard:[-3.28,-1.65],visitation:[-2.55,-1.4],
    perrot:[1.05,1.52],dorval:[-.88,-1.34],soeurs:[-1.65,3.55],
    'saint-laurent':[-2.85,-3.27],'sainte-therese':[-4.6,-2.13],charron:[2.95,.8],
    'sainte-helene':[3.1,1.24],'notre-dame':[3.25,3.55]
  }
  // Islands that sit close together get their names off to the side, on a
  // thin leader line, so each name points at its own dot (Dec 17).
  const callout={'sainte-helene':[3.2,-.9],'notre-dame':[3.2,.7],soeurs:[2.8,1.5],charron:[2.6,-.2],
    'sainte-therese':[2.4,.6],'saint-laurent':[2,-1.1]}
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [name,ll,height,alpha,water,id] of labels){
    if(!name||alpha<.003)continue
    const [x,z]=xy(ll),[u0,v0,d]=project(x,height,z)
    if(d<.3||d>eye[1]*3.6+17)continue
    ctx.font=(water?'italic ':'')+size+'px "Intro Fell", Georgia, serif'
    const narrow=W<H
    const side=!narrow&&callout[id]
    const half=ctx.measureText(name).width*.5+6
    const slot=narrow&&portrait[id]
    const u=slot?u0+size*slot[0]:side?u0+side[0]*size+half-6:u0
    const labelY=slot?v0+size*slot[1]:side?v0+side[1]*size:v0+(water?0:size*-1.24)
    // Keep the northern callout below the bilingual skip button.
    const v=id==='saint-laurent'&&side?Math.max(62+size,labelY):labelY
    const margin=Math.min(u-half,W-u-half,v-size,H-v-size)
    let opacity=alpha*ramp(1,22,margin)*ramp(.27,.71,d)*(1-ramp(eye[1]*3.5+10,eye[1]*3.6+17,d))
    if(!id&&u+half>W-140&&v<72)opacity*=ramp(50,72,v)
    for(const [cx,cy,cw,ca] of used){
      const gap=Math.max(Math.abs(cx-u)-cw-half,Math.abs(cy-v)-size*1.4)
      if(!id)opacity*=1-(1-ramp(-3,10,gap))*clamp(ca*1.5)
    }
    if(opacity<.025)continue
    used.push([u,v,half,opacity])
    ctx.globalAlpha=clamp(opacity);ctx.strokeStyle='rgba(242,226,189,.92)'
    ctx.lineWidth=3;ctx.fillStyle=water?'#26454a':'#48382a'
    if(slot&&slot[1]>1.8){
      ctx.beginPath();ctx.moveTo(u0,v0+size*.42);ctx.lineTo(u-size*slot[0]*.45,v-size*.68)
      ctx.lineWidth=.8;ctx.strokeStyle='rgba(94,63,38,.64)';ctx.stroke()
      ctx.lineWidth=3;ctx.strokeStyle='rgba(242,226,189,.92)'
    }
    if(side&&Math.abs(v-v0)>size*.35){
      ctx.beginPath();ctx.moveTo(u0+size*.45,v0);ctx.lineTo(u-half-1,v)
      ctx.lineWidth=1.2;ctx.strokeStyle='rgba(72,56,42,.75)';ctx.stroke()
      ctx.lineWidth=3;ctx.strokeStyle='rgba(242,226,189,.92)'
    }
    ctx.strokeText(name,u,v)
    if(CRAFT_LOOK){
      const depth=size*.052
      ctx.fillStyle='rgba(255,247,219,.94)'
      ctx.fillText(name,u+depth*.45,v+depth)
      ctx.fillStyle='rgba(79,47,25,.38)'
      ctx.fillText(name,u-depth*.35,v-depth*.68)
      ctx.fillStyle=water?'#26454a':'#48382a'
    }
    ctx.fillText(name,u,v)
  }
  ctx.restore()
}
