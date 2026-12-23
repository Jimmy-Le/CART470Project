import * as THREE from 'three'

// One print sheet, with gutters so neighbouring facades don't bleed into
// each other as they recede. Rows are cottages, duplexes and triplexes.
export const masonry=[0xb56243,0xcab799,0x99543e,0xd9ab70,0x9d8575,0xe2cba7]
export function printFacades(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const ctx=canvas.getContext('2d')
  const rect=(x,y,w,h,color)=>{
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
  }
  rect(0,0,1024,512,'white')
  for(let floors=1;floors<=3;floors++)for(let style=0;style<masonry.length;style++){
    ctx.save()
    ctx.translate(style*128,128*(floors-1))
    const wall='#'+masonry[style].toString(16)
    const stone=style===1||style===4
    const trim=stone?'#ede1c0':'#f0ce94',iron='#423c35'
    rect(0,0,128,128,wall)
    const course=stone?10:5
    for(let y=0;y<128;y+=course){
      rect(0,y,128,1,'#ffedc939')
      for(let x=(y/course%2)*10;x<128;x+=20)rect(x,y,1,course,'#50392236')
    }
    rect(0,112,128,16,'#796654')
    const step=96/floors
    for(let level=0;level<floors;level++){
      const base=111-level*step
      for(let bay=0;bay<3;bay++){
        const door=bay===0&&(level<2||style===2)
        const x=16+bay*36,y=base-step*.76,h=door?step*.77:step*.58
        rect(x-2,y-2,27,h+4,trim)
        rect(x,y,23,h,door?'#385553':'#383a38')
        rect(x+2,y+2,19,h*.43,((style+bay+level)%7)?'#718481':'#f9d790')
        rect(x+10,y,2,h,trim)
        rect(x,y+h*.45,23,2,trim)
        rect(x-4,y+h+1,31,3,trim)
        if(stone)rect(x+7,y-5,9,5,'#fff0ce')
      }
      if(level>0){
        rect(10,base,108,3,iron)
        rect(10,base-10,108,1.8,iron)
        for(let x=11;x<119;x+=6)rect(x,base-10,1,10,iron)
      }
    }
    rect(0,6,128,7,iron)
    for(let x=8;x<124;x+=9)rect(x,10,4,5,trim)
    rect(0,5,128,2,trim)
    ctx.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  return map
}
