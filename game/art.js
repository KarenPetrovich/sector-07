'use strict'
function art(g,assets,game){
 const C='#bdeffd',K='#060b19',N='#12223e',D='#263e66',B='#516d99',S='#92badf',A='#ff773e',Y='#ffcc76',W='#fffbec',R='#ff3443',T='#4cead8'
 const round=Math.round
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,a,b,c,w=1){
  const n=Math.max(Math.abs(round(x-a)),Math.abs(round(y-b)),1)
  g.fillStyle=c
  for(let i=0;i<=n;i++)g.fillRect(round(x+(a-x)*i/n),round(y+(b-y)*i/n),w,w)
 }
 function poly(color,...p){
   const ys=p.filter((_,k)=>k%2)
   for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
     const hits=[]
     for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
       const a=p[i+1],b=p[j+1]
       if((a>y)!=(b>y))hits.push(p[i]+(y-a)*(p[j]-p[i])/(b-a))
     }
     hits.sort((a,b)=>a-b)
     for(let j=1;j<hits.length;j+=2)box(Math.ceil(hits[j-1]),y,Math.floor(hits[j])-Math.ceil(hits[j-1])+1,1,color)
   }
 }
 function at(x,y,f,s=1){
  g.save();g.translate(round(x),round(y));if(s!==1)g.scale(s,s);f();g.restore()
 }
 function glow(x,y,r,c,a=.45){
  g.save();g.globalAlpha*=a
  const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c+'00')
  g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 // Five-bit rows. The same lettering is used on station stencils and the HUD.
 const glyphs={
 A:[14,17,17,31,17,17,17],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],'<':[2,4,8,16,8,4,2],
 А:[14,17,17,31,17,17,17],Б:[31,16,16,30,17,17,30],В:[30,17,17,30,17,17,30],Г:[31,16,16,16,16,16,16],Д:[6,10,10,10,10,31,17],Е:[31,16,16,30,16,16,31],Ё:[10,31,16,30,16,16,31],
 Ж:[21,21,21,14,21,21,21],З:[30,1,1,14,1,1,30],И:[17,17,19,21,25,17,17],Й:[10,4,17,19,21,25,17],К:[17,18,20,24,20,18,17],Л:[7,9,9,9,9,9,17],М:[17,27,21,21,17,17,17],Н:[17,17,17,31,17,17,17],О:[14,17,17,17,17,17,14],П:[31,17,17,17,17,17,17],Р:[30,17,17,30,16,16,16],С:[15,16,16,16,16,16,15],Т:[31,4,4,4,4,4,4],У:[17,17,17,15,1,1,14],Ф:[4,14,21,21,14,4,4],Х:[17,17,10,4,10,17,17],Ц:[18,18,18,18,18,31,1],Ч:[17,17,17,15,1,1,1],Ш:[21,21,21,21,21,21,31],Щ:[21,21,21,21,21,31,1],Ь:[16,16,16,30,17,17,30],Ъ:[24,8,8,14,9,9,14],Ы:[17,17,17,29,21,21,29],Э:[30,1,1,15,1,1,30],Ю:[18,21,21,29,21,21,18],Я:[15,17,17,15,5,9,17],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 ':':[0,4,4,0,4,4,0],'.':[0,0,0,0,0,6,6],'-':[0,0,0,14,0,0,0],'/':[1,1,2,4,8,16,16],'+':[0,4,4,31,4,4,0],'>':[8,4,2,1,2,4,8],'!':[4,4,4,4,4,0,4],Q:[14,17,17,17,21,18,13],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],F:[31,16,16,30,16,16,16],T:[31,4,4,4,4,4,4]
 }
 function text(str,x,y,c=W,s=1,align=0){
  str=String(str);x=round(x);y=round(y);x-=round((str.length*6-1)*s*align)
  g.fillStyle=c
  for(const ch of str){
   const rows=glyphs[ch]
   if(rows)for(let i=0;i<7;i++)for(let j=0;j<5;j++)if(rows[i]&(16>>j))g.fillRect(x+j*s,y+i*s,s,s)
   x+=6*s
  }
 }
 function plate(width,height,draw){
   const image=document.createElement('canvas'),prior=g
   image.width=width;image.height=height
   try{g=image.getContext('2d');g.imageSmoothingEnabled=false;draw(g)}finally{g=prior}
   return image
 }
 const {w}=game
 const route=directions(g,w,{box,line,poly,at,glow,text,light})
 const guard=guardian(g,w,{box,line,poly,at,glow,light,fire,text})
 const sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 function bitmap(image,sx,sy,sw,sh,width,height){
  const c=document.createElement('canvas');c.width=width;c.height=height
  const p=c.getContext('2d')
  p.imageSmoothingQuality='high';p.drawImage(image,sx,sy,sw,sh,0,0,width,height)
  return c
 }
 const rooms=[0,1,2,3].map(i=>bitmap(assets.rooms,i%2*836+2,Math.floor(i/2)*470+2,831,466,i===1?768:784,i===1?432:441))
 const parts={}
 for(const [key,rect] of Object.entries({
  drone:[155,90,241,304,42,52],heavy:[478,78,516,314,88,54],boss:[1032,8,742,405,180,99],
  ship:[22,506,539,344,258,165],small:[22,506,539,344,64,41],mid:[22,506,539,344,120,77],
  crate:[637,490,485,355,114,83],cargo:[637,490,485,355,102,75],gen:[1206,444,512,413,116,94]
 }))parts[key]=bitmap(assets.hardware,...rect)
 function hardware(key,x,y,dir=-1,alpha=1){
  const a=parts[key]
  g.save();g.translate(round(x),round(y));g.globalAlpha*=alpha;g.scale(-dir,1)
  g.drawImage(a,-Math.floor(a.width/2),-Math.floor(a.height/2));g.restore()
 }
 function cel(id,i,x,y,face=1){
  const data=BOARDING.clips[id]?BOARDING:BRIDGE.clips[id]?BRIDGE:FOLLOW.clips[id]?FOLLOW:ACTION.clips[id]?ACTION:SECTOR_CELS,c=data.clips[id]
  const sheet=data===BOARDING?assets.boarding:data===BRIDGE?assets.bridge:data===FOLLOW?assets.follow:data===ACTION?assets.action:assets.hero
  const [u,v,width,height,dx,dy]=data.cells[data.order[c.start+clamp(i,0,c.n-1)]]
  g.save();g.translate(round(x),round(y));g.scale(face,1)
  g.drawImage(sheet,u,v,width,height,dx,dy,width,height)
  g.restore()
 }
 function shade(x,y,width,height,a,b,vertical=false){
  const fill=g.createLinearGradient(x,y,x+(vertical?0:width),y+(vertical?height:0))
  fill.addColorStop(0,a);fill.addColorStop(1,b);box(x,y,width,height,fill)
 }
 function light(x,y,c,size=2,on=true){
  box(x-1,y-1,size+2,4,K);box(x,y,size,2,on?c:'#3c2334')
  if(on){glow(x+size/2,y,9+size,c,.44);box(x,y,size,1,W)}
 }
 function fire(x,y,size,t,c='#53f6ff'){
  let h=(.84+sin(t*.72)*.17)*size,r=h*.25
  glow(x,y+3,h*1.35,c,.7)
  poly(c,x-r,y,x+r,y,x+r*.55,y+h*.51,x,y+h,x-r*.6,y+h*.48)
  poly(W,x-r*.72,y,x+r*.72,y,x,y+h*.62)
 }
 function puff(x,y,r,c){
   const a=round(r*.75),b=round(r*.48),h=round(r)
   x=round(x);y=round(y)
   box(x-a,y-a,2*a+1,2*a+1,c);box(x-h,y-b,2*h+1,b*2+1,c);box(x-b,y-h,2*b+1,h*2+1,c)
 }
 function vapor(x,y,t,k=1,col='#c1eaff',density=.4){
  g.save()
  for(let i=0;i<19;i++){
   const h=(t*.023+i*.277)%1,f=(sin(i*14.15)*.64+sin(h*4+i)*.3),r=(3+h*8)*k
   const u=x+f*h*25*k,v=y-h*90*k
   g.globalAlpha=(1-h)*density
   puff(u,v+r,r,col)
  }
  g.restore()
 }
 function drip(x,y,t){
  if(t%205>57)return
  glow(x,y,16,Y,.34)
  for(let i=0;i<10;i++){
   const a=(t+i*6)%38,b=sin(i*33)*1.24
   line(x+a*b,y+a*a*.052,x+(a+1)*b,y+(a+1)*(a+1)*.052,a%4?Y:W)
  }
 }
 function ship(x,y,t,scale='small',facing=-1,burn=1){
  const s=parts[scale].width/258
  if(burn)for(const d of [-48,80])fire(x-facing*d*s,y+56*s,(34+burn*23)*s,t+d,'#77eeff')
  hardware(scale,x,y,facing);light(x-facing*46*s,y-9*s,R,2,t%63<18)
 }
 function background(stage,x,y,t){
  const idx=Math.min(stage,3),pic=rooms[idx],ox=round(x*.137)%pic.width
  const oy=idx===1?round(y*.58)%432:idx===2?clamp(round(y*.22)+21,0,80):idx===0?clamp(34+round(y*.23),0,80):45
  box(0,0,640,360,K)
  for(let u=-ox;u<640;u+=pic.width)for(let v=-oy;v<360;v+=pic.height){
   g.drawImage(pic,u,v)
   if(idx===0){
    const dark=w.incident&&stage===0
    for(let i=0;i<3;i++){
     if(dark&&i===1){box(u+360,v+53,70,12,'#121831');drip(u+383,v+64,t)}
     else glow(u+179+i*217,v+60,64,dark?'#ff3e42':'#769fff',dark?.24+.2*sin(t*.097):.22)
    }
    for(let i=0;i<5;i++)light(u+169+i*86,v+278,R,1,(t+i*31)%110<31)
    const m=(t+89)%612
    if(m<231&&w.mode!=='menu'){
     const a=u+499-Math.pow(m,1.4)*.205,h=v+262-m*m*.0087
     if(h>v+116)ship(a,h,t)
    }
    if(dark){
     glow(u+577,v+255,82,A,.23+.08*sin(t*.1));vapor(u+591,v+271,t,1.3,'#574460',.57)
     box(u,v,784,440,'#2d102943')
    }
   }else if(idx===1){
    for(let i=0;i<4;i++)for(let j of [302,511])glow(u+j,v+24+i*110,29,T,.14+.115*cos(t*.048+i))
    for(const j of [66,697])light(u+j,v+118,Y,8,t%127>17)
   }else if(idx===2){
    if(w.unlocked)box(u,v,784,441,'#240c2259')
    for(let i=0;i<4;i++){
     const nx=u+123+i*46
     glow(nx,v+219,98,A,.28+.15*sin(t*.091+i))
     for(let j=0;j<6;j++){
      const n=(t+j*28+i*17)%137
      box(nx+4*sin(n*.08+j),v+245-n,1,2,'#ffb747')
     }
    }
    if(w.unlocked)glow(u+642,v+198,167,T,.28)
    vapor(u+370,v+324,t,1.5,'#c38671',.26)
   }else{
    for(const j of [303,378,449,530,616])light(u+j,v+324,R,2,(t+j)%115<44)
    if(stage===4){
     const n=(t+122)%714
     if(n<234&&n>40)ship(u+713-n*1.8,v+319-Math.max(0,n-100)*.53,t)
    }
    for(const j of [188,462,702])glow(u+j,v+59,68,'#ffe5cf',.16+.1*sin(t*.043))
   }
  }
  box(0,0,640,360,idx===1?'#00112c38':idx===2?'#0c0a2048':'#060d2427')
  if(stage===0||stage>1&&stage!==3){
   for(let j=0;j<7;j++){
    const u=round(490+j*506-x*.66)
    if(u< -120||u>652)continue
    box(u-10,-5,28,370,'#070d20ba');box(u-6,0,11,360,'#161c32');box(u+7,0,2,360,'#414660')
    for(let k=0;k<4;k++){
      let v=k*127-32-round(y*.35)%127
      box(u-12,v,32,14,K);box(u-10,v+1,28,4,D);box(u-9,v+6,25,6,N)
      light(u-6,v+7,stage===4||w.incident||w.unlocked?R:T,5,(t+k*50)%121<94)
    }
    drip(u+10,47,t+j*13)
    if(j%2&&stage===4)vapor(u+9,315,t,1.55)
   }
  }
  if(stage===4){
   const f=Math.max(0,1-(w.p.x-w.collapse)/460)
   shade(0,0,280,360,'rgba(255,66,21,'+(.18+f*.42)+')','#a7241900')
  }
 }
 function stripe(x,y,length){
  box(x,y,length,6,K)
  for(let i=0;i<length-7;i+=10)for(let j=0;j<5;j++)box(x+i+4-j,y+j,5,1,'#e49c3b')
 }
 function deck(q,t,cam){
  let l=Math.ceil(Math.max(q.l,cam-12,w.stage===4?w.collapse:-1000)),r=Math.floor(Math.min(q.r,cam+660)),y=round(q.y)
  if(l>r||y>w.camY+365||y<w.camY-80)return
  const deep=['deck','broken','drop'].includes(q.type),lift=q.type==='lift',bridge=q.type==='bridge'||q.type==='ledge'
  let n=r-l,h=deep?68:lift?30:20
  box(l,y,n,h,K);box(l,y,n,5,D);box(l,y,n,1,'#c3d6e6')
  box(l,y+6,n,3,'#425676');box(l,y+11,n,3,N)
  if(deep){
   if(q.type==='broken'){
    for(let x=q.l+45;x<q.r-30;x+=120){
     box(x-11,y+59,25,281,K);box(x-8,y+59,18,281,N);box(x-6,y+59,3,281,D)
     for(let i=0;i<45;i++){box(x-i-8,y+115-i,6,9,D);box(x+i+7,y+115-i,6,9,N)}
     box(x-13,y+114,30,7,K);box(x-10,y+116,24,2,B)
    }
   }
   box(l,y+17,n,58,'#090e1b')
   box(l,y+27,n,8,N);box(l,y+28,n,2,D);box(l,y+40,n,3,'#41465a')
  }
  for(let a=q.l;a<r;a+=51){
   if(a<l-52||w.stage===4&&a<w.collapse)continue
   const k=Math.min(48,r-a)
   if(k<4)continue
   box(a+1,y+1,k,2,'#7289a2');box(a,y+1,1,4,K)
   box(a+2,y+7,k,2,'#1b2a46');box(a+3,y+11,k,3,'#384866')
   if(k>24){
    box(a+5,y+12,1,1,S);box(a+k-3,y+12,1,1,S)
    if(deep){
     for(let i=5;i<k-8;i+=4)line(a+i,y+18,a+i+4,y+24,'#243047',2)
     box(a+1,y+31,8,32,N);box(a+3,y+32,1,31,D)
     if((a-q.l)%153===0)light(a+14,y+32,w.stage===4?A:C,11)
    }
   }
  }
  if(lift||q.type==='slab')stripe(l,y+6,n)
  if(w.mode!=='menu'&&w.stage===0&&q.r<=1100||w.stage===4&&q.r<3900||w.stage===2&&q.type==='bridge'){
   const k=q.r-85
   if(k<cam+670&&k>cam-100){
    stripe(k,y+5,58)
    for(let i=0;i<3;i++)text('>',k+9+12*i,y+14,Y)
   }
  }
  if(w.stage===2&&w.unlocked&&[710,1550].includes(q.l)){
   stripe(q.l+24,y+5,58)
   for(let i=0;i<3;i++)text('<',q.l+38+12*i,y+14,Y)
  }
  if(bridge||lift)box(l,y+16,n,1,lift?Y:'#468390')
  for(const z of [q.l,q.r-20]){
   if(z<-20||z>cam+655||z<cam-36||w.stage===4&&z<w.collapse)continue
   box(z,y-1,20,3,lift?Y:'#cce9f5')
   light(z+5,y+7,q.type==='slab'?A:T,9)
   if(deep)stripe(z,y+18,20)
  }
 }
 function gate(x,y,open,id,t){
   const c=open?T:R
   at(x,y,()=>{
    box(-60,-175,120,175,'#070c19');box(-58,-174,116,174,'#253959')
    box(-46,-154,92,154,K);box(-39,-149,78,149,'#0e2031')
    if(open)shade(-39,-150,78,150,'#071628','#317590',true)
    else for(let j=0;j<9;j++){box(-39,-144+j*16,78,14,'#253854');box(-39,-143+j*16,78,2,B)}
    for(let i of [-52,44]){
     box(i,-159,8,156,N);box(i+2,-153,2,149,B)
     for(let j=0;j<3;j++)light(i+1,-115+j*42,c,5,true)
    }
    stripe(-40,-151,80);box(-41,-172,82,16,K)
    text(id,0,-168,open?T:W,1,.5);glow(0,-106,59,c,.17)
    if(open)text(id==='ШАХТА 02'?'>':'<',0,-93,C,3,.5)
   })
 }
 function hazard(l,r,y,t){
  const h=y-81
  for(let i=0;i<=r-l-7;i+=14){
   box(l+i+2,h-270,7,215,'#19223c');box(l+i+4,h-270,2,220,B)
  }
  box(l-2,h-65,r-l+4,65,K);box(l,h-63,r-l,59,'#354362')
  for(let i=l+5;i<r-9;i+=12){box(i,h-55,5,38,N);box(i,h-55,1,38,S)}
  stripe(l,h-8,r-l);light(l+9,h-15,A,7);light(r-17,h-15,A,7,t%68>24);drip(l,h,t)
  for(let i=0;i<3;i++)line(l+22+i*5,h+11,l+26+i*5,h+15,Y)
 }

 function props(t){
  const n=w.stage
  if(n===0){
   gate(2390,330,true,'ШАХТА 02',t)
   if(w.door<35)at(0,-w.door*5,()=>gate(1820,330,false,'БЛОК',t))
   if(!w.incident)deck({l:610,r:739,y:330,type:'deck'},t,w.camX)
   if(w.incident){
    vapor(605,360,t,1.3,'#847390');drip(735,196,t)
    glow(661,356,136,A,.39+sin(t*.19)*.14)
   }
  }else if(n===1){
   for(const x of [833,993]){
    box(x-6,0,14,1180,K);box(x-3,0,6,1180,D);box(x-2,0,2,1180,B)
    for(let i=0;i<1180;i+=46){box(x-6,i,13,6,N);box(x-6,i,13,1,B)}
   }
   for(let j=0;j<7;j++){
    box(677,304+j*126,64,23,K);box(677,304+j*126,64,2,D);light(684,314+j*126,T,4);text('0'+(j+1),708,309+j*126,'#629097',2,.5)
   }
   gate(101,665,true,'МАШЗАЛ',t)
   const c=w.cargo
   if(!w.broken){
     line(330,40,354,244,D,3);line(390,40,354,244,D,3)
     box(351,242,7,67,B);box(352,242,2,67,S)
     box(334,225,42,41,K);box(337,228,36,35,'#c77323');stripe(338,231,35)
     box(342,240,26,18,K);light(347,248,Y,16);glow(355,248,38,Y,.51+.16*cos(t*.13))
     if(w.lift>=535&&!w.options.guide)text('ЗАМОК',355,209,Y,1,.5)
   }
   if(w.broken<39)hardware('cargo',c.x,c.y)
   const y=w.car.y
   for(let i of [807,1015]){box(i,y-33,11,33,D);light(i+2,y-31,T,6)}
   if(w.lift&&w.lift<535)for(let i of [811,1010]){fire(i,y+25,19,t);drip(i,y+30,t)}
  }else if(n===2){
   gate(103,493,w.unlocked,'ШЛЮЗ 07',t)
   hardware('gen',2450,445)
   glow(2450,442,61,w.unlocked?T:Y,.46)
   box(2361,386,64,35,K);box(2365,389,56,28,D)
   text(w.unlocked?'ПУСК':'СЕТЬ',2393,397,w.unlocked?T:Y,2,.5)
   if(w.unlocked)for(let j of [646,1480]){vapor(j,548,t,1.32,'#ac6253');glow(j,528,130,R,.4)}
   if(!w.unlocked)for(const d of w.drones)if(d.heavy&&d.hp){
    const x=d.tx+109
    box(x-12,485,26,8,K);light(x-8,483,R,17)
    for(let i=0;i<7;i++)box(x-1,478-i*16-(t%16),2,8,R)
    glow(x,471,37,R,.43)
   }
   for(const v of w.vents){
    const x=v.x,a=v.t>116&&v.t<165,b=v.t>58&&v.t<165
    if(a){vapor(x,494,t,1.09,'#f3ffff',.92);vapor(x+4,491,t+41,.87,'#e1fbff',.82);glow(x,463,41,C,.37)}
    else if(b)vapor(x,493,t,.35,'#fec99b',.5)
    box(x-32,483,64,10,K);stripe(x-30,486,60)
    for(let i of [-30,23])light(x+i,480,b?R:T,7,!b||t%15<9)
   }
  }else if(n===3){
   guard.arena()
  }
  for(const a of w.obstacles)hazard(...a,t)
 }
 function ray(x,y,x1,y1,c,period=8){
  let n=Math.max(1,Math.hypot(x1-x,y1-y)/period)
  for(let i=0;i<n;i++)box(x+(x1-x)*i/n,y+(y1-y)*i/n,3,1,c)
 }
 function drones(t){
  for(const d of w.drones){
   if(!d.hp||abs(d.x-w.camX-320)>413)continue
   const x=d.x,y=d.y
   if(d.cd<=34){ray(x,y,d.ax,d.ay,'#ff8366');glow(x,y,48,R,.44)}
   if(d.heavy)for(let a of [-9,14])fire(x+a,y+21,13,t+a)
   else fire(x,y+21,9,t)
   hardware(d.heavy?'heavy':'drone',x,y,d.dir)
   glow(x+d.dir*(d.heavy?-18:14),y,d.flash?52:16,d.flash?W:d.heavy?A:R,d.flash?.85:.6)
   if(d.hp<d.max)for(let i=0;i<d.max;i++)box(x-d.max*3+i*6,y-37,5,2,i<d.hp?Y:K)
  }
  if(w.boss)guard.draw()
 }
 function actor(){
   const p=w.p,{id,i,face}=game.frame()
   if(w.escape&&w.reel>=0)return
   if(p.ground){box(p.x-28,p.y-2,56,4,'#05081399');box(p.x-17,p.y-2,34,2,'#060915')}
   if(p.immune&&p.immune%9<3)g.globalAlpha=.54
   cel(id,i,p.x,p.y,face)
   g.globalAlpha=1
 }
 function particles(){
  for(const s of w.shots){
   const c=s.friendly?'#43fff7':'#ff602c',a=s.friendly?1.63:2.06,x=s.x,y=s.y
   glow(x,y,18,c,.74)
   line(x-s.vx*a,y-s.vy*a,x,y,c,3);line(x-s.vx,y-s.vy,x,y,W,2)
   if(!s.friendly)box(x-2,y-2,6,6,Y)
  }
  for(const q of w.fx){
   const {x,y,kind:k,life:l,r,color:c}=q,a=l/q.max
   if(k==='smoke'){
    const h=(1-a)*10+4
    g.globalAlpha=a*.55;puff(x,y,h,c);g.globalAlpha=1
   }else if(k==='spark')line(x,y,x-q.vx*a*1.5,y-q.vy*a*1.5,l<6?'#ad5942':c,l>14?2:1)


   else if(k==='shard'){box(x,y,5,4,K);box(x,y,3,2,c)}
   else if(k==='wreck')hardware(q.heavy?'heavy':'drone',x,y,q.dir)


   else if(k==='blast'){
     const rad=(1-a*a)*42*r+5
     glow(x,y,104*r,'#ff6926',a)

     for(let i=0;i<18;i++){
      const h=(16+7*cos(i*.88))*Math.sqrt(a)*r,u=x+rad*sin(i*2.39)*(.66+cos(i*17)*.37),v=y+rad*cos(i*2.39)*(.76+sin(i*11)*.4)
      if(h<2)continue
      puff(u,v,h,l>9?'#e04824':'#683444')
      puff(u-h*.17,v-h*.21,h*.84,l>9?'#ff8b29':l>4?'#b0442f':'#8c4545')
      if(l>5){
       puff(u-h*.16,v-h*.24,h*.69,l>9?'#ffca4c':'#f57727')
       puff(u,v-h*.5,h*.47,l>9?'#fff5b4':Y)
      }
     }
     if(a>.58){puff(x,y,r*29*a,'#fff6b8');glow(x,y,61,W,.97);box(x-63,y,126,2,W)}
   }else if(k==='flare'){


     glow(x,y,53,c,.76);line(x,y,x+q.ax*32*a,y+q.ay*32*a,W,3)
     for(let j of [-1,1])line(x,y,x+(q.ax*12-j*q.ay*9)*a,y+(q.ay*12+j*q.ax*9)*a,W,2)
   }
  }
 }
 const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 function hud(){
  shade(0,0,640,58,'#050a18ee','#03061500',true)
  box(14,12,4,19,A);text('КЛЫК',24,12,W)

  for(let i=0;i<6;i++)box(24+i*12,24,10,6,i<w.p.hp?'#ff643b':'#70394a')
  text('0'+(w.stage+1)+' / '+w.name,109,12,S)
  text(w.goal,109,24,W)
  if(w.stage===3){
   guard.ui(matchMedia('(pointer:coarse)').matches)
   if(!w.practice)text(time(Math.ceil(w.clock/60)),330,18,C,1,1)
  }else{
    for(let i=0;i<5;i++)box(416+i*23,18,19,4,w.stage===i?Y:w.stage>i?T:D)
    text(time(Math.ceil(w.clock/60)),624,14,w.clock<=1800?R:W,2,1)
  }
  if(w.stage===4){
    const gap=w.p.x-w.collapse
    if(gap<170)text('!  ОБВАЛ',20,48,Y)
  }
  let tip=w.stage===3?'':w.tip
  if(matchMedia('(pointer:coarse)').matches)tip=tip.replace('SHIFT','ВНИЗ').replace('ПРОБЕЛ','ВВЕРХ').replace('ЗАЖМИ Q   АВТООГОНЬ','УДЕРЖИВАЙ ОГОНЬ').replace('ЗАЖМИ Q','ОГОНЬ').replace('A D','< >')
  if(tip){
   const width=tip.length*6+28,x=320-width/2
   box(x,323,width,23,'#060c1bf2');box(x,323,3,23,w.use?T:Y)
   text(tip,320,331,w.use?T:W,1,.5)
  }
 }
 function title(t){
   background(0,544,0,t)
   ship(339,193+2*sin(t*.024),t,'small',1)
   deck({l:0,r:640,y:301,type:'deck'},t,0)
   glow(480,226,84,'#3b99ff',.26)
   box(421,299,116,3,'#050915')
   at(475,302,()=>cel('idle',Math.floor(t/3)%64,0,0,-1),2)
   shade(0,0,450,360,'#050a18ff','#050b1600')
   shade(0,0,336,360,'#050917db','#080b1700')
   box(40,54,23,7,A);text('ЛУНА   /   БАЗА АРГО',73,54,C)
   text('СЕКТОР',39,90,W,7);text('07',302,90,A,7)
   text('ПОСЛЕДНИЙ РЕЙС',42,155,Y,2)
   text('ДО СТАРТА ЧЕЛНОКА  03:00',42,200,C)
   text('ПРОЙДИ ПЯТЬ ОТСЕКОВ И ВЗЛЕТИ',42,214,W)
   
   text('КЛЫК   /   01',601,316,C,1,1)
 }
 function menu(t){
  let mode=w.mode,btn
  if(mode==='menu'){title(t);btn='НАЧАТЬ'}
  else{
   shade(0,0,590,360,'#030815fd','#080d1a42');box(40,58,27,6,mode==='won'?T:A)
   text('СЕКТОР 07    /    '+w.name,78,58,C)
   const head={pause:'ПАУЗА',won:w.practice?'ПОБЕДА':'ВЗЛЁТ',lost:'СБОЙ'}[mode]
   text(head,39,92,W,7)
   btn={pause:'ПРОДОЛЖИТЬ',won:'ЕЩЁ РАЗ',lost:'ПОВТОРИТЬ'}[mode]
   const line1=mode==='pause'?'A D   БЕГ      ПРОБЕЛ   ПРЫЖОК':mode==='won'?(w.practice?'СТРАЖ ОТКЛЮЧЁН':'ЧЕЛНОК ПОКИНУЛ БАЗУ'):w.reason
   text(line1,41,164,Y,mode==='pause'?1:2)
   if(mode==='pause'){
    text('S   ПРИСЕД   SHIFT   ПОДКАТ   E   ДЕЙСТВИЕ',41,181,C)
    text('ЗАЖМИ Q   АВТООГОНЬ С АВТОПРИЦЕЛОМ',41,198,C)
   }else if(mode==='won'){
    text('ВРЕМЯ  '+time(Math.floor(w.run/60))+'    ЦЕЛИ  '+w.kills+'    ПОВТОРЫ  '+w.falls,41,201,W)
    if(w.best)text('ЛУЧШЕЕ ВРЕМЯ  '+time(Math.floor(w.best/60)),41,217,T)
   }else text('ПОВТОР С НАЧАЛА ОТСЕКА',41,202,W)
  }
  box(40,243,200,40,'#ff713e');box(40,243,200,2,'#ffb075');box(40,280,200,3,'#b13220')
  for(const [dy,label] of [[290,'НАСТРОЙКИ'],[320,mode==='menu'?'БОЙ СО СТРАЖЕМ  /  ТРЕНИРОВКА':'ГЛАВНОЕ МЕНЮ']]){
    box(40,dy,200,26,'#101d33f5');box(40,dy,3,26,dy===290?T:B);text(label,54,dy+10,dy===290?C:S)
   }
   text(btn,57,256,K,2);text('>',218+Math.floor(sin(t*.055)*2),256,K,2)
 }
 const final=finale(g,w,{box,line,poly,glow,light,text,shade,at,puff,cel,plate})
 return function render(){
   const t=w.t
   if(w.stage===4&&w.reel>=249&&w.reel<321&&w.mode!=='menu'){
    final.closeup(w.reel)
   }else if(w.stage===4&&w.reel>=389&&w.mode!=='menu'){
    final.outside(w.reel)
   }else if(w.mode!=='menu'){
    const x=round(w.camX),y=round(w.camY)
    background(w.stage,x,y,t)
    g.save();g.translate(-x+round((w.options.shake?w.shake:0)*sin(t*4.6)),-y+round((w.options.shake?w.shake:0)*cos(t*2.7)))
    props(t);route.signs()
    for(const q of w.tiles)deck(q,t,x)
    if(w.stage===4){final.breach(t);final.pad(t)}
    drones(t);actor();particles()
    g.restore()
    if(w.red)shade(0,0,640,360,'rgba(250,35,40,'+w.red/29+')','#ff362800',true)
    if(w.flash)box(0,0,640,360,'rgba(255,215,145,'+w.flash/17+')')
    if(!w.escape){hud();route.beacon()}
    else {
     const bars=round(18*Math.min(1,w.escape/26))
     box(0,0,640,bars,K);box(0,360-bars,640,bars,K)
    }
    if(w.fade)box(0,0,640,360,'rgba(4,9,16,'+w.fade/20+')')
   }
   if(w.mode!=='play')menu(t)
 }
}

