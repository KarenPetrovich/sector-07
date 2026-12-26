'use strict'
function soundEngine(prefs){
 let context,master,music,room,weapons,effects,section='',theme,audition,testSource,testGain,channel
 const gunNames=new Set(['fire','shot','burst','ric','hit'])
 function mix(){
  if(master){
   const t=context.currentTime
   for(const [bus,value] of [[master,prefs.mute?0:prefs.master],[weapons,prefs.weapons],[music,prefs.music],[effects,prefs.effects]])
    bus.gain.setTargetAtTime(value/100,t,.012)
  }
  if(testGain)testGain.gain.setTargetAtTime(prefs.mute?0:prefs.master*prefs[channel]/10000,audition.currentTime,.01)
 }
 function stopPreview(){if(testSource){try{testSource.stop()}catch{}testSource=null}}
 function preview(id){
  if(prefs.mute||!data.foley)return
  stopPreview()
  const c=audition??=new AudioContext()
  c.resume();const src=testSource=c.createBufferSource(),g=testGain=c.createGain(),fade=c.createGain()
  channel=id==='master'?'weapons':id
  const [offset,length,volume,rate]=id==='music'?[25,2,.49,1]:id==='effects'?clips.switch:clips.fire
  src.buffer=id==='music'?data.score:data.foley
  const end=c.currentTime+length/rate
  g.gain.value=prefs.master*prefs[channel]/10000
  fade.gain.setValueAtTime(volume,c.currentTime);fade.gain.setValueAtTime(volume,end-.09);fade.gain.linearRampToValueAtTime(0,end)
  src.playbackRate.value=rate;src.connect(fade);fade.connect(g);g.connect(c.destination);src.start(c.currentTime,offset,length)
 }
 const data={}
 const decoder=new OfflineAudioContext(1,1,48000)
 const ready=Promise.all(Object.entries(SOUNDS).map(async([name,s])=>{
   const bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0))
   data[name]=await decoder.decodeAudioData(bytes.buffer)
 })).catch(()=>{document.getElementById('sound').disabled=true})
 const tones={base:[0,12,43.98,.49],core:[44,44,67.62,.49],sprint:[68,68,87.96,.51],end:[88,0,96,.58]}
 function start(){
  if(!context){
    const c=context=new AudioContext(),out=c.createDynamicsCompressor()
    out.threshold.value=-12;out.ratio.value=5;out.attack.value=.003;out.release.value=.14;out.knee.value=12
    master=c.createGain();master.gain.value=prefs.mute?0:prefs.master/100;master.connect(out);out.connect(c.destination)
    music=c.createGain();music.connect(master);weapons=c.createGain();effects=c.createGain()
    weapons.gain.value=prefs.weapons/100;music.gain.value=prefs.music/100;effects.gain.value=prefs.effects/100
    weapons.connect(master);effects.connect(master)
    const delay=c.createDelay(.4),echo=c.createGain(),lp=c.createBiquadFilter()
    delay.delayTime.value=.122;echo.gain.value=.125;lp.frequency.value=2400
    room=delay;delay.connect(lp);lp.connect(echo);echo.connect(master);weapons.connect(room);effects.connect(room)
  }
  context.resume()
 }
 function cue(name,force=false){
  if(!context||!data.score||(!force&&section===name))return
  const c=context,t=c.currentTime
  if(theme){theme.g.gain.cancelScheduledValues(t);theme.g.gain.setTargetAtTime(0,t,.14);theme.src.stop(t+.8)}
  section=name
  const [offset,b,e,v]=tones[name],src=c.createBufferSource(),g=c.createGain()
  src.buffer=data.score;src.loop=!!b;src.loopStart=b;src.loopEnd=e
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.42);src.connect(g);g.connect(music)
  src.start(t,offset);theme={g,src}
 }
 const clips={
   fire:[0,.51,.68,1.13],ric:[2.11,.48,.41,1.1],burst:[5.98,.58,.67,1],hit:[7.97,.45,.43,1.55],boom:[10,1.96,.92,1],break:[7.99,.96,.78,1],switch:[14,1.19,.67,1],warn:[18,.46,.39,1],launch:[20,3.98,.9,1],shot:[2.08,.57,.65,.76],
   step:[.37,.35,.29,1,1],land:[2.15,.62,.56,.92,1],slide:[4.06,1.04,.59,1.35,1],door:[7.61,1.84,.6,1,1],lift:[9.06,2.56,.53,.81,1],hurt:[1.26,.68,.89,.73,1]
 }
 let count=0
 function fx(name,x=0,rate=1,vol=1){
  if(!context||prefs.mute)return
  let [s,d,v,r,move]=clips[name]
  const c=context,t=c.currentTime,src=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner()
  if(name==='step')s=[.36,1.25,2.14,3.12][count++%4]
  src.buffer=move?data.move:data.foley
  if(!src.buffer)return
  src.playbackRate.value=r*rate*(1+.045*Math.sin(count++*1.76))
  const end=t+d/src.playbackRate.value
  pan.pan.value=Math.min(.79,Math.max(-.79,x/470))
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v*vol,t+.006)
  gain.gain.setValueAtTime(v*vol,Math.max(t+.007,end-.1));gain.gain.linearRampToValueAtTime(0,end)
  src.connect(gain);gain.connect(pan);pan.connect(gunNames.has(name)?weapons:effects)
  src.start(t,s,d)
 }
 return {ready,start,cue,fx,mix,preview,stopPreview,pause:()=>context?.suspend()}
}

