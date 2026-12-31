'use strict';
// The same bearings drive the road layout, characters and camera destinations.
const stops=[
 {title:'瑞雪桥',name:'小羊',a:0,z:3.95,lines:[
   '桥上落了新雪，等你来踩第一行脚印。','新年好！这座桥上，数你来得最早。',
   '祝你一路有风景，从不忙着赶路。','这一年，愿你常有绕远看花的兴致。',
   '今晚不必数羊，祝你一夜好梦。','愿你走过的桥，都通往想去的地方。',
   '过了桥就是新年，慢慢走，来得及。','愿你四季轻快，像风跑过山坡。',
   '把一串铃声送你，愿你常有笑声。','愿下次过桥，恰好遇见老朋友。'
 ]},
 {title:'灯市',name:'糖葫芦小哥',a:1,z:14.4,lines:[
   '新年第一串，挑颗最甜的给你。','山楂裹上糖，愿旧事也有回甘。',
   '愿你来年有闲，逛到长街收灯。','热栗子刚出锅，愿你冬日常暖。',
   '给你多蘸一层糖，留给寻常的日子。','祝你每次回乡，都吃得到儿时的味道。',
   '新岁开张，愿你手头宽裕，心里有闲。','愿你每次赴约，都能从容地走过长街。',
   '这条街年年都在，盼你常来。','愿你与三五知己，吃遍人间好滋味。'
 ]},
 {title:'冰湖',name:'小雪人',a:3,z:14.4,lines:[
   '送你一湖月色，祝你今夜好梦。','冬天很长，愿你有暖和的手套。',
   '愿你偶尔也能像小时候，盼一场大雪。','冰下的水还在赶路，春天就快到了。',
   '愿新年第一缕晴光，落在你的窗台。','把围巾分你一半，春天再还我。',
   '祝你岁岁有晴天，也留一天给雪。','愿你忙里有闲，去湖边坐一个下午。',
   '新年好，愿你心里总有一片开阔。','等湖面开了，我们再来看候鸟。'
 ]},
 {title:'梅林',name:'提灯姑娘',a:5,z:14.4,lines:[
   '梅开第一枝，捎来一句新年好。','愿你等的那封信，比春天先到。',
   '送你一点梅香，夹在新年的第一页。','愿你心里那件事，如花有期。',
   '提灯走过这一程，祝你往后路宽。','来年花开时，愿老朋友都在。',
   '愿你赶得上花期，也赶得上归期。','今夜风轻，愿你睡醒，窗前花又多几朵。',
   '愿你有一扇窗，装得下四季的花。','山中春来早，愿你年年有新的欢喜。'
 ]}
];
const promenadeRadius=19.25;
function buildOutskirts({T,scene,group,box,cyl,orb,part,beam,plush,coneGeo,batch,house,markers,rnd,shadow,snowBase,pine,pool,halo}){
 const world=group(scene),ground=group(world),actors=[],walls=[],bulbs=[];
 const festive=new T.MeshBasicMaterial({color:0xffffff});
 const fill=new T.PointLight(0xffbd83,.8,5.25);world.add(fill);
 const ice=0xe5f7ff,red=0xcc1309,wood=0x621e11,gold=0xffb52f,black=0x281723,green=0x134340;
 const point=(i,x,z,r,high)=>{const a=i*step;walls.push([cos(a)*x+sin(a)*z,-sin(a)*x+cos(a)*z,r,0,high])};
 function lamp(g,x,y,z,k=1){
   const l=group(g,x,y,z);l.scale.setScalar(k);
   const bulb=orb(l,0xff3016,0,0,0,.231,.272,.231,true);
   bulb.material=festive;if(g.parent===ground)bulbs.push(l);
   if(g.parent===ground){
     orb(l,0xff971b,0,0,0,.235,.188,.235,true);
     orb(l,0xffce52,0,0,0,.237,.059,.237,true)
   }
   for(let j of [-1,1])cyl(l,gold,0,j*.243,0,.127,.044,true);
   cyl(l,red,0,-.358,0,.037,.208);orb(l,gold,0,-.295,0,.051);
   return l
 }
 function fir(g,x,z,k){
   const p=group(g,x,0,z);p.scale.setScalar(k);
   cyl(p,wood,0,.5,0,.112,1);
   for(let j=0;j<3;j++){
     const r=.81-.172*j;
     part(p,coneGeo,green,0,1+j*.54,0,r,1.35,r);
     part(p,coneGeo,ice,0,1.15+j*.54,0,r*.92,1.27,r*.92)
   }
 }
 cyl(ground,0xc3dbec,0,-.42,0,53,.76);
 // Snow roads run through the three districts and meet on the outer promenade.
 for(let j=0;j<144;j++){
   const a=tauOf(j,144),r=promenadeRadius,slab=group(ground,0,0,0,a);
   box(slab,j%2?0x889eb6:0x95a9be,0,-.02,r,.91,.035,2.04);
   for(const k of [-1,1])box(slab,0xffba51,0,.004,r+k*.94,.856,.018,.054,true);
   if(j%4===2&&j!==18&&j!==126){
     cyl(slab,wood,0,.77,r+1.26,.055,1.58);
     cyl(slab,gold,0,1.49,r+1.26,.114,.09,true);
     lamp(slab,0,1.87,r+1.26,1.12);
     orb(slab,ice,0,2.17,r+1.26,.204,.063,.197);
     point(a/step,0,r+1.26,.18,2.32)
   }
 }
 function tauOf(i,n){return i*2*Math.PI/n}
 for(let j=0;j<72;j++){
   const a=tauOf(j,72),r=32+rnd()*7,y=5+rnd()*10;
   part(ground,coneGeo,0x334c68,r*sin(a),y*.48,r*cos(a),5,y,5);
   part(ground,coneGeo,0xbfd5e6,r*sin(a),y*.87,r*cos(a),1.48,y*.28,1.48);
   let d=27+rnd()*3;fir(ground,d*sin(a),d*cos(a),1+rnd())
 }
 for(let j=0;j<6;j++){
   const road=group(ground,0,0,0,j*step);
   for(let i=0;i<38;i++){
     const z=5.36+i*.356;
     box(road,0xa7bacf,0,-.036,z,1.82,.035,.329);
     if(!j&&i>9)for(const d of [-1,1])box(road,0xffba51,d*.87,.005,z,.05,.01,.36,true);
     if(i%6===0)for(let k of [-1,1]){
       const x=k*1.44;point(j,x,z,.24,2.66);
       cyl(road,wood,x,1,z,.054,2);cyl(road,gold,x,1.94,z,.112,.089);
       lamp(road,x,2.24,z,.89);orb(road,ice,x,2.51,z,.172,.056,.166)
     }
   }
   for(let k of [-1,1]){
     for(let h of [7.6,10.65]){
       house(road,3.05*k,h,1.24,1.87,-k*1.42,false,false);
       point(j,k*3.05,h,1.19,2.56)
     }
     for(let h of [6.5,9.1,12.6,15.6,21]){
       const x=(h*.46-.42)*k;fir(road,x,h,.7+rnd()*.83);point(j,x,h,.53,2.24)
     }
     if(j%2===0)for(let h of [13.7,15.95,21.4]){
       house(road,4.9*k,h,1.39,1.94,-k*.86,false,false);point(j,4.9*k,h,1.37,2.8)
     }
   }
 }
 const market=group(ground,0,0,0,step);
 for(let k of [-1,1]){
   for(let z of [13.99,16.24]){
     const booth=group(market,2.66*k,0,z,-k*1.23);
     box(booth,red,0,.434,0,1.83,.88,.84);box(booth,gold,0,.894,0,1.93,.06,.95);
     for(let i of [-1,1])cyl(booth,wood,i*.89,1.36,-.2,.053,2.54);
     for(let i=-4;i<=4;i++){
       const x=i*.227;
       box(booth,i%2?red:0xffce76,x,2.37,0,.229,.13,1.3).rotation.x=.18;
       box(booth,i%2?red:0xffce76,x,2.135,.62,.23,.284,.1);
       cyl(booth,wood,x,1.19,.22,.012,.6);
       for(let b=0;b<3;b++)orb(booth,z>15?0xff9613:0xe62108,x,1.14+b*.148,.22,.083)
     }
     point(1,2.66*k,z,.93,2.5)
   }
 }
 for(let z of [11.9,14,16.3]){
   for(let i=-5;i<=5;i++){
     const y=2.9+.021*i*i;
     lamp(market,i*.61,y,z,.92);
     if(i<5)beam(market,gold,[i*.61,y+.24,z],[(i+1)*.61,3.14+.021*(i+1)**2,z],.014)
   }
   for(let k of [-1,1])cyl(market,wood,3.1*k,1.85,z,.051,3.7)
 }
 const lake=group(ground,0,0,0,3*step);
 const water=cyl(lake,0x569abc,0,-.02,14.2,1,.063);water.scale.set(5.95,.063,3.59);
 for(let i=0;i<96;i++){
   let a=i*2.4,r=Math.sqrt(rnd());
   box(lake,i%4?0xb9e8ff:0xffcb77,5.4*r*sin(a),.018,14.2+3.48*r*cos(a),.11+.5*rnd(),.008,.021,true)
 }
 for(let d of [-1,1]){
   house(lake,d*4.66,14.2,1.49,2.05,-.54*d,true,false);
   point(3,4.66*d,14.2,1.21,3.13);
   for(let j=0;j<8;j++){
     let x=d*(1.84+rnd()*2.48),z=12.4+rnd()*3.69;
     cyl(lake,gold,x,.109,z,.124,.22,true);orb(lake,red,x,.05,z,.221,.058,.221)
   }
 }
 const orchard=group(ground,0,0,0,5*step);
 for(let k of [-1,1])for(let j=0;j<6;j++){
   const x=k*((j===2?2.89:2.07)+(j%2)*1.86),z=11.67+j*1.13;
   const tree=group(orchard,x,0,z);point(5,x,z,.28,2.52);
   cyl(tree,wood,0,.85,0,.133,1.72);
   for(let n=0;n<8;n++){
     let u=(j===2?.61:.96)*sin(n*2.4),v=.94*cos(n*2.4),y=1.68+rnd()*1.31;
     beam(tree,wood,[0,1,0],[u,y,v],.048);
     for(let l=0;l<8;l++)orb(tree,l%3===0?0xffb1a7:0xd62944,u+rnd()*.68-.34,y+rnd()*.49,v+rnd()*.56-.28,.145);
     orb(tree,ice,u,y+.46,v,.356,.093,.31);
     if(n%4===1){cyl(tree,gold,u,y-.23,v,.013,.49);lamp(tree,u,y-.59,v,.62)}
   }
 }
 // Recenter the actual street geometry on a snowy pedestal before batching the full map.
 const miniatures=[market,lake,orchard].map((street,i)=>{
   const model=group(scene),fixed=group(model),set=street.clone();
   fixed.add(snowBase.clone());fixed.add(set);
   const size=[1.03,.708,.823][i];
   set.rotation.set(0,0,0);set.scale.set(size,i===1?.93:1.05,size);
   set.position.z=-14.4*size-(i===1?0:.56);
   for(const d of [-1,1]){
     if(i===0){
       house(fixed,d*1.72,-2.48,1.3,2.35,-d*.14,false,false);
       pine(fixed,d*3.68,-1.36,1.26);
       for(let j=0;j<7;j++)box(fixed,0x8f8790,d*.58,.028,j*.86-2.1,1.13,.05,.79)
     }else if(i===1){
       pine(fixed,d*2.36,-2.76,1.44);pine(fixed,d*3.21,2.12,.87);
       pine(fixed,d*1.44,-3.53,1.15);
       for(let j=0;j<7;j++){
         const x=d*(1.39+rnd()*1.22),z=-.64+rnd()*2.72;
         box(fixed,0xeafcff,x,.036,z,.23+rnd()*.29,.01,.025,true)
       }
     }else{
       pine(fixed,d*1.98,-3.35,1.31);
       for(let j=0;j<7;j++)orb(fixed,0x9ba5ae,d*.47,.022,j*.84-2,.52,.045,.38);
     }
     const x=d*(i===0?2.15:2.42),z=2.96;
     cyl(fixed,wood,x,.89,z,.062,1.78);
     cyl(fixed,gold,x,1.72,z,.096,.088,true);
     lamp(fixed,x,2.097,z,1.29);
     orb(fixed,ice,x,2.467,z,.213,.073,.213);
     halo(model,x,2.09,z,1.26,.68);pool(model,x,z,1.48);
     markers.push([model,new T.Vector3(x,2.09,z),'lights',.52,i+1])
   }
   if(i===0){
     for(let j=0;j<3;j++)for(let d=-2;d<=2;d++){
       markers.push([model,new T.Vector3(d*.628,3.045+.022*d*d,(11.9+j*2.2-14.4)*size-.56),'lights',.33,i+1])
     }
   }else if(i===1){
     house(fixed,0,-2.97,1.51,2.03,.1,true,false);
     const moon=orb(fixed,0xffedb4,1.16,4.18,-3.56,.68,.68,.68,true);
     halo(model,moon.position.x,4.18,-3.54,2,.46)
   }else{
     house(fixed,0,-2.68,1.55,2.27,0,true,false);
     for(let d of [-1,1])for(let j=0;j<5;j++){
       const x=d*(.76+rnd()*.91),z=rnd()*2.4;
       orb(fixed,0xf36261,x,.09,z,.078,.027,.055)
     }
   }
   batch(fixed);
   const light=new T.PointLight(0xffb865,1.04,6.6);
   light.position.set(.35,3.5,4);model.add(light);
   return model
 });
 ground.updateWorldMatrix(true,true);
 for(const b of bulbs)markers.push([world,b.getWorldPosition(new T.Vector3()),'streetLamp',.22]);
 batch(ground,true);
 // Moving arms retain their own pivot. Character bodies share the same palette as the town.
 const atelier=makeKeepsakes({T,group,plush,orb,cyl,beam,part,coneGeo,batch,box});
 stops.slice(1).forEach(({a,z},i)=>{
   const base=group(world,0,0,0,a*step),actor=group(base,0,0,z);
   shadow(base,0,z,2.36,1.84,.03);
   const {body,head,eyes,arm,hand}=i===1?atelier.snowman(actor):silkToys(T,group,actor,i===2);
   if(eyes){head.remove(eyes);batch(head);batch(eyes);head.add(eyes)}
   const mini=miniatures[i],doll=group(mini,0,0,i===1?.88:1.32);
   const miniBody=body.clone(),miniArm=arm.clone(),miniHead=head.clone();doll.add(miniHead);
   const miniHand=hand.clone();doll.add(miniBody,miniArm,miniHand);if(eyes){batch(hand);batch(miniHand)}doll.scale.setScalar(i===1?1.34:1.18);
   if(eyes){batch(miniBody);batch(miniArm)}
   shadow(mini,0,doll.position.z,2.59,1.86,.104);
   markers.push([doll,new T.Vector3(0,1.1,0),'friend'+(i+1),1.32,i+1]);
   if(eyes){batch(body);batch(arm)}
   actors.push({actor,arm,doll,miniArm,hand,miniHand,head,eyes,miniHead});point(a,0,z,.64,2.14);
   markers.push([actor,new T.Vector3(0,1.08,0),'friend'+(i+1),.96])
 });
 // Local street coordinates keep the footpaths clear of stalls and lampposts.
 const locals=[];
 const wishes=['新岁常安，走到哪里都有灯火。','愿你今夜有好梦，明早有好消息。','把好心情带回家吧，新年好！','愿你记得抬头看烟花。','新的一年，愿你常有闲情看雪。','祝你四季有花，三餐有伴。'];
 function resident(road,x,z,job='walk'){
   const i=locals.length,base=group(world,0,0,0,step*road);
   const root=group(base,x,0,z),body=group(root),coat=[0xa51627,0x106662,0xcf4813,0x254778,0xaa2556,0x703054][i%6];
   const trim=[0xffbc39,0xf28744,0x185454,0xcf2227,0xffcd85,0xff9578][i%6],fur=0xffedcd;
   const scale=job==='walk'?.78+.047*(i%4):.88;
   root.scale.setScalar(scale);shadow(root,0,0,1.76,1.03,.045);
   const who={root,job,road,x,z,until:-1,lit:-10,clock:i*1.71,line:wishes[i%6],legs:[],arms:[]};
   locals.push(who);
   plush(body,coat,0,.68,0,.35,.413,.301);
   plush(body,fur,0,.433,0,.32,.083,.263);
   plush(body,trim,0,.976,0,.363,.122,.324);
   plush(body,trim,-.16,.827,.267,.084,.204,.05).rotation.z=-.21;
   for(let j=0;j<3;j++)plush(body,gold,.037,.575+j*.126,.301,.032);
   plush(body,black,0,1.36,-.056,.43,.43,.412);
   plush(body,0xffc79d,0,1.289,.067,.406,.368,.377);
   atelier.plum(body,.165,.627,.268,.054,trim);
   const elder=job==='family'&&(road===.75||road===5.25);
   const eyelids=who.eyelids=group(root,0,1.29,0);
   for(const k of [-1,1]){
     plush(eyelids,black,k*.147,0,.42,.049,.063,.032);orb(eyelids,0x93451b,k*.147,-.026,.444,.034,.025,.012);
     plush(eyelids,0xffffff,k*.147-.008,.022,.448,.013,.014,.012,true);
     plush(body,0xff8073,k*.232,1.217,.368,.067,.032,.032);
     beam(body,wood,[0,1.16,.422],[.055*k,1.187,.412],.011);
     plush(body,elder?0xb9aeab:black,k*.314,1.478,.258,.095,.161,.078).rotation.z=k*.49;
     if(i%2&&!elder){
       plush(body,black,k*.342,1.61,0,.178);
       plush(body,trim,k*.364,1.574,.137,.103,.063,.068);
       atelier.plum(body,k*.361,1.573,.204,.075,trim)
     }
     const leg=group(root,k*.143,.41,0),arm=group(root,k*.311,.87,0);
     plush(leg,black,0,-.155,0,.112,.207,.127);
     plush(leg,wood,0,-.296,.05,.126,.109,.183);
     plush(leg,fur,0,-.221,0,.123,.05,.132);
     plush(arm,coat,0,-.17,0,.114,.234,.132);
     plush(arm,fur,0,-.304,0,.116,.061,.134);
     plush(arm,trim,0,-.405,.014,.099,.119,.102);
     batch(leg);batch(arm);who.legs.push(leg);who.arms.push(arm)
   }
   if(elder){plush(body,0xcfc3b7,0,1.573,-.037,.441,.167,.413)}else if(!(i%2)){
     plush(body,trim,0,1.62,-.02,.439,.236,.42);
     plush(body,fur,0,1.545,0,.459,.094,.429);
     plush(body,fur,0,1.88,0,.105)
   }else for(let j=-1;j<=1;j++)plush(body,black,j*.123,1.565,.34,.101,.121,.058).rotation.z=.37;
   batch(body);batch(eyelids);
   markers.push([root,new T.Vector3(0,1.03,0),'local'+i,.72]);
   if(job==='hang'||job==='lamp'){
     who.line=job==='hang'?'一起挂盏灯，把福气迎进门。':'灯亮了，愿你归途总有光。';
     const stand=group(base,x+.64,0,z);
     cyl(stand,wood,.44,1.04,0,.048,2.08);
     box(stand,wood,.2,2.04,0,.78,.073,.072);batch(stand);
     point(road,x+1.08,z,.22,2.12);
     who.cord=cyl(base,gold,x+.64,1.78,z,.012,.4,true);who.cord.material=new T.MeshBasicMaterial({color:gold});
     who.lantern=lamp(base,x+.64,1.49,z,.94);
     who.bulb=who.lantern.children[0];who.bulb.material=new T.MeshBasicMaterial();
     who.lantern.children.slice(1).forEach(o=>o.material=new T.MeshLambertMaterial({color:o.userData.paint}));
     markers.push([who.lantern,new T.Vector3(),'local'+i,.32])
   }
   if(job==='crackers'){
     who.line='一串爆竹辞旧岁，祝你开年有喜！';
     const rack=group(base,x+.88,0,z);
     cyl(rack,wood,.38,.86,0,.043,1.72);box(rack,gold,.17,1.7,0,.55,.048,.059);
     cyl(rack,gold,0,1.01,0,.014,1.38);
     for(let j=0;j<12;j++){
       const b=group(rack,j%2?.081:-.081,1.53-j*.099,0);b.rotation.z=j%2?.67:-.67;
       cyl(b,red,0,0,0,.047,.174);cyl(b,gold,0,-.062,0,.049,.022,true)
     }
     batch(rack);markers.push([rack,new T.Vector3(0,.93,0),'local'+i,.39]);
     who.sparks=Array.from({length:24},(_,j)=>{
       const m=orb(base,gold,0,0,0,.025);m.material=new T.MeshBasicMaterial({color:j%2?0xffb721:0xfffbe1});return m
     })
   }
 }
 for(let a=0;a<6;a++){
   resident(a,-.63,a?8.76:11.7);resident(a,.63,a?8.76:11.7);
   if(a%2)resident(a,-1.01,14.35)
 }
 resident(0,.37,5.15,'crackers');resident(1,1.27,12.76,'hang');resident(5,1.27,12.76,'lamp');
 const animateFair=buildFair({T,world,group,orb,box,cyl,beam,part,coneGeo,batch,markers,point,shadow,resident,locals,step});
 const skyLane=landscape({T,world,group,orb,beam,box,cyl,batch,step,pool,point,actors});
 const animateLanes=buildLanes({T,group,orb,box,cyl,beam,coneGeo,part,batch,world,locals,resident,shadow,point,step,markers});
 function promenade(time,camera){
   for(const [i,v] of locals.entries()){
     v.eyelids.scale.y=Math.min(1,.12+Math.abs((time*.94+i*.67)%4.47-1.94)*12);
     if(v.job==='family')continue;
     const matrix=v.root.matrixWorld.elements;
     v.root.visible=Math.hypot(camera.position.x-matrix[12],camera.position.z-matrix[14])<16;
     if(!v.root.visible)continue;
     const {root,job,arms,legs}=v,dt=Math.max(0,Math.min(.1,time-(v.last??time)));
     v.last=time;
     const hello=v.until>time;
     const here=root.matrixWorld.elements;
     const paused=job==='walk'&&Math.hypot(camera.position.x-here[12],camera.position.z-here[14])<.69;
     if(!hello&&!paused)v.clock+=dt;
     root.scale.y=root.scale.x*(1+.006*sin(time*2+i));
     const phase=v.clock*.39,pace=sin(v.clock*6.2);
     let direction=0,moving=0;
     if(job==='walk'){
       const span=v.z>12?1.58:1.92;
       root.position.z=v.z+span*sin(phase);
       direction=Math.PI*(.5-.5*Math.tanh(cos(phase)*6));
       moving=paused?0:Math.min(1,Math.abs(cos(phase))*2);
     }
     const pos=root.getWorldPosition(new T.Vector3());
     if(job==='walk'&&v.z<12&&!hello){
       const chat=time%18;
       if(chat<3.25&&Math.abs(v.z-8.76)<.2){
         const friend=locals[i+(v.x<0?1:-1)];
         if(friend&&Math.abs(friend.root.position.z-root.position.z)<1.96){
           direction=Math.atan2(friend.x-v.x,friend.root.position.z-root.position.z);
           moving=0;v.clock-=paused?0:dt;
           root.rotation.x=.052*sin(time*5+i*3)
         }
       }else root.rotation.x=0
     }
     if(hello){
       direction=Math.atan2(camera.position.x-pos.x,camera.position.z-pos.z)-v.road*step;
       moving=0
     }
     const diff=direction-root.rotation.y;
     root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*7));
     for(let k=0;k<2;k++){
       const side=k?1:-1;
       legs[k].rotation.x=side*pace*moving*.47;
       arms[k].rotation.x=-legs[k].rotation.x*.79;
       arms[k].rotation.z=side*.22
     }
     const wave=hello?Math.min(1,(v.until-time)*4,(time+2.7-v.until)*3):0;
     const salute=job==='walk'&&v.x<0?1:0;
     arms[salute].rotation.z+=(salute?1:-1)*wave*(2.18+.34*sin(time*10));
     if(job==='walk'&&!hello&&moving<.46){
       const reach=1-moving/.46;
       arms[0].rotation.order='YXZ';arms[0].rotation.x=-1.95*reach;arms[0].rotation.y=.76*reach;
       arms[0].rotation.z=-.24+.19*reach*sin(time*6)
     }else arms[0].rotation.y=0;
     if(v.lantern){
       const cycle=v.clock%8,lift=job==='lamp'?1:Math.min(1,cycle/2,(8-cycle)/1.7);
       const y=.74+.58*lift;
       v.lantern.position.y=y;
       v.cord.scale.y=1.81-y;v.cord.position.y=(2.27+y)/2;
       arms[1].rotation.z=1.55+lift*.95;
       v.bulb.material.color.setHex(hello||cycle>2&&cycle<6.4?0xff6416:0x921015)
     }
     if(v.sparks){
       const age=time-v.lit<2.2?time-v.lit:time%7;
       arms[1].rotation.z=age<.5?1.53:.27;
       v.sparks.forEach((m,j)=>{
         const u=(age*2.7+j*.129)%1;
         m.visible=age<2.2;
         m.position.set(v.x+.88+cos(j*2.4)*u*.56,.39+age*.54+sin(j*2.4)*u*.53-u*u*.38,v.z+.27*u);
         m.scale.setScalar(.042*(1-u))
       })
     }
   }
 }
 return {world,walls,miniatures,locals,animate(time,id,elapsed,lampTime,camera){
   if(world.visible){promenade(time,camera);animateFair(time);animateLanes(time,camera);skyLane(time,camera)}
   const glow=Math.max(0,Math.min(1,lampTime*2,(6-lampTime)*.6));
   festive.color.setRGB(1+glow,1+glow*2.7,1+glow*.4);
   fill.intensity=.99+glow*.54;
   fill.position.copy(camera.position);fill.position.y+=1.25;
   actors.forEach(({actor,arm,doll,miniArm,hand,miniHand,head,eyes,miniHead},i)=>{
     actor.visible=!world.visible||camera.position.distanceTo(actor.getWorldPosition(new T.Vector3()))<22;
     const wave=id===i+1&&elapsed>=0&&elapsed<2.6?sin(Math.PI*elapsed/2.6):0;
     arm.rotation.z=i===1?1.13+.11*sin(time*2):(i===2?.64:1.16)+.019*sin(time*2);
     arm.rotation.x=-.24;
     head.rotation.set(.033*sin(time*1.7)+wave*.076,.167*sin(time*.77+i),.044*sin(time+i)-wave*.084);
     miniHead.rotation.copy(head.rotation);
     if(!eyes)actor.userData.fabric.value=Math.max(0,1-Math.abs((time+i*.83)%4.1-1.74)*10);
     if(eyes)eyes.scale.y=miniHead.children[miniHead.children.length-1].scale.y=Math.min(1,.085+Math.abs((time+i*.86)%4.16-2)*11);
     actor.scale.y=1+.005*sin(time*2+i);
     doll.scale.y=doll.scale.x*actor.scale.y;
     hand.rotation.z=miniHand.rotation.z=-.52-wave*(1.42+.22*sin(elapsed*9));
     actor.position.y=i===1?.04:.012;
     actor.rotation.y=.1*sin(time*1.4+i);
     doll.rotation.copy(actor.rotation);doll.position.y=actor.position.y;
     miniArm.rotation.copy(arm.rotation)
   })
 }}
}
