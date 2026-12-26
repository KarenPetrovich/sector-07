'use strict'
// Propulsion animation. The deployment of the bells and the exhaust of each
// engine use the same local ignition time, including in the aft close-up.
function powerplant(g,w,{box:B,line:L,poly:P,glow:G,light,text,shade,at,puff,plate}){
 const {max,min,sin,cos,abs,round,floor,sqrt,PI}=Math
 const cap=x=>min(1,max(0,x)),s=(t,a,b)=>{const u=cap((t-a)/(b-a));return u*u*(3-2*u)}
 const void0='#02051a',black='#070c1e',dk='#121d34',metal='#263351',steel='#4a638a',gray='#758daf',lightblue='#afcbdf',white='#fffbe7'
 const hot='#ff7935',red='#ff3824',aqua='#22ebff',ice='#ccffff',azure='#1387f2'
 const TAU=2*PI
 const state=(a,j)=>{
   const f=a-j*5
   const deploy=s(f,258,283),heat=s(f,267,301),power=s(f,292,319)
   return {f,deploy,heat,power}
 }
 const tint=(a,b,c,t)=>t<.29?a:t<.68?b:c
 // An axial section of either bell. The end petals splay on ignition and
 // narrow again slightly under load. Keep the outside lip over the plasma.
 function side(a,t,jet){
  for(let j=0;j<2;j++){
    const y=-147+j*64,{deploy:d,heat:k,power:v}=state(a,j)
    const b=round(-8-d*16+3*v),r=round(11+d*7-3*v+sin(t*.3+j)*v)
    const warm=tint(hot,aqua,ice,k)
    if(v>0)jet(b,y,t+j*13,v,false,j)
    at(0,y,()=>{
      B(-4,-17,24,34,black);B(-3,-16,22,32,metal)
      for(let i=0;i<5;i++){
       B(3*i,-15,2,30,i%2?steel:dk)
       B(3*i,-12,2,9,i%2?gray:metal)
       if(k>.15+i*.1)B(3*i,-3,2,5,warm)
      }
      P(black,2,-14,b-3,-r-3,b-3,r+3,2,14)
      for(const u of [-1,1]){
       P(u<0?steel:metal,2,12*u,b-1,(r+1)*u,b-1,u*2,2,u*2)
       P(u<0?gray:steel,1,11*u,b,(r-1)*u,b,(r-5)*u,1,7*u)
       L(1,u*6,b,u*(r-5),dk,2)
       L(1,u*8,b,u*(r-2),k>.7?aqua:lightblue)
       B(-4,u*13-2,12,4,black);B(-2,u*13-1,8,2,gray)
       L(5,14*u,b+1,(r+3)*u,dk,2);L(5,14*u,b+1,(r+3)*u,gray)
      }
      B(b,-r,3,r*2,dk);B(b+2,-r+1,2,r*2-2,gray)
      if(k>0){
       B(b-3,-r+1,4,2*r-2,warm)
       B(b+2,-2,-b-1,4,warm)
       G(b,0,49*k,warm,.59)
       G(b,0,20*k,ice,.4)
      }
    })
  }
 }
 function lower(x,a,t,thrust){
   const f=s(a,161,205)*(1-s(a,317,356)),b=round(-37+15*f),r=round(9+7*f)
   const warm=s(a,175,207)*(1-s(a,320,350)),color=tint(hot,aqua,ice,warm)
   at(x,0,()=>{
     B(-22,-45,44,7,black);B(-19,-42,38,3,steel)
     P(black,-11,-41,11,-41,r+3,b,-r-3,b)
     for(const j of [-1,1]){
       P(j<0?steel:metal,10*j,-39,(r+1)*j,b-2,j,b-2,2*j,-39)
       L(j*5,-40,j*(r-7),b-3,gray,2);L(j*9,-39,j*r,b-2,lightblue)
       const u=(12+10*f)*j-7
       B(u,-45,15,7,dk);B(u,-44,14,4,gray);B(u+2,-44,6,1,white)
       B(u+4,-41,6,1,f>.8?aqua:hot)
     }
     B(-r-3,b-3,r*2+6,4,black)
     if(warm>0){
       B(-r,b-1,2*r,3,color);B(-1,-39,3,36+b,color)
       G(0,b,19+warm*18,color,.36+.17*thrust)
     }
   })
   return b
 }
 function ring(cx,cy,rx,ry,c){
   for(let y=-ry;y<=ry;y++){
    const x=round(rx*sqrt(max(0,1-y*y/(ry*ry))))
    B(cx-x,cy+y,2*x+1,1,c)
   }
 }
 // Rear three-quarter perspective, with a second smaller plane for the inner throat.
 const psi=(theta,r,depth=0)=>[round(r*.81*cos(theta)+depth),round(r*sin(theta)-depth*.166)]
 function petal(theta,c,ru,rv,span,inside=0,outside=0,bias=0){
   const p=(n,r,d)=>psi(theta+n,r,d)
   P(c,...p(-span+bias,ru,inside),...p(span+bias,ru,inside),...p(span,rv,outside),...p(-span,rv,outside))
 }
 function torus(r,c,d=0){ring(d,round(-d*.166),round(r*.81),r,c)}
 function metalwork(){
  // Longitudinal heat shield, pipes, two outer rings and retaining latches.
  P(black,-3,-82,213,-118,244,29,17,82)
  for(let k=0;k<12;k++){
   const y=-77+k*13
   P([metal,gray,steel,metal,dk,metal,dk,black,dk,metal,dk,black][k],0,y,200,y-35,211,y-19,0,y+13)
   L(35,y+2,209,y-27,k<4?gray:black,2)
  }
  for(const x of [133,103,49,32]){
   const y=-x/6
   ring(x,round(y),63,83,black)
   ring(x-3,round(y+1),63,81,x===103?'#833a39':steel)
   ring(x-9,round(y+2),64,80,dk)
   for(let i=0;i<9;i++){
    const t=-1.38+i*.32
    const a=psi(t,78,x-8),b=psi(t,78,x)
    L(...a,...b,i<3?lightblue:steel,3)
   }
  }
  for(const k of [-1,1]){
   const h=k*48
   L(63,h,166,h-17,black,9);L(64,h+2,164,h-15,steel,5)
   L(64,h+3,165,h-14,gray,2)
   for(let i=0;i<3;i++){B(79+i*23,h-4*i-3,7,11,dk);B(80+i*23,h-4*i-1,3,6,lightblue)}
  }
  torus(84,void0)
  for(let j=0;j<32;j++){
   const a=j*TAU/32
   petal(a,j>=17?gray:metal,69,81,.094,0,0,.03)
   petal(a,j>=17?lightblue:steel,77,80,.091)
   petal(a,j%4?dk:steel,71,77,.052)
   if(!(j%4)){petal(a,black,73,84,.05);petal(a,gray,76,82,.022)}
  }
  torus(70,black)
  torus(67,steel)
  torus(65,void0)
 }
 const fixed=plate(325,292,c=>{c.translate(80,148);metalwork()})
 function bell(j,t,a){
   const {f,deploy:d,heat:k,power:v}=state(a,j)
   const open=round(24+19*d+6*k+6*v),hotspot=tint('#ff691f','#12caff','#bfffff',k)
   const pulse=sin(f*.61+j)*.5+.5,cycle=round(1+pulse*2)
   const centre=round(11-8*v)
   g.drawImage(fixed,-80,-148)
   torus(open+9,metal)
   for(let i=0;i<4;i++){
    const r=round(open*(.51+i*.143))
    torus(r+3,k>.12?i%2?'#1367aa':'#59273b':dk,centre)
    torus(r+1,k>.18?hotspot:steel,centre);torus(r,void0,centre)
   }
   for(let n=0;n<20;n++){
    const a=n*TAU/20
    const r=open-(n%2===0?0:3)
    const lit=n>=10
    petal(a,black,r-2,67,.157,4,0,.022)
    petal(a,lit?steel:metal,r,65,.142,4,0,.014)
    petal(a,lit?metal:dk,r+5,64,.1,4,0,.015)
    petal(a,lit?lightblue:gray,r+2,r+4,.129,4)
    petal(a,black,60,65,.075)
    petal(a,lit?gray:steel,61,64,.041)
    if(k>.03)petal(a,hotspot,r-1,r+1,.136,4,4)
    if(k>.09+(n%5)*.045)petal(a,hotspot,r+4,58,.016,4,0,.018)
    if((n+1)%5===0){
     petal(a,black,68,85,.087)
     petal(a,steel,70,83,.068)
     petal(a,k>.15?aqua:hot,72,78,.028)
    }
   }
   const pilot=round(4+15*k+28*v+cycle*k)
   torus(pilot+4,black,centre);torus(pilot+2,metal,centre)
   if(k>0){
    torus(pilot,k<.32?hot:azure,centre)
    torus(max(1,round(pilot*.76)),k<.32?white:aqua,centre)
    torus(round(pilot*.53),white,centre)
    G(centre,0,58+55*k,hotspot,.65*k+.13*pulse)
    for(let i=0;i<16;i++){
      const n=i*TAU/16,m=(i*.333+t*.051)%1
      const len=open*(.79-.38*m)
      L(...psi(n,len,centre),...psi(n+.08,len-6,centre),k>.36?ice:sunlight,1+(i%3===0?1:0))
    }
   }
   if(v>0){
    const len=(v**1.8)*335,h=round((36+cycle)*v)
    for(const [scale,c]of [[1.45,'#2159e4aa'],[1.16,'#00b8ffaa'],[.87,aqua],[.69,ice],[.48,white]]){
     const y=len*.23,l=len*scale,b=h*scale
     P(c,4,-b,-l*.44,-b*.73+y*.4,-l,y,-l*.55,y*.54+b*.79,5,b)
     ring(4,0,max(1,round(b*.74)),max(1,round(b)),c)
    }
    G(1,0,104,ice,v*.9)
    G(-40,16,167,aqua,v*.57)
    for(let i=0;i<12;i++){
      const f=(t*.051+i*.161)%1,y=sin(i*18)*32+f*len*.23
      L(-f*len,y,-f*len-13,y+3,ice)
    }
    g.globalAlpha=v*.6
    L(-213,2,201,2,ice);L(-83,1,81,1,white);g.globalAlpha=1
   }
   // Booster feed status lamps sequence toward the lip.
   for(let i=0;i<4;i++){
    const x=83+13*i
    B(x,-17-i*2,10,7,void0)
    B(x+1,-16-i*2,8,4,k>.15+i*.18?aqua:'#a2432d')
    if(k>.15+i*.18)G(x+4,-14-i*2,12,aqua,.65)
   }
 }
 const sunlight='#ffd37a'
 const flank=plate(357,424,c=>{
   P(black,2,4,356,4,356,423,71,423,56,399,11,339,39,238,0,187,19,60)
   P(steel,8,8,356,8,356,423,78,423,19,338,48,234,7,188,23,61)
   P(gray,12,9,355,9,355,354,56,365,31,335,54,229,14,187)
   P('#e5dccd',22,9,356,9,356,289,49,331,68,230,18,181)
   P(white,39,9,356,9,356,128,56,184,24,156)
   P('#ac2735',39,216,215,181,279,107,356,89,356,141,303,151,240,223,51,263)
   P('#e04133',44,218,217,183,282,109,356,92,356,108,287,125,226,202,48,238)
   L(69,0,83,210,steel,3);L(84,210,112,356,metal,4);L(85,1,99,208,lightblue,2)
   for(let j=0;j<6;j++){
    const x=138+j*17
    L(x,256-j*2,x+10,292-j*2,metal,8)
    L(x+6,257-j*2,x+17,293-j*2,white,3)
   }
   for(let j=0;j<8;j++){
    B(64+5*j,36+j*44,6,7,metal);B(65+5*j,37+j*44,4,2,white)
   }
   railEdge(127,75)
   text('07',183,101,metal,8,.5)
   for(let i=0;i<10;i++)B(133+i*10,163,6,3,steel)
   function railEdge(x,y){B(x,y,108,10,black);B(x+2,y,104,3,gray);B(x+7,y+6,91,2,hot)}
 })
 function closeup(a){
   const t=w.t,progress=s(a,249,324)
   const k=s(a,296,319)
   const shake=w.options.shake?k*2:0
   shade(0,0,640,360,'#161732','#b94827',true)
   for(let i=0;i<6;i++)B(i*79-33,0,22,360,'#211934')
   G(19,262,278,'#ff401d',.7)
   for(let i=0;i<65;i++){
    const f=(t*8+i*73)%397,x=11+(i*61)%290
    L(x,381-f,x+2,387-f,sunlight,i%5?1:2)
   }
   at(249-45*progress+shake*sin(t*4.3),113-26*progress+shake*cos(t*5.1),()=>{
    bell(1,t,a)
    at(-23,169,()=>bell(0,t,a))
    g.drawImage(flank,150,-113)
    if(k)G(213,105,227,aqua,.44*k)
   })
   if(k>.92)B(0,0,640,360,'rgba(165,242,255,'+((k-.92)*2.8)+')')
   B(0,0,640,18,black);B(0,342,640,18,black)
 }
 return {side,lower,closeup}
}
