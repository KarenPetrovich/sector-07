'use strict'
// Profiles for the Sentinel. All contours are drawn on the pixel grid, including
// the iris, the telescoping emitter and the folded or extended radiator vanes.
function guardian(g,w,{box,line,poly,at,glow,light,fire,text}){
 const k='#070a19',edge='#171c35',iron='#363b58',steel='#5b6481',silver='#a4bbcf',white='#fffae4',cold='#42ffe1'
 const rust='#621b35',red='#b52d36',hot='#ed4931',peach='#ff9663',amber='#ffba48',danger='#ff4143'
 const sin=Math.sin,cos=Math.cos,round=Math.round,cap=t=>Math.max(0,Math.min(1,t))
 const P=(c,...a)=>poly(c,...a.map(round)),B=box,L=line
 function rim(x,y,r,c){
   const f=Math.round(r*.44)
   P(c,x-r,y-f,x-f,y-r,x+f,y-r,x+r,y-f,x+r,y+f,x+f,y+r,x-f,y+r,x-r,y+f)
 }
 function bolt(x,y){
   B(x-2,y-2,5,5,k);B(x-1,y-1,3,3,steel);B(x-1,y-1,2,1,silver);B(x,y,1,1,edge)
 }
 function stripe(x,y,length,c){
   for(let i=0;i<length;i++)L(x+i*7,y,x+i*7+4,y-6,c,2)
 }
 function arena(){
  // Leave the entire dodge lane empty. Reserve its warm, high-contrast colours
  // for the active emitter, the character and the cue.
  const t=w.t
  B(0,0,640,360,'#020a20ad');glow(155,266,205,'#4279a2',.4)
  for(let j=0;j<3;j++){
   const x=460+j*65
   B(x-8,-10,17,374,'#0a1125');B(x-5,-10,8,374,'#17243a');B(x-3,-10,2,374,'#30465c')
   for(let i=0;i<7;i++){
    B(x-8,i*56+32,17,9,k);B(x-7,i*56+32,15,2,iron)
   }
  }
  for(const x of [19,368]){
   B(x-8,20,16,305,'#0a1224');B(x-5,24,2,295,'#30405c')
   for(let i=0;i<5;i++){
    B(x-10,63+i*54,20,12,'#121f38');B(x-10,63+i*54,20,1,steel)
    B(x-5,68+i*54,10,2,'#416381')
   }
  }
  B(0,290,640,31,'#111a32');B(0,289,640,2,'#37405c')
  for(let x=14;x<640;x+=44){B(x,299,36,9,k);for(let n=0;n<6;n++)B(x+3+n*5,300,3,7,edge)}
  B(355,310,55,10,iron);B(362,305,41,7,k);stripe(365,311,5,amber)
  for(let y=107;y<302;y+=15)B(380,y,2,9,'#49647b')
  glow(507,158,174,'#0d385f',.49)
  if(w.boss.phase==='dead')glow(516,210,171,hot,.3+.15*sin(t*.4))
 }
 function draw(){
  const b=w.boss,s=b.phase,t=w.time,n=b.t
  if(s==='dead'&&n<49)return
  const attacking=s==='low'||s==='high',firing=attacking&&n<=b.active
  const charge=attacking?cap((b.len-n)/(b.len-b.active)):0
  const extend=b.opening
  const pulse=sin(t*.102)
  const shake=s==='dead'?5:b.blast*.19
  const x=round(b.x+shake*sin(t*4)),y=round(b.y+shake*cos(t*2))
  const muzzleX=-105-round(charge*18)+round(b.blast*1.12)
  const nozzleY=round(attacking?b.laser-y:17+5*sin(t*.081))
  const drop=s==='low'?cap((b.len-n)/32):0
  const throat=round(extend*17+charge*6+pulse)
  const lift=round(extend*26+sin(t*.072)*3+charge*6)
  const recoil=round(b.flash*.74)
  at(x,y,()=>{
   // Twin suspended engines. Hot exhaust and moving thrust rings under load.
   for(const [j,h] of [[60,-25],[73,21]]){
     const u=j+round(5*sin(t*.07+h))+recoil,v=h+round(5*cos(t*.1+h))
     const tail=26+round(6*sin(t*.84+h)+charge*15)
     P('#189ac6',u+18,v-9,u+tail+17,v-3,u+tail+9,v,u+tail+20,v+3,u+18,v+9)
     P('#a7fffb',u+21,v-5,u+tail+8,v,u+21,v+4)
     glow(u+26,v,28,'#46befd',.54)
     B(u-7,v-15,37,31,k);B(u+3,v-13,24,26,iron);B(u+4,v-10,23,4,steel)
     for(let i=0;i<4;i++){B(u+6+i*5,v-13,3,26,edge);B(u+6+i*5,v-10,2,4,silver)}
     B(u+22,v-15,6,30,k);B(u+23,v-12,3,22,steel);B(u+23,v-8,3,15,hot)
   }
   for(const a of [-28,32])fire(a,48,18+sin(t*.17+a)*5+charge*7,t+a,'#53caf5')
   // Finned back with independent shutter banks. One bank is sheared off at half health.
   for(let j=2;j>=0;j--){
    if(b.broken&&j===0)continue
    const u=14+j*21+round(extend*(15-j*2)),v=-37-j*2-round(lift*(1-.18*j))
    const z=round(8*extend+4*cos(t*.09-j))
    P(k,u-19,-20,u-13,v+6,u+6,v-13,u+32+z,v-18,u+27+z,v-8,u+10,-20)
    P(red,u-13,-26,u-10,v+7,u+7,v-10,u+27+z,v-15,u+23+z,v-9,u+8,-25)
    L(u-9,v+6,u+7,v-10,peach,2);L(u+7,v-10,u+27+z,v-14,hot,2)
    P(rust,u-6,-23,u+5,v-3,u+22+z,v-8,u+6,-21)
    for(let i=0;i<3;i++)L(u+4+i*4,v+4,u+9+i*4,v-3,k,2)
   }
   P(k,-65,-22,-36,-46,35,-48,67,-36,86,-7,81,26,53,52,4,60,-52,42,-72,21)
   P(iron,-63,-19,-35,-42,33,-45,64,-32,81,-6,77,24,50,48,5,55,-49,39,-68,21)
   P(edge,-51,-20,32,-40,64,-30,73,4,64,28,44,40,9,47,-50,28)
   // Barrel carriage descends along a toothed vertical track before the low shot.
   B(-65,-23,41,77,k);B(-60,-20,27,73,steel)
   for(let i=0;i<11;i++){B(-60,-18+i*6,27,4,edge);B(-58,-17+i*6,11,1,silver)}
   const u=muzzleX,v=nozzleY
   P(k,u-1,v-13,u+10,v-20,-41,v-20,-26,v-9,-31,v+21,u+12,v+21,u-1,v+12)
   B(u+6,v-13,-u-37,27,iron);B(u+6,v-8,-u-37,16,k)
   for(let j=0;j<7;j++){
    const d=u+11+j*7
    if(d>-43)break
    B(d,v-6,5,12,j/7<charge?hot:rust)
    B(d,v-4,5,4,j/7<charge?white:peach)
    B(d,v-17,4,6,steel);B(d,v+11,4,6,edge)
   }
   for(let a of [-1,1]){
    const h=round(16+6*charge+2*sin(.16*t)),yy=v+a*h
    P(k,u-4,yy,u+7,yy+a*9,u+42,yy+a*7,u+54,yy,u+36,yy-a*6,u,yy-a*5)
    P(steel,u,yy,u+8,yy+a*6,u+38,yy+a*4,u+46,yy,u+32,yy-a*2,u+2,yy-a*3)
    L(u+3,yy-2,u+36,yy-2,silver,2)
    L(u+9,yy+1,u+27,yy+1,edge,2)
    bolt(u+36,yy)
   }
   B(u-4,v-10,7,20,k);B(u-3,v-7,4,14,charge?danger:iron)
   if(charge){glow(u,v,25+40*charge,danger,.82);rim(u,v,round(3+6*charge),amber);rim(u,v,round(1+4*charge),white)}
   // Vented rear hull with sliding red side armour.
   const q=round(extend*22)+recoil
   P(k,17+q,-38,55+q,-37,78+q,-16,82+q,19,63+q,39,19+q,30,7+q,2)
   P(red,21+q,-35,54+q,-34,75+q,-14,78+q,16,60+q,35,23+q,28,11+q,2)
   P(hot,22+q,-32,53+q,-32,71+q,-14,47+q,-19,25+q,-11)
   L(24+q,-33,54+q,-33,peach,2);L(54+q,-33,72+q,-15,peach)
   P(rust,22+q,10,71+q,-6,75+q,15,58+q,32,25+q,27)
   P(k,32+q,-13,65+q,-10,68+q,14,31+q,17)
   for(let i=0;i<4;i++){
    const d=35+q+7*i
    L(d,-9,d+3,13,iron,4);L(d,-8,d+2,5,steel,2)
    B(d+4,1,2,8,extend>.5?cold:hot)
   }
   bolt(58+q,23);bolt(51+q,-25)
   // Upper beak and visor.
   const h=-23-lift,lead=-100+round(extend*14+recoil)
   P(k,lead,h+17,lead+9,h-3,-56,h-25,-18,h-29,16,h-18,24,h+6,-48,h+28,-86,h+19)
   P(red,lead+6,h+12,lead+12,h-1,-55,h-21,-18,h-26,13,h-16,17,h+3,-49,h+24,-85,h+15)
   P(hot,lead+10,h+7,lead+13,h-2,-53,h-20,-19,h-23,-30,h-14,-64,h-7)
   L(lead+13,h-2,-56,h-21,peach,2);L(-56,h-21,-18,h-25,peach,2)
   P(rust,lead+10,h+13,-39,h-5,-21,h-16,14,h-6,-4,h+12,-52,h+23)
   L(-56,h-20,-63,h-8,k,2);L(-63,h-8,-75,h-5,k)
   P(k,lead+9,h+12,-44,h+1,-28,h+6,-46,h+17,-77,h+18)
   P(danger,lead+16,h+11,-43,h+5,-36,h+7,-50,h+12,-77,h+14)
   L(lead+24,h+11,-49,h+7,white,2)
   glow(-62,h+11,24,danger,.42+.23*charge)
   bolt(-39,h-13);bolt(-29,h-15)
   // The mandible telescopes as the emitter moves.
   const jaw=34+round(6*extend+6*drop+throat*.36)
   P(k,-69,jaw,-34,jaw-10,25,jaw-5,32,jaw+14,11,jaw+25,-25,jaw+23,-42,jaw+9,-62,jaw+9)
   P(red,-61,jaw+1,-34,jaw-7,21,jaw-3,26,jaw+11,10,jaw+21,-23,jaw+19,-42,jaw+6)
   P(rust,-36,jaw+4,22,jaw+6,10,jaw+19,-22,jaw+16)
   L(-57,jaw,-32,jaw-5,peach,2);stripe(-19,jaw+12,4,k)
   // Irradiated core. It becomes visible through the physical gap in the shell.
   rim(0,0,37,k);rim(0,0,34,steel);rim(0,0,32,edge);rim(0,0,28,k)
   if(extend>0){
    for(let j=0;j<12;j++){
     const a=j*Math.PI/6
     L(cos(a)*26,sin(a)*26,cos(a)*32,sin(a)*32,j%2?steel:cold,2)
    }
    const r=round((21+2*pulse)*extend)
    rim(0,0,r+3,'#127283');rim(0,0,r,cold);rim(0,0,r*.78,'#11b7c8')
    rim(0,0,r*.53,'#9bfff2');rim(0,0,r*.37,white)
    glow(0,0,64,cold,.55*extend)
    if(b.flash){rim(0,0,r+2,white);glow(0,0,47,cold,.91)}
   }
   for(const a of [-1,1]){
    const z=round(a*extend*39)
    P(k,-36,z,-36,z+a*17,-16,z+a*38,16,z+a*38,37,z+a*18,37,z)
    P(iron,-33,z,-33,z+a*16,-15,z+a*35,15,z+a*35,34,z+a*16,34,z)
    P(steel,-31,z+a*4,-30,z+a*16,-13,z+a*32,12,z+a*32,26,z+a*18,16,z+a*24,-12,z+a*24,-25,z+a*12)
    L(-29,z+a*16,-13,z+a*32,silver,2);L(-13,z+a*32,9,z+a*32,silver)
    P(edge,-22,z,-22,z+a*11,-11,z+a*22,10,z+a*22,23,z+a*11,23,z)
    stripe(-12,z+8*a,4,extend>.75?cold:steel)
    B(-31,z-a,62,2,k)
    bolt(29,z+9*a);bolt(-28,z+8*a)
   }
   if(!extend){
    rim(0,0,12,k);rim(0,0,10,rust);B(-7,-2,15,4,charge?danger:amber);B(-5,-1,10,1,white)
    if(b.armor)glow(0,0,48,'#678dfd',.48)
   }
  })
  if(s==='storm'){
    const left=b.safeRight?0:187,ok=b.safeRight?187:0
    const u=n-b.active
    B(ok,310,187,9,'#19dbb348');B(ok,315,187,4,cold)
    for(let i=0;i<5;i++){
      const v=ok+31+i*30
      L(v-6,295,v,301,cold,2);L(v,301,v+6,295,cold,2)
    }
    B(left,99,187,221,'#fc392a3e');B(left,313,187,7,danger)
    for(let i=0;i<5;i++){
     const px=left+19+i*37
     B(px-14,98,28,12,k);B(px-11,100,22,6,iron);B(px-8,107,16,5,hot)
     glow(px,110,24,danger,.88)
     if(u>0){
      for(let j=0;j<12;j++)B(px-1,114+((j*17+t*2)%201),2,8,peach)
     }else{
      B(px-16,110,32,210,'#ff382795');B(px-8,110,16,210,hot);B(px-3,110,6,210,white)
      glow(px,308,34,peach,.88)
     }
    }
    for(let i=0;i<3;i++)L(x-86,y+1+i*3,372,104+i*3,danger,2)
    L(372,104,left+18,104,peach,2)
   }
  if(s==='vent'){
    const r=41+round(2*sin(t*.13))
    for(const i of [-1,1])for(const j of [-1,1]){
     L(x+i*r,y+j*r,x+i*(r-11),y+j*r,cold,2)
     L(x+i*r,y+j*r,x+i*r,y+j*(r-11),cold,2)
    }
  }
  if(attacking){
    const Y=b.laser,X=x+muzzleX
    if(!firing){
     B(0,Y-9,X,18,'#f1434631')
     for(let i=0;i<X-10;i+=16){
      B(i,Y-1,10,2,charge>.68?peach:danger)
      if(i%48===0)B(i,Y+4,2,2,danger)
     }
     if(s==='high'){
      for(const u of [58,267])for(let i=0;i<2;i++){
       const v=Y+13+i*11+round(2*sin(t*.18));L(u-8,v,u,v+5,cold,2);L(u,v+5,u+8,v,cold,2)
      }
     }else{
      for(const u of [58,267])for(let i=0;i<2;i++){
       const v=Y-23-i*11-round(3*sin(t*.18));L(u-8,v,u,v-5,cold,2);L(u,v-5,u+8,v,cold,2)
      }
     }
    }else{
     B(0,Y-14,X,28,'#ff45334c');B(0,Y-8,X,17,'#f6302a')
     B(0,Y-5,X,10,'#ff9944');B(0,Y-2,X,5,white)
     for(let j=0;j<20;j++){
      const u=(X-t*3%X+j*83)%X
      B(u,Y+round(12*sin(t*.35+j)),7,2,amber)
     }
     glow(X,Y,57,peach,.9)
    }
  }
 }
 function ui(touch){
  const b=w.boss,s=b.phase,t=w.time,d=b.t-b.active
  const attacking=s==='low'||s==='high'||s==='storm',vent=s==='vent'
  const color=vent?cold:attacking?peach:s==='dead'?cold:silver
  B(355,10,270,35,'#050a19dc');text('СТРАЖ',364,16,white)
  text(vent?'ЯДРО ОТКРЫТО':s==='dead'?'ОТКЛЮЧЁН':b.blocked?'БРОНЯ   РИКОШЕТ':'БРОНЯ',615,16,vent?cold:b.blocked?peach:silver,1,1)
  for(let i=0;i<b.max;i++)B(361+i*6+Math.floor(i/14)*4,30,5,7,i<b.hp?(vent?cold:hot):iron)
  const prompt=touch?w.tip.replace('ЗАЖМИ Q   ОГОНЬ','УДЕРЖИВАЙ ОГОНЬ').replace('S   ДЕРЖИ ПРИСЕД','ДЕРЖИ ПРИСЕД').replace('ПРОБЕЛ   ПРЫГАЙ','ПРЫГАЙ').replace('D   ','').replace('   A',''):w.tip
  const title=attacking&&s==='high'&&w.p.low?'ДЕРЖИ ПРИСЕД':s==='low'&&b.t<40&&!w.p.ground?'В ПРЫЖКЕ':prompt
  const zoom=title.length>24?1:2
  const len=title.length*6*zoom+30,cx=191
  const active=vent||s==='storm'&&title==='ОСТАВАЙСЯ ЗДЕСЬ'||s==='low'&&d<=40||s==='high'&&d<62
  const c=active?cold:color
  B(cx-len/2,58,len,32,'#07101ff0')
  B(cx-len/2,58,3,32,c)
  text(title,cx,74-Math.floor(zoom*3.5),c,zoom,.5)
  if(vent||attacking){
    const f=vent?b.t/b.len:cap(d/(b.len-b.active))
    B(cx-len/2,90,len,3,iron);B(cx-len/2,90,len*f,3,c)
  }
  if(w.practice)text('ТРЕНИРОВКА',319,331,silver,1,.5)
 }
 return {arena,draw,ui}
}

