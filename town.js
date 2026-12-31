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
async function buildOutskirts({T,scene,group,box,cyl,orb,part,beam,plush,coneGeo,batch,house,markers,rnd,shadow,snowBase,pine,pool,halo}){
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
 // The skirt of each snow-laden bough curves down at the tips.
 const branches=new T.CylinderGeometry(.018,1,1,24,2);
 const tips=branches.attributes.position;
 for(let i=0;i<tips.count;i++){
   const x=tips.getX(i),y=tips.getY(i),z=tips.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x);
   const lobe=.5+.5*cos(a*8),bulge=1-.23*lobe*r+.42*(1-r);
   tips.setXYZ(i,x*bulge,y+.187*lobe*r*r,z*bulge)
 }
 branches.computeVertexNormals();
 function fir(g,x,z,k){
   const p=group(g,x,0,z);p.scale.setScalar(k);
   cyl(p,wood,0,.5,0,.112,1);
   for(let j=0;j<3;j++){
     const r=.81-.172*j;
     const geo=branches;p.rotation.y=x+z;
     part(p,geo,green,0,1+j*.54,0,r,1.35,r);
     part(p,geo,ice,0,1.138+j*.54,0,r*.986,1.29,r*.986)
   }
 }
 const horizon=group(world);
 cyl(ground,0xc3dbec,0,-.42,0,25.4,.76);
 cyl(ground,0xe3f6ff,0,-.85,0,25.46,.45);
 cyl(ground,0xd49440,0,-1.19,0,25.18,.27,true);
 for(let i=0;i<130;i++)orb(ground,ice,25.18*sin(i*TAU/130),-.29,25.18*cos(i*TAU/130),.68,.47,.68);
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
   part(horizon,coneGeo,0x334c68,r*sin(a),y*.48,r*cos(a),5,y,5);
   part(horizon,coneGeo,0xbfd5e6,r*sin(a),y*.87,r*cos(a),1.48,y*.28,1.48);
   let d=27+rnd()*3;fir(horizon,d*sin(a),d*cos(a),1+rnd())
 }
 batch(horizon,true);
 for(let j=0;j<6;j++){
   const road=group(ground,0,0,0,j*step);
   for(let i=0;i<38;i++){
     const z=5.36+i*.356;
     box(road,0xa7bacf,0,-.036,z,1.82,.035,.329);
     if(!j&&i>9)for(const d of [-1,1])box(road,0xffba51,d*.87,.005,z,.05,.01,.36,true);
     if(i%6===0)for(let k of [-1,1]){
       const x=k*(j===4&&Math.abs(z-14.45)<3.1?3.83:1.44);point(j,x,z,.24,2.66);
       cyl(road,wood,x,1,z,.054,2);cyl(road,gold,x,1.94,z,.112,.089);
       lamp(road,x,2.24,z,.89);orb(road,ice,x,2.51,z,.172,.056,.166)
     }
   }
   for(let k of [-1,1]){
     for(let h of [7.6,10.65]){
       house(road,3.05*k,h,1.24,1.87,-k*1.42,false,false,1+(j+(k>0?1:0)+(h>9?1:0))%3);
       point(j,k*3.05,h,1.19,2.56)
     }
     for(let h of [6.5,9.1,12.6,15.6,21]){
       const x=(h*.46-.42)*k;fir(road,x,h,.7+rnd()*.83);point(j,x,h,.53,2.24)
     }
     if(j%2===0)for(let h of [13.7,15.95,21.4]){
       house(road,4.9*k,h,1.39,1.94,-k*.86,false,false,h>9?3:2);point(j,4.9*k,h,1.37,2.8)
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
 ground.updateWorldMatrix(true,true);
 const litGlass=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xffb337}),bulbs.length);
 const lampTransform=new T.Object3D();
 bulbs.forEach((b,i)=>{
   b.getWorldPosition(lampTransform.position);
   lampTransform.scale.set(.246,.248,.246).multiplyScalar(b.scale.x);
   lampTransform.updateMatrix();litGlass.setMatrixAt(i,lampTransform.matrix)
 });
 world.add(litGlass);
 for(const b of bulbs)markers.push([world,b.getWorldPosition(new T.Vector3()),'streetLamp',.22]);
 await yieldTown();
 batch(ground,true,true);
 await yieldTown();
 // Moving arms retain their own pivot. Character bodies share the same palette as the town.
 const atelier=makeKeepsakes({T,group,plush,orb,cyl,beam,part,coneGeo,batch,box});
 stops.slice(1).forEach(({a,z},i)=>{
   const base=group(world,0,0,0,a*step),actor=group(base,0,0,z);
   shadow(base,0,z,2.36,1.84,.03);
   const {body,head,eyes,arm,hand}=i===1?atelier.snowman(actor):silkToys(T,group,actor,i===2);
   if(eyes){head.remove(eyes);batch(head);batch(eyes);head.add(eyes)}
   if(eyes){batch(hand)}
   if(eyes){batch(body);batch(arm)}
   actor.traverse(o=>{if(o.isMesh)o.castShadow=true;if(i===1)o.layers.enable(1)});
   actors.push({actor,arm,hand,head,eyes});point(a,0,z,.64,2.14);
   markers.push([actor,new T.Vector3(0,1.08,0),'friend'+(i+1),.96])
 });
 // Local street coordinates keep the footpaths clear of stalls and lampposts.
 const locals=[],specs=new T.TorusGeometry(.093,.008,6,24);
 const wishes=['新岁常安，走到哪里都有灯火。','愿你今夜有好梦，明早有好消息。','把好心情带回家吧，新年好！','愿你记得抬头看烟花。','新的一年，愿你常有闲情看雪。','祝你四季有花，三餐有伴。'];
 function resident(road,x,z,job='walk'){
   const i=locals.length,base=group(world,0,0,0,step*road);
   const root=group(base,x,0,z),coat=[0xa51627,0x106662,0xcf4813,0x254778,0xaa2556,0x703054,0x24685b,0xb0273d,0x62497a,0xc15c22,0x21405b,0x951e21][i%12];
   const trim=[0xffbc39,0xf28744,0x185454,0xcf2227,0xffcd85,0xff9578][i%6],fur=0xffedcd;
   const scale=job==='walk'?.78+.047*(i%4):.88;
   root.scale.setScalar(scale);shadow(root,0,0,1.76,1.03,.045);
   const who={root,job,road,x,z,until:-1,lit:-10,clock:i*1.71,line:wishes[i%6],legs:[],arms:[]};
   locals.push(who);
   const elder=job==='family'&&(road===.75||road===5.25);
   const girl=elder?road===.75:job==='family'&&road===4.5||i%2===1;
   const bunny=job==='walk'&&girl&&i%6===3,cap=elder||bunny||(!girl&&i%4===0)||job==='family'&&road===1.5;
   const rig=silkToys(T,group,root,girl,{coat,elder,cap,variant:i%5});
   Object.assign(who,rig,{elder,girl,blink:root.userData.fabric});
   const hat=group(rig.head);
   const style=i%5;
   if(!elder){
     rig.head.scale.multiply(new T.Vector3(.945+.022*style,.982+.012*(i%3),.99));
     if(!cap&&!girl&&i%3===0){
       for(const d of [-1,1]){
         part(hat,specs,0x69301d,d*.135,-.099,.387,1.04,1.04,1);
         beam(hat,0x69301d,[d*.222,-.089,.38],[d*.368,-.056,0],.009)
       }
       beam(hat,gold,[-.042,-.092,.39],[.042,-.092,.39],.009)
     }
     if(girl&&!cap&&i%4===1)for(const d of [-1,1]){
       beam(hat,gold,[d*.33,.26,.26],[d*.412,.066,.23],.008);
       plush(hat,trim,d*.412,.043,.23,.022,.044,.022)
     }
   }
   if(elder){
     const grey=0xbfb4b2;
     if(girl)plush(hat,grey,0,.175,-.035,.432,.234,.414);
     if(girl)for(let n=-7;n<=7;n++){
       const a=n*.19;
       plush(hat,n%2?0xc7bdb4:0xb7aaa5,.36*sin(a),.176+.028*cos(a),.31*cos(a)-.01,.085,.163,.088).rotation.z=-.34*sin(a)
     }
     if(girl)plush(hat,grey,0,.329,-.215,.158);
     for(const d of [-1,1]){
       plush(hat,grey,d*.326,.036,.01,.086,.15,.182);
       if(!girl)plush(hat,0xffecd3,d*.062,-.193,.284,.091,.033,.036).rotation.z=-.24*d;
       part(hat,specs,0x613828,d*.131,-.099,.383,1,1,1);
       beam(hat,0x613828,[d*.215,-.089,.384],[d*.365,-.056,0],.008)
     }
     beam(hat,0x613828,[-.041,-.092,.384],[.041,-.092,.384],.009);
     if(!girl){plush(hat,0x233a46,0,.221,-.014,.453,.248,.426);cyl(hat,0x6b3633,0,.148,-.016,.433,.064);orb(hat,gold,0,.476,0,.056);orb(hat,gold,0,.151,.421,.042)}
   }else if(cap){
     plush(hat,coat,0,.249,-.01,.445,.259,.422);
     for(let n=0;n<32;n++)orb(hat,fur,.39*sin(n*PI/16),.115,.375*cos(n*PI/16),.068,.079,.06);
     if(bunny){
       for(const d of [-1,1]){
         const ear=group(hat,d*.133,.431,-.04);
         ear.rotation.z=-d*.24;
         plush(ear,fur,0,.127,0,.087,.182,.069);
         plush(ear,0xffaa99,0,.14,.057,.043,.119,.018)
       }
     }else{
       plush(hat,trim,0,.514,0,.088);
       if(i%8===0)for(const d of [-1,1]){
         plush(hat,coat,d*.382,.023,-.012,.095,.147,.144);
         orb(hat,gold,d*.396,-.112,.016,.043)
       }
     }
     atelier.plum(hat,.217,.222,.368,.079)
   }else if(girl){
     for(const d of [-1,1]){
       atelier.plum(hat,.311*d,.241,.306,.076,trim);
       if(i%6===1){
         for(let k=0;k<5;k++)plush(hat,0x361c1a,d*(.369+.017*(k%2)),-.062-k*.062,.082-k*.005,.067,.064);
         plush(hat,trim,d*.379,-.354,.082,.057,.033,.055)
       }
     }
   }
   batch(hat);
   const scarf=group(rig.body);
   plush(scarf,trim,0,1.248,0,.255,.081,.231);
   atelier.plum(scarf,.11,1.224,.217,.045,red);if(!elder&&i%3!==1){
     for(let j=0;j<3;j++){
       const y=.86-j*.108;
       beam(scarf,0xffcc6b,[-.058,y,.26],[.058,y,.26],.01);
       orb(scarf,trim,0,y,.271,.021)
     }
   }
   batch(scarf);
   who.scarf=scarf;
   root.traverse(o=>{if(o.isMesh&&o.material?.uniforms?.blink)o.castShadow=true;if(road===3)o.layers.enable(1)});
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
     const tube=group(base,x-.72,0,z+.1);
     cyl(tube,wood,0,.043,0,.21,.086);
     cyl(tube,red,0,.32,0,.125,.584);
     for(const y of [.12,.48,.58])cyl(tube,gold,0,y,0,.131,.036,true);
     cyl(tube,0x301410,0,.615,0,.109,.012);
     beam(tube,gold,[.1,.534,0],[.255,.69,0],.015);
     batch(tube);
     who.tube=tube;
     who.rocket=group(base,x-.72,.59,z+.1);
     cyl(who.rocket,red,0,.176,0,.082,.34);
     cyl(who.rocket,gold,0,.24,0,.085,.054,true);
     part(who.rocket,coneGeo,gold,0,.425,0,.125,.18,.125);batch(who.rocket);
     who.line='一串爆竹辞旧岁，祝你开年有喜！';
     const rack=group(base,x+.88,0,z);
     cyl(rack,wood,.38,.86,0,.043,1.72);box(rack,gold,.17,1.7,0,.55,.048,.059);
     cyl(rack,gold,0,1.01,0,.014,1.38);
     who.packets=[];
     for(let j=0;j<12;j++){
       const b=group(rack,j%2?.081:-.081,1.53-j*.099,0);b.rotation.z=j%2?.67:-.67;
       cyl(b,red,0,0,0,.047,.174);cyl(b,gold,0,-.062,0,.049,.022,true);batch(b);who.packets.push(b);base.attach(b)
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
 await yieldTown();
 const animateFair=buildFair({T,world,group,orb,box,cyl,beam,part,coneGeo,batch,markers,point,shadow,resident,locals,step});
 const skyLane=landscape({T,world,group,orb,beam,box,cyl,batch,step,pool,point,actors});
 const animateLanes=buildLanes({T,group,orb,box,cyl,beam,coneGeo,part,batch,world,locals,resident,shadow,point,step,markers});
 function promenade(time,camera){
   for(const [i,v] of locals.entries()){
     v.blink.value=Math.max(0,1-Math.abs((time*.94+i*.67)%4.47-1.94)*10);
     v.head.rotation.y=.115*sin(.87*time+i);
     v.head.rotation.x=.044*sin(1.71*time+i)+.052;
     v.head.rotation.z=.032*sin(1.35*time+i);
     if(v.job==='family')continue;
     const matrix=v.root.matrixWorld.elements;
     v.root.visible=!horizon.visible||Math.hypot(camera.position.x-matrix[12],camera.position.z-matrix[14])<16;
     if(!v.root.visible)continue;
     const {root,job,arms,legs}=v,dt=Math.max(0,Math.min(.1,time-(v.last??time)));
     v.last=time;
     const hello=v.until>time;
     const here=root.matrixWorld.elements;
     const paused=job==='walk'&&Math.hypot(camera.position.x-here[12],camera.position.z-here[14])<.69;
     if(!hello&&!paused)v.clock+=dt;
     root.scale.y=root.scale.x*(1+.006*sin(time*2+i));
     const phase=v.clock*.39;
     let direction=0,moving=0,chatting=false;
     if(job==='walk'){
       const span=v.z>12?1.58:1.92;
       root.position.z=v.z+span*sin(phase);
       direction=Math.PI*(.5-.5*Math.tanh(cos(phase)*6));
       moving=paused?0:Math.abs(cos(phase));
     }
     const pos=root.getWorldPosition(new T.Vector3());
     if(job==='walk'&&v.z<12&&!hello){
       const chat=(time+v.road*3.8)%18;
       if(chat<3.25&&Math.abs(v.z-8.76)<.2){
         const friend=locals[i+(v.x<0?1:-1)];
         if(friend&&Math.abs(friend.root.position.z-root.position.z)<1.96){
           direction=Math.atan2(friend.x-v.x,friend.root.position.z-root.position.z);
           moving=0;v.clock-=paused?0:dt;
           chatting=true
         }
       }
     }
     if(hello){
       direction=Math.atan2(camera.position.x-pos.x,camera.position.z-pos.z)-v.road*step;
       moving=0
     }
     const diff=direction-root.rotation.y;
     const turn=Math.atan2(sin(diff),cos(diff)),ease=1-Math.exp(-dt*9);
     root.rotation.y+=Math.sign(turn)*Math.min(Math.abs(turn)*ease,dt*2.85);
     const approach=(key,value)=>v[key]=(v[key]??0)+(value-(v[key]??0))*ease;
     const stride=approach('stride',Math.sqrt(moving)),chat=approach('chat',+chatting);
     const greet=approach('greet',hello?Math.min(1,(v.until-time)*4):0);
     const travel=Math.abs(root.position.z-(v.previousZ??root.position.z));
     v.previousZ=root.position.z;
     const cycle=v.step=(v.step??i)+Math.min(.85,travel*7.6/root.scale.x);
     const pace=sin(cycle),sway=cos(cycle)*stride;
     const speak=chat*(.5+.5*sin(time*3.5+(v.x<0?0:PI)));
     const tidy=approach('tidy',job==='walk'&&!hello&&!chatting&&!paused?Math.max(0,1-moving*2.9):0);
     root.rotation.x=.036*stride+.083*greet+.048*speak;
     v.body.rotation.set(0,-.076*pace*stride,.038*sway);
     v.body.position.y=.014*stride*pace*pace;
     v.head.position.y=1.304+v.body.position.y;
     v.head.rotation.y+=Math.max(-.34,Math.min(.34,turn*.3));
     v.head.rotation.x+=.19*tidy+.045*speak*sin(time*4.2)+.066*greet*sin(time*4);
     v.scarf.position.y=tidy*(.036+.019*sin(time*5));
     for(let k=0;k<2;k++){
       const side=k?1:-1,leg=legs[k],arm=arms[k];
       leg.rotation.x=side*pace*stride*.49;
       leg.position.y=.38+stride*(.061*Math.max(0,-side*cos(cycle))-.036*pace*pace);
       arm.rotation.order='YXZ';
       arm.rotation.set(-side*sin(cycle-.21)*stride*.32,0,side*(.2+.05*stride));
       if(k===0){
         arm.rotation.x-=1.74*tidy;
         arm.rotation.y=.71*tidy;
         arm.rotation.z+=.24*tidy
       }else{
         arm.rotation.x-=.49*chat+.68*speak;
         arm.rotation.z+=.31*speak
       }
     }
     const salute=job==='walk'&&v.x<0?1:0;
     if(chat>.01){
       const exchange=chat*(.5+.5*cos(time*2.05+v.road+(v.x<0?0:PI)))**3;
       arms[1].rotation.z+=1.21*exchange;
       arms[1].rotation.x-=.31*exchange;
       v.head.rotation.z+=.052*exchange;
       v.head.rotation.x+=.077*(chat-exchange)*sin(time*3)
     }
     arms[salute].rotation.z+=(salute?1:-1)*greet*(2.01+.24*sin(time*8));
     if(v.lantern){
       const cycle=v.clock%8,lift=job==='lamp'?1:Math.min(1,cycle/2,(8-cycle)/1.7);
       const y=.74+.58*lift;
       v.lantern.position.y=y;
       v.cord.scale.y=1.81-y;v.cord.position.y=(2.27+y)/2;
       arms[1].rotation.z=1.55+lift*.95;
       v.bulb.material.color.setHex(hello||Number.isFinite(lampAt)?0xff6416:0x921015)
     }
     if(v.sparks){
       const q=time-(v.launchAt??-100);
       const prep=q>=0&&q<3.45;
       v.tube.visible=prep;v.rocket.visible=prep&&q<2.02;
       if(prep){
         const smooth=(a,b)=>{const u=Math.min(1,Math.max(0,(q-a)/(b-a)));return u*u*(3-2*u)};
         const set=smooth(0,.84),light=smooth(.78,1.19)-smooth(1.23,1.66),retreat=smooth(1.18,1.8)-smooth(2.75,3.42);
         const rocket=v.rocket;
         rocket.position.set(v.x-.44-.28*set, .59+.39*(1-set)+.16*sin(PI*set)+Math.max(0,q-1.82)**2*17,v.z+.1);
         root.position.x=v.x+.32*retreat-.095*light;
         root.rotation.x=.16*light;
         v.head.rotation.x=.25*light-.55*retreat;
         const target=new T.Vector3(rocket.position.x,.74+.32*(1-set),v.z+.1);
         target.lerp(new T.Vector3(v.x-.46,.69,v.z+.1),light);
         const arm=arms[0],reach=root.worldToLocal(v.tube.parent.localToWorld(target)).sub(arm.position);
         const relax=smooth(1.22,1.72);
         reach.lerp(new T.Vector3(-.09,-.34,.02),relax);
         arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),reach.clone().normalize());
         arm.scale.y=Math.min(1.94,reach.length()/.325);
         v.sparks.forEach((m,j)=>{
           const u=(q*3+j*.162)%1;
           m.visible=q>1.15&&q<2.05;
           m.position.set(v.x-.465-.255*smooth(1.18,1.66)+.135*u*cos(j*2),.69+.177*u*sin(j*2),v.z+.13);
           m.scale.setScalar(.029*(1-u))
         });
         continue
       }
       arms[0].scale.y=1.17;
       const age=time-v.lit-.53;
       const done=Math.max(0,Math.min(12,Math.floor(age*6)+1));
       v.packets.forEach((b,j)=>b.visible=age>3||j<12-done);
       if(age>=0&&age<2&&v.lastPop!==done){v.lastPop=done;popFX()}
       arms[1].rotation.z=.27+1.23*Math.max(0,1-Math.abs(age+.05)*2.4);
       root.position.x=v.x-.27*Math.max(0,Math.min(1,age*3,3-age));
       v.sparks.forEach((m,j)=>{
         const u=(age*2.7+j*.129)%1;
         m.visible=age>=0&&age<2;
         m.position.set(v.x+.88+cos(j*2.4)*u*.56,.39+age*.54+sin(j*2.4)*u*.53-u*u*.38,v.z+.27*u);
         m.scale.setScalar(.042*(1-u))
       })
     }
   }
 }
 return {world,walls,horizon,locals,animate(time,id,elapsed,lampTime,camera){
   if(world.visible){promenade(time,camera);animateFair(time);animateLanes(time,camera);skyLane(time,camera)}
   const glow=Math.max(0,Math.min(1,lampTime*2));
   litGlass.visible=glow>0;
   if(glow)litGlass.material.color.setHex(0xffaa28).lerp(new T.Color(0xffdf71),glow*.74);
   festive.color.setRGB(1+glow,1+glow*2.7,1+glow*.4);
   fill.intensity=.99+glow*.54;
   fill.position.copy(camera.position);fill.position.y+=1.25;
   actors.forEach(({actor,arm,hand,head,eyes},i)=>{
     actor.visible=!horizon.visible||camera.position.distanceTo(actor.getWorldPosition(new T.Vector3()))<22;
     const wave=id===i+1&&elapsed>=0&&elapsed<2.6?sin(Math.PI*elapsed/2.6):0;
     arm.rotation.z=i===1?1.13+.11*sin(time*2):(i===2?.64:1.16)+.019*sin(time*2);
     arm.rotation.x=-.24;
     head.rotation.set(.033*sin(time*1.7)+wave*.076,.167*sin(time*.77+i),.044*sin(time+i)-wave*.084);

     if(!eyes)actor.userData.fabric.value=Math.max(0,1-Math.abs((time+i*.83)%4.1-1.74)*10);
     if(eyes)eyes.scale.y=Math.min(1,.085+Math.abs((time+i*.86)%4.16-2)*11);
     actor.scale.y=1+.005*sin(time*2+i);

     hand.rotation.z=-.52-wave*(1.42+.22*sin(elapsed*9));
     actor.position.y=i===1?.04:.012;
     actor.rotation.y=.1*sin(time*1.4+i);


   })
 }}
}
