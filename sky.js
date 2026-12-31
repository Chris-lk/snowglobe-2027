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
 const count=floor((shape===1?144:218)/sqrt(stride));
 for(let i=0;i<count;i++){
   let [a,b,c,d,e]=dust[i+floor(start*73)%2400];
   let u=tau*i/count,s=shape===1?.85+b*.16:sqrt(b)*(.82+.27*d);
   let dx=cos(u)*s,dy=sin(u)*s;
   if(shape===2){dx=pow(sin(u),3)*s;dy=(-13*cos(u)+5*cos(2*u)+2*cos(3*u)+cos(4*u))*s/16}
   let xx=x+dx*radius,yy=y+dy*radius+gravity;
   let length=r*(1-Math.exp(-old*2.1));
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
function surface(){
 const a=document.createElement('canvas');a.width=a.height=720;
 const c=a.getContext('2d'),map=c.createImageData(720,720);
 const bands=[[77,2,4],[136,7,3],[198,29,6],[242,83,15],[255,177,69],[255,231,166]];
 for(let row=0;row<720;row++)for(let col=0;col<720;col++){
   const x=(col-359.5)/360,y=(row-359.5)/360,q=1-x*x-y*y;
   if(q<=0)continue;
   const z=sqrt(q),lat=y*.96+z*.28,lon=Math.atan2(x,z);
   const f=lat+.007*sin(18*lat+lon*5)+.004*sin(51*lat-lon*2)+.002*sin(140*lat+lon*12);
   const v=clamp(.41-.24*y+.157*sin(16*f)+.061*sin(54*f)+.05*sin(132*f)+.024*cos(280*f)+.022*sin(480*f)+.024*sin(920*f+sin(lon*8)))*4.99;
   const k=floor(v),light=clamp(.41-.68*x-.77*y+.14*z),rim=pow(1-z,3);
   const index=(row*720+col)*4,noise=(rand()-.5)*10;
   for(let j=0;j<3;j++){
     let base=bands[k][j]+(bands[k+1][j]-bands[k][j])*(v-k);
     map.data[index+j]=base*light+[54,1,2][j]*(1-light)+rim*[255,167,54][j]+noise;
   }
   map.data[index+3]=255*clamp(q*175)
 }
 c.putImageData(map,0,0);return a
}
function planet(y,r,arrive,spin){
 if(!globe)globe=surface();
 ctx.save();ctx.translate(X,y);ctx.rotate(-.34+sin(t*.52)*.04+spin*.23);
 r*=.69+.31*arrive;
 haze(0,0,r*1.55,'#ffd080',.6);haze(-r*.52,-r*.75,r*.94,'#ffb986',.56);
 for(let pass=0;pass<2;pass++){
   let start=pass?0:PI;
   if(pass){
     ctx.drawImage(globe,-r,-r,r*2,r*2);
     ctx.save();ctx.globalCompositeOperation='lighter';
     for(let i=0;i<1600;i+=stride){
       let [a,b,d,e,h]=dust[i],lat=(a-.5)*PI,lng=b*tau+t*.21+spin;
       let z=cos(lng)*cos(lat);if(z<0)continue;
       let x=sin(lng)*cos(lat),yy=sin(lat)*.96-z*.28;
       if(x*x+yy*yy>1)continue;
       ctx.fillStyle=e>.53?'#ffcf8e99':'#ffd08077';ctx.fillRect(x*r,yy*r,F*(.65+h),F)
     }
     ctx.restore();
   }
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<50;i++){
     if((i>29&&i<34)||i===9)continue;
     let rad=r*(1.19+i*.013);
     ctx.beginPath();ctx.ellipse(0,0,rad,rad*.27,0,start,start+PI);
     ctx.lineWidth=r*.006;ctx.strokeStyle=i===28||i===42?'#ffdc99cc':i%5===0?'#ffbc7955':i<30?'#ffd49a31':'#ffd08029';ctx.stroke()
   }
   let base=ctx.globalAlpha;
   for(let i=0;i<2550;i+=stride){
     let [a,b,d,e,h]=dust[i],ang=(a*tau+t*.39+spin+tau*100)%tau;
     if((ang<PI)!==!!pass)continue;
     let rad=r*(1.25+.54*b+.32*(1-arrive)),x=rad*cos(ang),yy=rad*.27*sin(ang)+r*(d-.5)*(.028+.28*(1-arrive));
     ctx.globalAlpha=base*(.32+.62*abs(sin(h*16+t*2)));
     if(i%132===0){glint(x,yy,F*6);haze(x,yy,F*16,'#ffcb79',.74)}
     else {ctx.fillStyle=e>.7?'#ffd1a2':'#fffaea';ctx.fillRect(x,yy,F*(1+e),F*(1+e))}
   }
   ctx.restore()
 }
 let x=-.63*r,yy=-.78*r;haze(x,yy,.48*r,'#ffdea6',.81);glint(x,yy,.185*r);
 ctx.restore()
}

return (p,w,h,time,alpha)=>{
 const scale=min(1.6,devicePixelRatio,1450/max(w,h));
 if(plate.width!==Math.round(w*scale)||plate.height!==Math.round(h*scale)){
   plate.width=Math.round(w*scale);plate.height=Math.round(h*scale)
 }
 space(plate.width,plate.height);t=time;
 const wide=W>=H*1.1,reach=ramp(t,3,8.95);
 X=W*(wide?.724:.5);
 const y=H*(wide?.46:.61+.06*reach+.122*ramp(t,8.5,10));
 scene();lanterns(0);
 layer(1-ramp(t,2.7,5.2),()=>{stream(y,U*.13);stream(y,U*.09,1.7)});
 fireworks(2.1,9,.78);
 const radius=wide?min(W*.206,H*.305):min(W*.307,H*.279);
 layer(ramp(t,2.2,4.5),()=>planet(y,radius*(.44+.56*reach+.52*ramp(t,8.5,10)),ramp(t,2.4,6),.14*t));
 p.save();p.globalAlpha=alpha;p.drawImage(plate,0,0,w,h);p.restore()
}
})();
