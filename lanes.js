'use strict';
const streetScenes={12:'奶奶包饺子',24:'现做糖葫芦',40:'一起堆雪人',56:'围炉年夜饭',72:'花灯铺',84:'先生写福'};
function buildLanes({T,group,orb,box,cyl,beam,coneGeo,part,batch,world,locals,resident,shadow,point,step,markers}){
 const wood=0x73291a,red=0xcb1811,ink=0x311b1b,ice=0xfff8e8,gold=0xffb23b,teal=0x195450;
 const stages=[];
 const signCache=new Map();
 function tablet(g,s,w,h,x,y,z,color='#70130d'){
   const key=s+color;
   if(!signCache.has(key)){
     const paper=document.createElement('canvas');paper.width=s.length*112+32;paper.height=144;
     const b=paper.getContext('2d');b.fillStyle=color;b.fillRect(0,0,paper.width,144);
     b.strokeStyle='#f9bb60';b.lineWidth=4;b.strokeRect(6,6,paper.width-12,132);
     b.fillStyle='#fff0b4';b.font='bold 100px KaiTi,serif';b.textAlign='center';b.textBaseline='middle';b.fillText(s,paper.width/2,77);
     signCache.set(key,new T.MeshBasicMaterial({map:new T.CanvasTexture(paper)}))
   }
   const m=new T.Mesh(new T.PlaneGeometry(w,h),signCache.get(key));m.position.set(x,y,z);g.add(m);return m
 }
 for(const [key,name] of Object.entries(streetScenes)){
   const id=+key,a=id/16;
   const base=group(world,0,0,0,a*step),stall=group(base,0,0,23.64,Math.PI),props=group(stall);
   const beats=[],cast=[];
   stages.push({stall,beats,cast});
   function player(x,z,height,yaw,line){
     resident(a,-x,23.64-z,'family');
     const v=locals[locals.length-1];v.root.parent.remove(v.root);stall.add(v.root);v.root.position.set(x,0,z);
     v.root.scale.setScalar(height);v.line=line;cast.push(v);
     beats.push(time=>{
       const speaking=Math.max(0,sin(time*1.82+x*4));
       const greet=Math.max(0,Math.min(1,(v.until-time)*3,(time+2.7-v.until)*3));
       v.root.rotation.y=yaw*(1-greet)+.052*sin(time*1.62+x*5);
       v.head.rotation.x+=.16*(1-greet)+.077*speaking;
       v.head.rotation.y+=.12*sin(time*1.26+x);
       v.arms[0].rotation.x=-.33;
       v.arms[0].rotation.z=-.25+greet*(-1.94+.23*sin(time*8));
       v.root.rotation.x=.046*speaking;
       v.arms[1].rotation.x=-1.18+.36*sin(time*3+x)
     });return v
   }
   if(id!==40){
     for(let d of [-1,1]){
       cyl(props,wood,d*1.52,1.25,-.43,.068,2.5);
       box(props,red,d*1.52,1.23,-.345,.15,1.64,.027);
       for(let j=0;j<5;j++)box(props,gold,d*1.52,.62+j*.305,-.328,.078,.078,.012,true).rotation.z=.785;
       orb(props,red,d*1.23,1.98,.04,.135,.196,.135,true);
       cyl(props,gold,d*1.23,1.748,.04,.045,.146,true)
     }
     for(let j=-10;j<=10;j++){
       const y=2.34+.14*(j/10)**4;
       cyl(props,0x2c3541,.167*j,y,0,.103,1.59).rotation.x=1.39;
       box(props,ice,.167*j,y+.092,0,.179,.079,1.62).rotation.x=.18
     }
     tablet(stall,name,1.53,.377,0,2.162,.674);
     point(a,0,23.26,1.23,2.4)
   }
   if(id===40){
     const kid=player(-.83,0,.71,.68,'一起给雪人围上围巾吧！'),friend=player(.84,-.1,.68,-.76,'接住这颗新年的雪球！');
     orb(props,ice,0,.345,.13,.369);orb(props,red,0,.6,.13,.264,.069,.267);
     const ball=group(stall),snowHead=group(stall);
     orb(ball,ice,0,0,0,.085);batch(ball);orb(snowHead,ice,0,0,0,.248);
     for(const d of [-1,1])orb(snowHead,ink,d*.093,0,.233,.027);
     part(snowHead,coneGeo,0xe66007,0,-.05,.28,.039,.128,.039).rotation.x=1.57;
     batch(snowHead);
     beats.push(time=>{
       const f=time%14,u=f%2/2,run=f>=8,s=Math.max(0,(f-8)/6);
       const weight=Math.min(1,s*8,(1-s)*8);
       for(const [j,child] of [kid,friend].entries()){
         const phase=2*Math.PI*(s-sin(2*Math.PI*s)/(2*Math.PI))+j*Math.PI;
         const x=(j?1:-1)*.83;
         child.root.position.x=run?-cos(phase)*.83:x;
         child.root.position.z=run?.82*sin(phase):0;
         const rest=j?-.76:.68;
         child.root.rotation.y=rest+weight*Math.atan2(sin(phase-rest),cos(phase-rest));
         child.legs.forEach((leg,n)=>leg.rotation.x=.49*weight*sin(phase*8+n*Math.PI));
         if(run)child.arms[1].rotation.x=.36*weight*sin(phase*8)-1.37*(1-weight)
       }
       ball.visible=f>=4&&f<8;ball.position.set(.56*cos(f*Math.PI/2),.77+.71*sin(u*Math.PI),.29);
       snowHead.position.set(f<4?-.58*Math.max(0,1-f*.72):0,.845+.26*Math.max(0,1-f*.72),.117);
       if(f<8)kid.arms[1].rotation.x=f<1.4?-2.23:-1.37;
       friend.arms[0].rotation.x=run?-1.28*(1-weight)-.36*weight*sin(16*Math.PI*(f-8)/6):f>4?-1.76-.66*cos(Math.PI*f):-1.28
     })
   }else if(id===56){
     cyl(props,wood,0,.374,.02,.283,.75);cyl(props,red,0,.741,.02,.79,.092);
     cyl(props,gold,0,.798,.02,.81,.036);
     for(let j=0;j<8;j++){
       const x=.51*sin(j*Math.PI/4),z=.51*cos(j*Math.PI/4);
       cyl(props,ice,x,.849,z,.164,.052);
       for(let q=-1;q<=1;q++)orb(props,[0xe1760a,0x388454,0xffedbb][j%3],x+q*.074,.912,z,.052,.05,.085)
     }
     cyl(props,ink,0,.931,.02,.25,.26);cyl(props,0xff9520,0,1.07,.02,.221,.025,true);
     for(const d of [-1,0,1]){
       const v=player(d*.91,d?-.04:-.91,d<0?.78:1,-d*1.24,'添一双筷子，一起吃年夜饭。');
       cyl(props,wood,d*.91,.23,d?-.04:-.91,.238,.46);
       v.root.position.y=.47-.38*v.root.scale.x;
       for(const leg of v.legs)leg.rotation.x=-1.26;
       const cup=group(v.arms[d<0?1:0],0,-.485,.03);cyl(cup,ice,0,0,0,.064,.128);batch(cup);
       beats.push(time=>{const sip=Math.max(0,cos(time*1.28+d*2.09))**2;
         const arm=v.arms[d<0?1:0];arm.rotation.x=-1.32-.99*sip;
         cup.rotation.x=-arm.rotation.x-.41*sip;
         v.head.rotation.y=.21*sin(time*1.28+d);
         v.root.rotation.x=.049-.11*sip})
     }
   }else{
     const v=player(0,id===84?.07:-.1,1.033,0,({12:'刚包的饺子，趁热吃。',24:'刚刚熬好的糖，尝一颗吧！',72:'挑一盏花灯，把春天带回去。',84:'送你一个福，带回去贴在门上。'})[id]);
     box(props,wood,0,.394,.568,2.52,.786,.65);box(props,0xcc8742,0,.807,.568,2.64,.078,.707);
     if(id===12){
       const dough=group(stall,0,.948,.464);orb(dough,ice,0,0,0,.136,.066,.089);batch(dough);
       for(let j=0;j<10;j++){
         const x=j%2?.74:-.74,z=.337+.108*Math.floor(j/2);
         orb(props,ice,x,.916,z,.118,.067,.047);
         for(let m=-2;m<=2;m++)orb(props,ice,x+m*.038,.97-m*m*.01,z,.023)
       }
       beats.push(time=>{
         const f=.5+.5*cos(time*3);
         dough.scale.set(1-f*.25,1+f*.61,1);
         for(let d of [-1,1]){const arm=v.arms[d>0?1:0];arm.rotation.order='YXZ';arm.rotation.set(-1.61-.09*f,-d*(.39+.21*f),0);arm.scale.y=1.47+.08*f;v.head.rotation.x+=.1*f}
       })
     }
     if(id===24){
       const stick=group(v.arms[1],0,-.45,.02);
       cyl(stick,wood,0,-.24,0,.012,.58);
       for(let j=0;j<4;j++)orb(stick,red,0,-.174-j*.112,0,.065);batch(stick);
       cyl(props,ink,.42,.926,.56,.243,.162);cyl(props,gold,.42,1.01,.56,.227,.022,true);
       for(let j=0;j<4;j++){
         cyl(props,wood,-.91+.123*j,1.083,.5,.012,.532);
         for(let k=0;k<3;k++)orb(props,red,-.91+.123*j,1.146+.122*k,.5,.066)
       }
       beats.push(time=>{const dip=.5+.5*cos(time*1.63);v.arms[1].rotation.x=-2.47+.99*dip;v.arms[1].rotation.z=.12;stick.rotation.x=.96-.87*dip;stick.rotation.y=time*2;v.head.rotation.x+=dip*.12})
     }
     if(id===84){
       v.root.scale.setScalar(1.08);
       for(const d of [-1,1]){
         const words=d<0?'瑞雪迎春到':'红梅送福来';
         for(let j=0;j<5;j++)tablet(stall,words[j],.21,.21,d*1.04,1.808-.21*j,.41)
       }
       const paper=document.createElement('canvas');paper.width=paper.height=256;
       const g=paper.getContext('2d'),map=new T.CanvasTexture(paper);
       const plaque=new T.Mesh(new T.PlaneGeometry(.568,.568),new T.MeshBasicMaterial({map}));
       plaque.position.set(0,.91,.997);plaque.rotation.x=-.45;stall.add(plaque);
       const paths=[[[44,27],[65,43]],[[25,77],[82,70],[56,113],[15,158]],[[57,111],[53,228]],[[66,123],[88,152]],[[106,36],[222,31]],[[122,64],[125,105]],[[122,64],[208,60],[205,106]],[[125,105],[207,103]],[[105,134],[108,226]],[[105,134],[221,130],[217,223]],[[162,133],[161,219]],[[111,177],[217,174]],[[110,220],[217,220]]];
       const brush=group(stall);cyl(brush,wood,0,.201,0,.017,.385);orb(brush,ink,0,.029,0,.021,.041,.021);batch(brush);
       brush.rotation.z=-.58;brush.rotation.x=-.96;
       cyl(props,ink,.78,.896,.58,.162,.097);
       let lastFrame=-1;
       beats.push(time=>{
         const f=time%6,frame=Math.floor(f*24);
         if(frame===lastFrame)return;
         lastFrame=frame;
         g.fillStyle='#ba0d08';g.fillRect(0,0,256,256);
         g.strokeStyle='#ffcd6b';g.lineWidth=4;g.strokeRect(7,7,242,242);
         g.lineCap=g.lineJoin='round';g.lineWidth=15;g.strokeStyle='#33151b';
         let x=0,y=0;
         paths.forEach((path,n)=>{
           const progress=Math.min(1,Math.max(0,f*3.25-n))*(path.length-1);
           if(!progress)return;
           g.beginPath();g.moveTo(...path[0]);
           for(let j=0;j<progress;j++){
             const t=Math.min(1,progress-j);
             x=path[j][0]*(1-t)+path[j+1][0]*t;y=path[j][1]*(1-t)+path[j+1][1]*t;g.lineTo(x,y)
           }
           g.stroke()
         });
         map.needsUpdate=true;
         const p=(128-y)*.0022;
         brush.position.set((x-128)*.0022,.91+p*.9,1.01-p*.435);
         if(f>4)brush.position.lerp(new T.Vector3(.74,.938,.56),Math.min(1,(f-4)*2));
         const arm=v.arms[1];
         const grip=brush.localToWorld(new T.Vector3(0,.31,0));
         const target=v.root.worldToLocal(grip).sub(arm.position);
         arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),target.clone().normalize());
         arm.scale.y=Math.min(1.85,target.length()/.368);
         v.head.rotation.y=brush.position.x*.52;
         v.head.rotation.x=.28-p*.32
       })
     }
     if(id===72){
       for(let j of [-2,-1,1,2]){
         const y=1.023+.082*(j%2);
         orb(props,j%2?red:0xffaf2f,j*.411,y,.551,.164,.192,.161,true);
         for(let d of [-1,1])cyl(props,gold,j*.411,y+d*.175,.55,.104,.042,true)
       }
       const cat=group(stall,.94,0,.989);
       orb(cat,0xf39437,0,.184,0,.332,.156,.17);orb(cat,0xffad57,-.208,.305,0,.161);
       for(let d of [-1,1]){
         part(cat,coneGeo,0xe48639,-.211+.101*d,.466,0,.072,.138,.063);
         orb(cat,ink,-.207+d*.058,.319,.148,.033,.009,.011)
       }
       orb(cat,ice,-.212,.27,.147,.066,.037,.018);batch(cat);
       beats.push(time=>cat.scale.y=1+.035*sin(time*2.6))
     }
   }
   if(id===12||id===56){
     for(let j=0;j<5;j++){
       const puff=orb(stall,ice,0,0,0,.076);
       puff.material=new T.MeshBasicMaterial({color:ice,transparent:true,depthWrite:false});
       beats.push(time=>{
         const f=(time*.52+.21*j)%1;
         puff.position.set((id===12?.71:0)+.107*sin(time+j),1+.57*f,id===12?.55:.05);
         puff.scale.setScalar(.047+.069*f);puff.material.opacity=.39*(1-f)
       })
     }
   }
   batch(props);shadow(stall,0,.27,3.69,1.84,.046)
 }
 return (time,camera)=>{
   for(const {stall,beats,cast} of stages){
     const e=stall.matrixWorld.elements;
     stall.visible=camera.userData.map||e[12]===0&&e[14]===0||Math.hypot(camera.position.x-e[12],camera.position.z-e[14])<15;
     if(stall.visible){
       for(const tick of beats)tick(time);
       for(const v of cast)if(time<v.until){
         const k=Math.min(1,(v.until-time)*3,(time+2.7-v.until)*3);
         v.arms[0].rotation.set(-.22,0,-.3-k*(1.84+.23*sin(time*8)))
       }
     }
   }
 }
}

