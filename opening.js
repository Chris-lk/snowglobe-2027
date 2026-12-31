'use strict';
// The title layer and the playable scene share a single moving globe.
const opening=(()=>{
 const card=document.querySelector('#opening'),canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d');
 const skip=card.querySelector('#skip'),text=card.querySelector('[role=status]');
 const lines=[
   ['岁末寄友','愿新年，胜旧年',0],
   ['万家灯火','且把今夜的烟花，开作明年的序章',2.7],
   ['新年快乐','愿往后的寻常，也有今夜的光',6.3]
 ];
 const titles=new Image();
 const {min,max,sin,cos}=Math;
 const ease=v=>{v=min(1,max(v,0));return v*v*(3-2*v)};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,previous=0,elapsed=0,active=true,scene=-1,drawGlobe=null,loaded=false,waiting=false,leaving=0;
 function star(p,x,y,r){
   p.beginPath();p.moveTo(x,y-r);
   p.quadraticCurveTo(x,y,x+r*.7,y);p.quadraticCurveTo(x,y,x,y+r);
   p.quadraticCurveTo(x,y,x-r*.7,y);p.quadraticCurveTo(x,y,x,y-r);p.fill()
 }
 function paint(time,progress=0){
   const p=ctx,w=innerWidth,h=innerHeight,wide=w>=1.1*h;
   const d=min(2,devicePixelRatio,1620/max(w,h));
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
   }
   const focus=1-ease(progress),alpha=1-ease(progress*2.45);
   const j=time<lines[1][2]?0:time<lines[2][2]?1:2,t=time-lines[j][2];
   const veil=drawGlobe?1-ease((time-8.7)/1.35):1;
   if(drawGlobe&&veil<1)drawGlobe(time,-.03+.027*focus*sin(time*.59),focus);
   p.setTransform(d,0,0,d,0,0);p.clearRect(0,0,w,h);
   if(veil>0)newYearSky(p,w,h,time,veil);
   if(!wide){
     let shade=p.createLinearGradient(0,h*.697,0,h);
     shade.addColorStop(0,'#28010200');shade.addColorStop(.48,'#3d0305bd');shade.addColorStop(1,'#290103fa');
     p.globalAlpha=(1-veil)*(1-ease(progress*1.5));p.fillStyle=shade;p.fillRect(0,h*.697,w,h*.303)
   }

   if(alpha===0)return;
   const unit=wide?min(w*.51/900,h/1190):min(w/900,h/1510);
   const x=w*(wide?.28:.5),y=h*(wide?.394:.258);
   const opacity=alpha*(j===2?1:ease((lines[j+1][2]-time)/.32));
   p.save();p.translate(x,y);p.scale(unit,unit);
   const a=w/unit,b=h/unit;
   p.fillStyle='#ffde86';
   for(let i=0;i<124;i++){
     let xx=((i*.61803399)%1-(wide?.28:.5))*a+9*sin(i+time*.44);
     let yy=(((i*.13793-time*.012)%1+1)%1)*b-y/unit;
     p.globalAlpha=alpha*(.47+.31*sin(2*i+time*1.52));
     if(Math.abs(xx)<357&&Math.abs(yy)<b*.166)p.globalAlpha*=.25;
     if(!wide&&yy>b*.16)continue;
     if(i%9===0)star(p,xx,yy,5+3*sin(time*2.7+i));
     else{p.beginPath();p.arc(xx,yy,.88+(i%5)*.36,0,7);p.fill()}
   }
   const yearY=-b*(wide?.19:.119);
   p.globalAlpha=alpha;p.textAlign='center';p.textBaseline='middle';
   p.font='109px Georgia,"Times New Roman",serif';
   const fill=p.createLinearGradient(0,yearY-44,0,yearY+42);
   fill.addColorStop(0,'#ffd26b');fill.addColorStop(.42,'#fff4bf');fill.addColorStop(1,'#efa33b');
   p.fillStyle=fill;p.shadowColor='#500900';p.shadowBlur=6*d;
   for(let i=0;i<3;i++)p.fillText('202'[i],(i-1.5)*65,yearY);
   const swap=ease((time-3.65)/1.55);
   p.globalAlpha=alpha*(1-swap);p.fillText('6',97.5,yearY-35*swap);
   p.globalAlpha=alpha*swap;p.fillText('7',97.5,yearY+35*(1-swap));p.globalAlpha=alpha;
   p.shadowBlur=0;
   for(let k of [-1,1]){
     const side=k*163;
     let line=p.createLinearGradient(side,0,side+k*119,0);
     line.addColorStop(0,'#ffcf6c');line.addColorStop(1,'#ffcf6c00');
     p.fillStyle=line;p.fillRect(side,yearY-1,119*k,2);
     p.fillStyle='#ffe49c';star(p,side,yearY,13)
   }
   for(let i=0;i<4;i++){
     const f=ease((t+.2-i*.083)/.43),cx=(i-1.5)*166,cy=23*(1-f);
     p.globalAlpha=opacity*f;p.shadowColor='#590701';p.shadowBlur=10*d;p.shadowOffsetY=3*unit*d;
     if(titles.naturalWidth)p.drawImage(titles,i*titles.naturalWidth/4,j*titles.naturalHeight/3,titles.naturalWidth/4,titles.naturalHeight/3,cx-83,cy-88.4,166,176.8);
     else{p.font='bold 146px STKaiti,KaiTi,serif';p.fillStyle='#ffde88';p.fillText(lines[j][0][i],cx,cy)}
   }
   p.shadowOffsetY=0;p.shadowBlur=4*d;
   p.globalAlpha=opacity*ease((t-.31)/.39);p.fillStyle='#fff0c5';
   p.font=(j===0?51:43)+'px STSong,"Songti SC",SimSun,serif';
   p.fillText(lines[j][1],0,b*(wide?.16:.108),785);
   p.restore();
   if(scene!==j){scene=j;text.textContent=(j===0?'2026，':'2027，')+lines[j].slice(0,2).join('，')}
 }
 function render(ms){
   if(!active||document.body.classList.contains('lite'))return;
   // The introduction runs independently of the town.
   if(previous&&!document.hidden)elapsed+=min(.5,max(0,ms-previous)*.001);
   previous=ms;

   const time=reduced.matches?10.1:elapsed;
   if(time>=10.05&&!loaded){waitOnCard();return}
   skip.hidden=time>=10.05;
   if(time>=10.05&&loaded&&!leaving){if(reduced.matches){finish();return}leaving=ms}
   const progress=leaving?min(1,max(0,(ms-leaving)/1100)):0;
   if(progress>=1){finish();return}
   paint(time,progress);
   document.getElementById('dawn')?.remove();
   if(!reduced.matches)frame=requestAnimationFrame(render)
 }
 function show(){
   skip.hidden=false;skip.textContent='跳过动画 ›';waiting=false;active=true;previous=elapsed=0;scene=-1;leaving=0;card.hidden=false;
   document.body.classList.add('opening');cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
 }
 function waitOnCard(){
   waiting=true;skip.hidden=true;cancelAnimationFrame(frame);
   if(!window.showCard27){
     window.pendingCard27=waitOnCard;
     document.getElementById('loadTown').hidden=false;return
   }
   window.pendingCard27=null;
   document.getElementById('dawn')?.remove();
   card.hidden=true;
   if(window.townFailure){showCard27(window.townFailure);return}
   showCard27('',true)
 }
 function unlock(renderer){
   loaded=true;drawGlobe=renderer;
   if(waiting){
     document.getElementById('card27').hidden=true;
     document.body.classList.remove('pending27');waiting=false;finish()
   }
   else if(active&&reduced.matches)render(performance.now())
 }
 function finish(){
   active=false;cancelAnimationFrame(frame);card.hidden=true;
   canvas.width=canvas.height=1;newYearSky.release();document.body.classList.remove('opening');
   document.dispatchEvent(new Event('open-globe'))
 }
 skip.onclick=()=>loaded?finish():waitOnCard();
 addEventListener('resize',()=>{if(active&&reduced.matches)render(performance.now())});
 titles.onload=()=>{if(active&&reduced.matches)render(performance.now())};
 show();
 return {art:titles,paint,show,unlock,finish,get active(){return active}}
})();
