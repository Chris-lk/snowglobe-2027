'use strict';
const $=s=>document.querySelector(s), view=$('#world'),c=view.getContext('2d',{alpha:false});
const {PI,abs,cos,sin,min,max,round,floor}=Math,TAU=2*PI,step=TAU/6;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)),mod=(x,n)=>((x%n)+n)%n;
const art={};
let lastBuildSlice=0;
async function yieldTown(){
 if(performance.now()-lastBuildSlice<12)return;
 if(window.scheduler?.yield)await window.scheduler.yield();
 else await new Promise(resolve=>setTimeout(resolve,0));
 lastBuildSlice=performance.now()
}
let island,imagesReady=0;
function loadArt(k){
 const cached=window.townArt?.[k];
 const src=cached?.src||k+'.webp';
 return new Promise((resolve,reject)=>{
   function attempt(retry){
     const img=(!retry&&cached)||new Image();
     const done=()=>{art[k]=img;townProgress(85+2*(++imagesReady),'正在准备场景');resolve()};
     img.onerror=()=>{
       if(!retry){setTimeout(()=>attempt(true),250);return}
       reject(Object.assign(new Error('Image failed: '+k),{asset:k}))
     };
     if(img.complete&&img.naturalWidth){done();return}
     img.onload=done;
     if(img!==cached||img.complete)img.src=src
   }
   attempt(false)
 })
}
// Wait for the walking controls to register their recovery handler during streamed parsing.
const scriptsReady=new Promise(resolve=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',resolve,{once:true}):resolve());
const ready=scriptsReady.then(()=>Promise.all(['frame','toys','toys27','profile27','lion'].map(loadArt))).then(async()=>{
 townProgress(96,'正在搭建小镇');
 await yieldTown();
 // Feather the static lacquer surround into the wider table.
 const layer=document.createElement('canvas');layer.width=941;layer.height=1470;
 const b=layer.getContext('2d');b.drawImage(art.frame,0,0,941,1470);
 b.globalCompositeOperation='destination-in';
 for(const [x,y,l,r] of [[941,0,.075,.925],[0,1470,.055,.949]]){
   let g=b.createLinearGradient(0,0,x,y);
   g.addColorStop(0,'#0000');g.addColorStop(l,'#000');g.addColorStop(r,'#000');g.addColorStop(1,'#0000');
   b.fillStyle=g;b.fillRect(0,0,941,1470)
 }
 b.globalCompositeOperation='source-over';b.beginPath();b.ellipse(470.5,778,467,464,0,0,TAU);b.clip();b.drawImage(art.frame,0,0,941,1470);
 const cut=art.glass=document.createElement('canvas');cut.width=941;cut.height=1470;
 const m=cut.getContext('2d');
 m.drawImage(layer,0,0);m.globalCompositeOperation='destination-in';
 const fade=m.createLinearGradient(0,987,0,1204);
 fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');m.fillStyle=fade;
 m.fillRect(0,0,941,1470);m.globalCompositeOperation='source-over';
 m.beginPath();m.ellipse(470.5,778,467,467,0,0,TAU);m.clip();m.drawImage(layer,0,0);
 art.frame=layer;delete window.townArt;
 island=await makeTown(THREE);
 await yieldTown()
});
let w,h,s,center,t=0,angle=0,target=0,zoom=1,busy=false,lastTouch=0,lampAt=Infinity,petAt=-100,snowAt=-100,place=0;
let seed=75;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const flakes=Array.from({length:780},()=>({p:new THREE.Vector3(random()*2-1,random()*2-1,random()*2-1),phase:random()*TAU,r:random()*2.3+.65}));
const snowFocus=474/Math.tan(16*PI/180);
const burstPoints=new Float32Array(228);
for(const f of flakes){
 const len=.56+f.r*.17;
 f.dx=cos(f.phase)*len;f.dy=sin(f.phase)*len
}
let seen=[],sparks=[];
function ball(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function glow(x,y,r,col,a=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
const compactGPU=matchMedia('(pointer:coarse)').matches||Math.min(innerHeight,innerWidth)<660;
function fit(){
 w=innerWidth;h=innerHeight;
 let d=min(2,devicePixelRatio,(compactGPU?1440:1920)/max(w,h));view.width=w*d;view.height=h*d;c.setTransform(d,0,0,d,0,0);
 const footer=(w<780&&h>530?67:0)+Math.max(h<=530?114:158,$('#guide').offsetHeight+Math.max(13,parseFloat(getComputedStyle(document.body).paddingBottom)));
 s=min(w/946,h/1670,max(100,h-footer-71)/1332);
 center=min(h*.5,h-footer-s*666);
 $('#guide').style.top=(center+s*666)+'px';
}
addEventListener('resize',fit);fit();
function toy(i,x,y,width){
 const h=width*608/373;
 c.drawImage(art.toys,x-width*.5,y-h*.5,width,h)
}
function snow(yaw){
 const cs=cos(yaw),sn=sin(yaw),fall=max(0,6-(t-snowAt))**2*12;
 c.save();let storm=clamp(1-(t-snowAt)/6);
 c.rotate(.08*sin(t*.4));
 for(let i=0;i<245+storm*530;i++){
   const {p,phase,r}=flakes[i],depth=p.x*sn+p.z*cs,inv=1/(3.25-depth),q=3.25*inv;
   const x=(p.x*cs-p.z*sn)*snowFocus*inv+sin(t*.8+phase)*(13+storm*88)*q;
   const y=mod(p.y*520+t*(28+13*r)+phase*20+fall,1040)-520;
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
 c.strokeStyle=col;c.lineWidth=1.7;c.beginPath();
 for(let j=0;j<114;j++){
   const k=flakes[j],p=k.dx*r,q=k.dy*r;
   const xx=x+p*a,yy=y+q*a+26*u*u;
   burstPoints[2*j]=xx;burstPoints[2*j+1]=yy;
   const b=max(0,u-.08-.08*k.r),f=1-Math.exp(-b*2.65);
   c.moveTo(xx,yy);c.lineTo(x+p*f,y+q*f+26*b*b)
 }
 c.stroke();c.fillStyle='#fff3b7';c.beginPath();
 for(let j=0;j<114;j++){
   const px=burstPoints[2*j],py=burstPoints[2*j+1],size=.68+flakes[j].r*.34;
   c.moveTo(px+size,py);c.arc(px,py,size,0,TAU)
 }
 c.fill();
 c.restore()
}
function paint(time,rot=angle,intro=0){
 t=time;angle=rot;
 const wide=w>=1.1*h;
 const lens=s+intro*((wide?min(w*.44/941,h*.76/1108):h*.355/465)-s);
 const lensX=w*(.5+(wide?.224:0)*intro);
 const lensY=center+intro*((wide?h*.465:h*.792)-center);
 c.fillStyle='#420503';c.fillRect(0,0,w,h);
 c.save();c.translate(lensX,lensY);c.scale(lens,lens);c.translate(0,-791);
 const bg=c.createLinearGradient(0,-120,0,1740);
 bg.addColorStop(0,'#530101');bg.addColorStop(.48,'#901408');bg.addColorStop(.81,'#470100');bg.addColorStop(1,'#250000');
 c.fillStyle=bg;c.fillRect(-w/s,-h/s,w*2/s,2*h/s+1000);
 for(let d of [-1,1]){
   c.save();c.scale(d,1);
   for(let j=0;j<34;j++){
     let k=flakes[j+40];glow(480+abs(k.p.x)*980,730+k.p.y*800,8+k.r*17,'#ffa04c',.26+.16*sin(t+k.phase))
   }
   if(w/s>1300&&intro<1){c.globalAlpha=.69*(1-intro);toy(2,704,624+9*sin(t),209);toy(2,1010,980,118)}
   c.restore()
 }
 if(intro>0){
   c.save();c.setTransform(view.width/w,0,0,view.height/h,0,0);
   c.globalAlpha=intro;
   const lacquer=c.createLinearGradient(0,0,0,h);
   lacquer.addColorStop(0,'#370203');lacquer.addColorStop(.32,'#870e06');
   lacquer.addColorStop(.65,'#640603');lacquer.addColorStop(1,'#240002');
   c.fillStyle=lacquer;c.fillRect(0,0,w,h);
   glow(w*(wide?.28:.5),h*.29,min(w*.7,h*.61),'#ec3b0c',.31);
   for(let j=0;j<96;j++){
     const f=flakes[j],x=w*(.5+f.p.x*.5);
     let y=h*(.5+f.p.y*.5)+sin(t*.45+f.phase)*9;
     const alpha=clamp(abs(x/w-(wide?.28:.5))*3-.37);
     glow(x,y,(6+7*f.r)*min(1,h/790),'#ff9b33',alpha*(.19+.13*sin(t+f.phase)))
   }
   for(let side of [-1,1]){
     c.save();
     const width=min(w*.23,h*.124)*(side<0?.88:1);
     const length=h*(side<0?.129:.053);
     c.translate(side<0?width*.16:w-width*.26,0);c.rotate(.027*sin(t*.84+side));
     c.strokeStyle='#d8953c';c.lineWidth=1.6;
     c.beginPath();c.moveTo(0,0);c.lineTo(0,length+7);c.stroke();
     glow(0,length+width*.63,width*1.1,'#ff8008',.47);
     toy(2,0,length+width*608/373,width);c.restore()
   }
   c.restore();
   c.save();c.globalAlpha=clamp(1-intro*1.6);
   c.drawImage(art.frame,0,0,941,1470,-470.5,0,941,1470);c.restore();
   c.drawImage(art.glass,-470.5,0)
 }else c.drawImage(art.frame,0,0,941,1470,-470.5,0,941,1470);
 c.translate(0,778);
 c.save();c.beginPath();c.ellipse(0,0,447,452,0,0,TAU);c.clip();
 c.beginPath();c.moveTo(-480,-488);c.lineTo(480,-488);c.lineTo(480,368);c.quadraticCurveTo(0,438,-480,368);c.clip();
 seen=[];

 const sky=c.createLinearGradient(0,-462,0,165);
 sky.addColorStop(0,'#021324');sky.addColorStop(.55,'#0d3849');sky.addColorStop(1,'#f39959');
 c.fillStyle=sky;c.fillRect(-470,-470,940,940);
 c.fillStyle='#fff4cf';c.beginPath();
 for(let i=0;i<315;i++){
   let p=flakes[i],x=mod(500*p.p.x+angle*940/TAU+470,940)-470;
   const y=p.p.y*434,r=1.2+.67*sin(t+p.phase);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)
 }
 c.fill();
 for(let i=0;i<3;i++)burst([-123,160,20][i],[-306,-262,-312][i],mod(t+ [.29,.04,3.1][i],6.3),[111,85,87][i],['#ffaf4f','#ff9f50','#ff6650'][i]);
 if(intro>0){
   for(const [x,y,r,at] of [[-202,-198,109,1.4],[196,-246,125,2.93],[-117,-302,143,3.38],[76,-336,91,4.04],[-211,-215,84,4.8],[178,-225,100,5.44],[-63,-321,112,7.12]]){
     burst(x,y,mod(t-at,9.7),r,at>4?'#ff9244':'#ffbc57')
   }
 }
 for(let a of sparks)burst(a[0],a[1],t-a[2],a[3],a[4]);

 const renderScale=opening.active?max(s,wide?min(w*.44/941,h*.76/1108):h*.355/465):s;
 island.render(c,t,angle,zoom,t-lampAt,t-petAt,view.width*946*renderScale/w,seen,elevation-intro*(wide?.025:.105),null,place,walk);
  snow(angle);c.restore();
 let rim=c.createRadialGradient(0,0,340,0,0,459);
 rim.addColorStop(0,'#ffe3c100');rim.addColorStop(.62,'#fff5dd10');rim.addColorStop(.86,'#ffe1ad56');rim.addColorStop(1,'#ffefdfb5');
 c.save();c.beginPath();c.ellipse(0,-2,448,454,0,0,TAU);c.clip();c.fillStyle=rim;c.fillRect(-460,-460,920,851);
 for(let i=0;i<3;i++){c.lineWidth=[8,2,5][i];c.strokeStyle=['#ffefe3aa','#fff8d3af','#fff1d775'][i];c.beginPath();c.arc(0,0,433-i*5,[3.71,3.57,5.22][i]+.024*sin(t*.68),[4.24,4.49,5.73][i]);c.stroke()}
 c.restore();c.restore()
}
let mapFocused=false,mapBlend=1,mapGlide=null;
const stillMotion=matchMedia('(prefers-reduced-motion: reduce)');
function openingView(){
 frameTown(0);
 angle=target=-.03;zoom=mapGlide.zoom;elevation=mapGlide.elevation;mapBlend=1;
}
function orbitGlobe(dt){
 const idle=t-lastTouch;
 const drift=idle>6&&!feature&&!stillMotion.matches;
 const ease=clamp((idle-6)/3);
 const rate=1-Math.exp(-dt*(drift?.64:3.1));
 mapBlend=rate;
 if(drift){
   if(mapFocused||!mapGlide?.auto){
     const yaw=angle,when=lastTouch;
     frameTown(null);target=yaw;lastTouch=when;
     mapGlide={zoom:1.38,elevation:.36,auto:true}
   }
   target+=dt*(comfortable?.031:.056)*ease*ease*(3-2*ease)
 }
 if(mapGlide){
   zoom+=(mapGlide.zoom-zoom)*rate;
   elevation+=(mapGlide.elevation-elevation)*rate
 }
 angle+=clamp((target-angle)*rate,-dt*1.15,dt*1.15)
}
document.addEventListener('pointerdown',()=>{
 if(!walking&&!opening.active){
   lastTouch=t;
   if(mapGlide?.auto){mapGlide=null;target=angle}
 }
},true);
function frameTown(id){
 clearInput();place=id??0;mapFocused=id!=null;
 $('#actions [data-do=pet]').lastChild.nodeValue=id?'打招呼':'小羊拜年';
 $('#actions [data-do=pet]').setAttribute('aria-label',id?'向'+stops[id].name+'打招呼':'小羊拜年');$('#overview').setAttribute('aria-pressed',String(!mapFocused));
 const yaw=mapFocused?stops[id].a*step:0;
 mapGlide={zoom:id===0?9.65:mapFocused?5.7:1,elevation:id===0?.155:mapFocused?.48:homePitch};
 target=angle+Math.atan2(sin(yaw-angle),cos(yaw-angle));
 lastTouch=t;
 places.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===id)))
}
const fingers=new Map(),dots=Array.from(document.querySelectorAll('#dots button'));
const song=$('#song'),dialog=$('dialog'),hint=$('#hint');
let speed=0,down=null,stamp=0,pinch=0,previous=-1,custom='',until=-1;
const tips=['点居民打招呼','点许愿灯写心愿','点天空放烟花','点看巡游自动游览'];
const announce=msg=>{custom=msg;until=t+2.6;hint.textContent=msg};
const homeWishes=[
 '愿新一年的风，吹来好消息','春天去看花，秋天去看海','愿你有长途，也有小憩','愿一桌家常饭，常常坐满人',
 '祝你一身轻快，去往心之所向','愿我们见面，仍有说不完的话','愿你案头有花，窗外有月','愿今年的重逢，多过告别',
 '祝你走过万里，仍有兴致看云','愿你有梦可追，也有好觉可睡','愿好日子，寻常得像一日三餐','愿故乡不远，归期不晚',
 '愿你所写的故事，有意外之喜','祝你四季安稳，也有几场奇遇','愿明年的此刻，灯下多几张合影','愿你我平安，岁岁如此'
];
const festiveWishes={
 lights:['愿万家灯火里，有你安坐的一盏','愿你晚归时，长街灯火正好','愿一窗灯暖，照见一屋笑颜','灯下闲谈，愿今夜长一些'],
 snow:['愿你推窗见雪，回身有暖','新雪落在旧屋檐，愿家人安好','愿你有闲，听完一整场雪','雪落一夜，明早又是崭新的人间'],
 fire:['烟花开满天，愿你尽兴这一年','愿心中所盼，今夜也有回响','这一场烟火，敬每个平凡的好日子','愿抬头看烟花的人，都有好光景']
};
const blessing=$('#blessing'),wishCount={lights:0,snow:0,fire:0};
let wishIndex=0,nextWish=5.2,captionEnd=-1;
function wish(line){
 if(walking){
   announce(line);captionEnd=until=t+3.8;return
 }
 blessing.textContent=line;
 blessing.classList.toggle('short',line.length>14);
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
   blessing.animate([{opacity:.25,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:360});
 nextWish=t+5.2
}
function advanceWish(){wishIndex=(wishIndex+1)%homeWishes.length;wish(homeWishes[wishIndex])}
blessing.onclick=advanceWish;
$('#replay').onclick=()=>{
 dialog.close();resetView();openingView();opening.show()
};
document.addEventListener('open-globe',()=>{
 openingView();stamp=0;lastTouch=t;until=-1;nextWish=t+5.2;wishIndex=0;
 wish(homeWishes[0]);
 if(t>0)fire(139,-278,99)
});
function select(n){
 target=n*step;lastTouch=t;speed=0;
 announce(place?stops[place].title:['瑞雪桥','灯笼街','湖心亭','年货摊','雪人松林','祈福树'][mod(n,6)])
}
const places=Array.from(document.querySelectorAll('[data-place]'));
function choosePlace(i){
 frameTown(i);previous=-1;
 walk.friend=-1;walk.greetAt=-100;petAt=-100;seen.length=0;
 places.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 $('#actions [data-do=pet]').lastChild.nodeValue=i?'打招呼':'小羊拜年';
 $('#actions [data-do=pet]').setAttribute('aria-label',i?'向'+stops[i].name+'打招呼':'小羊拜年');
 view.ariaLabel=stops[i].title+'，拖动环绕，双指缩放，轻触进入小镇'
}
$('#overview').onclick=()=>{frameTown(null);announce('全镇 · 点球体进入')};
places.forEach((b,i)=>b.onclick=()=>{
 choosePlace(i);announce(stops[i].title+' · 点水晶球进入');
 wish(['愿新年，胜旧年','愿你有闲，逛到长街收灯','愿冬日晴光，落在你的窗台','愿你等的那封信，比春天先到'][i]);
 fire(-138,-285,92);fire(179,-250,74,t+.28)
});
dots.forEach((b,i)=>b.onclick=()=>{dialog.close();mode(false);choosePlace(0);select(i>3?i-6:i)});
const openHelp=()=>{
 lastTouch=t;
 $('#how').textContent=walking?'逛小镇':'新春游园';
 $('#playTips').innerText=(walking?
 '想自己走？用摇杆或 WASD 移动，拖动转头。点居民，看他们挥手拜年。点灯笼后保持亮灯，再点熄灭。\n想沿街看？点自动逛街。每站停下后，点继续下一站，拨摇杆即可接手。\n点上方地名直达。找汤圆铺、春联铺、金龙、醒狮和莲花灯，集齐五福。':
 '点下方「进入水晶球」，到桥边找小羊。也可以先选地名，从喜欢的街区出发。')+
 '\n看巡游 · 轻点画面暂停，可留在原地逛逛。再点「看巡游」可接着看。冰湖放灯时可给长往留言。\n放烟花 · 看她点火，等镜头抬起后，连续点天空就能放更多烟花。\n放爆竹 · 到桥边看居民点火，也能直接点红鞭炮。\n许愿灯 · 写下心愿，点灯，再上滑放飞。在线勾选留言板可私信长往。\n拍照 · 拖动取景，轻点画面拍下照片。点明信片可以保存带祝福的贺卡。';
 $('#dots').style.display=walking?'none':'grid';
 dialog.showModal();dialog.scrollTop=0
};
$('#help').onclick=hint.onclick=openHelp;
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function fire(x,y,size,at=t){
 sparks.push([x,y,at,size,['#ffac52','#ff7b41','#ffe5a0','#ff6b52'][floor(random()*4)]]);
}
function setStreetLights(on){
 lampAt=on?t:Infinity;
 for(const b of document.querySelectorAll('[data-do=lights]')){
   b.setAttribute('aria-pressed',String(on));
   for(const node of b.childNodes)if(node.nodeType===3)node.nodeValue=on?'熄灯笼':'点灯笼';
   if(b.querySelector('span'))b.querySelector('span').textContent=on?'熄灭整条街':'点亮整条街'
 }
}
$('#townLights').onclick=()=>action('lights');
function action(kind,x=0,y=-253,size=147){
 if(kind.startsWith('friend')){greet(Number(kind.slice(6)));lastTouch=t;return}
 if(kind==='lights'){
   setStreetLights(!Number.isFinite(lampAt));
   if(!Number.isFinite(lampAt)){announce('灯笼已熄 · 再点可点亮');return}
 }
 if(kind==='fire'&&walking){launchSky(x*min(w,h)/946+w/2,y*min(w,h)/946+h/2);return}
 if(kind==='pet'){
   if(!walking)target=round(angle/TAU)*TAU;
   petAt=t+(!walking&&abs(angle-target)>.7?.22:0);
   const baa=$('#baa');
   if(baa.paused||baa.currentTime>.52){
     baa.currentTime=0;baa.volume=.73;
     baa.play().catch(()=>announce('暂时没能播放羊叫，再点一下试试'))
   }
   wish(nextGreeting(0))
 }
 if(kind==='snow')snowAt=t;
 if(kind==='fire'){fire(x,y,size);if(size>165){fire(x-98,y-42,104,t+.32);fire(x+96,y-58,92,t+.58)}}
 const lines=festiveWishes[kind];if(lines)wish(lines[wishCount[kind]++%lines.length]);
 lastTouch=t
}
function quickAction(e){
 const btn=e.target.closest('button');if(!btn)return;
 const kind=btn.dataset.do;
 if(dialog.open)dialog.close();
 if(kind==='verse'){advanceWish();return}
 if(kind==='fire'){startActivity('gala');return}
 if(kind==='pet'){
   if(!walking&&place&&btn.closest('#actions')){
     frameTown(place);greet(place);return
   }
   if(walking)visit(0,false);
   else if(place)choosePlace(0);
   else frameTown(0)
   greet(0);return
 }

 action(kind)
}
$('#moves').onclick=$('#actions').onclick=quickAction;
function distance(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function setZoom(z){
 if(walking)walk.magnification=clamp(z,.8,2);
 else {mapGlide=null;zoom=clamp(z,.9,11)}
 lastTouch=t
}
document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
 setZoom((walking?walk.magnification:zoom)*1.22**Number(b.dataset.zoom));
 announce('缩放 '+round((walking?walk.magnification:zoom)*100)+'%')
});
function dragOrigin(x,y,ms,resumed=false){
 return {x,y,a:angle,time:t,ms,el:elevation,yaw:walk.yaw,pitch:walk.pitch,resumed}
}
view.onpointerdown=e=>{
 view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});lastTouch=t;
 if(fingers.size===1){mapGlide=null;speed=0;busy=false;target=angle;down=dragOrigin(e.clientX,e.clientY,e.timeStamp)}
 else {pinch=distance()/(walking?walk.magnification:zoom);down=null;target=angle}
};
view.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size>1){
   skyTrack=null;
   setZoom(distance()/max(1,pinch));
   return
 }
 if(down){
   const dx=e.clientX-down.x,dy=e.clientY-down.y;
   if(walking){
     if(skyTrack){
       if(Math.hypot(dx,dy)<8)return;
       down.pitch=walk.pitch;skyTrack=null
     }
     const sensitivity=comfortable?.68/Math.max(440,min(w,h)):e.pointerType==='touch'?1/Math.max(420,min(w,h)):1/min(w,h);
     walk.yaw=down.yaw-dx*(e.pointerType==='touch'?1.52:3)*sensitivity/walk.magnification;
     walk.pitch=clamp(down.pitch-dy*(e.pointerType==='touch'?1.16:2.6)*sensitivity/walk.magnification,-1.5,1.5);return
   }
   elevation=clamp(down.el+dy/s*.00295/Math.sqrt(zoom),.11,1.54);
   let next=down.a-dx/s*PI/827/Math.sqrt(zoom);speed=clamp((next-angle)*1000/max(12,e.timeStamp-down.ms),-3,3);down.ms=e.timeStamp;angle=target=next
 }
};
view.onpointerup=e=>{
 if(!fingers.delete(e.pointerId))return;
 if(fingers.size){
   speed=0;target=angle;
   if(fingers.size===1){
     const [a]=fingers.values();down=dragOrigin(a.x,a.y,e.timeStamp,true)
   }else pinch=distance()/(walking?walk.magnification:zoom);
   return
 }
 if(!down)return;
 const dx=e.clientX-down.x,dy=e.clientY-down.y;
 if(down.resumed&&Math.hypot(dx,dy)<8){down=null;return}
 if(feature==='photo'&&Math.hypot(dx,dy)<8){down=null;captureCard();return}
 if(walking){
   if(Math.hypot(dx,dy)<8)walkTap(e.clientX,e.clientY,t-down.time);
   down=null;return
 }
 if(Math.hypot(dx,dy)<8){
   let x=(e.clientX-w/2)/s,y=(e.clientY-center)/s+13;
   if(x*x+y*y<465**2)enterTown();
   else if(y>386&&y<648&&abs(x)<398)action('snow')
 }else {if(e.timeStamp-down.ms>90)speed=0;target=angle+speed*(comfortable?.025:.095);}
 down=null;lastTouch=t
};
view.onpointercancel=()=>{fingers.clear();down=null;target=angle};
view.onwheel=e=>{
 e.preventDefault();lastTouch=t;
 if(tour?.held)setZoom(walk.magnification*Math.exp(-e.deltaY*.0012));
 else if(walking)moveWalk(0,clamp(-e.deltaY*.003,-.65,.65),0);
 else setZoom(zoom*Math.exp(-e.deltaY*.0012))
};
addEventListener('keydown',e=>{
 if(dialog.open||opening.active||studio.open)return;
 if(!walking){
   lastTouch=t;mapGlide=null;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(round(angle/step)+(e.key==='ArrowLeft'?-1:1));
   if(e.key==='ArrowUp'||e.key==='ArrowDown')elevation=clamp(elevation+(e.key==='ArrowUp'?.09:-.09),-.045,1.54)
 }
 if(e.key==='Escape')resetView()
});
const year=Date.parse('2027-01-01T00:00:00+08:00');
let fired=Date.now()>year+60000;
function celebrate(){
 fired=true;snowAt=t;setStreetLights(true);petAt=t;wish('2027，新年快乐！');
 for(let i=0;i<24;i++)fire(random()*410-205,-154-random()*158,90+random()*84,t+i*.47)
}

