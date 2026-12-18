import { useState } from 'react'
import IntroFlight from '../components/introFlight2/IntroFlight.jsx'
import { useMapTransition } from '../components/mapTransition/mapTransitionContext.js'
import { getIntroLanguage, INTRO_LANGUAGE_KEY } from '../components/opening/introLanguage.js'

// The intro follows the map's language if one was chosen there (Dec 17).
function startLanguage(){
  try{
    const saved=localStorage.getItem('atlas-lang')
    if(saved)return saved==='EN'?'en':'fr'
  }catch{ /* storage unavailable */ }
  return getIntroLanguage()
}

export default function Opening(){
  const { phase, start, openingReady }=useMapTransition()
  const departing=phase==='opening'||phase==='covering'
  const [lang,setLang]=useState(startLanguage)
  // English / French switch on the opening screen; the map opens in the same
  // language (it reads atlas-lang).
  const choose=code=>{
    setLang(code)
    try{sessionStorage.setItem(INTRO_LANGUAGE_KEY,code);localStorage.setItem('atlas-lang',code.toUpperCase())}catch{ /* storage unavailable */ }
  }
  return (
    <main className="opening-page prototype-main" inert={phase!=='idle'}
      data-map-transition={departing?'departing':undefined}>
      <IntroFlight lang={lang} onLang={choose} onReady={openingReady}
        onExplore={start} onSkip={()=>{}} onCue={()=>{}} />
    </main>
  )
}
