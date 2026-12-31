'use strict';
const ritualActive=()=>feature==='lantern';
const perform=$('#perform'),cue=$('#cue');
let stepName='',stepAt=0,shots=[],pressY=null;
function ritualStep(name,label,note){
 stepName=name;stepAt=t;perform.textContent=label;cue.textContent=note;

}
function beginRitual(){
 shots=[];pressY=null;$('#ritual').hidden=false;
 ritualStep('waiting','点亮心愿灯','轻点灯身，看她点亮这盏灯')
}
$('#backTown').onclick=leaveRitual;
function leaveRitual(){if(ritualActive())leaveShow()}
let crackSound;
function soundReady(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!crackSound)crackSound=new Audio();
  if(crackSound.state==='suspended')crackSound.resume().catch(()=>{})
 }catch{}
}
function popFX(large=false){
 const ac=crackSound;if(!ac||ac.state!=='running'||!musicWanted())return;
 const duration=large?.86:.19,noise=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
 src.buffer=noise;filter.type='lowpass';filter.frequency.value=large?420:3300;
 gain.gain.setValueAtTime(large?.37:.12,ac.currentTime);
 gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+duration);
 src.connect(filter).connect(gain).connect(ac.destination);src.start()
}
function rocket(x,y,start,index){
 const colors=['#ffbc56','#ff5977','#80e8df','#efaeff','#ff9238'];
 shots.push({x,y,start,index,color:colors[index%5],popped:false,rise:.91})
}
let skyTrack=null;
function trackFirework(){
 if(!skyTrack)return;
 const {start,base,peak,rise,hold,fall}=skyTrack;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 walk.pitch=base+(peak-base)*smooth((t-start)/rise)*(1-smooth((t-hold)/fall));
 if(t>=hold+fall){walk.pitch=base;skyTrack=null}
}
function launchSky(x,y,delay=0,origin=null){
 if(shots.length>=12||shots.length&&t-(shots[shots.length-1].at??shots[shots.length-1].start)<.12)return;
 soundReady();if(!delay)walk.wave=t;
 rocket(clamp(x/w,.04,.96),clamp(y/h,.09,.55),t+delay,Math.floor(t*5));
 const shot=shots[shots.length-1];
 Object.assign(shot,{at:t,origin,rise:.91});
 if(origin&&!stillMotion.matches){
   shot.rise=comfortable?1.95:1.55;
   shot.y=w>h?.52:.43;
   shot.x=clamp(shot.x,.36,.64);
   skyTrack={start:shot.start-.21,base:walk.pitch,peak:comfortable?.77:.9,rise:shot.rise+.21,hold:shot.start+shot.rise+2.35,fall:comfortable?2.6:2.1}
 }else if(skyTrack&&t<skyTrack.hold)skyTrack.hold=Math.max(skyTrack.hold,t+3.1)
}
function paintSkyShots(){
 const u=min(w,h),scale=u*.14,floor=h*.76;
   for(const shot of shots){
     const q=t-shot.start;
     if(shot.origin&&q<0){
       const p=shot.origin.getWorldPosition(new THREE.Vector3()).project(island.camera);
       if(p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1){shot.sx=(1+p.x)/2;shot.sy=(1-p.y)/2}
     }
     const age=q-shot.rise;
     if(q<0||age>2.59)continue;
     const x=shot.x*w,y=shot.y*h;
     if(age<0){
       for(let i=0;i<27;i++){
         const p=clamp(q/shot.rise-i*.0066);
         const xx=(shot.sx!==undefined?shot.sx*w:w/2+.58*scale)*(1-p)+x*p,yy=(shot.sy!==undefined?shot.sy*h:floor-.48*scale)*(1-p)+y*p;
         ball(xx+sin(i*4)*1.3,yy,2.2-i*.073,'#ffce70');if(!i)glow(xx,yy,19,'#ff8531',.86)
       }
     }else{
       if(!shot.popped){shot.popped=true;popFX(true)}
       c.save();c.translate(x,y);c.scale(u/530,u/530);
       burst(0,0,age,103+shot.index%3*18,shot.color);
       if(shot.index%2)burst(0,0,age-.16,65,'#ffd98f');
       else for(let i=0;i<6;i++)burst(82*cos(i*TAU/6),82*sin(i*TAU/6),age-.53,24,'#ffcb66');
       c.restore()
     }
   }
   shots=shots.filter(a=>t-a.start<a.rise+2.59);

}
function ignite(){
 if(stepName==='waiting')ritualStep('lit','放飞心愿灯','向上滑动，或点「放飞心愿灯」');
 else if(stepName==='lit')ritualStep('rise','再许一个愿','');
 else if(stepName==='rise'){leaveShow();startActivity('lantern')}
}
perform.onclick=ignite;
function ritualDown(e){
 pressY=e.clientY;
 if(stepName==='waiting')ignite()
}
view.addEventListener('pointerup',e=>{
 if(!ritualActive())return;
 e.stopImmediatePropagation();
 if(stepName==='lit'&&pressY!==null&&pressY-e.clientY>24)ignite();
 pressY=null
},true);
function createCeremony({T,group,box,cyl,orb,beam,batch,renderer}){
 const stage=new T.Scene(),lens=new T.OrthographicCamera(-2,2,3,-3,.01,40);
 lens.position.z=10;
 stage.add(new T.HemisphereLight(0xffeed6,0xf7b7b2,1.08));
 const keyLight=new T.DirectionalLight(0xffdfac,.72);keyLight.position.set(4,4,6);stage.add(keyLight);
 const guest=group(stage),rig=silkToys(T,group,guest,true,{coat:0xbc1922});
 const gold=0xffcb55,red=0xc41015;
 const lamp=group(stage),ribs=group(lamp);
 const paper=document.createElement('canvas');paper.width=1024;paper.height=512;
 const g=paper.getContext('2d'),wash=g.createLinearGradient(0,0,0,512);
 for(const [f,col] of [[0,'#8b0b1e'],[.18,'#df1b19'],[.53,'#ff5721'],[.84,'#ffbb48'],[1,'#fff4ad']])wash.addColorStop(f,col);
 g.fillStyle=wash;g.fillRect(0,0,1024,512);
 g.textAlign='center';g.textBaseline='middle';
 for(let j=0;j<8;j++){
   const x=j*128;g.fillStyle='#ffdf8888';g.fillRect(x,0,3,512);
   g.strokeStyle='#ffdc8b';g.lineWidth=3;
   for(const y of [42,450]){
     g.beginPath();g.arc(x+64,y,46,0,Math.PI);g.stroke();
     for(let i=-1;i<=1;i++){g.beginPath();g.arc(x+64+i*17,y,10,0,TAU);g.stroke()}
   }
 }
 for(const x of [0,256,512,768,1024]){
   g.save();g.translate(x,245);g.scale(.61,1);g.rotate(Math.PI/4);
   g.fillStyle='#b92816';g.fillRect(-103,-103,206,206);g.strokeRect(-96,-96,192,192);
   g.rotate(-Math.PI/4);g.font='bold 126px serif';g.fillStyle='#fff2a7';g.fillText('福',0,6);g.restore()
 }
 const paperMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(paper),side:T.DoubleSide});
 const silk=new T.Mesh(new T.CylinderGeometry(.43,.312,.89,32,1,true),paperMat);lamp.add(silk);
 for(const y of [-.45,.45])cyl(ribs,gold,0,y,0,y>0?.439:.32,.035,true);
 for(const d of [-1,1]){
   beam(ribs,gold,[d*.29,-.455,0],[0,-.56,0],.009,true);
   cyl(ribs,red,.31*d,-.563,0,.023,.18);
   orb(ribs,gold,.31*d,-.495,0,.031)
 }
 cyl(ribs,0x8b2911,0,-.55,0,.079,.04);batch(ribs);
 const flame=group(lamp);orb(flame,0xfffb9c,0,-.479,0,.046,.078,.046,true);batch(flame);
 let size='';
 return ({scale,floor,lit,rise})=>{
   const d=Math.min(2,devicePixelRatio,1152/Math.max(w,h)),rw=Math.round(w*d),rh=Math.round(h*d);
   if(size!==rw+'x'+rh||renderer.domElement.width!==rw||renderer.domElement.height!==rh){
     size=rw+'x'+rh;renderer.setSize(rw,rh,false)
   }
   lens.left=-w/2/scale;lens.right=-lens.left;lens.top=floor/scale;lens.bottom=(floor-h)/scale;lens.updateProjectionMatrix();
   guest.position.set(-.75,.008,0);
   guest.rotation.y=1.07;
   guest.userData.fabric.value=Math.max(0,1-Math.abs(t%4-2)*10);
   rig.head.rotation.x=.03-.42*rise;
   rig.head.rotation.y=.12*Math.sin(t*1.32);
   rig.body.position.y=.012*Math.sin(2*t);

   rig.arms.forEach((arm,i)=>{
     arm.rotation.order='YXZ';
     arm.rotation.x=-1.39-.44*lit-.63*Math.sin(Math.PI*rise)+1.4*rise;arm.scale.y=1.62;
     arm.rotation.z=(i?1:-1)*.08
   });
   lamp.position.set(.09+.13*Math.sin(t)*rise,1.29+.19*lit+rise*(floor/scale-1.18),.41);
   lamp.rotation.z=.055*Math.sin(t*1.5);lamp.rotation.y=.13*Math.sin(t*.65);
   lamp.scale.setScalar(1-.57*rise);
   paperMat.color.setRGB(.54+.46*lit,.33+.67*lit,.36+.64*lit);
   flame.visible=lit>.16;

   renderer.render(stage,lens);c.drawImage(renderer.domElement,0,0,w,h)
 }
}

