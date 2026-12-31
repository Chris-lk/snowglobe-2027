'use strict';
const filmWish=$('#filmWish'),studio=$('#studio'),direction=$('#direction');
let feature='',began=0,wishWords='',showTimer,postFrame=null,verse=0,checkpoint=null;
function openSheet(id,title){
 if(id!=='filmChoice')clearInput();
 for(const s of ['paper','wishForm','filmChoice'])$('#'+s).hidden=id!==s;
 $('#studioTitle').textContent=title;
 if(!studio.open)studio.showModal();studio.scrollTop=0
}

studio.querySelector('.dismiss').onclick=()=>studio.close();
studio.addEventListener('close',()=>{clearInput();lastTouch=t;stamp=performance.now();if(!feature&&!studio.open)postFrame=null});
function cleanMode(mode){
 feature=mode;began=t;studio.close();endTour();clearInput();lastTouch=t;
 document.body.classList.add('immersive');
 if(mode==='photo'){
   direction.textContent='拖动调整画面，轻点屏幕拍照';direction.hidden=false;
   clearTimeout(showTimer);showTimer=setTimeout(()=>direction.hidden=true,2700)
 }
}
function filmMenu(){
 const paused=feature==='film';
 $('#filmNote').textContent=paused?'可以接着看，也可以留在这里自己逛。':'要从上次停下的地方接着看吗？';
 $('#otherFilm').textContent=paused?'留在这里逛逛':'从头看';
 openSheet('filmChoice',paused?'巡游已暂停':'继续上次的巡游？')
}
$('#resumeFilm').onclick=()=>{
 studio.close();
 if(feature==='film')return;
 const saved=checkpoint;
 startActivity('film',true);
 const dt=t-saved.time;
 Object.assign(walk,saved.walk);
 tour=saved.tour;began=saved.began+dt;
 for(const key of ['bridge','arrived','wait'])if(tour[key]!=null&&(key!=='wait'||tour.wait))tour[key]+=dt;
 shots=saved.shots;
 for(const shot of shots){shot.start+=dt;if(shot.at!=null)shot.at+=dt}
 skyTrack=saved.track;
 if(skyTrack){skyTrack.start+=dt;skyTrack.hold+=dt}
 const host=island.locals.find(v=>v.job==='crackers');
 host.lit=saved.lit+dt;host.launchAt=saved.launchAt+dt;
 filmWish.disabled=saved.sent;filmWish.textContent=saved.label;
 direction.hidden=true
};
$('#otherFilm').onclick=()=>{
 studio.close();
 if(feature==='film')leaveShow();
 else startActivity('film',true)
};
function leaveShow(){
 if(!feature)return;
 $('#ritual').hidden=true;
 const exit=feature,track=skyTrack;feature='';clearInput();direction.hidden=true;
 document.body.classList.remove('immersive');
 if(exit==='film'){
   filmWish.hidden=true;
   const host=island.locals.find(v=>v.job==='crackers');
   checkpoint=tour?{tour,time:t,began,walk:{...walk,pos:walk.pos.clone()},shots,track,lit:host.lit,launchAt:host.launchAt,sent:filmWish.disabled,label:filmWish.textContent}:null;
   host.lit=host.launchAt=-100;
   shots=[];endTour();walk.stride=0;until=captionEnd=-1;
   announce(checkpoint?'已停在这里，点「看巡游」可接着看':'巡游结束，可以在这里自由走动')
 }
 wishWords='';lastTouch=t;fit()
}
function startActivity(id,confirmed=false){
 if(id==='film'&&checkpoint&&!confirmed){filmMenu();return}
 if(id==='gala'){
   if(!walking)enterTown();
   const master=island.locals.find(v=>v.job==='crackers');
   if(skyTrack||t-(master.launchAt??-100)<3.45){launchSky(w*(.24+random()*.52),h*(.32+random()*.19));return}
   if(comfortable&&walking&&!stillMotion.matches)view.animate?.([{opacity:.35},{opacity:1}],{duration:390,easing:'ease-out'});
   visit(0,false);setFree(false);
   walk.pos.set(.06,1.44,8.85);walk.yaw=0;walk.pitch=-.145;
   master.launchAt=t;master.lit=-10;
   launchSky(w*(.29+random()*.42),h*(.23+.085*random()),2.02,master.rocket);
   announce('等她点火，镜头会跟着烟花抬头');return
 }
 if(id==='crackers'){
   if(!walking)enterTown();
   visit(0,false);setFree(false);
   walk.pos.set(.685,1.44,8.94);walk.yaw=0;walk.pitch=-.145;
   island.locals.find(v=>v.job==='crackers').launchAt=-100;
   shots=shots.filter(s=>!s.origin||s.start<=t);
   helloLocal(island.locals.findIndex(v=>v.job==='crackers'));return
 }
 if(id==='card'){captureCard();return}
 if(id==='lantern'||id==='board'){
   $('#sendWish').checked=mailEnabled&&id==='board';$('#sendNote').hidden=true;
   $('#sendChoice').hidden=!mailEnabled;
   refreshWish();
   openSheet('wishForm',mailEnabled?'许愿灯 · 私密留言板':'新年心愿');$('#wishWords').focus();return}
 cleanMode(id);
 if(id==='film'){
   filmWish.disabled=false;filmWish.textContent=mailEnabled?'给长往留言':'写下心愿';
   checkpoint=null;
   mode(true);setFree(false);visit(0,false);tourButton.click();
   soundReady();shots=[];petAt=t;
   const host=island.locals.find(v=>v.job==='crackers');
   host.lit=host.launchAt=-100;
   setStreetLights(true);
   if(tour)tour.bridge=t;
   walk.pitch=-.145;
   direction.textContent='轻点画面暂停，可原地退出';direction.hidden=false;
   clearTimeout(showTimer);showTimer=setTimeout(()=>direction.hidden=true,2900)
 }else if(ritualActive())beginRitual()
}
$('#festival').onclick=e=>{const button=e.target.closest('[data-feature]');if(button)startActivity(button.dataset.feature)};
const mailbox='https://chris-lk-wishes-2027.pages.dev/wish';
const mailEnabled=!!mailbox&&location.origin==='https://chris-lk.github.io';
let sending=null;
$('#board').hidden=!mailEnabled;
$('#board').onclick=()=>startActivity('board');
filmWish.onclick=()=>{if(feature==='film'&&tour?.ceremony)startActivity(mailEnabled?'board':'lantern')};
$('#sendWish').onchange=refreshWish;
function refreshWish(){
 const share=mailEnabled&&$('#sendWish').checked;
 $('#signatureLine').hidden=!share;
 $('#wishWords').placeholder=share?'给长往写一句话（最多 32 字）':'愿新年，胜旧年';
 $('#wishForm button').textContent=share?'发送私信，去点灯':'写好，去点灯';
 $('#privacy').textContent=share?'这条留言会私发给长往，不会公开。':'心愿只在本机放飞，不会上传。'+(mailEnabled?'想给长往留言，请勾选下方留言板。':'');
 if(feature==='film')$('#wishForm button').textContent=share?'发送并放飞':'放飞心愿';
 $('#sendNote').hidden=true
}
studio.addEventListener('close',()=>{sending?.abort()});
$('#wishForm').onsubmit=async e=>{
 e.preventDefault();
 wishWords=$('#wishWords').value.trim().replace(/\s+/g,' ')||'愿新年，胜旧年';
 if(sending)return;
 const note=$('#sendNote'),send=$('#sendWish'),button=e.currentTarget.querySelector('button');
 const share=mailEnabled&&send.checked;
 if(share){
   note.hidden=false;
   if(!$('#wishWords').value.trim()){note.textContent='先写一句想留给长往的话吧。';return}
   sending=new AbortController();
   const timer=setTimeout(()=>sending?.abort(),15000);
   button.disabled=send.disabled=$('#signature').disabled=$('#wishWords').disabled=true;
   note.textContent='正在发送留言…';
   try{
     const res=await fetch(mailbox,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:wishWords,signature:$('#signature').value.trim()}),signal:sending.signal,credentials:'omit',referrerPolicy:'no-referrer'});
     if(res.status!==201){
       note.textContent=([400,422].includes(res.status)?'留言未通过，请换一句。':res.status===429?'发送太频繁，请稍后再试。':'暂时无法发送。')+'也可以取消勾选，只在本机放灯。';return
     }
   }catch{
     note.textContent='暂时无法确认送达。可取消勾选，只在本机放灯。';return
   }finally{
     clearTimeout(timer);sending=null;
     button.disabled=send.disabled=$('#signature').disabled=$('#wishWords').disabled=false
   }
 }
 if(!studio.open)return;
 $('#signature').value='';$('#wishWords').value='';
 if(feature==='film'&&tour?.ceremony){
   studio.close();tour.arrived=t-4;tour.wait=t+12;
   filmWish.disabled=true;filmWish.textContent=share?'留言已发送 · 继续巡游中':'心愿已写好 · 继续巡游中';
   tour.lampWords=share?'愿你的心意，随灯抵达':wishWords;
   wishWords='';return
 }
 cleanMode('lantern');beginRitual();
 if(share)cue.textContent='私信已送达 · 点亮心愿灯'
};
addEventListener('keydown',e=>{
 if(studio.open)return;
 if(e.key==='Escape'&&feature){e.preventDefault();e.stopImmediatePropagation();if(feature==='film')filmMenu();else leaveShow()}
 else if(feature&&!ritualActive()&&feature!=='photo'&&e.key!=='Tab'){e.stopImmediatePropagation()}
},true);
view.addEventListener('pointerdown',e=>{
 if(feature&&feature!=='photo'){e.stopImmediatePropagation();if(ritualActive())ritualDown(e);else filmMenu()}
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
// Keep the route intact while the bridge resident performs the opening sequence.
function bridgeFilm(){
 const age=t-tour.bridge,host=island.locals.find(v=>v.job==='crackers');
 if(age>=16){tour.bridge=null;tour.title='';walk.pitch=-.145;return false}
 tour.title=age<3?'瑞雪桥 · 小羊拜年':age<6.5?'爆竹迎春':'烟花照夜';
 if(age>=3&&!tour.cracked){tour.cracked=true;host.lit=t;host.lastPop=0}
 if(age>=6.5&&!tour.launched){
   tour.launched=true;host.launchAt=t;
   launchSky(w*.5,h*.43,2.02,host.rocket)
 }
 if(age>=10.2&&!tour.volley){
   tour.volley=true;
   for(let i=0;i<6;i++)rocket([.23,.74,.46,.68,.32,.55][i],.21+.078*(i%3),t+i*.29,i)
 }
 return true
}
function filmStop(v){
 tour.arrived=t;
 if(v.fair)showAt[v.fair]=t;
 if(v.stop===1)setStreetLights(true);
 if(v.stop===2)showAt[48]=t;
 if(v.stop===3)snowAt=t;
}
function overlayShow(){
 if(!feature||feature==='photo')return;
 const age=t-began,u=min(w,h);
 if(feature==='film'){
   if(!tour){leaveShow();return}
   if(age>2.9)direction.hidden=true;
   if(filmWish.hidden!==!tour.ceremony)filmWish.hidden=!tour.ceremony;
   const band=h*.058;
   c.fillStyle='#11080d';c.fillRect(0,0,w,band);c.fillRect(0,h-band,w,band);
   const v=tour.route[0],label=tour.title|| (tour.ceremony?'冰湖 · 放飞心愿灯':v.street?streetScenes[v.street]:v.fair?fairStops[v.fair]:stops[v.stop]?.title);
   if((tour.wait||tour.title)&&label){
     c.save();c.fillStyle='#ffdfaa';c.textAlign='center';c.font='16px STSong,serif';c.fillText('✦   '+label+'   ✦',w/2,h-band*.34);c.restore()
   }
   return
 }
}
