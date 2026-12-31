'use strict';
// Adapted from 星河来信. Render on a separate canvas for the crossfade into the glass.
const newYearSky=(()=>{
const plate=document.createElement('canvas'),ctx=plate.getContext('2d');
const {sin,cos,PI,sqrt,pow,abs,min,max,ceil,floor}=Math, tau=PI*2;
let seed=2027;
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),ramp=(t,a,b)=>smooth((t-a)/(b-a)),blend=(t,a,b,d=1)=>ramp(t,a,a+d)*ramp(t,b,b-d);
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const stars=samples(580,i=>[rand(),rand(),rand(),rand()*tau,rand()]);
const dust=samples(3300,i=>[rand(),rand(),rand(),rand(),rand()]);
const gold='#ffe3b4',ivory='#fff5db',pink='#ffadce';

let W,H,U,X,Y,F,t,globe;
const stride=2;
function space(w,h){W=w;H=h;U=min(W,H*.88);X=W/2;Y=H*.5;F=min(W/425,H/790)}
function layer(a,fn){if(a<=0)return;ctx.save();ctx.globalAlpha*=a;fn();ctx.restore()}
function haze(x,y,r,color,alpha=1,sy=1){
 ctx.save();ctx.translate(x,y);ctx.scale(1,sy);ctx.globalAlpha*=alpha;
 const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(.42,color+'64');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
function glint(x,y,r,color=ivory){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r*1.36);ctx.lineTo(x+r*.16,y-r*.15);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.16,y+r*.15);ctx.lineTo(x,y+r*1.36);ctx.lineTo(x-r*.16,y+r*.15);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.16,y-r*.15);ctx.fill()
}
function line(x,y,xx,yy,c,l=1){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()}

