// Run against a local Vite dev server. No app routes or production flags are needed.
import { chromium } from 'playwright'
import { mkdirSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
const base=new URL(process.argv[2]||'http://localhost:5173/')
const lang=process.argv[3]==='fr'?'fr':'en'
if(!['localhost','127.0.0.1','[::1]'].includes(base.hostname))throw Error('Use the local Vite origin')
const browser=await chromium.launch({headless:process.argv[5]!=='visible'})
const fixture=mkdtempSync('intro-preview-')
const fixturePath=fixture+'/index.html'
try {
  writeFileSync(fixturePath,`<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><div id="r"></div>
    <script type="module">
      import React from 'react'
      import {createRoot} from 'react-dom/client'
      import Intro from '/src/components/introFlight2/IntroFlight.jsx'
      const root=createRoot(document.getElementById('r'))
      window.seek=time=>root.render(React.createElement(Intro,{lang:"${lang}",time,onCaptureReady:fn=>window.paintFlight=fn}))
      window.seek(0)
    </script>`)
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,reducedMotion:'no-preference'})
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  const url=new URL(fixturePath,base)
  const dir='intro-stills-'+lang
  mkdirSync(dir,{recursive:true})
  async function load(level){
    url.searchParams.set('quality',level)
    await page.goto(url.href)
    await page.waitForFunction(()=>{
      const el=document.querySelector('.hf')
      if(el?.dataset.error)throw Error(el.dataset.error)
      return el?.dataset.frame==='0'&&!!window.paintFlight
    },null,{timeout:90000})
  }
  const report={}
  if(process.argv[4]!=='stills-only')for(const level of ['low','medium','high']){
    await load(level)
    report[level]=await page.evaluate(async()=>{
      const tick=()=>new Promise(requestAnimationFrame)
      const dt=[],cpu=[]
      let prev=await tick()
      for(let i=-20;i<200;i++){
        const begin=performance.now()
        window.paintFlight(Math.max(0,i)*.185)
        const submitted=performance.now()
        const now=await tick()
        if(i>=0){dt.push(now-prev);cpu.push(submitted-begin)}
        prev=now
      }
      dt.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b)
      return {medianIntervalMs:dt[100],p95IntervalMs:dt[189],medianSubmissionMs:cpu[100],
        texture:document.querySelector('.hf-world').dataset.texture}
    })
    console.log(level,report[level])
  }
  await load('high')
  for(const t of [0,2,4,6,8,10,11,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40]){
    await page.evaluate(t=>window.seek(t),t)
    await page.waitForFunction(t=>{
      const el=document.querySelector('.hf')
      if(el?.dataset.error)throw Error(el.dataset.error)
      return el?.dataset.frame===String(t)
    },t,{timeout:60000})
    await page.screenshot({path:dir+'/'+String(t).padStart(2,'0')+'.png'})
  }
  await page.evaluate(()=>document.querySelector('.hf-copy').style.display='none')
  const clean=await page.screenshot({path:dir+'/handoff.png'})
  await page.evaluate(()=>document.querySelector('.hf-end').style.opacity='0')
  const flat=await page.screenshot({path:dir+'/orthographic.png'})
  for(const [key,pixels] of [['handoff',clean],['orthographic',flat]]){
  const check=await page.evaluate(async bytes=>{
    const img=new Image()
    img.src='data:image/png;base64,'+bytes
    await img.decode()
    const source=document.querySelector('.hf-still')
    const w=source.naturalWidth,h=source.naturalHeight
    if(w!==1920||h!==1080)return {wrongSize:[w,h]}
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    const ctx=c.getContext('2d',{willReadFrequently:true})
    const rgba=o=>{ctx.drawImage(o,0,0);return ctx.getImageData(0,0,w,h).data}
    const a=rgba(source),b=rgba(img)
    let mismatch=0,max=0
    for(let i=0;i<a.length;i+=4){
      const err=Math.max(...[0,1,2].map(k=>Math.abs(a[i+k]-b[i+k])))
      if(err)mismatch++
      max=Math.max(err,max)
    }
    ctx.globalAlpha=.5;ctx.drawImage(source,0,0)
    return {mismatch,max,png:c.toDataURL().split(',')[1]}
  },pixels.toString('base64'))
  if(check.wrongSize)throw Error('Unexpected reference size '+check.wrongSize)
  writeFileSync(dir+'/'+key+'-50.png',Buffer.from(check.png,'base64'))
  report[key]={mismatch:check.mismatch,max:check.max}
  console.log(key,report[key])
  }
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
  if(report.handoff.mismatch)process.exitCode=1
} finally {
  await browser.close()
  unlinkSync(fixturePath);rmdirSync(fixture)
}
