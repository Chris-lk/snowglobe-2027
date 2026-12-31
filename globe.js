'use strict';
const $=s=>document.querySelector(s), view=$('#world'),c=view.getContext('2d',{alpha:false});
const {PI,abs,cos,sin,min,max,round,floor}=Math,TAU=2*PI,step=TAU/3;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)),mod=(x,n)=>((x%n)+n)%n;
const art={};
const ready=Promise.all(['frame','village','toys','sides'].map(k=>{const img=art[k]=new Image();img.src=k+'.webp';return img.decode()})).then(()=>{
 // Feather the static lacquer surround into the wider table.
 const layer=document.createElement('canvas');layer.width=941;layer.height=1470;
 const b=layer.getContext('2d');b.drawImage(art.frame,0,0);
 b.globalCompositeOperation='destination-in';
 for(const [x,y,l,r] of [[941,0,.075,.925],[0,1470,.055,.949]]){
   let g=b.createLinearGradient(0,0,x,y);
   g.addColorStop(0,'#0000');g.addColorStop(l,'#000');g.addColorStop(r,'#000');g.addColorStop(1,'#0000');
   b.fillStyle=g;b.fillRect(0,0,941,1470)
 }
 b.globalCompositeOperation='source-over';b.beginPath();b.ellipse(470.5,778,467,464,0,0,TAU);b.clip();b.drawImage(art.frame,0,0);
 art.frame=layer
});
let w,h,s,t=0,angle=0,target=0,zoom=1,busy=false,lastTouch=0,lampAt=-100,petAt=-100,snowAt=-100;
let seed=75;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const flakes=Array.from({length:780},()=>({p:new THREE.Vector3(random()*2-1,random()*2-1,random()*2-1),phase:random()*TAU,r:random()*2.3+.65}));
const scene=new THREE.Scene(),ring=new THREE.Group();scene.add(ring);
for(let i=0;i<3;i++){let node=new THREE.Group();node.rotation.y=i*step;ring.add(node)}
const pt=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0);
const observer=new THREE.PerspectiveCamera(32,1,.1,20);
observer.position.z=3.25;observer.updateMatrixWorld();
let seen=[],sparks=[];
function ball(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function glow(x,y,r,col,a=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function fit(){
 w=innerWidth;h=innerHeight;
 let d=min(2.5,devicePixelRatio,2200/max(w,h));view.width=w*d;view.height=h*d;c.setTransform(d,0,0,d,0,0);
 s=min(w/946,h/1670);
 $('#guide').style.top=min(h-40,h*.5+s*728)+'px';
}
addEventListener('resize',fit);fit();
const cuts=[[112,39,494,535],[722,32,530,540],[140,584,373,608],[638,593,613,576]];
function toy(i,x,y,width){
 let [l,b,a,d]=cuts[i],im=art.toys,k=im.width/1312;
 c.drawImage(im,l*k,b*k,a*k,d*k,x-width*.5,y-width*d/a,width,width*d/a)
}
function snow(){
 c.save();let storm=clamp(1-(t-snowAt)/6);
 c.rotate(.08*sin(t*.4));
 for(let i=0;i<245+storm*530;i++){
   let {p,phase,r}=flakes[i];pt.copy(p).applyMatrix4(ring.matrixWorld);
   let q=3.25/(3.25-pt.z),depth=pt.z;
   let x=pt.project(observer).x*474+sin(t*.8+phase)*(13+storm*88)*q;
   let y=(mod(p.y*520+t*(28+13*r)+phase*20+max(0,6-(t-snowAt))**2*12,1040)-520);
   if(x*x+y*y>209000)continue;
   c.globalAlpha=clamp(.56+.22*sin(t*2+phase)+.2*depth);ball(x,y,r*q,'#fff9e9')
 }
 c.restore()
}
function burst(x,y,u,r,col){
 if(u<0||u>2.45)return;
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha=clamp(1-u/2.45);
 glow(x,y,r*.92,col,.27);let a=1-Math.exp(-u*2.65);
 for(let j=0;j<114;j++){
   let k=flakes[j],v=k.phase,L=r*(.56+k.r*.17),p=cos(v)*L,q=sin(v)*L;
   let xx=x+p*a,yy=y+q*a+26*u*u;
   let b=max(0,u-.08-.08*k.r),f=1-Math.exp(-b*2.65);
   c.strokeStyle=col;c.lineWidth=1.7;c.beginPath();c.moveTo(xx,yy);c.lineTo(x+p*f,y+q*f+26*b*b);c.stroke();
   ball(xx,yy,.68+k.r*.34,'#fff3b7')
 }
 c.restore()
}
const lights=[[[.12,.47],[.34,.49],[.45,.47],[.57,.23],[.71,.37],[.79,.49],[.88,.4]],[[.16,.3],[.28,.36],[.39,.39],[.51,.4],[.65,.4],[.75,.35],[.9,.3]],[[.2,.53],[.4,.52],[.57,.35],[.64,.34],[.74,.36],[.85,.36]]];
function village(i,shift){
 c.save();c.translate(shift,0);
 const r=474;
 if(i===0)c.drawImage(art.village,-r,-r,2*r,2*r);
 else c.drawImage(art.sides,0,(i-1)*887,887,887,-r,-r,2*r,2*r);
 let lit=t-lampAt;
 c.globalCompositeOperation='lighter';
 lights[i].forEach(([a,b],j)=>{
   const x=(a-.5)*948,y=(b-.5)*948;
   glow(x,y,89,'#ff8019',.085+.035*sin(t*2+j)+.61*clamp((lit-.18*j)*4)*clamp((8-lit)/3));
   seen.push([x+shift,y,47,'lights'])
 });
 if(i!==1)for(let j=0;j<45;j++){
   let yy=i?118+j*2:139+j*4,xx=(i?102:179)+sin(j*75)*26+sin(t*2+j)*8;
   c.globalAlpha=.29+.27*sin(j*13+t*2);c.fillStyle='#ffcf6f';c.fillRect(xx,yy,12+10*sin(j+t),1.8)
 }
 c.restore();
}
function actor(i,x){
 const parallax=pt.set(0,0,1).transformDirection(ring.children[i].matrixWorld).x*48;
 c.save();c.translate(x+parallax,0);
 const lampX=[-226,264,-192][i],lampY=[-105,-159,-168][i];
 if(i!==1){
 c.save();c.translate(lampX,lampY);c.rotate(.065*sin(t*1.6)+.2*Math.exp(-max(0,t-lampAt))*sin((t-lampAt)*10));
 c.fillStyle='#e6ae50';c.fillRect(-1,-37,2,49);
 glow(0,77,110,'#ff942e',.6);toy(2,0,191,118);c.restore();
 seen.push([lampX+x+parallax,lampY+80,90,'lights']);
 }
 const p=t-petAt,hop=p<1.35?abs(sin(PI*p*1.48))*max(0,1-p*.69)*97:0;
 const sx=[-112,5,84][i]+parallax*.44,sy=304;
 c.save();c.translate(sx,sy);c.scale(1,.16);glow(4,0,125,'#4e2010',.9);c.restore();
 const face=p<3.6||mod(t,17)>14;
 if(!face){
   let tail=sin(t*5)*5;
   glow(sx+104,sy-104+tail,25,'#c79368',.86);
   ball(sx+104,sy-104+tail,14,'#f1cfad');
   glow(sx+107,sy-108+tail,12,'#fffbe6')
 }
 toy(face?1:0,sx,sy+8-hop,221);
 seen.push([sx+x+parallax,sy-115-hop,132,'pet']);
 c.restore()
}
function cue(){
 if(t<until||down||dialog.open||zoom>1.1||busy)return;
 const n=floor(t/4.6)%6;
 if(n<1||n>4)return;
 const where=n===1?seen.find(a=>a[3]==='lights'&&a[2]>80&&abs(a[0])<360)||seen.find(a=>a[3]==='lights'&&abs(a[0])<255):
   n===2?seen.find(a=>a[3]==='pet'&&abs(a[0])<300):n===3?[0,-265]:[0,511];
 if(!where)return;
 const phase=mod(t,1.15)/1.15;
 c.save();c.globalAlpha=.8*sin(PI*phase);c.strokeStyle='#fff1bf';c.lineWidth=3;
 c.shadowBlur=6;c.shadowColor='#942e00';c.beginPath();c.arc(where[0],where[1],22+phase*56,0,TAU);c.stroke();c.restore()
}
function paint(time,rot=angle){
 t=time;angle=rot;ring.rotation.y=-angle;scene.updateMatrixWorld();
 c.fillStyle='#420503';c.fillRect(0,0,w,h);
 c.save();c.translate(w/2,h/2);c.scale(s,s);c.translate(0,-791);
 const bg=c.createLinearGradient(0,-120,0,1740);
 bg.addColorStop(0,'#530101');bg.addColorStop(.48,'#901408');bg.addColorStop(.81,'#470100');bg.addColorStop(1,'#250000');
 c.fillStyle=bg;c.fillRect(-w/s,-h/s,w*2/s,2*h/s+1000);
 for(let d of [-1,1]){
   c.save();c.scale(d,1);
   for(let j=0;j<34;j++){
     let k=flakes[j+40];glow(480+abs(k.p.x)*980,730+k.p.y*800,8+k.r*17,'#ffa04c',.26+.16*sin(t+k.phase))
   }
   if(w/s>1300){c.globalAlpha=.69;toy(2,704,624+9*sin(t),209);toy(2,1010,980,118)}
   c.restore()
 }
 c.drawImage(art.frame,0,0,941,1470,-470.5,0,941,1470);
 c.translate(0,778);
 c.save();c.beginPath();c.ellipse(0,0,447,452,0,0,TAU);c.clip();
 c.beginPath();c.moveTo(-480,-488);c.lineTo(480,-488);c.lineTo(480,368);c.quadraticCurveTo(0,438,-480,368);c.clip();
 c.scale(zoom,zoom);seen=[];
 const current=round(angle/step);
 for(let j=current-1;j<=current+1;j++){
   let dx=(j-angle/step)*946;
   if(abs(dx)>935)continue;
   village(mod(j,3),dx);
 }
 for(let i=0;i<3;i++)burst([-123,160,20][i],[-306,-262,-312][i],mod(t+ [.29,.04,3.1][i],6.3),[111,85,87][i],['#ffaf4f','#ff9f50','#ff6650'][i]);
 for(let a of sparks)burst(a[0],a[1],t-a[2],a[3],a[4]);
 for(let j=current-1;j<=current+1;j++){
   let dx=(j-angle/step)*946;
   if(abs(dx)<840)actor(mod(j,3),dx);
   if(abs(dx+473)<625){
     let edge=dx+473;
     c.save();c.globalAlpha=clamp((455-abs(edge))/138);
     glow(edge,74,341,'#ffcb83',.42);toy(3,edge,408,486);
     c.restore()
   }
 }
 snow();c.restore();
 let rim=c.createRadialGradient(0,0,340,0,0,459);
 rim.addColorStop(0,'#ffe3c100');rim.addColorStop(.62,'#fff5dd10');rim.addColorStop(.86,'#ffe1ad56');rim.addColorStop(1,'#ffefdfb5');
 c.save();c.beginPath();c.ellipse(0,-2,448,454,0,0,TAU);c.clip();c.fillStyle=rim;c.fillRect(-460,-460,920,851);
 for(let i=0;i<3;i++){c.lineWidth=[8,2,5][i];c.strokeStyle=['#ffefe3aa','#fff8d3af','#fff1d775'][i];c.beginPath();c.arc(0,0,433-i*5,[3.71,3.57,5.22][i]+.024*sin(t*.68),[4.24,4.49,5.73][i]);c.stroke()}
 c.restore();cue();c.restore()
}
const fingers=new Map(),dots=Array.from(document.querySelectorAll('#dots button'));
const song=$('#song'),dialog=$('dialog'),hint=$('#hint');
let down=null,stamp=0,pinch=0,previous=-1,custom='',until=-1,shake=false,lastForce=null;
const tips=['左右滑动，转动水晶球','点灯笼，照亮整条街','点点小羊，看它蹦起来','长按夜空，放大烟花','轻点底座，下一场雪','双指缩放，看看小镇'];
const announce=msg=>{custom=msg;until=t+2.6;hint.textContent=msg};
function select(n){
 target=n*step;lastTouch=t;
 announce(['瑞雪桥','灯笼街','湖心亭'][mod(n,3)])
}
dots.forEach((b,i)=>b.onclick=()=>select(i+3*round((angle/step-i)/3)));
const openHelp=()=>{lastTouch=t;dialog.showModal()};
$('#help').onclick=hint.onclick=openHelp;
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function fire(x,y,size,at=t){
 sparks.push([x,y,at,size,['#ffac52','#ff7b41','#ffe5a0','#ff6b52'][floor(random()*4)]]);
}
function action(kind,x=0,y=-253,size=147){
 if(kind==='lights'){lampAt=t;announce('灯火通明，万事兴旺')}
 if(kind==='pet'){petAt=t;announce('喜气洋洋，新年快乐')}
 if(kind==='snow'){snowAt=t;announce('瑞雪兆丰年')}
 if(kind==='fire'){fire(x,y,size);if(size>165){fire(x-98,y-42,104,t+.32);fire(x+96,y-58,92,t+.58)}announce('新年快乐！')}
 lastTouch=t
}
function motion(e){
 let a=e.accelerationIncludingGravity;if(!a||a.x==null)return;
 if(lastForce&&Math.hypot(a.x-lastForce[0],a.y-lastForce[1],a.z-lastForce[2])>13&&t-snowAt>2.2)action('snow');
 lastForce=[a.x,a.y,a.z]
}
async function enable(btn){
 if(disableMotion()){btn.firstChild.nodeValue='开启摇一摇';$('#status').textContent='已关闭摇一摇';return}
 try{
 if(!window.DeviceMotionEvent||!isSecureContext)throw Error();
 if(typeof DeviceMotionEvent.requestPermission==='function'&&await DeviceMotionEvent.requestPermission()!=='granted')throw Error();
 addEventListener('devicemotion',motion);shake=true;lastForce=null;
 btn.firstChild.nodeValue='关闭摇一摇';dialog.close();announce('轻晃手机，或者点底座');
 setTimeout(()=>{if(!lastForce&&disableMotion()){btn.firstChild.nodeValue='开启摇一摇';announce('未收到感应信号，请点底座')}},4200)
 }catch{$('#status').textContent='感应不可用，请轻点底座下雪'}
}
function disableMotion(){if(!shake)return false;removeEventListener('devicemotion',motion);shake=false;return true}
$('#moves').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;let kind=btn.dataset.do;
 if(kind==='motion')return enable(btn);
 dialog.close();action(kind)
};
$('#audio').onclick=async()=>{
 if(!song.paused)return song.pause();
 try{song.volume=.75;await song.play()}catch{announce('音乐未能加载，请重试')}
};
song.onplay=song.onpause=()=>{$('#audio').classList.toggle('playing',!song.paused);$('#audio').ariaLabel=song.paused?'播放音乐':'暂停音乐'};
let wasPlaying=false;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){wasPlaying=!song.paused;song.pause()}
 else if(wasPlaying)song.play().catch(()=>{})
});
function distance(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
view.onpointerdown=e=>{
 view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});lastTouch=t;
 if(fingers.size===1)down={x:e.clientX,y:e.clientY,a:angle,time:t};
 else {pinch=distance()/zoom;down=null;target=round(angle/step)*step}
};
view.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size>1){zoom=clamp(distance()/max(1,pinch),1,1.64);return}
 if(down)angle=down.a-(e.clientX-down.x)/s*step/946/zoom
};
view.onpointerup=e=>{
 fingers.delete(e.pointerId);if(!down)return;
 const dx=e.clientX-down.x,dy=e.clientY-down.y;
 if(Math.hypot(dx,dy)<8){
   let x=(e.clientX-w/2)/s,y=(e.clientY-h/2)/s+13;
   if(y>386&&y<648&&abs(x)<398)action('snow');
   else if(x*x+y*y<465**2){
     x/=zoom;y/=zoom;
     const hit=seen.slice().reverse().find(a=>Math.hypot(x-a[0],y-a[1])<a[2]);
     action(hit?hit[3]:y<30?'fire':'snow',x,y,119+clamp((t-down.time)*1.45)*107)
   }
 }else select(round(angle/step+clamp(-dx/190,-.35,.35)));
 down=null;lastTouch=t
};
view.onpointercancel=e=>{fingers.delete(e.pointerId);down=null;target=round(angle/step)*step};
view.onwheel=e=>{e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,1,1.64)};
addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(round(angle/step)+(e.key==='ArrowLeft'?-1:1));
 if(e.key==='Escape')zoom=1
});
const year=Date.parse('2027-01-01T00:00:00+08:00');
let fired=Date.now()>year+60000;
function celebrate(){
 fired=true;snowAt=t;lampAt=t;petAt=t;announce('2027，新年快乐！');
 for(let i=0;i<24;i++)fire(random()*410-205,-154-random()*158,90+random()*84,t+i*.47)
}
function loop(now){
 let dt=min(.06,(now-stamp)*.001);stamp=now;t+=dt;
 if(!fingers.size&&!dialog.open){
   if(t-lastTouch>14){target+=step;lastTouch=t;busy=true}
   if(busy&&abs(target-angle)<.03)busy=false;
   angle+=(target+.078*sin(t*.53)*clamp((t-lastTouch-2)/2)-angle)*(1-Math.exp(-dt*(busy?2.45:7)))
 }
 sparks=sparks.filter(a=>t-a[2]<2.5);
 if(!fired&&Date.now()>=year)celebrate();
 paint(t);
 const index=mod(round(angle/step),3);
 if(previous!==index){previous=index;dots.forEach((b,i)=>b.classList.toggle('active',i===index))}
 const msg=t<until?custom:tips[floor(t/4.6)%tips.length];
 if(hint.textContent!==msg)hint.textContent=msg;
 requestAnimationFrame(loop)
}
ready.then(()=>requestAnimationFrame(loop)).catch(()=>{hint.textContent='加载失败，请刷新重试'})