function scene(){
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#300207');g.addColorStop(.42,'#840c08');g.addColorStop(1,'#2b0002');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 haze(X,H*.56,U*.95,'#e2350b',.43);
ctx.save();ctx.globalCompositeOperation='lighter';
 for(let [a,b,c,d,e] of stars){
   let x=((a+t*.0015+1)%1)*W,y=H*b*.99,amp=.5+.5*sin(d+t*(1+2*e));ctx.globalAlpha=.15+.75*amp;
   if(c>.94){haze(x,y,12*F,'#ffd080',.4*amp);glint(x,y,(2+amp*4)*F)}
   else {ctx.fillStyle=e>.5?gold:'#ffd080';ctx.fillRect(x,y,(c+1)*F,(c+1)*F)}
 }
 ctx.globalAlpha=1;
 for(let i=0;i<9;i++){
   let u=(t+stars[i][0]*13+120)%(i<4?6:10)/1.65;
   if(u>1)continue;
   let x=W*(stars[i][1]+.2)-u*.68*H,y=(stars[i][2]*.4+.32*u)*H;
   let len=H*.21,gr=ctx.createLinearGradient(x,y,x+len,y-len*.46);gr.addColorStop(0,'#fff8de');gr.addColorStop(.1,'#ffd080');gr.addColorStop(1,'#ffd08000');
   layer(sin(PI*u),()=>{line(x,y,x+len,y-len*.46,gr,F*1.3);glint(x,y,3*F);haze(x,y,14*F,'#ffd080',.5)})
 }
 ctx.restore()
}
function stream(y,r,offset=0){
 ctx.save();ctx.globalCompositeOperation='lighter';
 let alpha=ctx.globalAlpha;
 for(let i=0;i<1700;i++){
   const [a,b,c,d,e]=dust[i],u=(a+.14*t)%1,x=u*W;
   const yy=y+r*(.52*sin(6*u+t+offset)+.28*sin(11*u-t*.7+e*2)+(b-.5)*pow(d,2));
   ctx.globalAlpha=alpha*(.32+.62*c);ctx.fillStyle=e<.45?'#ffae74':'#ffe5be';
   if(i%72===0)glint(x,yy,4*F);else ctx.fillRect(x,yy,(1+2*c)*F,F)
 }
 ctx.restore()
}
function lanterns(start){
 for(let i=0;i<36;i++){
   let [a,b,c,d]=dust[300+i],speed=.041+.056*b;
   let y=H*(.875-((d*.56+(t-start)*speed)%1.12)),x=W*a+sin(t*.66+c*9)*U*.052;
   let r=(2+12*b*b)*F,light=.7+.2*sin(t*4+a*7);
   layer(ramp(y,H*.88,H*.76)*(.36+b*.56)*(abs(x-X)<U*.38?.41:1),()=>{
     haze(x,y,r*3.4,'#ff8d39',light);
     ctx.translate(x,y);ctx.rotate(.22*sin(t+c*11));ctx.scale(r,r);
     let g=ctx.createLinearGradient(0,-1,0,1);
     g.addColorStop(0,'#bd0b02');g.addColorStop(.65,'#ff6715');g.addColorStop(1,'#fff5bc');
     ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-.52,.87);ctx.lineTo(-.76,-.71);
     ctx.quadraticCurveTo(0,-1.23,.76,-.71);ctx.lineTo(.52,.87);ctx.quadraticCurveTo(0,1.16,-.52,.87);ctx.fill();
     haze(0,.78,1.3,'#fff6ad',.7)
   })
 }
}
function fire(x,y,r,start,color,shape=0){
 let age=t-start;if(age<-.92||age>3.4)return;
 let fade=1-ramp(age,.88,3.4);
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(age<0){
   let u=-age/.92,yy=y+(.93*H-y)*u*u;
   line(x,yy,x,yy+56*F,'#ffc265aa',F*1.65);haze(x,yy,18*F,color,.92);glint(x,yy,6*F);ctx.restore();return
 }
 let radius=(1-Math.exp(-age*2.1))*r,gravity=age*age*r*.106;
 let old=max(0,age-.058-.05*age);
 haze(x,y,r*(.6+age*.3),color,.42*fade/(1+age*3));
 let base=ctx.globalAlpha*fade;
 const length=r*(1-Math.exp(-old*2.1));
 const count=floor((shape===1?144:218)/sqrt(stride));
 for(let i=0;i<count;i++){
   let [a,b,c,d,e]=dust[i+floor(start*73)%2400];
   let u=tau*i/count,s=shape===1?.85+b*.16:sqrt(b)*(.82+.27*d);
   let dx=cos(u)*s,dy=sin(u)*s;
   if(shape===2){dx=pow(sin(u),3)*s;dy=(-13*cos(u)+5*cos(2*u)+2*cos(3*u)+cos(4*u))*s/16}
   let xx=x+dx*radius,yy=y+dy*radius+gravity;
   ctx.globalAlpha=base*(.46+.54*sin(5*age+e*13)**2);
   line(xx,yy,x+dx*length,y+dy*length+old*old*r*.106,i%6?color:ivory,F*(.7+1.4*c));
   ctx.fillStyle=ivory;ctx.fillRect(xx,yy,F*1.6,F*1.6);
   if(i%9===0)haze(xx,yy,F*7,color,.75)
 }
 ctx.globalAlpha=base;haze(x,H*.921,r*.8,color,.36,.24);ctx.restore()
}
const palette=['#ffbc65','#ff7235','#fff4ad','#ff9955','#ffdf92'];
function fireworks(start,total,interval){
 for(let i=max(0,floor((t-start-4)/interval));i<min(total,ceil((t-start+1)/interval));i++){
   const n=start+i*interval;if(t<n-1||t>n+3.5)continue;
   const [a,b,c]=dust[192+i];
   fire(W*(i%2?.67+.25*a:.08+.25*a),H*(.18+.38*b),U*(.18+.22*c),n,palette[i%5],i%3===1?1:0)
 }
}
const lambArt=new Image();

