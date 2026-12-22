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

// The first intro's sounds, back on the flight (Dec 18), from
// components/opening/introAudio.js:
// - the tap that starts the flight rings the bell, and the wind rises over
//   the dive to the compass;
// - the river comes in as the flight reaches the water (cue "river");
// - gulls call at the port, and the river steps back a little for them;
// - as the camera climbs away (cue "away", 21.5 s) everything fades out
//   slowly: a gentle start, then sinking evenly in decibels into silence
//   (introAudio.js, glide 'in'), silent before the title appears (34.5 s). Skip and Explore fade out
//   at once.
//   Earlier on Dec 18: one straight 9 s fade (it hung on and then dropped
//   away), then the wind rising and staying under the title.
// Levels set from the recordings' loudness (EBU R128), the whole flight about
// -27 LUFS with peaks under -6 dBFS: bell and gulls in front (-24, -28 LUFS),
// wind (-30) and river (-28) under them, the quiet loop about 8 dB lower.
// The first intro's levels (introConfig.js) had the river at gain 3, about
// 10 dB above everything else, dropping 16 dB when the gulls called.
// CarPassing.mp3 is left out: a close roadside recording, the loudest of the
// five, it broke the calm of the flight 400 m up.
// Also (Dec 18, later): paper folds as each landmark rises (two sounds, in
// turn), quietly (about -30 LUFS), and the compass rose's gear clicks at
// each of its nine steps (rebuilt heavier after a first try sounded
// electronic; a lock sound at the end was left out). A second close gull call and a ship's horn
// were tried and left out: the mix was clearer without them.
const FLIGHT_AUDIO={
  ...introConfig.audio,
  spatial:CRAFT_LOOK,
  files:{bell:'BellShort.mp3',wind:'Wind.mp3',river:'River.mp3',seagull:'Seagull.mp3',
    paperTurn:'PaperTurn.mp3',paperFold:'PaperFold.mp3',tick:'CompassTick.mp3'},
  // Paper files re-exported louder and brighter (Dec 18), so lower gains:
  // in the mix about 4 dB above before, to be heard over the wind.
  paperTurnVolume:.29,paperFoldVolume:.22,
  // The compass, rebuilt heavier and at full level (Dec 18), about -32 LUFS.
  tickVolume:.24,
  bellVolume:2,seagullVolume:2,
  windVolume:1.2,windFadeInMs:2600,
  riverVolume:1.5,riverFadeInMs:2400,
  riverDuckVolume:1.1,riverDuckFadeMs:1200,
  finalFadeOutMs:1500,
  ambient:{...introConfig.audio.ambient,windVolume:.6,riverVolume:.75,transitionMs:2600}
}
// The fade as the camera climbs away ends 1.5 s before the title.
// Dec 19: measured in real time from the flight's pace (was a fixed 11.5 s;
// with the slower pace it is about 13 s).
const WIND_AFTER_MS=1200,SKIP_FADE_MS=700
const AWAY_FADE_MS=Math.round((realSeconds(FLIGHT.cues.away,FLIGHT.title[0])-1.5)*1000)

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
    else if(name==='river')sound.network()
    else if(name==='tick')sound.play('tick')
    else if(name==='landmark'){
      sound.play(folds.current++%2?'paperFold':'paperTurn')
      // Gulls call at the port and at the dam's white water (Dec 19).
      if(detail?.kind==='port'||detail?.kind==='centrale')sound.seagull()
    }
    else if(name==='away'){
      sound.quiet(4000)
      sound.glide('river',[[AWAY_FADE_MS,0]],'in')
      sound.glide('wind',[[AWAY_FADE_MS,0]],'in')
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