let comfortable=compactGPU||stillMotion.matches;
try{const saved=localStorage.getItem('comfort27');if(saved!==null)comfortable=saved==='1'}catch{}
function showComfort(){
 $('#comfort').setAttribute('aria-pressed',String(comfortable));
 $('#comfort').textContent='舒适模式 · '+(comfortable?'已开启':'已关闭')+'（慢转向）'
}
showComfort();
$('#comfort').onclick=()=>{
 comfortable=!comfortable;showComfort();
 try{localStorage.setItem('comfort27',comfortable?'1':'0')}catch{}
};
let qualityDrop=0,sampleFrames=0,sampleTime=0,smoothWindows=0;
function loop(now){
 if(document.body.classList.contains("lite"))return;
 if(opening.active||studio.open||document.hidden){requestAnimationFrame(loop);return}
 if(compactGPU&&stamp&&now>stamp&&now-stamp<1000){
   sampleTime+=now-stamp;
   if(++sampleFrames>=30){
     // Drop quickly on slow devices, but require sustained headroom to
     // avoid resizing the WebGL buffer back and forth around the cutoff.
     smoothWindows=sampleTime<640?smoothWindows+1:0;
     if(sampleTime>1100)qualityDrop=min(2,qualityDrop+1);
     if(smoothWindows>=4){qualityDrop=max(0,qualityDrop-1);smoothWindows=0}
     sampleTime=sampleFrames=0
   }
 }
 let dt=min(comfortable?.045:.06,(now-stamp)*.001);stamp=now;t+=dt;
 if(ritualActive()){renderRitual();requestAnimationFrame(loop);return}
 if(!walking&&!fingers.size&&!dialog.open){
   orbitGlobe(dt)
 }
 sparks=sparks.filter(a=>t-a[2]<2.5);
 if(!fired&&Date.now()>=year)celebrate();
 if(walking){renderWalk(dt);overlayShow();requestAnimationFrame(loop);return}
 if(t>=nextWish&&!dialog.open)advanceWish();
 $('#reset').hidden=true;
 paint(t);overlayShow();
 const index=mod(round(angle/step),6);
 if(previous!==index){previous=index;dots.forEach((b,i)=>b.classList.toggle('active',i===index))}
 const msg=t<until?custom:tips[floor(t/4.6)%tips.length];
 if(hint.textContent!==msg)hint.textContent=msg;
 requestAnimationFrame(loop)
}