function landscape({T,world,group,orb,beam,box,cyl,batch,step,pool,point,actors}){
 const snow=0xfff3e8,wood=0x63251b,gold=0xffbf57;
 const scenery=group(world),petals=[],wakes=[];
 const sheets=new Map();
 function print(text,x,y,z,w,h,angle,vertical=false){
   const key=text+vertical;
   if(!sheets.has(key)){
     const pad=document.createElement('canvas');pad.width=vertical?80:96*text.length+20;pad.height=vertical?text.length*83:116;
     const g=pad.getContext('2d');
     g.fillStyle=vertical?'#b3180a':'#651e10';g.fillRect(0,0,pad.width,pad.height);
     g.strokeStyle='#eda952';g.lineWidth=4;g.strokeRect(5,5,pad.width-10,pad.height-10);
     g.fillStyle='#ffe4a1';g.font='bold '+(vertical?60:86)+'px KaiTi,serif';g.textAlign='center';g.textBaseline='middle';
     if(vertical)[...text].forEach((c,i)=>g.fillText(c,40,42+83*i));else g.fillText(text,pad.width/2,60);
     sheets.set(key,new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),side:T.FrontSide}))
   }
   const m=new T.Mesh(new T.PlaneGeometry(w,h),sheets.get(key));m.position.set(x,y,z);m.rotation.y=angle;world.add(m);return m
 }
 for(const [id,{title,a}] of stops.entries()){
   const angle=a*step,road=group(scenery,0,0,0,angle),z=id?17.55:8.36;
   const at=(x,r)=>[x*cos(angle)+r*sin(angle),-x*sin(angle)+r*cos(angle)];
   const [x,r]=at(-1.34,z);
   cyl(road,wood,-1.34,.53,z,.045,1.06);box(road,snow,-1.34,1.045,z,.842,.049,.082);
   for(const d of [-1,1])print(title,x+d*.088*sin(angle),.879,r+d*.088*cos(angle),.817,.289,angle+(d<0?Math.PI:0));
   point(a,-1.34,z,.12,1.08);
   for(let j=0;j<44;j++){
     const zz=j*.297+5.46,xx=(j%2?-.111:.111)+.25*sin(zz)+.409;
     if(id!==2||zz<10)orb(road,0x92a5be,xx,.007,zz,.046,.008,.09).rotation.y=j%2?.16:-.16
   }
   for(let k of [-1,1])for(let q of [7.6,10.65]){
     const yaw=angle-k*1.42;
     for(const d of [-1,1]){
       const x0=3.05*k+.906*sin(-k*1.42)+d*.675*cos(-k*1.42);
       const r0=q+.906*cos(-k*1.42)-d*.675*sin(-k*1.42);
       const [px,pz]=at(x0,r0);
       print(d>0?'春到千家暖':'花开万户新',px,.971,pz,.17,1.268,yaw,true)
     }
     const [px,pz]=at(k*3.05+.959*sin(-k*1.42),q+.959*cos(-k*1.42));
     print('福',px,1.011,pz,.417,.417,yaw,true);
     const [hx,hz]=at(k*1.57,q);pool(world,hx,hz,2.44)
   }
 }
 const grove=group(scenery,0,0,0,5*step);
 for(let d of [-1,1]){
   box(grove,0x8e8391,2.21*d,.441,16.48,1.28,.146,.483);
   for(let k of [-1,1])cyl(grove,0x595461,d*2.21+k*.421,.2,16.48,.08,.416);
   box(grove,snow,d*2.21,.521,16.48,1.26,.046,.462)
 }
 for(let n=0;n<48;n++){
   const petal=orb(world,n%2?0xff8093:0xffb2a7,0,0,0,.055,.014,.032);
   petal.material=new T.MeshBasicMaterial({color:petal.userData.paint});
   petals.push(petal)
 }
 const mistMap=document.createElement('canvas');mistMap.width=mistMap.height=96;
 const ctx=mistMap.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'white');fade.addColorStop(1,'#ffffff00');ctx.fillStyle=fade;ctx.fillRect(0,0,96,96);
 const fogTexture=new T.CanvasTexture(mistMap);
 for(let j=0;j<9;j++){
   const mist=new T.Sprite(new T.SpriteMaterial({map:fogTexture,color:0xffecde,opacity:.16,depthWrite:false}));
   mist.scale.set(5.8,.63,1);mist.position.set(0,.17,-12.77-j*.53);world.add(mist);wakes.push(mist)
 }
 for(let k of [-1,1])for(let j=0;j<13;j++)box(scenery,0xffbd65,k*1.44+.04*sin(j),.028,-14.1-j*.072,.08+.124*cos(j)**2,.006,.033,true);
 batch(scenery);
 return (time,camera)=>{
   wakes.forEach((m,i)=>{m.visible=camera.position.z<-5||camera.userData.map;m.position.x=3.4*sin(time*.19+i*2.41)});
   const near=camera.position.x<-4&&camera.position.z>0;
   petals.forEach((p,j)=>{
     p.visible=near;if(!near)return;
     const a=5*step,r=11.3+(j*.381%1)*6,x=sin(time+j)*.55+2.1*cos(j*2.4);
     p.position.set(x*cos(a)+r*sin(a),3.06-((time*.52+j*1.38)%3.03),-x*sin(a)+r*cos(a));p.rotation.set(time+j,time*.61,j+.51*sin(time))
   })
 }
}
