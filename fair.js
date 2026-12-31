// Stop numbers use the same 96 angular divisions as the walking circuit.
const fairStops={8:'汤圆铺',32:'金龙游春',64:'醒狮拜年',88:'春联铺'};
const fairLines={8:'一碗热汤圆，愿你常有团圆的好日子。',32:'龙灯绕街，愿你新岁一路顺风。',64:'醒狮来拜年，祝你开门见喜。',88:'把春天贴在门上，等好消息来敲门。',48:'一盏河灯，载着心愿慢慢去。'};
const discoveries=new Set(),showAt={};
function touchFair(key){
 discoveries.add(key);showAt[key]=t;
 if(discoveries.size===5&&!discoveries.has('done')){
   discoveries.add('done');wish('五福临门 · 送你一场金色烟花');
   for(let j=0;j<10;j++)sparks.push([sin(j*2.4)*264,-290+cos(j)*70,t+j*.36,156,'#ffcf53'])
 }else wish(fairLines[key]+'  '+(discoveries.has('done')?'✦':discoveries.size+'/5'))
}
function buildFair({T,world,group,orb,box,cyl,beam,part,coneGeo,batch,markers,point,shadow,resident,locals,step}){
 const red=0xb90810,gold=0xffae23,fur=0xffedd0,black=0x241222,wood=0x6a2316,jade=0x077165;
 const beats=[],light=0xffde70;
 function mark(parent,i,x,y,z,r){markers.push([parent,new T.Vector3(x,y,z),'fair'+i,r])}
 function sign(parent,text,x,y,z,w,h){
   const card=document.createElement('canvas');card.width=512;card.height=160;
   const pen=card.getContext('2d');pen.fillStyle='#7f0909';pen.fillRect(0,0,512,160);
   pen.strokeStyle='#efbd59';pen.lineWidth=6;pen.strokeRect(9,9,494,142);
   pen.fillStyle='#ffdf91';pen.textAlign='center';pen.textBaseline='middle';pen.font='bold 104px STKaiti,KaiTi,serif';
   pen.fillText(text,256,85,460);
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(card)}));
   mesh.position.set(x,y,z);parent.add(mesh)
 }
 function booth(id,base){
   const hot=id===8,g=group(base),awning=hot?red:jade;
   box(g,wood,0,.48,.5,3.1,.96,.7);box(g,gold,0,.95,.5,3.22,.08,.78);
   box(g,awning,0,.48,.86,3,.78,.045);
   for(const d of [-1,1]){
     cyl(g,wood,d*1.44,1.34,0,.066,2.68);
     orb(g,red,d*1.37,2.05,.67,.194,.24,.194,true);
     cyl(g,gold,d*1.37,1.8,.67,.072,.062,true);
     cyl(g,red,d*1.37,1.69,.67,.024,.2);
   }
   for(let j=-6;j<=6;j++){
     const c=j%2?awning:0xffcd73;
     box(g,c,j*.256,2.52,0,.26,.14,1.66).rotation.x=.18;
     box(g,c,j*.256,2.31,.78,.26,.24,.075);
   }
   box(g,fur,0,2.629,0,3.37,.098,1.68).rotation.x=.18;
   sign(base,fairStops[id],0,2.33,.89,1.68,.5);
   if(hot){
     sign(base,'团团圆圆',0,.5,.9,1.88,.55);
     for(let j=-2;j<=2;j++){
       const x=j*.52;
       cyl(g,0x256e88,x,1.06,.55,.202,.16);cyl(g,fur,x,1.145,.55,.215,.045);
       for(let k=0;k<4;k++)orb(g,fur,x+.094*sin(k*1.57),1.19,.55+.094*cos(k*1.57),.083)
     }
     for(let j=0;j<10;j++){
       const puff=orb(base,fur,0,0,.56,.07);
       puff.material=new T.MeshBasicMaterial({color:fur,transparent:true,depthWrite:false});
       beats.push(time=>{const f=(time*.57+j*.37)%1;puff.position.set((j%5-2)*.52+.07*sin(5*f+j),1.23+.61*f,.58);puff.material.opacity=.4*(1-f);puff.scale.setScalar(.04+.068*f)})
     }
   }else{
     for(let k=-5;k<=5;k++){
       cyl(g,k%2?red:gold,k*.224,1.082,.53,.083,.55).rotation.x=1.57;
       for(let d of [-1,1])cyl(g,gold,k*.224,1.082,.53+.19*d,.085,.04).rotation.x=1.57
     }
     sign(base,'岁岁平安',0,.5,.9,1.88,.55)
   }
   resident(id/16,0,14.51,'vendor');
   const vendor=locals[locals.length-1];vendor.root.scale.setScalar(1.18);vendor.shop=id;
   point(id/16,0,15.05,1.5,2.55);batch(g);mark(base,id,0,1.45,.74,1.63);
   beats.push(time=>{
     const arm=vendor.arms[1];
     arm.rotation.x=-1.86+.45*sin(time*2);arm.rotation.z=.55+.23*sin(time*2);
     if(time-showAt[id]<3)vendor.arms[0].rotation.z=-2.2+.37*sin(time*10)
   })
 }
 function mask(base,lion){
   const face=group(base),jaw=group(base,0,-.22,.26),color=lion?red:gold;
   orb(face,color,0,.08,0,.61,.53,.53);
   for(let k=0;k<18;k++){
     const a=k*PI/9;
     orb(face,lion?fur:red,.59*sin(a),.1+.48*cos(a),-.05,.162)
   }
   for(let d of [-1,1]){
     const x=d*.318;
     orb(face,black,x,.16,.437,.278,.267,.092);
     orb(face,fur,x,.16,.485,.23,.218,.085);
     orb(face,jade,x,.16,.55,.159,.157,.058);
     orb(face,black,x,.16,.59,.112,.118,.03);
     orb(face,0xffffff,x-.048,.21,.615,.04,.044,.024,true);
     for(let j=0;j<5;j++)orb(face,lion?fur:red,d*(.121+.114*j),.36+.073*sin(j*.94),.51,.095);
     if(lion)orb(face,gold,d*.58,.43,-.06,.19,.21,.097);
     else{
       beam(face,gold,[x,.42,0],[d*.51,.99,-.19],.056,true);
       beam(face,gold,[d*.43,.73,-.1],[d*.74,.87,-.11],.048,true);
       beam(face,light,[d*.24,-.13,.65],[d*.94,.08,.71],.022,true)
     }
     orb(face,black,d*.13,-.1,.761,.063,.045,.038);
     part(face,coneGeo,fur,d*.265,-.232,.7,.066,.168,.065).rotation.z=PI;
   }
   orb(face,lion?red:jade,0,-.112,.563,.39,.152,.222);
   orb(face,gold,0,.496,.38,.162);
   orb(face,jade,0,.495,.506,.094);
   orb(jaw,red,0,-.11,.261,.36,.098,.24);
   for(let j=-4;j<=4;j++)cyl(jaw,lion?fur:gold,j*.068,-.27,.31,.039,.31-.037*Math.abs(j));
   if(lion){
     for(let d of [-1,1]){
       for(let j=0;j<10;j++){
         orb(face,j%2?fur:0xffdeae,d*(.083+j*.059),.346+.092*sin(j*.44),.553,.058);
         orb(face,fur,d*(.053+j*.051),-.169+.029*sin(j*.67),.726-j*.014,.048)
       }
       for(let j=0;j<8;j++)orb(face,gold,d*.318+.227*sin(j*PI/4),.16+.226*cos(j*PI/4),.502,.023,true);
       orb(face,red,d*.575,.429,.026,.133,.149,.053)
     }
   }
   if(lion){
     for(const d of [-1,1]){
       const lid=group(base,d*.318,.16,.646);
       orb(lid,red,0,0,0,.255,.21,.031);
       orb(lid,fur,0,-.125,.012,.25,.082,.042);batch(lid);
       beats.push(time=>{lid.scale.y=Math.max(.001,1-Math.abs(time%4-1.5)*6);lid.visible=lid.scale.y>.005})
     }
   }
   batch(face);batch(jaw);return jaw
 }
 function dance(id,base){
   const lion=id===64,puppet=group(base),head=group(puppet),jaw=mask(head,lion);
   const count=lion?5:14,train=[];
   for(let j=0;j<count;j++){
     const segment=group(puppet),size=lion?.47:.31-j*.008;
     orb(segment,j%2?red:0xe53e12,0,0,0,size,size,size);
     cyl(segment,gold,0,0,0,size*1.02,.069,true).rotation.z=PI/2;
     if(!lion)part(segment,coneGeo,gold,0,size,0,.079,.22,.089,true);
     else for(let k=-2;k<=2;k++)orb(segment,fur,k*.16,-.24,.19,.119);
     if(lion)for(let n=0;n<9;n++){
       const a=n*PI/4;orb(segment,gold,.39*sin(a),.06+.13*cos(2*a),.36*cos(a),.043)
     }
     batch(segment);train.push(segment)
   }
   const legs=[];
   for(let j=0;j<4;j++){
     const leg=group(puppet);
     if(lion){cyl(leg,red,0,.325,0,.122,.52);orb(leg,fur,0,.18,0,.147,.107,.145);
     orb(leg,gold,0,.1,.072,.142,.098,.193)}
     if(!lion){
       beam(leg,wood,[.174,.38,.152],[.235,1.46,.04],.023);
       for(const d of [-1,1]){
         cyl(leg,black,d*.083,.172,0,.064,.196);
         orb(leg,wood,d*.083,.079,.043,.075,.075,.096)
       }
       orb(leg,red,0,.392,0,.183,.213,.145);
       orb(leg,gold,0,.511,0,.172,.045,.16);
       orb(leg,0xffc591,0,.69,0,.184,.181,.165);
       orb(leg,red,0,.805,0,.199,.104,.179);
       orb(leg,gold,0,.903,0,.044);
       for(const d of [-1,1]){
         orb(leg,black,d*.065,.67,.152,.018,.026,.018);
         orb(leg,red,d*.148,.45,.084,.065,.127,.074);
         orb(leg,0xffcd8b,d*.144,.54,.15,.055)
       }
     }
     batch(leg);legs.push(leg)
   }
   if(!lion)head.scale.setScalar(.76);
   shadow(base,0,0,4.16,1.6,.032);
   mark(head,id,0,0,0,1.04);mark(base,id,0,1.19,0,1.5);
   point(id/16,0,14.45,1.62,2.1);
   if(!lion){
     // Keep the stage show available while the lantern troupe follows the promenade.
     const parade=group(world),float=puppet.clone();parade.add(float);
     float.scale.setScalar(.68);
     mark(float,32,0,1.2,0,1.22);
     shadow(parade,0,18.58,3.22,1.26,.039);
     beats.push(time=>{
       const a=time*.09;
       parade.rotation.y=a;
       float.position.set(0,0,18.58);
       float.rotation.y=Math.PI;
       float.children.forEach((member,k)=>{
         member.position.copy(puppet.children[k].position);
         member.rotation.copy(puppet.children[k].rotation);
         if(k===0)member.rotation.y=-1.21+.25*sin(time*2);
         if(k>=15)member.rotation.y=-1.35
       })
     })
   }
   beats.push(time=>{
     const play=time-showAt[id]<3,speed=play?6:2.2,u=time*2.2;
     puppet.position.x=.17*sin(u*.73);
     head.rotation.y=.28*sin(u);head.rotation.z=.135*sin(u+.4);
     head.rotation.x=.1+.19*sin(time*speed);
     jaw.rotation.x=.24+.23*sin(time*speed*2);
     if(!lion){base.position.x=1.08*sin(time*.46);base.position.z=14.45+.91*sin(time*.72);base.rotation.y=.21*cos(time*.46)}
     if(lion){
       head.position.set(.29*sin(u),1.39+.17*cos(u)+.09*sin(time*speed),.52);
       train.forEach((s,j)=>s.position.set(.29*sin(u-j*.24),.86+.08*cos(u-j*.3),.24-j*.239))
     }else{
       head.position.set(-1.19+.18*cos(u),1.52+.29*sin(u),.19);
       train.forEach((s,j)=>s.position.set(-1.12+j*.211,1.54+.32*sin(u-j*.51),-.04+.15*cos(u-j*.51)))
     }
     legs.forEach((leg,j)=>{
       leg.position.set(lion?(j%2?.26:-.26):-1.12+j*.69,.056*Math.max(0,sin(u*2+j*PI)),lion?(j<2?.21:-.68):0)
     })
   })
 }
 for(const id of [8,32,64,88]){
   const base=group(world,0,0,0,id*step/16),spot=group(base,0,0,14.45);
   if(id===8||id===88)booth(id,spot);else dance(id,spot)
 }
 const lake=group(world,0,0,0,3*step);
 for(let j=0;j<10;j++){
   const float=group(lake);
   for(let k=0;k<8;k++){
     const petal=group(float,0,0,0,k*PI/4);
     orb(petal,k%2?0xff8051:0xff3249,0,.086,.137,.087,.068,.153,true).rotation.x=-.44
   }
   cyl(float,gold,0,.124,0,.1,.15,true);orb(float,0xfff2a9,0,.257,0,.046,.103,.046,true);
   batch(float);mark(float,48,0,.12,0,.31);
   beats.push(time=>{
     const d=j%2?1:-1,f=(time*.031+j*.317)%1;
     float.position.set(d*(.43+.83*sin(PI*f)+.09*cos(time*.9+j)),.043,17.61-6.63*f);
     float.rotation.y=time*.29+j;float.scale.setScalar(Math.min(1,f*10,(1-f)*10)*(time-showAt[48]<3?1.32:1))
   })
 }
 return time=>beats.forEach(fn=>fn(time))
}
