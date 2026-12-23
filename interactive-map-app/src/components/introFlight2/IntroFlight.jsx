import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FLIGHT as F, paceAt } from './flightConfig.js'
import { ramp, clock } from './channels.js'
import { setIdle } from './sequence.js'
import atlas from './atlas.generated.json'
import './IntroFlight.css'

const base=import.meta.env.BASE_URL+'intro/v2/'
const motion='(prefers-reduced-motion: reduce)'

function emphasize(line){
  const s=line.replace(/<\/?(?:em|i)>|\*/gi,'')
  return s.split(/(\bconnections?\b|\bconnexions?\b|\bliens?\b)/gi)
    .map((word,i)=>i%2?<em key={i}>{word}</em>:word)
}

// time is an optional deterministic capture position in master seconds.
// onBegin: the visitor started the flight (a tap on the waiting map, or
// Watch again), called inside the click so the browser lets sound start
// (Dec 18). onCue(name, cue): cue.kind names the landmark of a 'landmark' cue.
export default function IntroFlight({lang='en',onLang,onBegin,onExplore,onSkip,onCue,onReady,time,onCaptureReady}){
  const root=useRef(null),host=useRef(null),still=useRef(null),soft=useRef(null)
  // Each replay mounts a fresh flight (Dec 17: "watch again" button).
  const [run,setRun]=useState(0)
  const state=useRef({}),actions=useRef({})
  const [done,setDone]=useState(false)
  // Opening act: the map waits for a tap (not after Watch again).
  const [waiting,setWaiting]=useState(!Number.isFinite(time))
  const text=atlas.copy[lang]||atlas.copy.en
  const capture=Number.isFinite(time)
  useLayoutEffect(()=>{actions.current={onCue,onBegin,onReady,onExplore,onSkip,lang,onCaptureReady}})

  useLayoutEffect(()=>{
    const el=root.current,container=host.current,ref=still.current,blurred=soft.current
    const mq=window.matchMedia(motion)
    const phone=window.matchMedia('(max-width: 740px), (pointer: coarse) and (max-width: 1024px)').matches
    const requested=new URLSearchParams(location.search).get('quality')
    const forced=['high','medium','low'].includes(requested)?requested:null
    const fit=()=>{
      const w=el.clientWidth,h=el.clientHeight,compact=atlas.compact&&w/h<1.69
      const src=base+(compact?atlas.compact:atlas.reference)
      if(ref.getAttribute('src')!==src)ref.setAttribute('src',src)
    }
    // Behind the title (Dec 17): a blurred copy of the map's opening view,
    // drawn once into a small canvas that covers the screen, faded in over
    // the flight; the 3D scene then stops drawing. Was: a CSS blur on the
    // live WebGL canvas (heavy, it stuttered) and a sharp still that did not
    // reach the sides of wide screens.
    const paintSoft=()=>{
      if(!ref.naturalWidth)return
      const ctx=blurred.getContext('2d')
      blurred.width=960;blurred.height=Math.round(960*ref.naturalHeight/ref.naturalWidth)
      ctx.filter='blur(6px) brightness(1.05) saturate(.85)'
      ctx.drawImage(ref,-24,-14,blurred.width+48,blurred.height+28)
    }
    ref.addEventListener('load',paintSoft)
    if(ref.complete)paintSoft()
    fit()
    const observer=new ResizeObserver(fit);observer.observe(el)
    clock.wall=0
    let auto=!forced&&!phone&&!capture,previous=null,elapsed=0,hold=!capture&&run===0,idle=0
    const samples=[]
    const playback={complete:false,leaving:false,ready:false,disposed:false}
    state.current=playback
    let stage,raf,last=-F.prelude,firstPaint=false
    let drawToken=0
    const ready=()=>{
      if(firstPaint||playback.disposed)return
      firstPaint=true
      actions.current.onReady?.()
    }
    const show=(t,clean=false)=>{
      const style=el.style
      style.setProperty('--hf-fx',1-ramp(...F.fxOut,t))
      // The soft map comes in under the title (was ramp(...F.dissolve,t)).
      style.setProperty('--hf-map',ramp(F.title[0],F.title[0]+1.4,t))
      for(const [key,range] of [['title',F.title],['one',F.lines[0]],['two',F.lines[1]],['go',F.explore]]){
        style.setProperty('--hf-'+key,clean?0:ramp(...range,t))
      }
      el.dataset.time=t.toFixed(3)
      // Once the soft map covers it, the 3D scene stops drawing.
      if(stage&&playback.ready&&(t<F.title[0]+1.45||capture)){
        const field=stage.draw(t,actions.current.lang)
        if(field)actions.current.onCue?.('space',field)
      }
    }
    function finish(skipped=false){
      if(playback.complete||playback.disposed)return
      playback.complete=true;playback.ready=false;cancelAnimationFrame(raf)
      show(F.duration);setDone(true)
      stage?.dispose();stage=undefined
      if(ref.complete)ready()
      else ref.decode().then(ready,ready)
      if(skipped)actions.current.onSkip?.()
    }
    playback.skip=()=>finish(true)
    playback.begin=()=>{if(hold&&!playback.complete){hold=false;setWaiting(false);actions.current.onBegin?.()}}
    playback.explore=()=>{
      if(!playback.complete||playback.leaving||capture)return
      playback.leaving=true
      // Straight into the cloud transition (Dec 17): the clouds close over
      // the soft map and the title, and open on /map. Was: the title was
      // cleared and the sharp map shown for two frames before start().
      el.classList.add('hf-leaving')
      actions.current.onExplore?.()
    }
    function fail(e){
      if(playback.disposed||playback.complete)return
      el.dataset.error=String(e)
      console.error('IntroFlight',e)
      finish()
    }
    function tick(now){
      if(playback.disposed||playback.complete)return
      if(document.hidden){raf=requestAnimationFrame(tick);return}
      const dt=previous===null?0:Math.max(0,now-previous)
      previous=now;elapsed+=dt;clock.wall+=dt*.001
      try{
        if(auto&&dt>0){
          samples.push(dt)
          if(elapsed>=F.budget.probeMs){
            auto=false
            const level=playback.pick(samples,phone)
            if(level!==stage.quality)stage.configure(level)
            stage.upgrade()
          }
        }
        // Phones play at the same pace as desktops (Dec 19; they ran 1.35x
        // faster: rate (F.duration-1)/(F.phoneDuration-1) at low quality).
        const rate=1
        if(hold){idle+=dt*.001;setIdle(idle)}
        // Dec 19: the flight's clock runs at FLIGHT.pace (slower than real time).
        const t=hold?-F.prelude:Math.min(F.duration,last+dt*.001*paceAt(last)*(last<0||elapsed<=1000?1:rate))
        for(const cue of stage.plan.cues)if(cue.t>last&&cue.t<=t)actions.current.onCue?.(cue.name,cue)
        last=t;show(t)
        if(t>=F.duration)finish()
        else raf=requestAnimationFrame(tick)
      }catch(error){fail(error)}
    }
    const visibility=()=>{previous=null}
    const change=()=>{if(mq.matches&&!capture)finish()}
    const key=e=>{
      if(e.target?.closest?.('.hf-lang'))return
      if(capture||e.repeat||e.metaKey||e.ctrlKey||e.altKey||['Shift','Control','Alt','Meta','Tab'].includes(e.key))return
      if(playback.complete){e.preventDefault();playback.explore()}
      else if(hold&&e.key!=='Escape'){e.preventDefault();playback.begin()}
      else if(e.key==='Escape'){e.preventDefault();playback.skip()}
    }
    async function boot(){
      // Do not allocate WebGL, start a clock, or request the chart on a reduced-motion visit.
      if(!capture&&mq.matches){finish();return}
      try{
        const {makeStage,pickQuality}=await import('./stage.js')
        if(playback.disposed||playback.complete)return
        playback.pick=pickQuality
        stage=makeStage(container,atlas,{phone,quality:forced||(phone?'low':'high'),capture,base,onFailure:fail})
        await stage.ready
        if(playback.disposed||playback.complete)return
        playback.ready=true
        show(-F.prelude);ready()
        if(!capture){
          if(!auto)stage.upgrade()
          raf=requestAnimationFrame(tick);return
        }
        await Promise.all([ref.decode(),document.fonts.ready,stage.upgrade()])
        if(playback.disposed||playback.complete)return
        actions.current.onCaptureReady?.(t=>stage.draw(t,actions.current.lang))
        playback.seek(playback.requested??0)
      }catch(e){fail(e)}
    }
    playback.seek=value=>{
      playback.requested=value
      if(!playback.ready||playback.disposed)return
      const n=++drawToken
      delete el.dataset.frame
      const t=Math.max(-F.prelude,Math.min(value,F.duration))
      clock.wall=t;show(t);setDone(t>=F.duration)
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!playback.disposed&&drawToken===n)el.dataset.frame=String(t)
      }))
    }
    show(-F.prelude)
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('keydown',key)
    mq.addEventListener('change',change)
    boot()
    return ()=>{
      playback.disposed=true;observer.disconnect();cancelAnimationFrame(raf);stage?.dispose()
      ref.removeEventListener('load',paintSoft)
      document.removeEventListener('visibilitychange',visibility)
      window.removeEventListener('keydown',key)
      mq.removeEventListener('change',change)
    }
  },[capture,run])
  useEffect(()=>{if(capture)state.current.seek(time)},[capture,time])
  return (
    <section className="hf" ref={root} lang={lang} aria-label={text.title}
      onClick={()=>{if(done)state.current.explore();else state.current.begin?.()}}>
      <div className="hf-world" ref={host} aria-hidden="true"/>
      <div className="hf-end" aria-hidden="true"><img ref={still} className="hf-still" alt="" draggable={false}/><canvas ref={soft} className="hf-soft"/></div>
      {onLang&&(waiting||done)&&<div className="hf-lang" role="group" aria-label={lang==='fr'?'Choisir la langue':'Choose language'}
        onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()}>
        {[['fr','Français'],['en','English']].map(([code,name],i)=><span key={code}>
          {i>0&&<span className="hf-lang-sep" aria-hidden="true">·</span>}
          <button type="button" lang={code} aria-pressed={lang===code} onClick={()=>onLang(code)}>{name}</button>
        </span>)}
      </div>}
      {waiting&&!done&&<div className="hf-prompt">
        <h2>{text.title}</h2>
        <p>{text.begin||(lang==='fr'?'Touchez pour commencer':'Tap to begin')}</p>
      </div>}
      <div className="hf-copy">
        <h1>{text.title}</h1>
        {text.paragraphs.map((line,i)=><p key={i} className={i?'hf-two':'hf-one'}>{emphasize(line)}</p>)}
        <div className="hf-actions">
          <button className="hf-explore" type="button" disabled={!done}
            onClick={e=>{e.stopPropagation();state.current.explore()}}>{text.explore}</button>
        </div>
      </div>
      {/* Top right: Skip during the flight, then Watch again in its place (Dec 17). */}
      {done
        ?<button type="button" className="hf-skip hf-replay"
          onClick={e=>{e.stopPropagation();setDone(false);setWaiting(false);setRun(n=>n+1);actions.current.onBegin?.()}}>{text.replay||(lang==='fr'?'Revoir':'Watch again')}</button>
        :<button type="button" className="hf-skip"
          onClick={e=>{e.stopPropagation();state.current.skip()}}>{text.skip}</button>}
    </section>
  )
}
