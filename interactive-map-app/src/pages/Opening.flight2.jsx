import { useEffect, useRef, useState } from 'react'
import IntroFlight from '../components/introFlight2/IntroFlight.jsx'
import { FLIGHT, realSeconds, CRAFT_LOOK } from '../components/introFlight2/flightConfig.js'
import { useMapTransition } from '../components/mapTransition/mapTransitionContext.js'
import { getIntroLanguage, INTRO_LANGUAGE_KEY } from '../components/opening/introLanguage.js'
import { createIntroAudio } from '../components/opening/introAudio.js'
import { introConfig } from '../components/opening/introConfig.js'

// The intro follows the map's language if one was chosen there (Dec 17).
function startLanguage(){
  try{
    const saved=localStorage.getItem('atlas-lang')
    if(saved)return saved==='EN'?'en':'fr'
  }catch{ /* storage unavailable */ }
  return getIntroLanguage()
}

// Keep the bell and paper mechanism up front. A single distant call
// precedes the glide, then the waterfront takes over until the climb.
const FLIGHT_AUDIO={
  ...introConfig.audio,
  spatial:CRAFT_LOOK,
  files:{bell:'BellShort.mp3',wind:'Wind.mp3',river:'River.mp3',seagull:'Seagull.mp3',
    paperTurn:'PaperTurn.mp3',paperFold:'PaperFold.mp3',rise:'CompassRise.mp3',
    turn1:'CompassTurn.mp3',turn2:'CompassTurn2.mp3',turn3:'CompassTurn3.mp3',needle:'CompassNeedle.mp3',sink:'CompassSink.mp3'},
  // Paper files re-exported louder and brighter (Dec 18), so lower gains:
  // in the mix about 4 dB above before, to be heard over the wind.
  paperTurnVolume:.29,paperFoldVolume:.22,
  // The compass's gears (Dec 22), clear above the wind.
  riseVolume:.95,turn1Volume:.62,turn2Volume:.62,turn3Volume:.62,needleVolume:.5,sinkVolume:.4,
  bellVolume:2,seagullVolume:CRAFT_LOOK?.92:2,
  windVolume:1.2,windFadeInMs:2600,
  riverVolume:1.5,riverFadeInMs:2400,
  riverDuckVolume:1.1,riverDuckFadeMs:1200,
  finalFadeOutMs:1500,
  ambient:{...introConfig.audio.ambient,windVolume:.6,riverVolume:.75,transitionMs:2600}
}
// Wind recedes first. Leave the last pulse and the bell in quiet air.
const WIND_AFTER_MS=1200,SKIP_FADE_MS=700
const AWAY_FADE_MS=Math.round(1000*(CRAFT_LOOK
  ?realSeconds(FLIGHT.cues.away,FLIGHT.ink.last)
  :realSeconds(FLIGHT.cues.away,FLIGHT.title[0])-1.5))

// /intro?at=17.9 shows the flight stopped at that moment (flight seconds),
// for checking a frame or taking a screenshot (Dec 19). No sound.
const stillAt=(()=>{
  try{const v=new URLSearchParams(location.search).get('at');return v!=null&&v!==''&&Number.isFinite(+v)?+v:undefined}
  catch{return undefined}
})()

export default function Opening(){
  const { phase, start, openingReady }=useMapTransition()
  const departing=phase==='opening'||phase==='covering'
  const [lang,setLang]=useState(startLanguage)
  const audio=useRef(null)
  const windTimer=useRef(undefined)
  const folds=useRef(0)
  useEffect(()=>{
    const sound=createIntroAudio(FLIGHT_AUDIO)
    audio.current=sound
    return ()=>{clearTimeout(windTimer.current);sound.dispose();audio.current=null}
  },[])
  // English / French switch on the opening screen; the map opens in the same
  // language (it reads atlas-lang).
  const choose=code=>{
    setLang(code)
    try{sessionStorage.setItem(INTRO_LANGUAGE_KEY,code);localStorage.setItem('atlas-lang',code.toUpperCase())}catch{ /* storage unavailable */ }
  }
  const begin=()=>{
    const sound=audio.current
    if(!sound)return
    clearTimeout(windTimer.current)
    folds.current=0
    sound.begin()
    windTimer.current=setTimeout(()=>sound.zoom(),WIND_AFTER_MS)
  }
  const cue=(name,detail)=>{
    const sound=audio.current
    if(!sound)return
    if(name==='space')sound.position(detail)
    else if(name==='daybreak'&&CRAFT_LOOK)sound.daybreak()
    else if(name==='echo')sound.echo()
    else if(name==='river')sound.network()
    else if(name==='tick')sound.play('turn'+(1+[0,1,2,1,0,2,0,1,2][detail.step]))
    else if(name==='gear')sound.play(detail.part)
    else if(name==='foley'){
      if(detail.kind==='call')sound.play('seagull',180,3150,850)
      else sound.foley(detail.kind)
    }
    else if(name==='landmark'){
      sound.play(folds.current++%2?'paperFold':'paperTurn')
      if(!CRAFT_LOOK&&(detail?.kind==='port'||detail?.kind==='centrale'))sound.seagull()
    }
    else if(name==='away'){
      sound.quiet(4000)
      sound.glide('river',[[AWAY_FADE_MS,0]],'in')
      sound.glide('wind',[[AWAY_FADE_MS*(CRAFT_LOOK?.81:1),0]],'in')
    }
  }
  const skip=()=>audio.current?.stop(SKIP_FADE_MS)
  const explore=()=>{
    audio.current?.stop()
    start()
  }
  return (
    <main className="opening-page prototype-main" inert={phase!=='idle'}
      data-map-transition={departing?'departing':undefined}>
      <IntroFlight lang={lang} onLang={choose} onReady={openingReady}
        onBegin={begin} onExplore={explore} onSkip={skip} onCue={cue} time={stillAt} />
    </main>
  )
}
