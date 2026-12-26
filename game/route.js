'use strict'
// Permanent station signage and a single optional beacon for the current objective.
function directions(g,w,{box,line,poly,at,glow,text,light}){
 const green='#58f4d0',yellow='#ffbd60',ice='#cffaff',dark='#070f21',gray='#3e5573'
 const abs=Math.abs,round=Math.round
 function chevron(x,y,dx,dy,c,scale=1){
  const u=x-dx*5*scale,v=y-dy*5*scale
  line(u-dy*6*scale,v+dx*6*scale,x,y,c,2)
  line(x,y,u+dy*6*scale,v-dx*6*scale,c,2)
 }
 function elevator(t){
   const y=round(w.car.y),up=w.lift>0&&w.lift<535,arrived=w.lift>=535
   const c=arrived?green:up?yellow:green
   // Pulley runs, top yoke and a distinctive cage on the two guide rails.
   for(const x of [815,1010]){
    box(x-3,0,6,y-162,dark);box(x-1,0,2,y-162,gray)
    for(let i=0;i<5;i++)box(x-2,y-181-i*16,4,3,'#9b7955')
    box(x-10,y-169,22,32,dark);box(x-6,y-168,13,24,gray)
    box(x-9,y-146,20,147,dark);box(x-6,y-142,14,138,'#293d5c')
    box(x-5,y-140,2,130,'#7696ae')
    for(let j=0;j<4;j++)light(x-3,y-128+30*j,c,8,!up||((t/6|0)+j)%4!==2)
    box(x-12,y-29,23,29,dark);box(x-9,y-23,18,19,gray)
    for(let k=0;k<4;k++)box(x-7,y-20+k*4,14,2,dark)
   }
   box(800,y-169,231,25,dark);box(804,y-167,223,4,gray);box(813,y-148,202,2,gray)
   box(829,y-144,173,144,'#1256714a')
   for(const j of [835,989])for(let i=0;i<3;i++){
    const bright=((t/9|0)+i)%4!==1
    chevron(j,y-55-i*15,arrived?-1:0,arrived?0:-1,bright?c:gray,1.26)
   }
   if(!arrived)text('ЛИФТ',914,y-162,c,2,.5)
   else text('<  ВЫХОД',914,y-162,green,2,.5)
   for(let j of [847,963])light(j,y-157,c,11)
   if(!up&&!arrived){
    box(836,y-9,153,9,dark);box(837,y-6,151,3,c)
    glow(914,y-4,66,c,.24)
   }
 }
 function target(){
  const p=w.p,x=p.x,y=p.y,stage=w.stage
  if(stage===0){
   if(x<329)return null
   if(x<705)return [747,169,'ПРЫЖОК','jump']
   if(x<1210)return [1260,310,'ПРЫЖОК','jump']
   if(!w.door){const d=w.drones[0];return [d.x,d.y-30,'ДРОН','shot']}
   if(x<2050)return [1995,309,'ПОДКАТ','slide']
   return [2390,149,'ШАХТА','exit']
  }
  if(stage===1){
   if(!w.lift){
    if(y>1040||p.base>1040&&!p.ground&&x<304)return [355,1017,'НАВЕРХ','jump']
    if(y>948)return [601,923,'НАВЕРХ','jump']
    if(y>889||x<785)return [866,866,'ЛИФТ','jump']
    return null
   }
   if(w.lift<535)return null
   if(!w.broken)return [355,221,'СБЕЙ ЗАМОК','shot']
   if(y<560)return [355,403,'ВНИЗ','down']
   return [101,484,'ВЫХОД','exit']
  }
  if(stage===2){
   if(w.unlocked)return [103,311,'К ШЛЮЗУ','exit']
   if(y>378){
    const d=w.drones.find(d=>d.heavy&&d.hp>0&&d.tx+110>x&&abs(x-d.tx)<238)
    if(d)return [d.x,d.y-39,'ДРОН','shot']
   }
   return [2450,377,'ПИТАНИЕ','exit']
  }
  if(stage===4&&!w.escape){
   for(const [a,b] of w.obstacles)if(x>a-335&&x<b-4)return [(a+b)/2,309,'ПОДКАТ','slide']
   return [3720,277,'ЧЕЛНОК','exit']
  }
 }
 function signs(){
  const t=w.t,x=w.p.x
  if(w.stage===1){
    elevator(t)
    if(!w.lift){
     for(const [a,b] of [[250,1130],[499,1035],[730,941]]){
       box(a-43,b-11,49,10,dark)
       for(let j=0;j<3;j++)chevron(a-32+j*13,b-7-j*3,.74,-.74,(Math.floor(t/8)+3-j)%3===0?ice:green,.73)
     }
    }
    if(w.broken){
     for(let j=0;j<4;j++){
      const v=402+j*29+(t%32)*.85
      chevron(353,v,0,1,green,1.5)
     }
     glow(355,428,60,green,.24)
    }
   }
   if(w.stage===2){
    // Direction reverses in the machinery hall after power is restored.
    const d=w.unlocked?-1:1
    for(const a of [258,787,1317,1889,2180]){
     if(abs(w.camX+320-a)>365)continue
     const y=450
     box(a-39,y-16,78,32,dark);box(a-38,y-15,76,1,gray)
     for(let j=-1;j<2;j++)chevron(a+(j*19+3)*d,y,d,0,(Math.floor(t/10)+4-j)%3===0?ice:green,1.32)
    }
    if(!w.unlocked&&x<610){
     box(210,308,94,23,dark);text('МОСТКИ',219,316,ice);chevron(291,315,.73,-.73,green)
     box(214,411,90,22,dark);text('ПАТРУЛЬ',220,419,yellow);chevron(291,421,1,0,yellow)
    }
   }
 }
 function beacon(){
  if(!w.options.guide||w.stage===3)return
  const mark=target()
  if(!mark)return
  const [u,v,name,kind]=mark,t=w.t
  const sx=round(u-w.camX),sy=round(v-w.camY)
  const c=kind==='shot'||kind==='slide'?yellow:green
  const outside=sx<32||sx>608
  const label=w.use&&kind==='exit'?'E   '+name:name
  const width=label.length*6+19,dx=sx<32?-1:1
  const a=outside?(dx===1?617-width/2:23+width/2):Math.min(629-width/2,Math.max(11+width/2,sx))
  const b=outside?Math.min(185,Math.max(77,sy-70)):Math.min(268,Math.max(59,sy-33))
  const offset=round(2*Math.sin(t*.112))
  if(outside){
   // Direction and destination remain legible even when the goal is two rooms away.
   box(a-width/2,b-10,width,21,'#060d1cee');box(a-width/2,b+10,width,1,c)
   text(label,a,b-3,c,1,.5);chevron(a+dx*(width/2+10+offset),b,dx,0,c)
   return
  }
  if(kind==='slide'){
    for(let i=0;i<3;i++)chevron(sx-21+i*18+offset,sy-19,1,0,c,.84)
    return
  }
  if(kind==='jump'&&abs(w.p.x-u)<65&&w.p.y<=v+36)return
  const eye=kind==='shot'||kind==='exit'||kind==='down'||w.stage===1
  if(eye){
    box(a-width/2,b-9,width,18,dark);box(a-width/2,b-9,2,18,c)
    text(label,a,b-3,c,1,.5)
  }
  const py=eye?b+19+offset:sy+offset
  glow(sx,py,15,c,.45);chevron(sx-1,py,0,1,dark,1.5);chevron(sx,py,0,1,c,1.28)
 }
 return {beacon,signs}
}

