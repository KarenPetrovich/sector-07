'use strict'
// 640 x 360. Coordinates on the launch pad use the aft engine and deck as the origin.
function finale(g,w,paint){
 const engine=powerplant(g,w,paint)
 const {box:B,line:L,poly:P,glow:G,light,text,shade,at,puff,cel,plate}=paint
 const {sin,cos,abs,min,max,round,floor,pow}=Math
 const cap=t=>min(1,max(0,t)),smooth=t=>cap(t)**2*(3-2*cap(t))
 const range=(t,start,end)=>smooth((t-start)/(end-start))
 const noise=n=>{const x=sin(n*97.21+3.16)*4153.879;return x-floor(x)}
 const K='#070b1a',ink='#10172a',black='#040812',dk='#1c253e',slate='#354462',steel='#5b7194',blue='#92adcf'
 const sun='#ffc48e',white='#fffae6',aqua='#54efff',ice='#c9fbff',green='#4df8c4',red='#ff3838',orange='#ff752e'
 const rim='#cde0f7',body='#e6e2d9',mid='#bbbace',low='#8889a6',muted='#65667f'
 function clip(x,y,width,height,draw){
  g.save();g.beginPath();g.rect(round(x),round(y),round(width),round(height));g.clip();draw();g.restore()
 }
 // Two speeds of convection carry the luminous pockets up the wall.
 // Tileable value noise is generated once. Domain warping rolls the tips back
 // into the dark patches without random shimmer from one exposure to the next.
 const flow=new Float32Array(256*512)
 for(let scale=32;scale>=2;scale>>=1){
  const n=256/scale,m=512/scale
  const grid=Float32Array.from({length:n*m},(_,i)=>(noise(i+scale*159)-.5)*Math.pow(scale/32,.77))
  for(let y=0;y<512;y++){
   const sy=floor(y/scale),f=smooth(y/scale-sy)
   for(let x=0;x<256;x++){
    const sx=floor(x/scale),a=smooth(x/scale-sx),r=(sx+1)%n,u=n*sy,v=n*((sy+1)%m)
    flow[y*256+x]+=((1-a)*grid[u+sx]+a*grid[u+r])*(1-f)+((1-a)*grid[v+sx]+a*grid[v+r])*f
   }
  }
 }
 const burn=plate(96,198,()=>{}),px=burn.getContext('2d'),buf=px.createImageData(96,198)
 const pixels=new Uint32Array(buf.data.buffer)
 const ramp=[0,0x85142239,0xde1c245f,0xff1a229c,0xff122fdf,0xff124eff,0xff1584ff,0xff21baff,0xff55e7ff,0xffb5fbff,0xffe8fdff]
 function tongues(t,top){
  for(let j=0;j<198;j++){
   const v=top+j*2
   const wave=7*sin(v*.05+t*.102)+5*cos(v*.093+t*.24)
   const z=round(v*.4+t*1.52),y=round(v*.64+t*2.15),s=round(v*.31+t*.77)
   const reach=max(0,(152-v)*.115)
   for(let i=0;i<96;i++){
    const x=i*2-156
    const a=flow[(z&511)*256+((i+round(.15*t))&255)]
    const b=flow[(s&511)*256+((i*2+round(a*18))&255)]
    const c=flow[((y+round(b*13))&511)*256+((i*2+round(a*26+b*9))&255)]
    const power=6.9-abs(x+39+wave+reach)*.103+4.4*c+4.8*a+2.7*b
    const limit=2+(wave-x-reach*.45)*.30
    pixels[j*96+i]=ramp[min(10,max(0,floor(min(limit,power))))]
   }
  }
  px.putImageData(buf,0,0)
  g.drawImage(burn,-156,top,192,396)
 }
 // The outermost hot edge follows the same world coordinate as the collision.
 // All loose fragments below use local age, not random values per paint.
 function breach(t){
   const x=round(w.collapse),left=round(w.camX)-x-10
   if(left>72)return
   const y=round(w.camY)
   const top=y-8,bottom=y+372
   at(x,0,()=>{
    const depth=96+16*sin(t*.065)
    if(left< -145)B(left,top,-left-132,390,'#210f24')
    shade(-169,top,195,388,'#170e21','#6b1a1500')
    // Smoke rolls up behind the hot front. Three staggered convection bands.
    for(let k=0;k<3;k++){
     for(let i=0;i<11;i++){
      const n=(t*(.008+.0016*k)+i*.091+k*.34)%1
      const u=-87+k*22+17*sin(i*7.7+k*3+n*5.2)-n*66
      const v=bottom-13-n*433
      const r=17+15*noise(i*8+k)+n*22
      puff(u,v,r,[ink,'#451b2d','#802533'][k])
      puff(u-r*.34,v-r*.16,r*.75,['#2d1830','#5b1827','#b73226'][k])
      puff(u-r*.25,v-r*.48,r*.48,['#382235','#682036','#d53f22'][k])
     }
    }
    tongues(t,top)
    for(let i=0;i<6;i++)G(-32,40+i*63,108+17*cos(t*.09+i),i%2?'#ff5417':'#ffac29',.32)
    // Sections of the actual deck part at their seams and tumble into the breach.
    const tile=w.tiles.find(q=>q.l<=x&&q.r>=x)
    const deck=tile?tile.y:330
    for(let i=0;i<5;i++){
      const a=((x+5000)%27)+27*i
      const u=-a, v=deck+a*a*.018, lift=a*.42
      P(K,u,v+lift,u+24,v,u+25,v+22,u-4,v+25+lift)
      P('#59383a',u,v+lift+2,u+22,v+2,u+22,v+8,u,v+9+lift)
      L(u,v+lift,u+22,v,sun,2);L(u+4,v+lift+9,u+22,v+9,orange)
    }
    if(tile){
     for(const [a,b] of [[4,7],[15,9],[26,12],[32,6],[41,7]]){
      const o=(x+a*7)%29
      if(a>tile.r-x)continue
      L(a,deck+o,a+b,deck+o-5,'#30192d',2)
      L(a,deck+o,a+b-1,deck+o-4,'#ff8541')
     }
     G(3,deck+1,60,orange,.67)
     B(0,deck,3,44,'#ffd957')
    }
    // Shrapnel follows ballistic arcs. Sparks travel farther than the heavy chunks.
    for(let i=0;i<68;i++){
     const life=24+floor(noise(i)*35),age=(t+floor(noise(i+68)*life))%life,u=age/life
     const hot=i%5!==0,wall=i%3!==0
     const dx=1.6+noise(i+142)*(hot?2.36:1.55)
     const px=round(-18+age*dx*(1-u*.48))
     const py=round((wall?35+noise(i+45)*275:deck)-age*(wall?1:6+noise(i)*3)+age*age*(wall?.04:.135))
     if(hot)L(px,py,px-2-round(dx*(1-u)),py+round(2-u*4),u<.22?white:u<.62?'#ffdc59':'#ff6331')
     else{
      const k=2+round(noise(i)*5),a=sin(age*.2+i)*k,b=cos(age*.2+i)*k
      P(ink,px-a,py-b,px+b,py-a,px+a,py+b*.6,px-b,py+a)
      L(px-a,py-b,px+b,py-a,u<.55?orange:muted)
     }
    }
    G(-20,deck-36,depth,'#ff670f',.55)
    G(-15,deck-10,46,'#fff77a',.6)
   })
 }
 function rivet(x,y,c=slate){B(x,y,2,2,c);B(x,y,1,1,white)}
 function rail(x,y,width){
  B(x,y,width,5,K);B(x+2,y+1,width-4,2,steel);B(x+4,y+1,width-10,1,rim)
 }
 function hatchStripe(x,y,n){
  B(x,y,n,6,ink)
  for(let i=4;i<n-6;i+=11)for(let k=0;k<5;k++)B(x+i-k,y+k,5,1,'#f8ae43')
 }
 function hull(ctx){
  // The aft fin, foil and high engine sit behind the pressurised fuselage.
  P(K,1,-247,43,-247,121,-165,26,-129,25,-167)
  P(slate,6,-244,42,-244,110,-166,30,-151,29,-169)
  P(mid,8,-244,40,-244,99,-176,31,-172)
  P('#faf1d8',10,-243,39,-243,97,-181,50,-181,31,-198)
  P('#285a99',11,-239,43,-239,58,-223,17,-223)
  P('#4d88b6',11,-242,41,-242,43,-239,12,-239)
  L(30,-193,51,-211,low);L(51,-211,70,-211,low)
  P('#bb2f36',20,-218,62,-218,68,-212,22,-212)
  B(13,-249,12,2,slate);B(4,-247,37,2,rim)
  // Two armoured engine collars and segmented exhaust bells.
  for(const yy of [-147,-83]){
   P(black,-8,yy-16,3,yy-23,60,yy-23,87,yy-10,87,yy+22,6,yy+22,-8,yy+14)
   for(let j=0;j<4;j++){
    const x=-6+j*13,z=yy-(j===0?15:19)
    B(x,z,11,j===0?30:37,dk);B(x+1,z+2,9,13,slate);B(x+1,z+4,10,3,steel)
    B(x+1,z+17,10,5,ink);B(x+2,z+20,7,1,slate);B(x+3,z+1,6,1,rim)
    B(x+1,yy+10,9,2,muted)
   }
   B(14,yy-20,4,40,low);B(15,yy-16,1,34,white)
  }
  // Hull lighting is banded, with a warm upper surface and violet undercarriage.
  P(K,25,-154,64,-174,188,-181,219,-187,294,-187,347,-169,398,-125,442,-102,463,-81,466,-70,453,-58,338,-41,120,-32,41,-47,22,-69)
  P('#575e7f',28,-152,66,-171,201,-178,222,-183,293,-183,343,-167,398,-121,438,-101,458,-79,461,-72,449,-61,327,-45,116,-36,43,-51,26,-72)
  P(low,29,-152,64,-170,221,-179,319,-166,391,-115,448,-91,457,-75,356,-61,301,-54,85,-50,28,-62)
  P(mid,31,-150,67,-168,215,-177,342,-163,395,-120,438,-99,451,-83,426,-76,113,-63,31,-76)
  P(body,35,-148,65,-168,218,-176,331,-166,394,-117,435,-98,440,-90,393,-84,207,-79,122,-80,34,-91)
  P(white,39,-146,68,-167,222,-177,327,-165,384,-119,413,-110,390,-104,288,-107,228,-122,91,-120)
  P('#fffef3',53,-159,69,-168,222,-177,289,-172,208,-166,96,-161)
  // Roof vents and access panels.
  P(ink,87,-173,98,-184,151,-184,161,-176)
  P(steel,95,-174,101,-181,149,-181,155,-176)
  for(let dx=102;dx<=144;dx+=6)L(dx,-176,dx+2,-180,dk,2)
  L(41,-148,89,-166,muted);L(89,-166,99,-151,low)
  L(98,-151,98,-98,low);L(99,-151,99,-98,white)
  L(243,-173,237,-154,muted);L(237,-154,237,-102,low)
  L(244,-173,238,-154,white);L(238,-154,238,-105,white)
  P(ink,248,-157,257,-166,273,-166,268,-151,248,-151)
  P(steel,250,-156,258,-164,270,-164,266,-154,250,-154)
  for(let i=0;i<3;i++)B(252+i*5,-159,2,6,ink)
  for(const [x,y] of [[62,-146],[92,-150],[91,-102],[233,-114],[235,-159],[266,-107],[398,-99],[315,-76],[274,-59]])rivet(x,y)
  // The continuous vermilion band crosses the hatch when it seals.
  P('#872332',32,-99,236,-99,259,-116,295,-116,328,-99,426,-99,438,-91,326,-85,290,-101,265,-101,244,-84,35,-84)
  P('#d83232',33,-99,237,-99,260,-115,294,-115,326,-99,425,-99,430,-94,328,-89,292,-105,263,-105,242,-88,35,-88)
  L(42,-99,237,-99,'#fc6448');L(330,-99,421,-99,'#f36a50')
  // Flight deck, a visor-like band with a reflective, blue canopy.
  P(K,280,-165,292,-173,325,-170,345,-161,393,-122,330,-116,303,-124,273,-125)
  P('#0a355d',283,-163,293,-169,323,-167,343,-158,385,-124,330,-120,305,-128,277,-128)
  P('#115d91',286,-162,294,-166,323,-165,342,-156,372,-132,332,-127,305,-133,279,-131)
  P('#1c9bd1',286,-161,296,-166,321,-164,339,-156,353,-145,305,-153,284,-151)
  P('#8aeaff',292,-163,301,-165,324,-161,339,-155,340,-152,303,-158,288,-157)
  P('#b5f6ff',341,-154,348,-150,375,-130,366,-132)
  L(309,-166,299,-127,ink,4);L(312,-164,303,-127,steel)
  L(332,-162,326,-121,ink,4);L(331,-159,326,-124,'#4e87b8')
  L(331,-115,383,-120,white,2)
  L(387,-112,399,-103,low);L(399,-103,403,-80,low);L(403,-80,396,-61,slate)
  P(ink,427,-104,442,-101,463,-81,465,-70,454,-58,427,-56,434,-76)
  P(slate,433,-100,440,-98,459,-80,462,-72,455,-65,433,-62,438,-79)
  P(muted,434,-97,440,-95,459,-79,462,-73,438,-81)
  L(437,-97,455,-82,blue)
  B(376,-83,21,5,ink);B(381,-82,13,2,red)
  for(let i=0;i<8;i++)L(257+i*5,-79,253+i*5,-69,slate,3)
  // Lower inset and service piping.
  P(ink,229,-58,243,-64,326,-64,345,-51,298,-39,230,-39)
  rail(243,-61,77);rail(253,-52,55);B(236,-49,19,4,dk)
  for(let k=0;k<7;k++)B(251+k*8,-56,3,4,slate)
  B(289,-182,14,2,rim)
  // Aft fairing and stub wing.
  P(K,23,-131,72,-131,111,-106,109,-66,72,-45,11,-45,12,-61,45,-98,23,-102)
  P(slate,27,-128,70,-128,105,-105,105,-69,67,-49,16,-49,16,-61,52,-101,27,-105)
  P(low,29,-127,68,-127,102,-104,100,-93,53,-103,28,-110)
  P(mid,31,-125,66,-125,94,-107,51,-109)
  P(body,14,-55,59,-97,95,-96,77,-66,61,-56)
  P(white,31,-67,60,-96,93,-96,89,-89,58,-87)
  P('#2d5a99',35,-70,46,-82,85,-82,79,-71)
  L(17,-55,62,-55,white);L(62,-55,94,-86,low)
  B(15,-51,45,3,steel);B(35,-125,25,2,white)
  text('07',67,-119,slate,1,.5)
  // Access frame. Bevels are separate from the moving door.
  P(K,106,-148,119,-164,213,-164,229,-149,229,-50,217,-39,111,-39,106,-44)
  P(low,110,-147,121,-160,211,-160,225,-147,225,-52,215,-43,111,-43)
  P(ink,114,-145,124,-156,210,-156,221,-145,221,-51,114,-51)
  rail(116,-51,106)
  B(116,-158,92,2,white);B(225,-143,2,64,white)
  for(const [x,y] of [[112,-146],[222,-147],[222,-56],[111,-58]])rivet(x,y)
  hatchStripe(127,-48,85)
  text('АРГО',344,-78,dk,1,.5)
  for(let k=0;k<5;k++)B(348+k*4,-67,2,3,steel)
 }

 const fuselage=plate(486,254,c=>{c.translate(13,252);hull(c)})
 function landingGear(x,fold){
   const h=round(43*(1-fold))
   if(h<2)return
   at(x,0,()=>{
     P(K,-17,-66,18,-66,8,-h-3,8,-48+h,-8,-48+h)
     B(-9,-54,18,h+8,K);B(-6,-53,12,h+5,steel);B(-4,-53,3,h+6,rim)
     for(let i=0;i<h;i+=10)B(-6,-51+i,12,3,slate)
     B(-13,-49+h*.5,26,8,K);B(-10,-48+h*.5,20,5,low);B(-9,-48+h*.5,12,2,white)
     P(K,-23,-43+h,-15,-54+h,14,-54+h,24,-44+h,24,-43+h)
     P(muted,-19,-46+h,-14,-52+h,12,-52+h,19,-46+h)
     rail(-19,-50+h,37)
     L(-14,-49+h,-6,-49+h,sun,2)
   })
 }
 function ladder(a){
  const u=1-range(a,115,157)
  if(!u)return
  // Each nested tread slides up its own runner. The rear strut remains
  // visible between the toe of the boot and the upper step.
  for(let i=0;i<4;i++){
    const f=range(a,115+i*4,144+i*4),x=45+i*28,v=-13*(i+1)
    const tx=round(x+(129-x)*f),ty=round(v+(-53-v)*f)
    if(i===3&&a>155)continue
    if(i<3)P(K,tx,ty+1,tx+32,ty-13,tx+32,ty,tx+6,ty+11,tx,ty+10)
    L(tx+4,ty+7,tx+30,ty-3,steel,2)
    B(tx-3,ty,34,8,black);B(tx-2,ty+1,32,3,blue);B(tx-2,ty,32,1,white)
    B(tx-1,ty+3,28,2,slate);B(tx-1,ty+1,6,2,sun)
    B(tx+7,ty+2,1,2,K);B(tx+19,ty+2,1,2,K)
   }
 }
 function vestibule(a,t){
   const f=range(a,121,156),close=round(106*f)
   clip(115,-154,106,102,()=>{
    B(116,-155,104,104,black)
    shade(120,-150,101,96,'#0b192c','#255378',true)
    B(136,-146,76,94,ink)
    P('#0a0f1f',142,-129,154,-141,190,-141,204,-129,204,-58,142,-58)
    P('#113451',146,-127,157,-137,190,-137,200,-127,200,-57,146,-57)
    for(let i=0;i<7;i++){
     B(147,-127+i*8,51,2,'#17486a')
     B(150,-126+i*8,47,1,dk)
    }
    for(const x of [128,206]){
      B(x,-139,6,84,slate);B(x+1,-138,1,75,blue)
      for(let i=0;i<4;i++)B(x+3,-128+i*18,2,11,aqua)
    }
    B(138,-151,58,4,ice);B(146,-147,43,1,aqua)
    G(166,-144,76,aqua,.33)
    for(let i=0;i<3;i++)B(137-i*6,-63+i*4,74+i*6,2,steel)
    if(close)at(106-close,0,()=>{
     B(115,-155,106,104,K);B(119,-153,101,98,low);B(120,-149,99,87,mid)
     B(121,-148,98,48,body);B(121,-146,98,20,white)
     B(119,-99,101,15,'#8f2936');B(120,-99,100,11,'#dd3634');B(121,-99,99,1,'#ff7159')
     B(120,-83,99,14,mid);B(119,-61,103,4,steel)
     B(124,-149,2,88,low);B(213,-149,1,88,slate)
     for(const x of [131,194]){
      B(x,-134,12,23,slate);B(x+1,-132,10,19,ink)
      B(x+3,-131,6,16,'#2885af');B(x+3,-131,6,3,aqua)
      B(x,-75,10,4,slate);B(x+2,-74,6,1,body)
     }
     text('07',168,-135,slate,3,.5)
     for(const x of [121,210])for(const y of [-144,-109,-79,-66])rivet(x,y)
     rail(149,-78,39)
     B(146,-70,47,4,slate);B(147,-69,45,2,steel)
     B(116,-148,2,83,blue)
    })
   })
   for(const x of [124,202])light(x,-159,f===1?green:f?orange:aqua,10,t%32<21||f===1)
   if(f<1){
    B(115,-127,9,38,black);B(117,-125,5,33,'#db873b');B(118,-124,2,28,'#fff78f')
    for(const y of [-126,-96])B(116,y,10,4,muted)
    G(187,-75,59,aqua,.15)
   }else{
    B(111,-121,17,7,ink);B(111,-120,12,3,steel);B(115,-119,7,1,green)
    B(212,-121,16,7,ink);B(216,-120,12,3,steel);B(217,-119,7,1,green)
   }
 }
 function cabin(a,t){
   if(a<143)return
   const x=round(316+30*range(a,143,184)),y=round(-139+6*range(a,161,185))
   clip(304,-155,56,31,()=>{
    P('#101936',x-11,y+9,x-7,y+3,x+3,y,x+12,y+7,x+12,y+18,x-11,y+18)
    B(x-6,y-8,11,12,ink)
    P('#10132a',x+5,y-7,x+1,y-10,x-9,y-11,x-7,y-8,x-13,y-8,x-7,y+1,x+1,y+4)
    P('#acd5f6',x+2,y-8,x+6,y-5,x+6,y+3,x+2,y+1,x,y-4)
    L(x+2,y-5,x+6,y-4,red);B(x+5,y-4,2,1,sun)
    L(x-10,y+6,x-3,y+3,'#b3453d',3)
    B(326,-157,4,34,ink)
    L(309,-155,326,-148,'#82e1fa',1);L(333,-152,349,-146,'#73cee8')
    G(355,-136,20,aqua,.35)
   })
 }
 function thruster(x,y,t,k,vertical=true,index=0){
  if(k<=0)return
  const h=(vertical?106:191)*k*(1+.072*sin(t*.71+index)+.03*cos(t*1.72))
  const r=(vertical?14:15)*(min(1,k*2))*(.96+.06*cos(t*.52))
  const cone=(c,l,s,offset)=>{
   const q=[]
   for(const dir of [-1,1])for(let j=0;j<=11;j++){
     const n=dir===1?11-j:j,v=n/11,len=v*h*l
     const u=(r*s*(1-v**1.25)*(1+.18*sin(v*17+t*.44+offset)))*dir + v*(sin(t*.72+offset+v*5)*3+sin(t*.27+v*15)*2)
     q.push(...(vertical?[x+u,y+len]:[x-len,y+u]))
   }
   P(c,...q)
  }
  G(x,y,58*k,'#07cbff',.82)
  cone('#214eff',1.09,1.3,1);cone('#00acff',1,1.03,0);cone('#3fefff',.87,.9,.4)
  cone('#c1ffff',.7,.74,.1);cone(white,.48,.62,0)
  for(let i=0;i<6;i++){
   const f=(t*.08+i*.167)%1,d=(i-2.5)*r*.36*(1+f)
   if(vertical)L(x+d,y+f*h*.96,x+d+.3*d,y+f*h+5,ice)
   else L(x-f*h*.96,y+d,x-f*h-7,y+d+.3*d,ice)
  }
  // Narrow, moving compression diamonds and the bright plume at the lip.
  for(let i=0;i<4;i++){
    const f=(t*.021+i*.25+index*.17)%1,u=h*(.12+f*.79),w=r*(.87-.65*f),l=h*.105
    const lobe=vertical?[x,y+u-l,x+w,y+u,x,y+u+l,x-w,y+u]:[x-u-l,y,x-u,y+w,x-u+l,y,x-u,y-w]
    P(f<.55?'#f0ffffb0':'#6defff91',...lobe)
  }
  G(x,y,23,'#d7ffff',.66)
 }
 function shuttle(a,t){
   const power=range(a,184,239),fold=range(a,251,289)
   const depart=cap((a-309)/87)
   const lift=round(23*range(a,218,263)+26*range(a,247,302)+depart*depart*73)
   const dx=round(19*range(a,260,316)+645*depart**2.12)
   const dy=-lift+round(power*1.4*sin(t*.134))
   const thrust=power*(1-.85*range(a,305,352)),main=range(a,294,332)
   const dust=range(a,207,235)*(1-range(a,290,351))
   if(a>397)return
   if(dust)for(const x of [92,348]){

    G(x+dx,0,dust*97,'#18eaff',.5)
    for(let i=0;i<48;i++){
     const u=(t*.024+i*.379)%1,dir=i%2?1:-1,z=noise(i)
     const px=x+dx*.5+dir*(u*(83+z*37)+12),py=-3-u*u*z*39
     g.globalAlpha=dust*(1-u)*.58
     puff(px,py,6+z*9+u*13,i%3===0?ice:'#899ac5')
     L(px,py+5,px+dir*11,py+5,ice)
    }
    g.globalAlpha=1
   }
   at(dx,dy,()=>{

     for(const x of [92,348]){
     if(thrust>0){
      clip(x-48,-38,96,38-dy,()=>thruster(x,-24,t,thrust,true,x))
      if(dust)for(const d of [-1,1]){
       const h=dust*(.86+.14*sin(t*.71)),z=x+d*(49*h)
       P('#4fcaff',x,-dy-12*h,x,-dy,z,-dy,z-5*d,-dy-3*h)
       L(x,-dy-4,z,-dy-2,ice,2)
      }
     }
     engine.lower(x,a,t,thrust)
    }
    landingGear(54,fold);landingGear(385,fold)
    g.drawImage(fuselage,-13,-252)
    engine.side(a,t,thruster)
    if(thrust>.33)for(const x of [92,348])G(x,-34,40,aqua,.53)
    vestibule(a,t);ladder(a);cabin(a,t)

    light(10,-243,red,4,t%44<13);light(24,-53,red,5,t%67<36)
    light(369,-63,a>173?green:sun,5,true)
    if(a>177){G(382,-80,24,red,.41);G(351,-129,54,aqua,.28)}
    if(a>=0&&a<131){
     const [x,y]=BOARDING.clips.climb.movement[a]
     clip(-100,-260,320,280,()=>{
      cel('climb',a,x,-y,1)
      if(x>174)shade(190,-151,31,97,'#0d162400','#0d1729cc')
     })
    }
   })
   if(a<0&&w.p.x>3380)G(96,-20,63,aqua,.13)
 }
 function pad(t){
   if(w.camX<2900)return
   at(3650,330,()=>{
    B(-31,0,534,3,'#a8c6da')
    for(let i=0;i<11;i++){
      B(47*i-26,1,36,2,slate);B(47*i-22,1,21,1,low)
      light(47*i-16,9,w.reel>148?orange:aqua,9,(i-floor(t/6))%5!==0)
    }
    B(-24,-2,486,2,ink)
    shuttle(w.reel,t)
   })
 }



 // Exterior long shot. Paint the celestial and terrain layers only once.
 // A fixed stepped palette keeps the planet and its clouds on the pixel grid.
 function field(x,y,seed=0){
  const u=floor(x),v=floor(y),a=smooth(x-u),b=smooth(y-v)
  const n=u+v*533+seed
  return (noise(n)*(1-a)+noise(n+1)*a)*(1-b)+(noise(n+533)*(1-a)+noise(n+534)*a)*b
 }
 function planet(){
   const x=481,y=134,r=63
   G(x,y,108,'#4185fb',.38)
   const ocean=['#0c1330','#10204b','#172f6c','#1d4790','#1b5baf','#207ac1','#3095ca','#63c7e4','#a2e8fa']
   const cloud=['#0e1737','#16285c','#263e88','#3468ac','#5497cb','#7dbdde','#a9def0','#d3f0f3','#fffaed']
   for(let j=-r-2;j<=r+2;j++)for(let i=-r-2;i<=r+2;i++){
    const u=i/r,v=j/r,s=u*u+v*v
    if(s>1.055)continue
    const z=Math.sqrt(max(0,1-s))
    const sun=cap(-u*.82-v*.36-z*.13+.11)
    const m=Math.atan2(u,z),q=Math.asin(v)
    let colour
    if(s>1)colour=sun>.5?'#9ae8ff':sun>.1?'#467fbe':'#273462'
    else{
     const swirl=field(m*5,q*7)
     const a=m*5.8+v*2+swirl*1.1,b=q*14-sin(m*3.2)*.75+swirl*2.7
     const clouds=field(a,b,37)*.39+field(a*2,b*2,53)*.33+field(a*5,b*5,43)*.19+noise(i+j*135)*.09
     const continent=field(m*3.8,v*5.8,56)*.56+field(m*6.5,v*13,91)*.44
     const bands=clouds>.54||v<-.84?cloud:ocean
     let l=sun*.8+.28*s**4+(clouds-.44)*.35+(continent>.62?.18:0)
     if(clouds>.64)l+=.14
     colour=bands[round(cap(l)*8)]
     if(s>.932&&sun>.48)colour=s>.983?white:'#76cfef'
     if(sun<.08&&continent>.63&&noise(i+j*272)>.969)colour='#d3a384'
    }
    B(x+i,y+j,1,1,colour)
   }
   G(x-51,y-23,35,'#83deff',.26)
 }
 const sky=plate(720,440,c=>{
  shade(0,0,720,440,'#03071b','#101d46',true)
  shade(0,121,720,202,'#101d4600','#563356',true)
  for(let i=0;i<1150;i++){
   const x=round(noise(i)*720),y=round(noise(i+171)*308)
   B(x,y,1,1,['#616799','#333760','#2a3356','#2d3660','#8087ad'][i%5])
   if(i%53===1){G(x,y,6,'#759cff',.55);B(x,y,1,1,ice)}
  }
  planet()
  G(126,287,282,'#ff8366',.4)
  G(126,284,112,'#ff9944',.6)
  G(126,286,45,'#ffd397',.94)
  for(let j=-12;j<=12;j++){const h=round(Math.sqrt(144-j*j));B(126-h,285+j,1+h*2,1,white)}
  L(48,283,248,283,'#ffab7648')
 })
 function highland(k,width){
  return plate(width,210,c=>{
   const range=k===0?['#39345c','#655075','#867094','#b1869b','#f4bd9b']:
    k===1?['#1b2041','#34345b','#48456a','#756183','#a78092']:['#0a0f26','#1a203a','#283151','#454a68','#695679']
   let old=0
   for(let x=0;x<width;x++){
    const h=max(3,round(75-39*field(x/75,k,200)-23*field(x/28,k,27)-10*field(x/7,k,43)+17*sin(x*.016+k)+noise(x)*2))
    B(x,h,1,210-h,range[0])
    const dx=h-old
    if(dx<0||field(x/25,k,45)<.25){
     const n=round(8+field(x/23,k,177)*22+dx*-1.4)
     L(x,h,x+n*.67,h+n,range[1],1)
     L(x,h,x+n*.3,h+n*.59,range[2])
    }
    if(dx<=0||x%3===0)B(x,h,1,1+floor(noise(x)*3),range[dx<0?4:3])
    if(x%4===0)B(x,h+11+noise(x)*23,noise(x)*5+1,1,range[2])
    old=h
   }
   for(let j=0;j<320;j++){
    const x=noise(j)*width,y=84+noise(724+j)*114
    B(x,y,10+noise(96+j)*41,1,range[1+j%2])
   }
  })
 }
 const far=highland(0,870),ridge=highland(1,1100),crust=highland(2,1700)
 const base=plate(1510,167,c=>{
  for(let i=0;i<55;i++){
   const x=round(i*28+noise(i)*8),z=18+floor(noise(i+12)*50)
   const d=i%7===2
   B(x,156-z,39,z,ink)
   if(d){
    for(let n=0;n<21;n++){
     const a=round(Math.sqrt(441-n*n)*1.3)
     B(x+20-a,158-z-n,a*2,1,slate);B(x+20-a,158-z-n,a*.67,1,low)
    }
   }else{
    B(x+2,155-z,29,1,low);B(x+4,156-z,3,z,slate)
    for(let j=0;j<4;j++)B(x+9+j*5,162-z,2,7,steel)
   }
   B(x+1,172-z,35,3,steel)
   for(let j=0;j<5;j++)if(noise(j+i*7)>.3)B(x+4+j*5,173-z,3,1,j===2?aqua:sun)
   if(i%8===1){
    const y=159-z
    for(const k of [1,17])L(x+k,y,x+k,30,dk,4)
    for(let j=29;j<y;j+=12){
     L(x+3,j,x+18,j+12,slate,2);L(x+17,j,x+3,j+12,ink,2)
     L(x+1,j,x+19,j,low)
    }
    B(x-3,26,27,6,ink);B(x,22,6,5,steel);B(x+3,1,1,22,low)
    G(x+3,3,13,red,.83);B(x+3,3,2,2,sun)
    rail(x-5,49,61)
   }
  }
  for(const z of [117,138,150])rail(0,z,1510)
  B(0,154,1510,13,K)
  for(let x=0;x<1510;x+=23){B(x,154,13,3,dk);B(x+2,154,8,1,sun)}
 })
 const distant=plate(482,254,c=>{
  c.drawImage(fuselage,0,0)
  c.translate(13,252)
  P(slate,112,-146,125,-159,211,-159,224,-146,224,-52,112,-52)
  B(118,-149,100,92,mid);B(119,-149,99,47,body);B(119,-149,98,22,white)
  B(118,-99,101,15,'#c63a40')
  text('07',168,-135,dk,3,.5)
  for(const x of [126,199])B(x,-135,10,19,steel)
  light(21,-243,red,4)
 })
 function outside(a){
  const t=a-389,u=cap(t/169),pan=round(u*91)
  // Follow the launch. The pad passes close to the camera, the planet barely moves.
  g.drawImage(sky,-round(14*u),-64+round(u*41))
  g.drawImage(far,-round(72*u),188+round(pan*.76))
  g.drawImage(ridge,-round(289*u),208+pan)
  g.drawImage(base,-round(764*u),163+round(pan*1.19))
  g.drawImage(crust,-round(963*u),272+round(pan*1.46))
  for(let i=0;i<68;i++){
   const px=round(noise(i+37)*1154-u*463),py=round(noise(i+13)*47+249+pan)
   if(i%6===0)G(px,py,6,orange,.54)
   B(px,py,2,1,i%3?sun:aqua)
  }
  G(126,224+round(pan*.68),100,'#ff6241',.33)
  // Fast arrival, a moment flying alongside, then a final surge.
  const x=round(-204+380*(1-(1-cap(u*2.13))**2.1)+120*u+459*cap((u-.59)/.41)**2)
  const y=round(214-75*u-71*u**2+4*sin(8*u))
  const scale=.43-.16*u-.16*u**3
  const w=round(482*scale),h=round(254*scale)
  for(let k=0;k<2;k++){
   const z=y+round((k*64-31)*scale)
   const l=95+123*range(t,84,122)+10*sin(t*.71)
   const r=13*scale
   P('#2967daaa',x+5,z-r*1.55,x-l*.44,z-r,x-l*1.58,z+9,x-l*.4,z+r,x+4,z+r*1.4)
   P('#289cff',x+6,z-r*1.2,x-l*.48,z-r*.44,x-l,z+3,x-l*.15,z+r,x+4,z+r)
   P(aqua,x+4,z-r,x-l*.48,z,x-l*.31,z+1,x+5,z+r)
   L(x+5,z,x-l*.26,z,white,2)
   G(x-9,z,22,aqua,.72)
  }
  g.drawImage(distant,x,y-round(h*.58),w,h)
  G(x+2,y,25,aqua,.45)
  if(t%32<13)G(x+9,y-round(h*.53),7,red,.64)
  for(let j=0;j<3;j++){
   const tx=round(704+j*398-u*2350),ty=201+j*27+pan
   if(tx< -51||tx>665)continue
   B(tx-3,ty-31,3,94,ink);B(tx-11,ty,21,145,K);B(tx-19,ty+10,38,5,K)
   B(tx-13,ty+24,27,114,dk);B(tx-10,ty+24,3,128,steel)
   light(tx-4,ty-33,red,4)
  }
  B(0,0,640,18,K);B(0,342,640,18,K)
 }
 return {breach,pad,outside,closeup:engine.closeup}
}

