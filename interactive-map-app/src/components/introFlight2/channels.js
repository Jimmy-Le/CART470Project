export const east = 77.8663024839, north = 111.195
export const xy = ([lon,lat]) => [(lon + 73.65)*east,(45.52-lat)*north]
export const inverse = ([x,z]) => [x/east-73.65,45.52-z/north]
export const mix = (a,b,t) => a+(b-a)*t
export const clamp = x => Math.max(0,Math.min(1,x))
export function ramp(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}

// Two needle turns. Leave more time for the raking light on the open rose.
export function solarTurn(t){
  const u=clamp((t+5.5)/8.5)
  // Round off the initial push and final stop without changing mid-flight timing.
  const ease=x=>x*x*(2-x)
  const edge=.085
  const s=u<edge?edge*ease(u/edge):u>1-edge?1-edge*ease((1-u)/edge):u
  const progress=s+.022*Math.sin(2*Math.PI*s)
  return 4*Math.PI*(progress-1)
}

// Real seconds since the intro mounted (Dec 19). The flight's own time (t)
// now runs slower than the clock (see FLIGHT.pace); wing beats and other
// living motion use this instead, so birds don't flap in slow motion.
export const clock={wall:0}

// Is a point (km) on screen, with a margin for the object's size r?
export function inView(view,x,y,z,r=.1){
  if(!view)return false
  const [u,v,d]=view.project(x,y,z)
  if(d<=.05)return false
  const m=.06+r*view.f/d
  return u>-m&&u<1+m&&v>-m&&v<1+m
}

// Things that come and go without being seen to (Dec 19, Tianshun: a boat
// popped up in front of the camera). want: whether the thing should be
// there now. It appears, and goes, only while it is off screen; a jump in
// time (a still frame, ?at=) sets it straight away.
export function revealer(){
  let shown=false,last=null
  return (want,view,t,x,y,z,r)=>{
    if(last===null||Math.abs(t-last)>.5||!view)shown=want
    else if(want!==shown&&!inView(view,x,y,z,r))shown=want
    last=t
    return shown
  }
}

// map-meta.json specifies the chart size and horizontal correction.

export const km=1745.99252/north,origin=[764.1392922083269,504.97912138950085]
export const fromMap=([x,y])=>[(x-origin[0])/km,(y-origin[1])/km]
export const toMap=([x,z])=>[origin[0]+km*x,origin[1]+km*z]
export function frame(aspect){
  const [x,z]=fromMap([700,450]),height=Math.max(900,1400/aspect)/km
  return {x,z,width:height*aspect,height}
}
const mouths = {
  'montreal|bizard':[-73.872,45.484],
  'montreal|visitation':[-73.676,45.568],
  'montreal|sainte-helene':[-73.549,45.506],
  'montreal|soeurs':[-73.575,45.458],
  'jesus|visitation':[-73.65,45.593],
  'jesus|bizard':[-73.833,45.527],
  'jesus|sainte-therese':[-73.533,45.687]
}

