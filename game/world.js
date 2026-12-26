'use strict'
// 60 Hz simulation. Velocities and collision bounds never depend on exposure lengths.
function mission(sound,options={guide:true,shake:true,assist:false}){
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),ease=t=>t*t*(3-2*t)
 const sign=Math.sign,abs=Math.abs,dist=Math.hypot
 const w={options,practice:false,mode:'menu',t:0,run:0,clock:10800,stage:0,kills:0,falls:0,stop:0}
 const levels=['ЖИЛОЙ БЛОК','ГРУЗОВАЯ ШАХТА','МАШИННЫЙ ЗАЛ','СТОРОЖЕВОЙ УЗЕЛ','АНГАР']
 let p,b,save,seed=328
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tile(l,r,y,type='deck',grab=true){const el={l,r,y,type,grab};w.tiles.push(el);return el}
 function drone(x,y,heavy=false,track=false){
   const hp=heavy?6:3
   w.drones.push({x,y,hp,max:hp,tx:x,ty:y,heavy,track,cd:heavy?93:84,phase:rnd()*6,flash:0,dir:-1})
 }
 function vent(x,phase){w.vents.push({x,phase,t:0})}
 function respawn(x,y){
  w.p=p={x,y,dir:1,face:1,v:0,vy:0,ground:true,grace:6,buffer:0,slide:0,duck:0,low:false,
   hp:6,immune:0,step:0,creep:0,land:0,drive:0,release:0,raise:0,bend:0,flight:0,entry:0,turning:false,turn:0,rest:0,aim:0,hold:0,cd:0,fire:0,halt:0,fireBuffer:0}
  w.camX=clamp(x-320,0,w.width-640);w.camY=clamp(y-297,0,w.height-360)
 }
 function enter(n,retry=false){
   if(!retry)save={clock:w.clock,kills:w.kills}
   Object.assign(w,{stage:n,name:levels[n],time:0,width:[2490,1040,2600,640,4180][n],height:[440,1220,605,390,410][n],
     tiles:[],drones:[],shots:[],fx:[],obstacles:[],vents:[],crates:[],boss:null,shake:0,flash:0,red:0,stop:0,
     lift:0,board:0,incident:0,unlocked:false,broken:0,latch:2,door:0,goal:'',tip:'',use:false,fade:20,escape:0,death:0,actionBuffer:0})
   b=null
   if(n===0){
    respawn(100,330)
    tile(-80,620,330);tile(716,1100,185,'broken');tile(1220,2600,330)
    drone(1580,210);w.obstacles.push([1940,2060,330]);w.gate=1820
   }else if(n===1){
    respawn(105,1130)
    tile(0,1040,1130);tile(300,504,1035,'ledge');tile(549,742,941,'ledge')
    w.car=tile(798,1035,884,'lift');tile(450,798,410,'ledge')
    tile(0,266,410);w.slab=tile(266,450,410,'slab');tile(0,450,665)
    w.cargo={x:355,y:331,vy:0}
   }else if(n===2){
    respawn(122,493)
    tile(0,580,493);tile(580,710,493,'drop');tile(710,1410,493);tile(1410,1550,493,'drop');tile(1550,2600,493)
    for(const [l,r,y] of [[315,484,390],[550,825,286],[980,1190,260],[1320,1510,218],[1675,1930,248]])tile(l,r,y,'bridge')
    vent(919,38);vent(1660,140)
    drone(855,410,true);drone(1490,386,true);drone(2080,345)
   }else if(n===3){
    respawn(125,320);tile(-20,680,320)
    w.boss=b={x:510,y:-100,hp:42,max:42,phase:'enter',t:108,len:108,cycle:0,flash:0,blocked:0,broken:false,opening:0,blast:0}
   }else{
    respawn(87,330)
    tile(-30,604,330);tile(737,1300,330);tile(1300,1670,255,'broken');tile(1800,2510,330)
    tile(2650,3020,273,'broken');tile(3150,4310,330)
    w.obstacles.push([970,1070,330],[2110,2224,330]);drone(1930,199);drone(3340,196)
    w.collapse=-80;w.reel=-1
   }
   if(w.mode!=='menu')sound.cue(n===3?'core':n===4?'sprint':'base',!n||retry)
   if(n&&w.mode!=='menu')sound.fx(n===4?'boom':'door')
   goals()
 }
 function home(){
   sound.pause()
   w.mode='menu';w.practice=false;w.run=w.kills=w.falls=0;w.clock=10800;enter(0)
 }
 function practice(){
   w.practice=true;w.clock=10800;w.mode='play';w.run=w.kills=w.falls=0;sound.start();enter(3,true)
   save={clock:w.clock,kills:0}
 }
 function start(){
  if(w.practice&&w.mode==='won'){practice();return}
  sound.start()
  if(w.mode==='pause'){w.mode='play';return}
  const again=w.mode==='lost'
  if(again){w.clock=Math.max(save.clock,[180,128,100,72,33][w.stage]*60);w.kills=save.kills}
  else {w.run=0;w.clock=10800;w.kills=0;w.falls=0}
  w.mode='play';enter(again?w.stage:0,again)
 }
 function pause(){
  if(w.mode==='play'){w.mode='pause';sound.pause()}
  else if(w.mode==='pause')start()
 }
 function spark(x,y,color='#ffa439',n=8,power=3,kind='spark'){
   for(let i=0;i<n;i++){
     let t=rnd()*Math.PI*2,v=(rnd()*.85+.15)*power,life=8+Math.floor(rnd()*18)
     if(kind==='smoke')life+=22
     w.fx.push({x,y,vx:Math.cos(t)*v,vy:Math.sin(t)*v-(kind==='smoke'?1.1:1),color,kind,life,max:life,r:rnd()})
   }
 }
 function hit(x,y,power=1){
   spark(x,y,'#ffb24d',18*power,5*power)
   spark(x,y,'#ffedab',10*power,3.8*power)
   spark(x,y,'#814451',6*power,1.3*power,'smoke')
   spark(x,y,'#8596b2',6*power,4*power,'shard')
   w.fx.push({x,y,life:19,max:19,kind:'blast',r:power,vx:0,vy:0})
   w.shake=Math.max(w.shake,4*power);sound.fx('boom',x-p.x,1.18/power,.85*power)
 }
 function lose(reason){
  if(w.death)return
  w.reason=reason;w.death=37;w.falls++;w.red=16;sound.fx('hurt');w.shake=5
 }
 function hurt(d=1){
  if(p.immune||w.death)return
  p.immune=66;p.hp-=d;w.shake=3.5;w.red=12
  spark(p.x,p.y-52,'#ff785f',10,3);sound.fx('hurt');w.stop=3
  if(p.hp<=0)lose('КОСТЮМ ПОВРЕЖДЁН')
 }
 function fxTick(){
  w.shake*=.84;for(const k of ['red','flash','fade'])if(w[k])w[k]--
  const queue=w.fx;w.fx=[]
  for(const q of queue){
    q.x+=q.vx;q.y+=q.vy
    if(q.kind==='spark'||q.kind==='shard')q.vy+=.19
    if(q.kind==='smoke')q.vx*=.96
    if(q.kind==='wreck'){
     q.vy+=.18
     if(q.life%3===0)spark(q.x,q.y,'#4e4b58',2,.95,'smoke')
     if(q.life===1||w.tiles.some(t=>q.x>t.l&&q.x<t.r&&q.y>=t.y-13&&q.y<=t.y+5)){hit(q.x,q.y,q.heavy?1.25:.85);continue}
    }
    if(--q.life>0)w.fx.push(q)
  }
  if(w.fx.length>600)w.fx.splice(0,w.fx.length-600)
 }
 function cam(){
   let target=p.x-320+p.dir*(w.stage===3?0:74)
   if(w.stage===3)target=0
   if(w.stage===4)target=p.x-306
   if(w.stage===1&&w.lift&&w.lift<535)target=400
   if(w.stage===1&&w.lift>=535&&p.x>640)target=Math.max(p.x-571,210)
   const goal=clamp(target,0,w.width-640)
   w.camX+=clamp((goal-w.camX)*.104,-7,7)
   let foot=p.ground?p.y:p.grip?p.grip.y:p.vy<0?Math.max(p.y,p.base-45):Math.min(p.y+33,p.base)
   if(w.stage===1&&w.lift>=535&&p.x<468&&p.y>410)foot=p.y
   if(w.stage===0&&p.x>902&&p.y<330){
     // Before a drop, show both the takeoff point and the receiving deck.
     const peek=clamp((p.x-902)/146,0,1)
     foot=Math.min(330,foot+peek*102,p.y+139)
   }
   const min=w.stage===0?-104:w.stage===2?-71:0
   w.camY+=clamp((clamp(foot-297,min,w.height-360)-w.camY)*.132,-8,9)
   w.camY=clamp(Math.max(w.camY,p.y-341),min,w.height-360)
 }
 const grabHeight=[124,119,90,52,15,4,0],grabTicks=[0,4,9,14,19,23,28]
 function mantle(){
   const m=p.grip,t=m.t++
   let i=1
   while(grabTicks[i]<t)i++
   const u=(t-grabTicks[i-1])/(grabTicks[i]-grabTicks[i-1])
   p.y=m.y+grabHeight[i-1]*(1-u)+grabHeight[i]*u
   p.x=m.x+m.dir*(-17+34*ease(t/28))
   p.face=p.dir=m.dir
   if(t>=28){p.grip=null;p.ground=true;p.land=8;p.duck=5;p.grace=6;sound.fx('land',0,1.15,.66)}
 }
 function move(input){
  const axis=input.x
  if(p.grip){if(input.jump&&p.grip.t>19)p.buffer=8;mantle();return}
  if(p.immune)p.immune--
  const contact=Math.round(p.step/2)%20
  for(const key of ['drive','bend','release'])if(p[key])p[key]--
  if(input.jump)p.buffer=9
  if(p.ground)p.grace=7
  const under=w.obstacles.some(([l,r,y])=>p.x>l-16&&p.x<r+16&&p.y>y-80)
  if(input.slide&&p.ground&&(abs(p.v)>1.4||axis&&w.obstacles.some(([l,r])=>abs(p.x-l+16)<3||abs(p.x-r-16)<3))&&!p.slide&&!p.low){
    p.entry=contact;p.drive=p.bend=0;p.slide=34;p.sdir=sign(p.v)||axis;sound.fx('slide')
  }
  if(p.buffer&&p.grace&&!under){
    p.entry=contact;p.flight=0;p.release=p.drive=p.bend=p.turn=p.halt=0
    p.spring=p.low?1:0;p.fall=0;p.touch=null;p.stagger=false
    p.takeOff=abs(p.v)>2.4&&!p.low?(contact>=5&&contact<15?'A':'B'):''
    p.vy=-8.98;p.grace=0;p.buffer=0;p.base=p.y;p.ground=false;p.slide=0;p.duck=0;p.land=0
    sound.fx('step',0,.86,1.45)
  }
  p.grace=Math.max(0,p.grace-1);p.buffer=Math.max(0,p.buffer-1)
  if(input.shift&&p.ground&&!p.low&&!p.slide&&abs(p.v)>2.4){p.entry=contact;p.bend=10}
  p.low=!!(p.ground&&(under||input.shift||p.slide))
  if(!p.low)p.bend=0
  if(!p.low&&p.duck===8&&axis&&p.ground){
    p.release=12;p.step=18.45;p.land=0
  }
  if(p.low||!axis||!p.ground||p.hold)p.release=0
  if(p.low)p.drive=p.halt=0
  if(axis||p.low||p.hold)p.stagger=false
  if(!p.ground)p.flight++
  p.duck=clamp(p.duck+(p.low?1:-1),0,8)
  p.land=Math.max(0,p.land-1);p.turn=Math.max(0,p.turn-1);p.halt=Math.max(0,p.halt-1)
  const oldX=p.x,oldY=p.y,prev=p.v
  if(p.slide){
    p.v=p.sdir*(3.25+3.1*Math.sin(p.slide/34*Math.PI*.68));p.slide--
    if(w.time%3===0)spark(p.x-p.sdir*18,p.y-3,'#ffbc64',2,1.8)
  }else{
    if(p.ground&&!p.v&&axis&&!p.low&&!p.turn&&!p.duck&&!p.land&&!p.hold){
     p.drive=12;p.step=9.5
    }
    const top=p.low?1.42:4.2
    const a=p.ground?(axis?p.v*axis<0?2.16:1.04:.96):(axis?.69:.36)
    p.v+=clamp(axis*top-p.v,-a,a)
    if(axis&&p.dir!==axis){
      p.turning=abs(prev)>2.5;p.dir=axis;p.turn=p.ground&&!p.low?16:0;p.release=p.drive=0
      p.reverse=contact;p.step=p.turning?31.6:6.5
    }
    if(!axis&&abs(prev)>3&&p.ground&&!p.low&&!p.halt){p.turn=0;p.halt=16;p.entry=contact;p.drive=0;p.stagger=contact<5||contact>=15}
    if(axis)p.halt=0
  }
  p.x=clamp(p.x+p.v,24,w.width-24)
  for(const [l,r] of w.obstacles)if(!p.low&&p.x>l-16&&p.x<r+16){p.x=oldX<=l?l-16:r+16;p.v=0}
  if(w.stage===4&&p.x>=3676){
    p.x=3676
    if(p.v>2&&!p.halt){p.entry=contact;p.halt=16}
    p.v=0;p.slide=0
  }
  if(w.stage===3&&p.x>351){p.x=351;p.v=0}
  if(w.stage===0&&!w.door){p.x=Math.min(p.x,w.gate-24);if(p.x===w.gate-24)p.v=0}
  if(w.stage===2&&!w.unlocked&&p.y>378){
   for(const d of w.drones)if(d.hp&&d.heavy&&oldX<d.tx+106)p.x=Math.min(p.x,d.tx+92)
  }
  if(w.stage===1){
   if(w.lift&&w.lift<535)p.x=clamp(p.x,812,1014)
   if(p.y<700&&p.y>445&&w.broken&&p.x<482)p.x=Math.min(431,p.x)
  }
  p.vy=Math.min(12.4,p.vy+.337);p.y+=p.vy
  const grounded=p.ground;p.ground=false
  for(const t of w.tiles){
   if(p.x<t.l-5||p.x>t.r+5)continue
   if(oldY<=t.y+.5&&p.y>=t.y&&p.vy>=0){
    if(!grounded&&p.vy>2.5){
     // The leading boot contacts the surface on drawing 0 or 20 of the run cycle.
     p.touch=p.takeOff==='B'?0:p.takeOff==='A'?1:null
     p.step=p.touch===0?39:19
     p.land=16;sound.fx('land',0,1,clamp(p.vy/9,.4,1));spark(p.x,p.y,'#869bb3',4,1)}
    p.y=t.y;p.vy=0;p.ground=true
   }
  }
  if(grounded&&!p.ground){p.base=oldY;p.slide=p.flight=p.drive=p.release=0;p.takeOff='';p.spring=null;p.fall=0}
  if(!p.ground&&p.vy>=0){
    // Find the receiving deck along the ballistic arc. A short hop up to a
    // ledge needs an earlier extension than a drop down to a lower floor.
    let remain=Infinity
    for(const t of w.tiles){
      if(t.y<p.y)continue
      const v=p.vy+.337/2
      const wait=(Math.sqrt(v*v+2*.337*(t.y-p.y))-v)/.337
      const x=p.x+p.v*wait
      if(x>=t.l-5&&x<=t.r+5)remain=Math.min(remain,wait)
    }
    const progress=Math.min(.59,p.vy/9)
    const target=Math.max(progress,1-remain/25)
    p.fall=clamp(target,p.fall||0,Math.min(1,(p.fall||0)+.125))
  }
  if(p.ground)p.takeOff=''
  if(!p.ground&&axis&&p.vy>=-3.1){
   for(const t of w.tiles){
    const lip=axis===1?t.l:t.r,dx=axis*(lip-p.x),dy=p.y-t.y
    if(!t.grab||dx< -9||dx>18||dy<9||dy>124||p.base<t.y-1||t.y===p.base&&p.vy<0)continue
    if(w.stage===1&&t.y===665)continue
    let j=1
    while(grabHeight[j]>dy)j++
    const i=Math.round(grabTicks[j-1]+(dy-grabHeight[j-1])*(grabTicks[j]-grabTicks[j-1])/(grabHeight[j]-grabHeight[j-1]))
    p.grip={x:lip,y:t.y,t:i,dir:axis};p.v=p.vy=p.hold=p.fire=p.raise=0;mantle();sound.fx('step',0,.84,1.2);break
   }
  }
  if(p.ground&&p.v&&!p.slide){
    if(p.low)p.creep=(p.creep+abs(p.v)/1.42)%36
    const prevStep=p.step
    p.step=(p.step+(p.x-oldX)*p.dir/4.2+40)%40
    if((prevStep<20)!==(p.step<20)&&!p.low)sound.fx('step',0,1.03,.86)
  }
  p.rest=p.v?0:p.rest+1
  if(p.y>w.height+46||w.stage===0&&p.x>619&&p.x<1200&&p.y>415||w.stage===1&&w.lift>=535&&p.x>446&&p.y>717)lose('ПАДЕНИЕ В ШАХТУ')
 }
 function targets(){
   const list=w.drones.filter(d=>d.hp>0&&abs(p.x-d.x)<490&&abs(p.y-d.y)<350)
   if(w.stage===1&&w.lift>=535&&w.latch)list.unshift({x:355,y:247,latch:true})
   if(b&&b.hp)list.push(b)
   return list
 }
 function sight(){
   const list=targets().sort((a,b)=>dist(p.x-a.x,p.y-80-a.y)-dist(p.x-b.x,p.y-80-b.y))
   return list[0]||{x:p.x+p.dir*380,y:p.y-(p.low?58:86)}
 }
 function frame(){
  let id=p.stagger?'restB':'idle',i=Math.floor(p.rest/3)%64,face=p.face
  if(w.escape&&w.reel>=0)return {id:'climb',i:Math.min(w.reel,130),face:1}
  if(p.grip){id='grip';i=p.grip.t-1}
  else if(p.slide){i=33-p.slide;id=i<7?'slip'+p.entry:'slide';face=p.sdir}
  else if(p.hold||p.raise){
   const type=!p.ground?'air':p.low?'low':p.v?'run':'aim'
   const k=[0,0,5,5,4,4,2,2,3,1,3,0][p.fire]||0
   id=p.raise?'raise'+type+[0,6,4,2][p.raise]:p.hold<=6?'raise'+type+p.hold:type+p.aim+'k'+k
   i=type==='air'?Math.floor(clamp(p.vy<0?(p.vy+9)*1.13:10.2+10.8*p.fall,0,21)):type==='run'?Math.floor(face===p.dir?p.step:39.99-p.step):type==='low'?Math.floor(p.creep/2):Math.floor(w.t/5)%10
   if(p.ground&&!p.raise&&p.hold>6&&p.duck>0&&p.duck<8){id='brace'+p.aim+'k'+k;i=p.duck-1}
  }
  else if(!p.ground&&p.takeOff&&p.flight<=8){id='bound'+p.entry;i=Math.max(0,p.flight-1)}
  else if(!p.ground&&p.takeOff){id='leap'+p.takeOff;i=clamp(Math.round(p.vy<0?(p.vy+9)*2.12:19+19*p.fall),0,38)}
  else if(!p.ground&&p.spring!=null&&p.flight<=7){id='liftOff'+p.spring;i=p.flight-1}
  else if(!p.ground){id='jump';i=clamp(Math.round(p.vy<0?15+(p.vy+9)*2.22:35+23*p.fall),15,58)}
  else if(p.release){id='uncoil';i=12-p.release}
  else if(p.bend){id='bend'+p.entry;i=10-p.bend}
  else if(p.low&&p.duck===8&&p.v){id='creep';i=Math.floor(p.creep)}
  else if(p.duck){
   id=p.duck>=8?'low':p.low?'duck':'up'
   i=p.duck>=8?Math.floor(w.t*.3)%42:p.low?Math.floor(p.duck*1.94):Math.floor(28-p.duck*2.85)
  }else if(p.turn){
    const n=16-p.turn
    face=-p.dir
    if(p.turning&&n<4){id='catch'+p.reverse;i=n}
    else if(p.turning&&n<10){id='pivotLow';i=n-3}
    else if(p.turning){face=p.dir;id='pushOff';i=n-10}
    else if(n<10||!p.v){id='turn';i=Math.min(30,n*3)}
    else{face=p.dir;id='launch';i=[4,8,12,16,18,20][n-10]}
  }
  else if(p.halt){id='settle'+p.entry;i=16-p.halt}
  else if(p.v&&p.drive){id='launch';i=[2,4,6,8,10,12,14,16,17,18,19,20][12-p.drive]}
  else if(p.v&&p.touch!=null&&p.land>4){id='touch'+p.touch;i=16-p.land}
  else if(p.v){id='run';i=Math.floor(p.step)}
  else if(p.land){id='land';i=Math.floor((16-p.land)*2.44)}
  return {id,i,face}
 }
 function shoot(input){
  if(p.cd)p.cd--
  if(p.fire)p.fire--
  if(p.hold)p.hold--
  if(input.fire)p.fireBuffer=p.trigger?1:5
  else if(p.trigger&&p.raise)p.fireBuffer=4
  else if(p.fireBuffer&&!p.raise)p.fireBuffer--
  p.trigger=!!input.fire
  if(p.grip||p.slide){p.hold=p.fire=p.raise=0;p.face=p.dir;return}
  if(!p.fireBuffer&&!p.hold){p.face=p.dir;return}
  const a=sight(),dy=p.y-(p.low?55:85)-a.y,dx=a.x-p.x
  if(p.fireBuffer){
   p.face=sign(dx)||p.dir
   p.aim=clamp(Math.round(Math.atan2(dy,Math.max(abs(dx),14))*4.1),-2,2)
  }
  if(!p.fireBuffer||p.cd)return
  if(!p.hold&&!p.raise){p.raise=3;return}
  if(p.raise&&--p.raise)return
  p.hold=26;p.cd=12;p.fire=11;p.fireBuffer=0
  const {id,i}=frame(),[ox,oy]=(ACTION.clips[id]||BRIDGE.clips[id]).muzzle[i]
  let x=p.x+p.face*ox,y=p.y-oy
  if(abs(dx)<ox+8){x=p.x+p.face*Math.min(abs(dx)*.45,22);y=p.y-(p.low?55:83)}
  const len=dist(a.x-x,a.y-y)||1
  const vx=(a.x-x)*18/len,vy=(a.y-y)*18/len
  w.shots.push({x,y,vx,vy,ttl:43,friendly:true})
  w.fx.push({x,y,vx:0,vy:0,kind:'flare',color:'#69fffe',ax:vx/18,ay:vy/18,life:4,max:4})
  spark(x,y,'#85fff4',3,2)
  sound.fx('fire',0,1.08,.91);w.shake=Math.max(w.shake,1.16)
 }
 function enemyShot(x,y,tx,ty,speed,burst=false){
  const n=dist(tx-x,ty-y)||1
  w.shots.push({x,y,vx:(tx-x)*speed/n,vy:(ty-y)*speed/n,ttl:132,burst})
  spark(x,y,'#ff9348',4);if(!burst)sound.fx('shot',x-p.x)
 }
 function damage(d,s){
  if(d.latch){
   if(--w.latch===0){sound.fx('break');w.broken=1;w.shake=4}
  }else if(d===b&&b.phase!=='vent'){


    spark(s.x,s.y,'#7ebdff',9);sound.fx('ric',s.x-p.x,1.6,.57);b.armor=7;b.blocked=27
    return
  }else{



    d.flash=5;d.hp--;if(d!==b)d.x+=s.vx*(d.heavy?.17:.38)
    if(d===b&&(b.hp===28||b.hp===14)){b.broken=true;hit(b.x+25,b.y-46,.88);w.stop=3}

    if(d.hp===0){
     w.kills++
     if(d===b){
       change('dead',132);hit(b.x,b.y,1.65);w.shots=[];w.flash=8;w.stop=7
     }else{
       sound.fx('break',d.x-p.x,1.36);w.stop=3

       w.fx.push({kind:'wreck',heavy:d.heavy,dir:d.dir,x:d.x,y:d.y,vx:sign(s.vx)*2.4,vy:-.88,life:35,max:35})
       if(w.stage===0){w.door=1;sound.fx('door',200)}
     }
    }
  }
  sound.fx('hit',s.x-p.x,1.12,.8);spark(s.x,s.y,'#ffe49f',10,4.4);spark(s.x,s.y,'#38e9ee',6,2.4)
 }
 function projectiles(){
   const list=[]
   for(const s of w.shots){
    let gone=false
    for(let i=0;i<3&&!gone;i++){
     s.x+=s.vx/3;s.y+=s.vy/3
     if(s.friendly){
      for(const d of targets()){
       const size=d===b?(b.phase==='vent'?[38,38]:[85,52]):d.heavy?[43,26]:d.latch?[24,22]:[21,26]
       if(abs(s.x-d.x)<size[0]&&abs(s.y-d.y)<size[1]){
         damage(d,s);gone=true;break
       }
      }
     }else{
      if(s.burst&&w.crates.some(x=>abs(x-s.x)<42&&s.y>238)){
       spark(s.x,s.y,'#ffae46',8,3);sound.fx('ric',s.x-p.x,.89,.65);gone=true
      }else if(abs(s.x-p.x)<16&&s.y>p.y-(p.low?71:109)&&s.y<p.y-2){
       hurt();gone=true
      }
     }
    }
    if(!gone&&--s.ttl>0)list.push(s)
   }
   w.shots=b&&b.phase==='dead'?[]:list
 }
 function patrol(){
  for(const d of w.drones){
    if(d.hp<=0)continue
    d.phase+=.048;d.flash=Math.max(0,d.flash-1)

    if(d.track)d.ty=w.car.y-117
    const active=abs(d.x-p.x)<390&&abs(d.ty-p.y)<210
    d.y+=(d.ty+Math.sin(d.phase)*(d.heavy?13:29)-d.y)*.18
    d.x+=(d.tx+Math.cos(d.phase*.61)*31-d.x)*.052

    d.dir=sign(p.x-d.x)||d.dir
    if(!active){d.cd=Math.max(d.cd,42);continue}
    if(--d.cd===34){d.ax=p.x;d.ay=p.y-77;sound.fx('warn',d.x-p.x,1.27,.63)}
    if(d.cd<=0){
     enemyShot(d.x+d.dir*(d.heavy?33:15),d.y,d.ax,d.ay,5.25)
     if(d.heavy){
      enemyShot(d.x+d.dir*31,d.y,d.ax,d.ay-58,5.25)
      enemyShot(d.x+d.dir*31,d.y,d.ax,d.ay+58,5.25)
     }
     d.cd=d.heavy?87:113
    }
  }
 }
 function change(phase,t){
   b.phase=phase;b.t=b.len=t;b.blocked=0;b.struck=false;b.evaded=false
   if(phase==='storm'){
    b.active=38;b.safeRight=p.x<=188;sound.fx('warn',0,.82)
   }
   if(phase==='high'||phase==='low'){
     b.laser=phase==='high'?228:294
     b.active=phase==='high'?52:11
     b.dodge=false
     sound.fx('warn',145,phase==='low'?1.45:.84)
   }
   if(phase==='open'){sound.fx('door',120,1.58,.81);b.armor=0}
   if(phase==='vent'){sound.fx('switch',120,1.39,.7);b.opening=1}
   if(phase==='shut'){sound.fx('lift',140,1.46,.45);b.cycle++}
 }
 function sentinel(input){
  for(const name of ['flash','armor','blocked','blast'])if(b[name])b[name]--
  b.t--
  const t=b.t,e=b.len-t,s=b.phase,a=e/b.len,clock=w.time/60
  const restY=180+Math.sin(clock*2.7)*10
  if(s==='enter'){
   b.y=-96+ease(clamp(a*1.35,0,1))*277+Math.sin(a*7)*16

   b.x=504+18*Math.cos(a*4)
   if(e===57){sound.fx('lift',175,1.14);w.shake=2}
   if(t<=0)change('high',191)
  }else if(s==='high'||s==='low'){
   const high=s==='high',remaining=t-b.active

   // The emitter, the warning and the damaging beam share the same height.
   const goalY=high?209:240
   b.y+=(goalY-b.y)*.092
   b.x+=(490+(remaining<=0?24:8*Math.cos(e*.052))-b.x)*.16
   if(remaining===(high?63:40))sound.fx('warn',130,high?.89:1.75,.8)
   if(!high&&input.jump&&remaining<=66&&remaining>0)b.dodge=true
   if(remaining===0){b.blast=16;sound.fx('fire',150,high?.69:.96,1.04);w.shake=2}
   // A jump that cleared the leading edge is safe through the fading beam.
   if(remaining<=0&&!b.struck&&(high||!b.evaded)){
     const protectedNow=high?(p.low||input.shift||p.y<=b.laser-3):(p.y<b.laser-2||input.jump||options.assist&&b.dodge)
     if(!protectedNow){hurt(options.assist?1:2);b.struck=true}
     else b.evaded=true
   }
   if(t<=0)change('open',42)
  }else if(s==='storm'){
    const left=t-b.active
    b.x+=(514-b.x)*.084;b.y+=(139+Math.sin(clock*4)*6-b.y)*.083
    if(left===0){sound.fx('boom',-130,1.22,.55);w.shake=3}
    if(left===40)sound.fx('warn',-50,1.64,.8)
    if(left<=0){
     if(t%3===0)spark((b.safeRight?30:222)+rnd()*120,316,'#ffb345',6,5)
     if(!b.struck&&(b.safeRight?p.x<187:p.x>187)){hurt(options.assist?1:2);b.struck=true}
    }
    if(t<=0)change('open',42)
  }else if(s==='open'){
   b.opening=ease(a);b.y+=(restY-b.y)*.089;b.x+=(499-b.x)*.11
   if(t===21){spark(b.x,b.y-18,'#8effff',15,3);sound.fx('slide',170,1.42,.4)}
   if(t<=0)change('vent',options.assist?335:242)
  }else if(s==='vent'){
    b.y+=(restY+Math.sin(clock*1.75)*14-b.y)*.08
    b.x+=(502+Math.cos(clock*1.55)*18-b.x)*.096
    if(t%7===0)spark(b.x+34,b.y-37,'#9bcede',1,1.2,'smoke')
    if(t===36)sound.fx('warn',160,.76,.55)
    if(t<=0)change('shut',59)
  }else if(s==='shut'){
    b.opening=1-ease(a);b.x+=(496-b.x)*.08;b.y+=(178-b.y)*.065
    if(t===22)sound.fx('switch',120,.86,.75)
    if(t<=0){const next=b.cycle%3;change(['high','low','storm'][next],[174,147,options.assist?264:206][next])}

  }else if(s==='dead'){
    b.y+=t>66?-.45:1.34
    if(t%17===0&&t>40)hit(b.x+rnd()*138-69,b.y+rnd()*82-41,.92)
    if(t===49){hit(b.x,b.y,1.8);w.flash=7}
    if(t<=0){if(w.practice)w.mode='won';else enter(4)}
  }
 }
 function bossGoal(){
   const s=b.phase,left=b.t-b.active
   const goal=({enter:'СТРАЖ  /  07',high:'ВЕРХНИЙ ЛУЧ',low:'НИЖНИЙ ЛУЧ',storm:'ОРБИТАЛЬНЫЙ УДАР',open:'БРОНЯ РАСКРЫВАЕТСЯ',vent:'ЯДРО ОТКРЫТО',shut:'БРОНЯ ЗАКРЫВАЕТСЯ',dead:'СТРАЖ УНИЧТОЖЕН'})[s]
   const tip=({enter:'УКЛОНИСЬ ОТ ЛУЧА И БЕЙ В ЯДРО',high:'S   ДЕРЖИ ПРИСЕД',low:left>40?'ПРИГОТОВЬСЯ К ПРЫЖКУ':'ПРОБЕЛ   ПРЫГАЙ',storm:(b.safeRight?p.x>=187:p.x<=187)?'ОСТАВАЙСЯ ЗДЕСЬ':b.safeRight?'D   БЕГИ ВПРАВО  >':'<  БЕГИ ВЛЕВО   A',open:'ДОЖДИСЬ ОТКРЫТИЯ ЯДРА',vent:'ЗАЖМИ Q   ОГОНЬ',shut:'НЕ СТРЕЛЯЙ   БРОНЯ ЗАКРЫТА',dead:w.practice?'ТРЕНИРОВКА ЗАВЕРШЕНА':'ПРОХОД ОТКРЫТ'})[s]
   return {goal,tip}
 }
 function goals(){
  const x=p.x,y=p.y
  let goal='',tip='',use=false
  if(w.stage===0){
    goal=w.door?'К ЛИФТУ  >':x<1100?'ДОБРАТЬСЯ ДО ШАХТЫ  >':'УНИЧТОЖИТЬ ПАТРУЛЬ'
    if(x<350)tip='A D   БЕГ      ПРОБЕЛ   ПРЫЖОК'
    else if(x<716)tip='ПРОБЕЛ   ПРЫЖОК С ЖЁЛТЫХ МЕТОК'
    else if(x<1200)tip='ПРОБЕЛ   ПЕРЕПРЫГНИ ПРОЛОМ'
    else if(!w.door)tip='ЗАЖМИ Q   АВТООГОНЬ'
    else if(x>1580&&x<2060)tip='SHIFT НА БЕГУ   ПОДКАТ'
    if(x>=2280&&p.ground){tip='E   ВОЙТИ В ШАХТУ';use=true}
  }else if(w.stage===1){
    goal=w.lift===0?'НА ПЛАТФОРМЫ К ЛИФТУ  >':w.lift<535?'ПОДЪЁМ   СБЕЙ ДРОНОВ':!w.broken?'<  СБИТЬ ЗАМОК ГРУЗА':'<  СПУСТИТЬСЯ В ПРОЛОМ'
    if(!w.lift&&x>480&&y>1040)tip='<  НАЧНИ С ЛЕВОЙ ПЛАТФОРМЫ'
    if(!w.lift&&p.ground&&y===884){tip='ЛИФТ ЗАПУСКАЕТСЯ';use=true}
    if(w.lift>=535&&!w.broken)tip='ЗАЖМИ Q   СБЕЙ ЗАМОК'
    if(w.broken&&y>610)goal='<  К МАШИННОМУ ЗАЛУ'
    else if(w.broken&&x<285)goal='В ПРОЛОМ  >'
    if(w.broken&&y>=660&&x<194){tip='E   МАШИННЫЙ ЗАЛ';use=true}
  }else if(w.stage===2){
    goal=w.unlocked?'<  ВЕРНУТЬСЯ К ШЛЮЗУ':'ВКЛЮЧИТЬ ПИТАНИЕ  >'
    if(!w.unlocked&&x<430)tip='ВЕРХНИЙ ПУТЬ   ПРЫЖОК НА МОСТКИ'
    if(!w.unlocked&&y>382&&w.drones.some(d=>d.heavy&&d.hp&&abs(d.tx-x)<290))tip='СБЕЙ ТЯЖЁЛЫЙ ДРОН'

    if(!w.unlocked&&x>=2340&&p.ground){tip='E   ПОДАТЬ ПИТАНИЕ';use=true}
    if(w.unlocked&&x<211&&p.ground){tip='E   ОТКРЫТЬ ШЛЮЗ';use=true}
  }else if(w.stage===3){
   ;({goal,tip}=bossGoal())
  }else{
    goal='НА БОРТ  >'
    if(x<290)tip='ОБВАЛ   БЕГИ К ЧЕЛНОКУ'
    if(x>=3585&&p.ground){tip='E   НА БОРТ';use=true}
  }
  Object.assign(w,{goal,tip,use})
 }
 function scene(input){
   const x=p.x
   if(w.stage===0){
     if(x>297||w.incident){
       if(++w.incident===1){hit(547,195,1.52);w.flash=8;sound.fx('warn')}
       if(w.incident===22)hit(628,297,1.25)
     }
     if(w.door)w.door++
   }else if(w.stage===1){
     if(!w.lift){
       w.board=p.ground&&p.y===884?w.board+1:0
       if(w.board>=25){w.lift=1;sound.fx('lift')}
     }
     if(w.lift>0&&w.lift<535){
       w.lift++
       const y=884-500*ease(w.lift/535)
       if(p.y>=y&&p.y<=w.car.y+.5&&p.x>791&&p.vy>=0)p.y=y
       w.car.y=y
       if(w.lift===47||w.lift===260)drone(588,y-110,w.lift===260,true)
       if(w.lift%165===0)sound.fx('lift',0,.95,.52)
       if(w.lift===535){w.car.y=384;sound.fx('switch')}
     }
     if(w.broken&&w.broken<65){
       const c=w.cargo
       w.broken++;c.y+=c.vy+=.46
       if(c.y>=370&&w.tiles.includes(w.slab)){
         hit(360,410);w.tiles.splice(w.tiles.indexOf(w.slab),1)
       }
       if(w.broken===38)hit(355,611,1.17)
     }
   }else if(w.stage===2){
     for(const v of w.vents){
      v.t=(w.time+v.phase)%184
      if(v.t===117&&abs(x-v.x)<395)sound.fx('slide',v.x-x,1.61,.62)
      if(v.t>=117&&v.t<165&&abs(v.x-x)<23&&p.y>406)hurt()
     }
     if(w.unlocked&&++w.broken<=85){
       for(const t of w.tiles)if(t.type==='drop'||t.type==='bridge')t.y+=w.broken*.22
       if(w.broken===75)w.tiles=w.tiles.filter(t=>t.type!=='drop'&&t.type!=='bridge')
     }
   }else if(w.stage===3)sentinel(input)
   else{
     w.collapse=Math.max(w.collapse+2.38,p.x-235-22*Math.cos(w.time*.012))
     if(p.x<w.collapse)lose('ОБРУШЕНИЕ АНГАРА')
     if(w.time%84===0&&w.collapse>w.camX-125)hit(w.collapse-41,310,.69)
     if(w.time%156===90)hit(p.x+200,22,1)
   }
   goals()
   if(input.use)w.actionBuffer=10
   if(w.actionBuffer>0)w.actionBuffer--
   if(w.actionBuffer>0&&w.use&&!w.death){
    w.actionBuffer=0
    sound.fx('switch')
    if(w.stage===0)enter(1)
    else if(w.stage===1){
     if(w.lift===0){w.lift=1;sound.fx('lift')}
     else enter(2)
    }else if(w.stage===2){
     if(w.unlocked)enter(3)
     else{
      w.unlocked=true;w.shake=5;w.flash=5;w.broken=0;hit(2000,310,1.22)
      drone(1270,361);drone(535,385)
     }
    }else if(w.stage===4){
     w.escape=1;w.shots=[];w.drones=[];w.use=false;w.tip=''
      p.fireBuffer=p.buffer=0;p.hold=Math.min(p.hold,6);p.raise=0
      w.shake=0
    }
   }
 }
 // The hazard stops damaging the player when boarding is accepted.
 // Run to the first step, take the weight, then play the authored stair study.
 function depart(){
   w.escape++
   const e=w.escape
   w.collapse+=Math.min(1.95,Math.max(0,(3620-w.collapse)*.023))
   const lift=ease(clamp((w.reel-218)/93,0,1))
   w.camX+=(3520+43*lift-w.camX)*.074;w.camY+=(26-36*lift-w.camY)*.08
   if(w.reel<0){
    const x=p.x
    const input={x:x<3666?1:0}
    move(input);shoot(input)
    if(x>=3666&&p.x<3676)p.x=Math.min(3676,Math.max(p.x,x+1))
    if(p.x>=3676&&p.v===0&&!p.halt&&!p.turn&&!p.duck&&!p.hold&&!p.slide&&e>12){
     w.reel=0;p.face=p.dir=1
    }
    return
   }
   const t=++w.reel
   if(t<=130){
    const [dx,dy]=BOARDING.clips.climb.movement[t]
    p.x=3650+dx;p.y=330-dy
    if([15,31,47,63,80,95,110,122].includes(t))sound.fx('step',dx-115,1.18,.87)
    if(t===41)sound.fx('ric',-50,.84,.29)
   }
   if(t===118)sound.fx('door',0,1.26,.83)
   if(t===156){sound.fx('land',60,.67,1.04);w.shake=2}
   if(t===167)sound.fx('switch',135,1.22,.74)
   if(t===177)sound.cue('end')
   if(t===181)sound.fx('lift',15,1.3,.52)
   if(t===205)sound.fx('launch',-30,1,.91)
   if(t===237||t===318)w.shake=2.3
   if(t===253)sound.fx('switch',-50,.86,.54)
   if(t===263)sound.fx('slide',0,1.1,.48)
   if(t===286)sound.fx('launch',-65,1.32,.52)
   if(t===316)sound.fx('boom',-180,.74,.57)
   if(t===402)sound.fx('launch',-200,1.42,.51)
   if(t===558)w.mode='won'
 }
 function update(input){
  if(w.mode==='menu'){w.t++;p.rest++;return}
  if(w.mode!=='play')return
  w.t++;w.run++
  if(w.stop){w.stop--;return}
  fxTick()
  if(w.death){
    if(!--w.death){w.mode='lost';sound.pause()}
    return
  }
  if(w.escape){
    depart()
    return
  }
  if(!w.practice&&--w.clock<=0){lose('СТАРТ ПРОПУЩЕН');return}
  w.time++
  scene(input)
  if(w.escape)return
  if(w.mode!=='play')return
  move(input);shoot(input);patrol();projectiles();cam();goals()
 }
 enter(0)
 return {w,start,home,practice,pause,update,frame}
}

