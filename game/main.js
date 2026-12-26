'use strict'
;(async()=>{
 const $=id=>document.getElementById(id)
 const prefs=settings(),audio=soundEngine(prefs.values),game=mission(audio,prefs.values),{w}=game
 const menu=prefs.mount(audio,game,pause)
 const assets={}
 const images=Object.entries({rooms:'art/sectors.png',hardware:'art/hardware.png',hero:'art/hero.png',action:'art/action.png',follow:'art/follow.png',bridge:'art/bridge.png',boarding:'art/boarding.png'})
 await Promise.all([audio.ready,...images.map(async([key,url])=>{const img=assets[key]=new Image();img.src=url;await img.decode()})])
 const screen=$('screen'),ctx=screen.getContext('2d',{alpha:false})
 const layer=document.createElement('canvas'),middle=document.createElement('canvas')
 layer.width=640;layer.height=360;middle.width=1280;middle.height=720
 const g=layer.getContext('2d',{alpha:false}),m=middle.getContext('2d',{alpha:false})
 g.imageSmoothingEnabled=false;m.imageSmoothingEnabled=false;ctx.imageSmoothingQuality='low'
 const draw=art(g,assets,game)
 const keys=new Set(),press=new Set(),touch=new Map()
 let prev=0,acc=0,mode='',label=''
 const has=(...codes)=>codes.some(k=>keys.has(k))
 const tapped=(...codes)=>codes.some(k=>press.has(k))
 const reset=()=>{
   keys.clear();press.clear();touch.clear()
   document.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))
 }
 function sync(){
  const change=w.mode!==mode
  if(change){
   mode=w.mode
   if(mode==='won'&&!w.practice){
    try{
     const key='sector-07:best.v7'+(prefs.values.assist?'-assist':'')
     w.best=Math.min(+localStorage.getItem(key)||Infinity,w.run)
     localStorage.setItem(key,String(w.best))
    }catch{w.best=w.run}
   }
   if(w.practice)w.best=0
   reset()
   $('optionsKey').hidden=mode==='play'
   $('practice').hidden=mode==='play'
   $('practice').textContent=mode==='menu'?'Тренировка со Стражем':'Главное меню'
   $('primary').hidden=mode==='play';$('pause').disabled=!['play','pause'].includes(mode)
   $('primary').textContent=({pause:'Продолжить',menu:'Начать',won:'Ещё раз',lost:'Повторить',play:''})[mode]
   screen.style.cursor=mode==='play'?'none':'default'
  }
  const msg=[w.name,w.goal,w.tip].join('. ')
  if(change||label!==msg){label=msg;screen.setAttribute('aria-label',mode==='play'?msg:'Сектор 07. '+$('primary').textContent+' — Enter')}
 }
 function primary(){if(w.mode!=='play'){game.start();prev=acc=0;sync();screen.focus({preventScroll:true})}}
 function pause(){game.pause();sync();prev=acc=0}
 function full(){if(document.fullscreenElement)document.exitFullscreen();else $('shell').requestFullscreen?.().catch(()=>{})}
 function sound(){menu.mute()}
 $('practice').onclick=()=>{
   if(w.mode==='menu')game.practice()
   else game.home()
   prev=acc=0;sync();screen.focus({preventScroll:true})
 }
 $('primary').onclick=primary;$('pause').onclick=pause;$('sound').onclick=sound;$('full').onclick=full
 function down(key){
  if(!keys.has(key))press.add(key)
  keys.add(key)
 }
 window.addEventListener('keydown',e=>{
   const k=e.code
   if(prefs.modal.open)return
   if(k==='KeyO'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){e.preventDefault();menu.open();return}
   if(e.altKey||e.ctrlKey||e.metaKey||!['KeyA','KeyD','KeyW','KeyS','ArrowDown','ArrowLeft','ArrowRight','ArrowUp','KeyE','ShiftLeft','ShiftRight','Space','KeyQ','Enter','Escape','KeyP','KeyF','KeyM'].includes(k))return
   if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(k))return
   e.preventDefault();if(e.repeat)return
   if(k==='KeyP'||k==='Escape')pause()
   else if(k==='KeyF')full()
   else if(k==='KeyM')sound()
   else if(w.mode!=='play'){if(k==='Enter'||k==='Space')primary()}
   else down(k)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 function autoPause(){if(w.mode==='play')pause();reset()}
 window.addEventListener('blur',autoPause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()})
 document.querySelectorAll('nav button,.frame button').forEach(node=>node.addEventListener('pointerdown',e=>e.preventDefault()))
 for(const btn of document.querySelectorAll('[data-key]')){
   btn.onpointerdown=e=>{
    if(w.mode!=='play')return
    const code=btn.dataset.key
    touch.set(e.pointerId,code);btn.setPointerCapture(e.pointerId);btn.classList.add('held')
    down(code)
   }
   btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=e=>{
    const code=touch.get(e.pointerId)
    touch.delete(e.pointerId);keys.delete(code);btn.classList.remove('held')
   }
 }
 function tick(){
  const shift=has('ShiftLeft','ShiftRight','KeyS','ArrowDown'),freeze=w.stop>0
  game.update({x:+has('ArrowRight','KeyD')-has('ArrowLeft','KeyA'),
   fire:tapped('KeyQ')||has('KeyQ'),use:tapped('KeyE'),shift,slide:!has('KeyS','ArrowDown')&&tapped('ShiftLeft','ShiftRight'),jump:tapped('Space','ArrowUp','KeyW')})
  if(!freeze)press.clear()
 }
 function paint(){
   sync();draw()
   m.drawImage(layer,0,0,1280,720)
   ctx.drawImage(middle,0,0,1920,1080)
 }
 function loop(now){
   acc+=prev?Math.min(120,Math.max(0,now-prev)):1000/60;prev=now
   let dirty=false
   while(acc>=1000/60-.0001){tick();dirty=true;acc-=1000/60}
   if(dirty)paint()
   requestAnimationFrame(loop)
 }
 // A read-only view for repeatable browser playthroughs and film capture.
 window.sectorState=()=>({
  ...w.p,practice:w.practice,mode:w.mode,stage:w.stage,time:w.time,t:w.t,clock:w.clock,run:w.run,door:w.door,lift:w.lift,latch:w.latch,
  broken:w.broken,unlocked:w.unlocked,tip:w.tip,canUse:w.use,boss:w.boss&&{...w.boss},deaths:w.falls,reason:w.reason,
  drones:w.drones.map(d=>[d.x,d.y,d.hp]),shots:w.shots.length,kills:w.kills,camX:w.camX,camY:w.camY,frame:game.frame(),escape:w.escape,reel:w.reel,collapse:w.collapse
 })
 $('status').hidden=true
 paint();requestAnimationFrame(loop)
})().catch(err=>{console.error(err);document.getElementById('status').textContent='Ошибка загрузки. Откройте Sector-07.html.'})