export function traceChannels(grid,islands,edges) {
  const {w,h,depth,scale,pixel,world,ox,oz,sz}=grid, result=[]
  const at=Object.fromEntries(islands.map(a=>[a.id,a.ll]))
  const score=new Float32Array(w*h), visited=new Int16Array(w*h), prev=new Int32Array(w*h)
  // Waterways such as the Lachine Canal may be disconnected at a lock.
  // Only snap to a coast in the main connected catchment.
  const seen=new Uint8Array(depth.length), q=new Int32Array(depth.length)
  let biggest=0, seed=0
  function flood(i,value){
    let count=1
    q[0]=i;seen[i]=value
    for(let j=0;j<count;j++){
      const a=q[j]
      for(const b of [a-1,a+1,a-w,a+w])if(depth[b]&&seen[b]!==value){
        seen[b]=value;q[count++]=b
      }
    }
    return count
  }
  for(let i=0;i<depth.length;i++)if(depth[i]&&!seen[i]){
    const n=flood(i,1)
    if(n>biggest){biggest=n;seed=i}
  }
  flood(seed,2)
  let pass=0
  function coast(a,b){
    const [x,y]=pixel(mouths[a+'|'+b]||at[a]),[u,v]=pixel(at[b])
    let best=Infinity,idx=-1
    for(let r=0;r<16*scale&&r<best*1.7+6;r++){
      for(let k=-r;k<=r;k++)for(const [dx,dy] of [[r,k],[-r,k],[k,r],[k,-r]]){
        const i=(Math.floor(y)+dy)*w+Math.floor(x)+dx
        if(!(depth[i]>0&&seen[i]===2))continue
        const d=Math.hypot(dx,dy)-.34*(dx*(u-x)+dy*(v-y))/(Math.hypot(u-x,v-y)||1)
        if(d<best){idx=i;best=d}
      }
    }
    if(idx<0)throw Error('No water adjacent to '+a)
    return idx
  }
  function route(start,goal){
    pass++
    const heap=[],gx=goal%w,gy=goal/w|0
    function push(i,g,p) {
      score[i]=g; visited[i]=pass; prev[i]=p
      const dx=Math.abs(i%w-gx),dy=Math.abs((i/w|0)-gy)
      const node=[i,g+Math.max(dx,dy)+.4142*Math.min(dx,dy)]
      let j=heap.length
      while(j>0&&heap[(j-1)>>1][1]>node[1]){heap[j]=heap[(j-1)>>1];j=(j-1)>>1}
      heap[j]=node
    }
    push(start,0,-1)
    while(heap.length){
      const i=heap[0][0],tail=heap.pop()
      if(heap.length){
        let k=0
        while(2*k+1<heap.length){
          let child=2*k+1
          if(child+1<heap.length&&heap[child+1][1]<heap[child][1])child++
          if(heap[child][1]>=tail[1])break
          heap[k]=heap[child];k=child
        }
        heap[k]=tail
      }
      if(i===goal){
        const seq=[]
        for(let a=i;a!==-1;a=prev[a])seq.push(a)
        return seq.reverse()
      }
      if(visited[i]===-pass)continue
      visited[i]=-pass
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const j=i+dy*w+dx,diag=dx*dy
        if(!depth[j]||visited[j]===-pass||(diag&&(!depth[i+dx]||!depth[i+dy*w])))continue
        const value=score[i]+(diag?1.41421:1)*(1+2.45/(.4+depth[j]))
        if(visited[j]!==pass||value<score[j])push(j,value,i)
      }
    }
    return null
  }
  // Traverse all cells a segment enters, even at a shallow grazing angle.
  // Quantize first, so serialization cannot move a vertex across a bank.
  function clear(a,b){
    const fixed=v=>Math.round(v*1e5)*.00001
    const x=fixed(a[0])*scale+ox,y=fixed(a[1])*sz+oz
    const u=fixed(b[0])*scale+ox,v=fixed(b[1])*sz+oz
    let i=Math.floor(x),j=Math.floor(y)
    const endX=Math.floor(u),endY=Math.floor(v),dx=u-x,dy=v-y
    const sx=Math.sign(dx),sy=Math.sign(dy)
    for(;;){
      if(!depth[j*w+i])return false
      if(i===endX&&j===endY)return true
      const tx=i===endX?Infinity:(i+(sx>0?1:0)-x)/dx
      const ty=j===endY?Infinity:(j+(sy>0?1:0)-y)/dy
      if(Math.abs(tx-ty)<1e-9&&(!depth[j*w+i+sx]||!depth[(j+sy)*w+i]))return false
      if(tx<=ty)i+=sx
      if(ty<=tx)j+=sy
    }
  }
  function smooth(seq){
    let p=seq.map(world)
    // Bias lines gently across open reaches. A failed clearance test leaves the
    // current vertex in the original channel. Endpoints stay on the same coast.
    const src=p.slice()
    for(let j=1;j<p.length-1;j++){
      const a=src[Math.max(0,j-8)],b=src[Math.min(p.length-1,j+8)]
      const x=b[0]-a[0],z=b[1]-a[1],s=j/(p.length-1)
      const d=Math.min(.30,(depth[seq[j]]-1)*.45/scale)
      const n=d*Math.sin(s*Math.PI)*Math.sin(4.1*s+pass*1.7+j/scale*.72)/(Math.hypot(x,z)||1)
      const c=[p[j][0]-n*z,p[j][1]+n*x]
      if(clear(p[j-1],c)&&clear(c,p[j+1]))p[j]=c
    }
    for(let n=0;n<3;n++){
      const stride=[10,7,3][n]
      for(let j=1;j<p.length-1;j++){
        const r=Math.min(stride,j,p.length-1-j)
        const c=p[j].map((v,i)=>v*.23+.385*(p[j-r][i]+p[j+r][i]))
        if(clear(p[j-1],c)&&clear(c,p[j+1]))p[j]=c
      }
    }
    const out=[p[0]]
    for(let j=1;j<p.length;){
      let k=Math.min(j+3,p.length-1)
      while(k>j&&!clear(out.at(-1),p[k]))k--
      if(!clear(out.at(-1),p[k]))throw Error('Channel crosses a bank')
      out.push(p[k]); j=k+1
    }
    return out.map(q=>q.map(v=>+v.toFixed(5)))
  }
  for(const [a,b,group,wave] of edges){
    const start=coast(a,b), end=coast(b,a)
    const path=route(start,end)
    if(!path||path.length<2)throw Error('Disconnected water between '+a+' and '+b+'. Check the source polygons.')
    result.push({a,b,group,wave,points:smooth(path)})
  }
  return result
}
