import { xy, clamp, mix, ramp } from './channels.js'
import { FLIGHT as F } from './flightConfig.js'

// Labels and nibs live in screen space. They never intersect the 3D mesh.
export function drawInk(ctx,cam,atlas,plan,t,W,H,phone=false,lang='en'){
  const {routes,arrivals}=plan, {eye}=cam
  const inkAlpha=1-ramp(32.45,36.6,t)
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
  if(inkAlpha>0)for(const e of routes){
    if(t<=e.begin)continue
    const progress=ramp(e.begin,e.end,t)
    let last,draw=false,tip=null
    ctx.beginPath()
    for(const point of e.points){
      let [x,z,s]=point
      if(s>progress&&last){
        const k=(progress-last[2])/(s-last[2]||1)
        x=mix(last[0],x,k);z=mix(last[1],z,k)
      }
      const [u,v,d]=project(x,.004,z)
      if(d>.25&&d<eye[1]*4+10&&u>-W&&v>-H&&u<W*2&&v<H*2){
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
    // Cross connections dashed, like a dotted route on an old chart.
    ctx.setLineDash(e.group==='cross'?[pen*2.4,pen*1.7]:[])
    ctx.strokeStyle='#2a2017';ctx.lineWidth=pen+5;ctx.globalAlpha=.42*inkAlpha;ctx.stroke()
    ctx.strokeStyle='#fbefcc';ctx.lineWidth=pen+2.8;ctx.globalAlpha=.92*inkAlpha;ctx.stroke()
    ctx.strokeStyle=col;ctx.lineWidth=pen;ctx.globalAlpha=Math.min(1,style.opacity+.15)*inkAlpha;ctx.stroke()
    ctx.setLineDash([])
    if(tip&&progress<1){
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
  const labels=[]
  const story=ramp(4.8,5.85,t)*(1-ramp(7.4,8.49,t))
  if(story>0){
    ctx.save()
    ctx.globalAlpha=story
    const font=Math.min(38,Math.max(18,W*.023))
    ctx.font='italic '+font+'px "Intro Fell", Georgia, serif'
    ctx.textAlign='center';ctx.lineWidth=4;ctx.fillStyle='#463628';ctx.strokeStyle='rgba(241,226,194,.84)'
    const lines=lang==='fr'?['Tiohtià:ke','là où les courants se rencontrent']:['Tiohtià:ke','where the currents meet']
    if(!phone)lines.splice(0,2,lines.join(' — '))
    lines.forEach((s,i)=>{ctx.strokeText(s,W*.5,H*.79+i*font*1.15,W*.87);ctx.fillText(s,W*.5,H*.79+i*font*1.15,W*.87)})
    ctx.restore()
  }
  for(const a of atlas.islands){
    const dt=t-(arrivals[a.id]??F.ink.last-.5)
    const [x,z]=xy(a.ll),[u,v,d]=project(x,.062,z)
    if(d<.3||d>eye[1]*4+10||dt<0||inkAlpha<=0)continue
    const k=inkAlpha*ramp(0,.31,dt),size=width*1.95
    const coast=plan.coasts[a.id]
    const turn=ramp(0,F.ink.shore,dt)
    if(coast?.length&&dt<3.2){
      ctx.save();ctx.beginPath()
      let penDown=false
      for(let j=0;j<Math.ceil(coast.length*turn);j++){
        const [ax,az]=coast[j], [px,py,pd]=project(ax,.017,az)
        if(pd<.26||pd>eye[1]*5+10){penDown=false;continue}
        if(!penDown)ctx.moveTo(px,py)
        else ctx.lineTo(px,py)
        penDown=true
      }
      ctx.globalAlpha=inkAlpha*.89*(1-ramp(1.55,3.2,dt))
      if(!phone){ctx.shadowColor='#e7a957';ctx.shadowBlur=8}
      ctx.strokeStyle='#a46432';ctx.lineWidth=width+1.8;ctx.stroke()
      ctx.strokeStyle='#ffedb3';ctx.lineWidth=width;ctx.stroke()
      ctx.restore()
    }
    const phase=ramp(F.ink.shore,F.ink.shore+1.39,dt)
    pool(u,v,size*2.9,'#ffd589',k*.27)
    pool(u,v,size,'#773d29',k);pool(u,v,size*.67,'#ffe7ac',k)
    if(phase>0&&phase<1){
      const [rx,ry,rd]=coast?.length?project(coast[0][0],.014,coast[0][1]):[u,v,d]
      if(rd>.4)pool(rx,ry,size*(1+5*phase),'#fff3c5',k*(1-phase),true)
    }
    const labelTime=a.id==='montreal'?t-22.47:dt
    labels.push([a.name,a.label||a.ll,.062,k*ramp(.08,.64,labelTime)*(1-ramp(3.6,6,labelTime)),false,a.id])
  }
  const river=atlas.captions||[
    {name:'Lac Saint-Louis',ll:[-73.708,45.412],at:[3.6,5.3]},
    {name:'Rapides de Lachine',ll:[-73.581,45.428],at:[7.89,9.29]},
    {name:'Îles de Boucherville',ll:[-73.48,45.608],at:[16.85,21.6]},
    {name:'Varennes',ll:[-73.433,45.681],at:[19,23.5]}
  ]
  for(const {name,ll,at:[a,b]} of river)
    labels.unshift([name,ll,.06,ramp(a,a+.45,t)*(1-ramp(b-.64,b,t)),true])
  const heights={champlain:.471,habitat:.17,biosphere:.241,cartier:.43,lock:.321,stade:.568,port:.366,refinery:.546}
  for(const spot of atlas.places){
    const [begin,duration]=F.landmarks[spot.kind]
    const a=begin+duration*.63
    labels.unshift([spot.name,spot.label||spot.ll,heights[spot.kind],ramp(a,a+.58,t)*(1-ramp(a+1.56,a+2.12,t)),false])
  }
  for(const h of atlas.hills)
    labels.push([h.name,h.ll,(atlas.heightAt?atlas.heightAt(...xy(h.ll)):h.height)+.06,ramp(8,9,t)*(1-ramp(24,27,t))*.79,false])
  const size=Math.max(phone?13:12,Math.min(23,H*.021)),used=[]
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [name,ll,height,alpha,water,id] of labels){
    if(!name||alpha<.003)continue
    const [x,z]=xy(ll),[u,v0,d]=project(x,height,z)
    if(d<.3||d>eye[1]*3.6+17)continue
    const v=v0+(water?0:size*(id==='notre-dame'?1.29:-1.24))
    ctx.font=(water?'italic ':'')+size+'px "Intro Fell", Georgia, serif'
    const half=ctx.measureText(name).width*.5+6
    const margin=Math.min(u-half,W-u-half,v-size,H-v-size)
    let opacity=alpha*ramp(1,22,margin)*ramp(.27,.71,d)*(1-ramp(eye[1]*3.5+10,eye[1]*3.6+17,d))
    if(u+half>W-140&&v<72)opacity*=ramp(50,72,v)
    for(const [cx,cy,cw,ca] of used){
      const gap=Math.max(Math.abs(cx-u)-cw-half,Math.abs(cy-v)-size*1.4)
      opacity*=1-(1-ramp(-3,10,gap))*clamp(ca*1.5)
    }
    if(opacity<.025)continue
    used.push([u,v,half,opacity])
    ctx.globalAlpha=clamp(opacity);ctx.strokeStyle='rgba(242,226,189,.92)'
    ctx.lineWidth=3;ctx.fillStyle=water?'#26454a':'#48382a'
    ctx.strokeText(name,u,v);ctx.fillText(name,u,v)
  }
  ctx.restore()
}
