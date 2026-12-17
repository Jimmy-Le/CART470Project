import IntroFlight from '../components/introFlight2/IntroFlight.jsx'
import { useMapTransition } from '../components/mapTransition/mapTransitionContext.js'
import { getIntroLanguage } from '../components/opening/introLanguage.js'

export default function Opening(){
  const { phase, start, openingReady }=useMapTransition()
  const departing=phase==='opening'||phase==='covering'
  return (
    <main className="opening-page prototype-main" inert={phase!=='idle'}
      data-map-transition={departing?'departing':undefined}>
      <IntroFlight lang={getIntroLanguage()} onReady={openingReady}
        onExplore={start} onSkip={()=>{}} onCue={()=>{}} />
    </main>
  )
}
