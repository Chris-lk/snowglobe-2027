'use strict';
const homePitch=0.76;
let elevation=homePitch,walking=false;
const walk={view:'first',stride:0,phase:0,wave:-20,friend:-1,greetAt:-100,pos:new THREE.Vector3(),yaw:0,pitch:0,magnification:1,w:0,h:0};
const pad=$('#pad'),knob=$('#pad span'),keys=new Set(),sticks={x:0,y:0,up:0};
function clearInput(){
 skyTrack=null;
 keys.clear();sticks.x=sticks.y=sticks.up=0;knob.style.transform='';
 fingers.clear();down=null;speed=0
}
function mode(value){
 endTour();
 walking=value;captionEnd=-1;clearInput();lastTouch=t;target=angle;
 $('#walkUI').hidden=!value;$('#guide').hidden=value;
 $('#enter').hidden=value;$('#reset').hidden=!value;
 if(!value)fit();
 view.ariaLabel=value?'摇杆或 WASD 移动，拖动转头，点居民拜年，右下角切换视角':'转动水晶球，点击小羊和灯笼互动';
 sparks.length=0
}
const perspective=$('#perspective');
function setFree(free,viewMode=free?'free':'first'){
 endTour();
 clearInput();
 if(!free){
   if(!allowed(walk.pos.x,1.44,walk.pos.z))visit(Math.max(0,nearby),false);
   walk.pos.y=1.44;walk.pitch=-.095
 }
 walk.free=free;$('#lift').hidden=!free;
 if(walk.view!==viewMode){walk.boom=undefined;walk.lift=0;walk.shoulder=0;walk.eye=0}
 walk.view=viewMode;
 for(const b of perspective.children)b.setAttribute('aria-pressed',String(b.dataset.view===viewMode))
}
perspective.onclick=e=>{
 const v=e.target.dataset.view;if(!v)return;
 const active=v==='free'?null:tour;
 setFree(v==='free',v);walk.magnification=1;
 if(active){
   tour=active;tourButton.setAttribute('aria-pressed','true');
   tourButton.textContent=tour.held?'继续下一站':'停止逛街'
 }
};
function enterTown(){
 if(!island)return;
 mode(true);setFree(false);walk.yaw=angle;walk.pitch=-.082;walk.magnification=1;walk.greetAt=-100;
 visit(place,false);
 announce('点居民打招呼，点天空放烟花')
}
const travel=Array.from(document.querySelectorAll('#travel button')),greeting=$('#greet');
let nearby=-1;
const greetings=stops.map(()=>0);
function nextGreeting(id){
 const lines=stops[id].lines;
 return lines[greetings[id]++%lines.length]
}
function visit(id,hello=true){
 endTour();
 const stop=stops[id],a=stop.a*step,r=stop.z+(id?4.36:5.39);
 walk.boom=undefined;walk.eye=0;walk.shoulder=0;walk.lift=0;
 const offset=id===1||id===3?.24:0;
 walk.pos.set(r*sin(a)+offset*cos(a),1.44,r*cos(a)-offset*sin(a));walk.yaw=a;walk.pitch=-.095;walk.magnification=1;
 clearInput();walk.greetAt=-100;if(hello)wish(nextGreeting(id))
}
function greet(id){
 walk.wave=t;
 if(id===0)action('pet');
 else wish(nextGreeting(id));
 walk.friend=id;walk.greetAt=t
}
travel.forEach((b,i)=>b.onclick=()=>visit(i));
greeting.onclick=()=>{if(nearby>=0)greet(nearby)};
function resetView(){
 mode(false);frameTown(null);
 announce('上下左右拖动，自由环绕')
}
$('#enter').onclick=enterTown;$('#reset').onclick=resetView;
function padMove(e){
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 const radius=max(35,Math.hypot(x,y));sticks.x=x/radius;sticks.y=-y/radius;
 knob.style.transform='translate('+sticks.x*34+'px,'+(-sticks.y*34)+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);padMove(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))padMove(e)};
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=()=>{sticks.x=sticks.y=0;knob.style.transform=''};
for(const [id,dir] of [['#up',1],['#down',-1]]){
 const b=$(id);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);sticks.up=dir};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{sticks.up=0}
}
addEventListener('keydown',e=>{
 if(!walking||dialog.open||studio.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
   e.preventDefault();keys.add(e.code)
 }
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',clearInput);
dialog.addEventListener('close',clearInput);
const obstacles=[];
function block(i,x,z,r,bottom,top){
 const a=i*step;
 obstacles.push([cos(a)*x+sin(a)*z,-sin(a)*x+cos(a)*z,r,bottom,top])
}
block(0,0,0,1.41,0,2.05);
block(0,0,0,1.13,2.05,3.44);
block(0,0,0,.84,3.44,4.86);
block(0,0,0,.36,4.86,5.53);
block(0,-1.17,1.91,.92,0,1.94);block(0,-.72,3.95,.61,0,1.63);
block(1,-.91,2.99,.87,0,1.97);block(1,.89,3.13,.86,0,1.78);
block(2,0,2.87,1.35,1.31,2.32);block(3,0,2.98,1.38,1.39,2.4);block(3,0,3.91,.93,0,1.34);
block(4,.33,3.91,.52,0,1.73);block(4,-.62,3.1,.66,0,2.47);
block(5,0,3.17,.24,0,1.5);block(5,0,3.17,1.22,1.5,2.84);
for(let i=0;i<6;i++){block(i,-1.62,2.53,.43,0,1.79);block(i,-1.97,3.41,.32,0,1.3)}
function allowed(x,y,z){
 if(x*x+z*z>22.8**2||y<.76||y>13.2)return false;
 return !obstacles.some(([a,b,r,low,high])=>y>=low&&y<=high&&(a-x)**2+(b-z)**2<r*r)
}
function canStep(x,y,z){
 if(!allowed(x,y,z))return false;
 if(walk.free)return true;
 for(const v of island.locals){
   const pos=v.root.matrixWorld.elements;
   const d=(x-pos[12])**2+(z-pos[14])**2;
   if(d<.48**2&&d<(walk.pos.x-pos[12])**2+(walk.pos.z-pos[14])**2)return false
 }
 return true
}
function moveWalk(side,forward,rise){
 if(!walk.free)rise=0;
 if(!side&&!forward&&!rise)return;
 const p=walk.pos,sx=sin(walk.yaw),cx=cos(walk.yaw);
 const dx=side*cx-forward*sx,dz=-side*sx-forward*cx,n=max(1,Math.ceil(Math.hypot(dx,dz,rise)/.062));
 for(let i=0;i<n;i++){
   if(dx&&canStep(p.x+dx/n,p.y,p.z))p.x+=dx/n;
   if(dz&&canStep(p.x,p.y,p.z+dz/n))p.z+=dz/n;
   if(rise&&allowed(p.x,p.y+rise/n,p.z))p.y+=rise/n
 }
}
function walkTap(x,y,hold){

 const targets=seen.slice().reverse();
 const distanceTo=a=>Math.hypot(x-a[0],y-a[1]);
 const hit=targets.find(a=>a[3]==='lights'&&distanceTo(a)<min(33,a[2]))||targets.find(a=>a[3]==='fair48'&&distanceTo(a)<Math.min(26,a[2]))||
   targets.find(a=>distanceTo(a)<a[2]);
 if(hit&&hit[3].startsWith('fair'))touchFair(+hit[3].slice(4));
 else if(hit&&hit[3].startsWith('local'))helloLocal(+hit[3].slice(5));
 else if(hit&&hit[3].startsWith('friend'))greet(Number(hit[3].slice(6)));
 else if(hit&&hit[3]==='pet')greet(0);
 else if(hit)action(hit[3]);
 else if(y<.53*h)action('fire',(x-w*.5)*946/min(w,h),(y-h*.5)*946/min(w,h),105+clamp(hold*1.5)*122);
 else action('snow')
}
function helloLocal(i){
 walk.wave=t;
 const who=island.locals[i];if(who.shop){touchFair(who.shop);return}who.until=t+2.7;
 if(who.job==='lamp'||who.job==='hang')setStreetLights(true);
 if(who.job==='crackers'){soundReady();who.launchAt=-100;who.lit=t;who.lastPop=0}
 wish(who.line)
}
// The outer circuit and the bridge approach share coordinates with the paved paths.
const tourButton=$('#tour'),mapPen=$('#route canvas').getContext('2d'),visited=new Set();
const ringPoint=(a,r=promenadeRadius)=>({x:r*sin(a),z:r*cos(a)});
const itinerary=[{...ringPoint(0,9.34),stop:0},ringPoint(0)];
for(let j=1;j<=96;j++){
 const a=j*TAU/96,stop=stops.findIndex(s=>abs(s.a*step-a)<.001);
 itinerary.push({...ringPoint(a),stop:stop>0?stop:undefined,fair:fairStops[j]?j:0,street:streetScenes[j]?j:0})
}
let tour=null;
function endTour(){
 tour=null;tourButton.textContent='自动逛街';tourButton.setAttribute('aria-pressed','false')
}
let mapX,mapZ,mapYaw,mapVisits;
function circuitMap(){
 if(feature==='film'||(walk.pos.x===mapX&&walk.pos.z===mapZ&&walk.yaw===mapYaw&&visited.size===mapVisits))return;
 mapX=walk.pos.x;mapZ=walk.pos.z;mapYaw=walk.yaw;mapVisits=visited.size;
 const p=mapPen,k=3.5;
 p.clearRect(0,0,208,208);p.save();p.translate(104,104);
 p.lineWidth=5;p.strokeStyle='#eda652';p.beginPath();p.arc(0,0,promenadeRadius*k,0,TAU);p.stroke();
 p.fillStyle='#ffdb61';
 for(const j of Object.keys(fairStops)){
   const a=j*TAU/96;p.beginPath();p.arc(67*sin(a),67*cos(a),7,0,TAU);p.fill()
 }
 p.lineWidth=3;p.strokeStyle='#c38856';
 for(let j=0;j<6;j++){
   p.beginPath();p.moveTo(0,0);p.lineTo(0,promenadeRadius*k);p.stroke();p.rotate(step)
 }
 p.font='bold 23px system-ui';p.textAlign='center';p.textBaseline='middle';
 stops.forEach(({a,z},i)=>{
   const {x,z:y}=ringPoint(a*step,(i?z:2.6)*k);
   p.fillStyle=visited.has(i)?'#ffbf49':'#fff7de';
   p.fillText('桥市湖梅'[i],x,y+(i?0:2))
 });
 p.fillStyle='#ffe8b7';p.font='20px Georgia';p.fillText(visited.size+'/4',0,-20);
 p.translate(walk.pos.x*k,walk.pos.z*k);p.rotate(-walk.yaw);
 p.beginPath();p.moveTo(0,-17);p.lineTo(11,11);p.lineTo(0,6);p.lineTo(-11,11);p.closePath();
 p.strokeStyle='#ac1d0a';p.lineWidth=5;p.stroke();p.fillStyle='white';p.fill();p.restore()
}
// Find a walkable way back to the circuit, even when the visitor is behind a house.
function joinCircuit(){
 const p=walk.pos;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const bridge=nearby===0,first=bridge?0:1;
 let index=first;
 if(!bridge)for(let i=2;i<itinerary.length;i++)if(dist(p,itinerary[i])<dist(p,itinerary[index]))index=i;
 const route=[...itinerary.slice(index),...itinerary.slice(0,index+1)];
 const path=findApproach(route[0]);
 if(path)return [...path,...route]
}
function findApproach(goal){
 const p=walk.pos,queue=[{x:p.x,z:p.z}],checked=new Set();
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const clear=(x,z)=>allowed(x,1.44,z)&&!island.locals.some(v=>{
   const m=v.root.matrixWorld.elements;return Math.hypot(x-m[12],z-m[14])<.52
 });
 if(!clear(goal.x,goal.z)&&Math.hypot(goal.x-p.x,goal.z)<2.5)return;
 for(let n=0;n<queue.length;n++){
   const q=queue[n];
   if(dist(q,goal)<.25){
     const path=[];
     for(let v=q;v.prev;v=v.prev)path.push(v);
     return path.reverse().map(({x,z})=>({x,z,via:true}))
   }
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const x=q.x+.32*dx,z=q.z+.32*dz,key=round(x*100)*10000+round(z*100);
     if(checked.has(key))continue;
     checked.add(key);
     if(clear(x,z)&&clear((x+q.x)/2,(z+q.z)/2))queue.push({x,z,prev:q})
   }
 }
}
tourButton.onclick=()=>{
 if(tour?.held){
   tour.route.shift();
   if(!tour.route.length){endTour();announce('环游一圈，四季平安');return}
   tour.wait=0;tour.held=false;tour.rate=tour.pace=0;until=captionEnd=-1;
   tourButton.textContent='停止逛街';return
 }
 if(tour){endTour();return}
 if(walk.free&&!allowed(walk.pos.x,1.44,walk.pos.z)){announce('请先移到空地再出发');return}
 const route=joinCircuit();
 if(!route){announce('走到路边再试试');return}
 setFree(false,walk.view==='follow'?'follow':'first');walk.magnification=1;until=captionEnd=-1;
 if(feature!=='film'){
   const here=route.findIndex(v=>v.stop===nearby);
   if(here>=0&&Math.hypot(walk.pos.x-route[here].x,walk.pos.z-route[here].z)<1)route.splice(0,here+1)
 }
 tour={route,wait:0,stuck:0};tourButton.textContent='停止逛街';tourButton.setAttribute('aria-pressed','true')
};
function stroll(dt){
 if(tour.held)return;
 if(feature==='film'&&tour.bridge!=null&&bridgeFilm())return;
 const v=tour.route[0],p=walk.pos;
 const dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz);
 const pause=v.stop!==undefined||v.fair||v.street;
 // Look past short waypoints so that grid steps do not cause zigzag panning.
 let look=v;
 for(let j=1;j<tour.route.length&&Math.hypot(look.x-p.x,look.z-p.z)<3.6;j++){
   if(look.stop!==undefined||look.street||look.fair)break;
   look=tour.route[j]
 }
 const focus=pause&&d<.075;
 const a=look.street?look.street*TAU/96+PI:look.fair?look.fair*TAU/96:look.stop!==undefined?stops[look.stop].a*step:null;
 let facing=Math.atan2(p.x-look.x,p.z-look.z);
 if(a!==null){
   const blend=clamp(1-Math.hypot(look.x-p.x,look.z-p.z)/3.6);
   facing+=Math.atan2(sin(a-facing),cos(a-facing))*blend*blend*(3-2*blend)
 }
 const diff=facing-walk.yaw,turn=Math.atan2(sin(diff),cos(diff));
 const limit=comfortable?.21:compactGPU?.275:feature==='film'?.32:.35;
 const desired=clamp(turn*1.27,-limit,limit);
 const rate=tour.rate=(tour.rate||0)+(desired-(tour.rate||0))*(1-Math.exp(-dt*5.5));
 walk.yaw+=rate*dt;
 walk.pitch+=((focus?-.092:-.055)-walk.pitch)*(1-Math.exp(-dt*.95));
 if(!comfortable&&feature==='film')walk.magnification+=((focus?1.012:.94)-walk.magnification)*(1-Math.exp(-dt*.84));
 if(d<.075){
   if(pause){
     if(abs(turn)>.12)return;
     if(!tour.wait){
       tour.wait=t+(v.fair||v.street?9:7);
       if(feature==='film'){
         filmStop(v);
         if(v.stop===2||v.street===40)tour.wait=t+16;
         if(v.street===84)tour.wait=t+13
       }
       if(feature!=='film'&&tour.route.length>1){
         tour.held=true;
         tourButton.textContent='继续下一站'
       }
       if(t>=captionEnd)announce(v.street?streetScenes[v.street]:v.fair?fairStops[v.fair]+' · 点一下集福':stops[v.stop].title+' · '+['桥边听爆竹','长街挂彩灯','点莲花灯集福','梅下点灯'][v.stop])
     }
     if(tour.held||feature==='film'&&t<tour.wait)return
   }
   if(pause)tour.pace=0;
   tour.wait=0;tour.route.shift();
   if(!tour.route.length){endTour();announce('环游一圈，四季平安')}
   return
 }
 if(abs(turn)>1.13&&walk.view!=='follow'){
   tour.pace=0;return
 }
 const speed=(comfortable?.96:compactGPU?1.12:walk.view==='follow'?1.22:1.38)*(pause?clamp(Math.sqrt(d/1.45),.23,1):1)*clamp(1.3-abs(turn),.25,1);
 tour.pace=(tour.pace||0)+(speed-(tour.pace||0))*(1-Math.exp(-dt*2.4));
 const stride=min(d,dt*tour.pace),x=p.x,z=p.z;
 moveWalk((dx*cos(walk.yaw)-dz*sin(walk.yaw))*stride/d,(-dx*sin(walk.yaw)-dz*cos(walk.yaw))*stride/d,0);
 const progress=d-Math.hypot(v.x-p.x,v.z-p.z);
 tour.stuck=progress<stride*.32?tour.stuck+dt:0;
 if(tour.stuck>.38){
   tour.stuck=0;
   const targetIndex=tour.route.findIndex(q=>!q.via);
   const goal=tour.route[targetIndex];
   if(!goal)return;
   const detour=findApproach(goal);
   if(detour?.length){
     tour.route.splice(0,targetIndex,...detour)
   }else if(goal.street||goal.fair||goal.stop!==undefined){
     // Preserve the stop even when someone is standing on its exact mark.
     if(Math.hypot(p.x-goal.x,p.z-goal.z)<.85){
       tour.route.splice(0,targetIndex+1,{...goal,x:p.x,z:p.z})
     }else{
       for(let i=0;i<8;i++){
         const mark={...goal,x:goal.x+.64*sin(i*PI/4),z:goal.z+.64*cos(i*PI/4)};
         if(!canStep(mark.x,p.y,mark.z))continue;
         const path=findApproach(mark);
         if(path){tour.route.splice(0,targetIndex+1,...path,mark);break}
       }
     }
   }else tour.route.splice(0,targetIndex+1);
   tour.pace=0
 }
}
pad.addEventListener('pointerdown',endTour);
view.addEventListener('pointerdown',()=>{if(!tour?.wait)endTour()});
view.addEventListener('pointermove',e=>{
 if(tour&&!tour.held&&fingers.has(e.pointerId)&&(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5))endTour()
});
view.addEventListener('wheel',()=>{if(!tour?.held)endTour()});
const key=(...codes)=>Number(codes.some(k=>keys.has(k)));
function renderWalk(dt){
 walk.w=w;walk.h=h;
 if(keys.size||sticks.x||sticks.y||sticks.up||tour&&feature!=='film')skyTrack=null;
 trackFirework();
 const startX=walk.pos.x,startZ=walk.pos.z;
 if(!dialog.open){
   const dx=sticks.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dz=sticks.y+key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
   let d=dt*(comfortable?(walk.free?1.68:1.18):walk.free?(compactGPU?2.45:4.1):(compactGPU?1.48:1.85))/max(1,Math.hypot(dx,dz));
   if(dx||dz)endTour();
   if(tour)stroll(dt);
   else moveWalk(dx*d,dz*d,(sticks.up+key('KeyE')-key('KeyQ'))*dt*1.86)
 }
 if(feature==='film'&&tour){
   tour.ceremony=tour.wait>t&&tour.route[0].stop===2&&t-tour.arrived>4;
   if(tour.ceremony){renderRitual(t-tour.arrived-4);return}
 }
 const motion=Math.hypot(startX-walk.pos.x,startZ-walk.pos.z);
 walk.stride+=(Math.min(1,motion/Math.max(.001,1.55*dt))-walk.stride)*(1-Math.exp(-dt*12));
 walk.phase+=motion*5.3;
 if(tour&&walk.view==='follow'){
   const a=motion>.0001?Math.atan2(startX-walk.pos.x,startZ-walk.pos.z):walk.yaw;
   const prev=tour.heading??walk.yaw;
   tour.heading=prev+Math.atan2(sin(a-prev),cos(a-prev))*(1-Math.exp(-dt*6))
 }
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#031126');sky.addColorStop(.55,'#174465');sky.addColorStop(1,'#f58a50');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#fff0c4';c.beginPath();
 for(let k=0;k<340;k++){
   const f=flakes[k];
   const x=mod(f.p.x*.54+walk.yaw/TAU,1)*w,y=(f.p.y*.57+.37+walk.pitch*.42)*h;
   const r=1.1+.54*sin(t+f.phase);if(y< -r||y>h+r)continue;
   c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)
 }
 c.fill();
 nightSky();
 const unit=min(w,h)/946;
 c.save();c.translate(w/2,h/2);c.scale(unit,unit);
 for(let i=0;i<3;i++)burst([-265,240,30][i]*w/946/unit,[-260,-255,-300][i]*h/946/unit,mod(t+i*2,6),139,'#ffb355');
 for(const a of sparks)burst(a[0],a[1],t-a[2],a[3],a[4]);
 c.restore();seen.length=0;
 island.render(c,t,0,1,t-lampAt,t-petAt,max(view.width,view.height),seen,0,walk);
 c.save();c.translate(w/2,h/2);c.scale(w/865,h/865);snow(walk.yaw);c.restore();
 paintSkyShots();
 const near=stops.findIndex(({a,z},i)=>Math.hypot(walk.pos.x-(i?sin(a*step)*z:-.72),walk.pos.z-cos(a*step)*z)<5.75);
 if(nearby!==near){
   nearby=near;travel.forEach((b,j)=>b.classList.toggle('here',j===near));
   if(near>=0){
     greeting.textContent='点'+stops[near].name+'拜年';
     if(!visited.has(near)){
       visited.add(near);travel[near].classList.add('visited');
       if(visited.size===4){
         wish('四景集齐，愿你四季皆有好风光');
         for(let j=0;j<6;j++)fire(210*sin(j*2.4),-285+65*cos(j),144,t+j*.45)
       }
     }
   }
 }
 circuitMap();
 const fireworks=skyTrack&&t>=skyTrack.start||shots.some(s=>!s.origin&&t-s.start<3.3);
 greeting.hidden=near<0||t<captionEnd||!!fireworks;
 $('#caption').classList.toggle('skyTip',!!fireworks);
 $('#caption').classList.toggle('wish',t<captionEnd&&t<until);
 const msg=fireworks?'点一下天空，放一朵烟花。可以连续点':t<until?custom:tour?.held?'到站了，点「继续下一站」再出发':tour?'正在自动逛街，拖动画面可停止':(matchMedia('(pointer:coarse)').matches?'摇杆移动':'WASD 移动')+' · 拖动转头 · '+(walk.free?'按升降键调高度':'点居民打招呼');
 if($('#caption').textContent!==msg)$('#caption').textContent=msg
}
ready.then(()=>{
 obstacles.push(...island.walls);
 function start(){
   openingView();paint(t);townProgress(100,'小镇已就绪');opening.unlock(paint);window.townLoaded=true;
   requestAnimationFrame(loop)
 }
 if(document.body.classList.contains('pending27'))fit();
 start()
}).catch(e=>{
 console.error('Town startup failed',e);
 window.townFailure=e.asset?'贴图未能载入':e.graphics?'3D 绘图不可用':'小镇未能载入';
 if(!opening.active||document.body.classList.contains('pending27'))showCard27(window.townFailure)
});
