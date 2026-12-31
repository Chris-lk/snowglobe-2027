'use strict';
const studio=$('#studio'),direction=$('#direction');
let feature='',began=0,wishWords='',showTimer,postFrame=null,verse=0,former=null;
function openSheet(id,title){
 clearInput();
 for(const s of ['paper','wishForm'])$('#'+s).hidden=id!==s;
 $('#studioTitle').textContent=title;
 if(!studio.open)studio.showModal();studio.scrollTop=0
}

studio.querySelector('.dismiss').onclick=()=>studio.close();
studio.addEventListener('close',()=>{clearInput();lastTouch=t;stamp=performance.now();if(!feature&&!studio.open)postFrame=null});
function cleanMode(mode){
 feature=mode;began=t;studio.close();endTour();clearInput();lastTouch=t;
 document.body.classList.add('immersive');
 if(mode==='photo'){
   direction.textContent='拖动取景 · 双指缩放 · 轻触拍照';direction.hidden=false;
   clearTimeout(showTimer);showTimer=setTimeout(()=>direction.hidden=true,2700)
 }
}
function leaveShow(){
 if(!feature)return;
 const exit=feature;feature='';clearInput();direction.hidden=true;
 document.body.classList.remove('immersive');
 if(exit==='film'){
   endTour();mode(former.walking);
   Object.assign(walk,former.walk);
   if(walking){setFree(walk.free,walk.view);walk.pos.copy(former.walk.pos);walk.pitch=former.walk.pitch}
   angle=former.angle;target=former.target;zoom=former.zoom;elevation=former.elevation;former=null
 }
 wishWords='';lastTouch=t;fit()
}
function fireworksScore(){
 const start=t;
 for(let beat=0;beat<10;beat++){
   const count=beat<3?1:beat<7?3:5;
   for(let i=0;i<count;i++){
     const x=(i-(count-1)/2)*106+sin(beat*1.8)*57;
     const y=-245-70*cos(i*1.3+beat);
     sparks.push([x,y,start+beat*1.55+.155*i,beat<3?117:150+27*sin(i),['#ffc253','#ff6757','#ffefad','#f0aadd'][beat%4]])
   }
 }
}
function startActivity(id){
 if(id==='card'){captureCard();return}
 if(id==='lantern'){openSheet('wishForm','新年心愿');$('#wishWords').focus();return}
 cleanMode(id);
 if(id==='film'){
   former={walking,walk:{...walk,pos:walk.pos.clone()},angle,target,zoom,elevation};
   mode(true);setFree(false);visit(0,false);tourButton.click();
   // Keep the first roofline in view.
   walk.pitch=-.065
 }else if(id==='gala')fireworksScore()
}
$('#festival').onclick=e=>{const button=e.target.closest('[data-feature]');if(button)startActivity(button.dataset.feature)};
$('#wishForm').onsubmit=e=>{
 e.preventDefault();
 wishWords=$('#wishWords').value.trim().replace(/\s+/g,' ')||'愿新年，胜旧年';
 $('#wishWords').value='';cleanMode('lantern')
};
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&feature){e.preventDefault();e.stopImmediatePropagation();leaveShow()}
 else if(feature&&feature!=='photo'&&e.key!=='Tab'){e.stopImmediatePropagation()}
},true);
view.addEventListener('pointerdown',e=>{
 if(feature&&feature!=='photo'){e.stopImmediatePropagation();leaveShow()}
},true);
function captureCard(){
 const snap=document.createElement('canvas');snap.width=view.width;snap.height=view.height;
 snap.getContext('2d').drawImage(view,0,0);
 const location=walking?(tour?.route[0]?.street?streetScenes[tour.route[0].street]:nearby>=0?stops[nearby].title:'灯火长街'):stops[place].title;
 postFrame={snap,location,ratio:w/h,walk:walking,cy:center/h,r:s*946/w};
 verse=0;
 if(feature)leaveShow();
 openSheet('paper','新年明信片');drawCard()
}
function drawCard(){
 const {snap,location,walk,cy,r}=postFrame;
 const card=document.createElement('canvas');card.width=1080;card.height=1440;
 const g=card.getContext('2d'),W=snap.width,H=snap.height;
 const bg=g.createLinearGradient(0,0,980,1440);
 bg.addColorStop(0,'#630704');bg.addColorStop(.45,'#a9240d');bg.addColorStop(1,'#460209');
 g.fillStyle=bg;g.fillRect(0,0,1080,1440);
 function frame(x,y,w,h,c,l){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x,y,w,h)}
 frame(27,27,1026,1386,'#cb8b50',2);frame(36,36,1008,1368,'#f5bf73',1);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffdd94';
 g.font='italic 76px Georgia,serif';g.fillText('2027',540,104);
 g.font='30px serif';g.fillText('瑞 雪 迎 新',210,103);g.fillText(location,870,103);
 const side=walk?min(W,H):min(W,H,W*r);
 const sx=(W-side)/2,sy=clamp((walk?.5:cy)*H-side/2,0,H-side);
 g.drawImage(snap,sx,sy,side,side,66,176,948,948);
 frame(62,172,956,956,'#f2bb79',4);
 if(opening.art.naturalWidth)for(let i=0;i<4;i++)g.drawImage(opening.art,i*opening.art.naturalWidth/4,opening.art.naturalHeight*2/3,opening.art.naturalWidth/4,opening.art.naturalHeight/3,310+115*i,1142,115,122);
 else{g.font='bold 92px serif';g.fillText('新年快乐',540,1205)}
 g.font='42px STSong,SimSun,serif';g.fillStyle='#fff2c9';g.fillText(homeWishes[verse],540,1321,920);
 $('#raw').textContent='看原图';$('#another').disabled=false;$('#saveCard').download='新年快乐2027.jpg';
 const data=card.toDataURL('image/jpeg',.95);$('#postcard').src=data;$('#saveCard').href=data
}
$('#raw').onclick=()=>{
 if($('#another').disabled){drawCard();return}
 $('#another').disabled=true;$('#raw').textContent='看贺卡';
 $('#saveCard').download='小镇留影.jpg';
 $('#postcard').src=$('#saveCard').href=postFrame.snap.toDataURL('image/jpeg',.97)
};
$('#another').onclick=()=>{verse=(verse+1)%homeWishes.length;drawCard()};
function lanternIcon(x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
 glow(0,0,2.83,'#ff8313',.49);
 const silk=c.createLinearGradient(0,-1,0,1);
 silk.addColorStop(0,'#bc1404');silk.addColorStop(.63,'#ff7e16');silk.addColorStop(1,'#fff9b3');
 c.fillStyle=silk;c.beginPath();c.moveTo(-.57,.88);c.lineTo(-.77,-.79);c.quadraticCurveTo(0,-1.09,.77,-.79);c.lineTo(.57,.88);c.closePath();c.fill();
 c.fillStyle='#ffef9e';c.fillRect(-.57,.844,1.14,.055);c.restore()
}
function nightSky(){
 const u=min(w,h),a=walk.yaw/TAU;
 const moon=w*mod(.735+a,1),y=h*(.236+walk.pitch*.51);
 glow(moon,y,u*.226,'#ffdb94',.49);ball(moon,y,u*.063,'#fff0bf');
 for(let j=0;j<15;j++){
   const x=w*mod(.236*j+a+t*.007,1),yy=h*(.15+.188*mod(j*.43,1)+walk.pitch*.4);
   c.save();c.translate(x,yy);c.scale(1,.134);glow(0,0,w*.23,'#e9cbcc',.13);c.restore()
 }
 for(let j=0;j<22;j++){
   const f=mod(j*.627+t*(.024+.005*(j%4)),1);
   lanternIcon(w*mod(.369*j+a+.016*sin(j+t*.8),1),h*(.62-f*.74+walk.pitch*.4),u*(.005+.003*(j%5)),.11*sin(j+t))
 }
}
function overlayShow(){
 if(!feature||feature==='photo')return;
 const age=t-began,u=min(w,h);
 if(feature==='film'){
   if(!tour){leaveShow();return}
   const band=h*.058;
   c.fillStyle='#11080d';c.fillRect(0,0,w,band);c.fillRect(0,h-band,w,band);
   const v=tour.route[0],label=v.street?streetScenes[v.street]:v.fair?fairStops[v.fair]:stops[v.stop]?.title;
   if(tour.wait&&label){
     c.save();c.fillStyle='#ffdfaa';c.textAlign='center';c.font='16px STSong,serif';c.fillText('✦   '+label+'   ✦',w/2,h-band*.34);c.restore()
   }
   return
 }
 const duration=feature==='gala'?18:10;
 if(age>=duration){leaveShow();return}
 c.save();c.globalAlpha=clamp(age*2)*clamp(duration-age);const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#160a20');sky.addColorStop(.5,'#4c1021');sky.addColorStop(1,'#ab2108');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let j=0;j<160;j++){
   const x=(j*.618%1)*w,y=(j*.397%1)*h;
   ball(x,y,1+.8*sin(t+j),'#ffce83')
 }
 if(feature==='lantern'){
   for(let j=0;j<34;j++)lanternIcon(w*mod(j*.618+.023*sin(t+j),1),h*(1.1-mod(.382*j+age*.085,1)*1.29),u*(.009+.008*(j%5)),.075*sin(j+t));
   const y=h*(.737-.036*age-.06*max(0,age-6)**2);
   lanternIcon(w/2+u*.044*sin(age),y,u*(.21-.012*age),.047*sin(age));
   const words=Array.from(wishWords);
   c.textAlign='center';c.font='bold '+min(25,u*.056)+'px STSong,serif';c.fillStyle='#fff7bc';c.shadowBlur=9;c.shadowColor='#310000';
   for(let j=0;j<words.length;j+=13)c.fillText(words.slice(j,j+13).join(''),w/2,h*.19+j/13*min(33,h*.06),w*.9)
 }else{
   c.translate(w/2,h*.537);c.scale(u/650,u/650);
   for(const [x,y,at,size,col] of sparks)burst(x,y*.75,t-at,size,col);
   if(age>11){
     c.globalAlpha*=clamp(age-11);c.fillStyle='#ffedaf';c.textAlign='center';c.font='italic 74px Georgia';c.fillText('2027',0,44);
     c.font='bold 55px STSong,serif';c.fillText('新 年 快 乐',0,129)
   }
 }
 c.restore()
}