function lamb(x,y,s){
 if(!lambArt.naturalWidth)return;
 haze(x,y-s*.11,s*.74,'#ffb83f',.35);
 ctx.drawImage(lambArt,x-s*.46,y-s*.515,s,s);
 const starX=x-s*.31,starY=y-s*.41;
 haze(starX,starY,s*.135,'#ffbd58',.69);
 glint(starX,starY,s*(.022+.009*sin(t*4)))
}
// Side projection of the original 15 gallop poses, with shared triangle indices.
const coords=new Float32Array(1592);
function zodiac(y,r){
 const {poses,triangles}=newYearSky;
 if(!poses||!triangles){stream(y,r*.32);return}
 const frameSize=poses.length/15;
 const phase=t*16%15,k=floor(phase),a=k*frameSize,b=(k+1)%15*frameSize,u=phase-k;
 const enter=ramp(t,0,1.5),change=ramp(t,3.35,5.55),lift=ramp(t,3.2,4.7);
 const x=X+r*(-.24*(1-enter)+.15*lift),base=y+r*(.62-.16*lift);
 haze(X,y,r*1.51,'#ff7831',.36);
 layer(.62,()=>stream(y+r*.69,r*.087));
 layer(lambArt.naturalWidth?1-change:1,()=>{
   ctx.save();ctx.globalCompositeOperation='lighter';
   const z=r*(.0054+.0011*enter);
   for(let j=0;j<frameSize;j++)coords[j]=(poses[a+j]>245?0:poses[a+j])*(1-u)+(poses[b+j]>245?0:poses[b+j])*u;
   const scatter=(1-enter)*.46+change*1.25;
   for(let i=0;i<triangles.length;i++){
     const q=3*floor(i/3),[aa,bb,c,d,e]=dust[i%dust.length];
     const m=triangles[q]*2,n=triangles[q+1]*2,o=triangles[q+2]*2;
     const wt=(1-aa)*bb,rest=1-aa-wt;
     const px=x+((aa*coords[m]+wt*coords[n]+rest*coords[o])/.7-181)*z+r*scatter*(aa-.5)*2;
     const py=base-(aa*coords[m+1]+wt*coords[n+1]+rest*coords[o+1])*z+r*scatter*(d-.72)*2;
     const size=r*(.006+.012*c)*(.86+.19*sin(t*5+e*19));
     ctx.fillStyle=e>.67?'#fff4ac':'#ffab49b8';
     ctx.fillRect(px,py,size,size);
     if(i%103===0)glint(px,py,size*2.9)
   }
   ctx.restore()
 });
 layer(lambArt.naturalWidth?ramp(t,4.2,5.85):0,()=>{
   const s=r*1.45;
   haze(X,y+r*.69,r*.78,'#ffb940',.57,.13);
   lamb(X,y,s)
 });
 layer(blend(t,3.05,6.75,1.1),()=>{
   for(let i=0;i<320;i++){
     const [a,b,c,d]=dust[i],v=tau*a+t*1.7,rad=r*(.27+.85*b);
     glint(X+cos(v)*rad,y+.74*sin(v)*rad,r*(.003+.018*c),'#ffe790')
   }
 })
}
const draw=(p,w,h,time,alpha)=>{
 const scale=min(1.6,devicePixelRatio,1450/max(w,h));
 if(plate.width!==Math.round(w*scale)||plate.height!==Math.round(h*scale)){
   plate.width=Math.round(w*scale);plate.height=Math.round(h*scale)
 }
 space(plate.width,plate.height);t=time;
 const wide=W>=H*1.1;
 X=W*(wide?.724:.5);
 const y=H*(wide?.49:.632);
 scene();lanterns(0);
 layer(.58,()=>fireworks(2.1,9,.78));
 zodiac(y,wide?min(W*.206,H*.364):min(W*.394,H*.262));
 p.save();p.globalAlpha=alpha;p.drawImage(plate,0,0,w,h);p.restore()
}
 draw.release=()=>{plate.width=plate.height=1};
 draw.lamb=lambArt;return draw
})();