function renderRitual(demo){
 const state=demo===undefined?stepName:demo<1?'waiting':demo<2.7?'lit':'rise';
 const age=demo===undefined?t-stepAt:demo-(state==='rise'?2.7:1),u=min(w,h),scale=min(w/4.1,h/6),floor=h*.764;
 const ease=q=>{q=clamp(q);return q*q*(3-2*q)};
 const lit=state==='rise'?1:state==='lit'?ease(age/.8):0,rise=state==='rise'?ease(age/7.6):0;
 const sky=c.createLinearGradient(0,0,0,h);
 for(const [p,col] of [[0,'#080e22'],[.42,'#1b2645'],[.64,'#994452'],[.73,'#ed9460'],[1,'#230e23']])sky.addColorStop(p,col);
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let j=0;j<144;j++)ball(w*mod(j*.618,1),h*.65*mod(j*.319,1),.86+.52*sin(j+t),'#ffdda1');
 glow(w*.79,h*.18,u*.19,'#ffce87',.39);ball(w*.79,h*.18,u*.049,'#ffebbe');
 for(let j=0;j<26;j++){
   const f=mod(.382*j+t*.029,1);
   lanternIcon(w*mod(.618*j+.027*sin(j+t*.34),1),h*(.69-f*.79),u*(.005+.004*(j%3)),.1*sin(t+j))
 }
 // Layered rooflines and the ribbons of light reflected on the river.
 const shore=h*.625;
 for(let j=0;j<w/(u*.134)+1;j++){
   const x=j*u*.134,r=u*.077,n=j%6===1?4:j%3===1?2:1;
   for(let i=0;i<n;i++){
     const y=shore-r*(.62+i*.55),l=r*(1-i*.136);
     c.fillStyle='#271729';c.fillRect(x-l*.68,y,l*1.36,r*.65);
     c.beginPath();c.moveTo(x-l,y-r*.19);c.quadraticCurveTo(x-l*.47,y-r*.064,x,y-r*.64);
     c.quadraticCurveTo(x+l*.47,y-r*.064,x+l,y-r*.19);c.lineTo(x+l*.76,y+.9);c.lineTo(x-l*.76,y+.9);c.fill();
     c.strokeStyle='#de8855';c.lineWidth=.8;c.stroke();
     c.fillStyle='#ffa642';for(let k=-2;k<=2;k++)c.fillRect(x+l*k*.245,y+r*.14,l*.12,r*.3)
   }
 }
 c.fillStyle='#322439';c.fillRect(0,shore,w,h-shore);
 for(let j=0;j<230;j++){
   c.fillStyle=j%2?'#f9923766':'#ffdc953d';
   c.fillRect(w*mod(.618*j,1)+4*sin(t+j),shore+h*.083*mod(.372*j,1),u*(.012+.038*mod(j*.65,1)),1.4)
 }
 const deck=c.createLinearGradient(0,h*.7,0,h);deck.addColorStop(0,'#cac6db');deck.addColorStop(.31,'#797792');deck.addColorStop(1,'#170d1b');
 c.fillStyle=deck;c.fillRect(0,h*.70,w,h*.3);
 for(let j=-5;j<=5;j++){
   const x=w/2+scale*j*1.62;
   c.fillStyle='#53202a';c.fillRect(x,h*.655,scale*.068,h*.049);
   c.fillRect(x,h*.664,scale*1.63,scale*.041);
   ball(x+scale*.034,h*.655,scale*.054,'#fff4da')
 }
 c.save();c.translate(w/2-.73*scale,floor);c.scale(1,.16);glow(0,0,scale*.97,'#27122e',.77);c.restore();
 {
   glow(w/2,floor-scale*1.48-rise*(floor-.94*scale),scale*1.3,'#ff8a17',lit*.71);
   c.textAlign='center';c.fillStyle='#ffe2a5';c.font='bold '+min(25,u*.054)+'px serif';
   const words=Array.from(demo===undefined?wishWords:tour?.lampWords||'愿新一年的风，吹来好消息');
   const line=w>h?20:12;
   for(let j=0;j<words.length;j+=line)c.fillText(words.slice(j,j+line).join(''),w/2,h*.125+j/line*u*.071,w>h?w*.64:w*.83);
   if(demo===undefined&&rise===1)cue.textContent='心愿已放飞，点左上角返回小镇'
 }
 island.renderCeremony({scale,floor,lit,rise})
}
