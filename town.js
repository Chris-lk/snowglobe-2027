'use strict';
// The same bearings drive the road layout, characters and camera destinations.
const stops=[
 {title:'瑞雪桥',name:'小羊',a:0,z:3.95,lines:['喜气洋洋，新年快乐！','吃得香，睡得好，天天有精神！']},
 {title:'灯市',name:'糖葫芦小哥',a:1,z:14.4,lines:['送你一串糖葫芦，日子越过越甜！','新年开张，祝你生意兴隆！']},
 {title:'冰湖',name:'小雪人',a:3,z:14.4,lines:['祝你新的一年，滑走烦恼！','瑞雪兆丰年，祝你事事顺利！']},
 {title:'梅林',name:'提灯姑娘',a:5,z:14.4,lines:['梅花开了，祝你新年有好事！','愿你一路有灯，出入平安！']}
];
function buildOutskirts({T,scene,group,box,cyl,orb,part,beam,plush,coneGeo,batch,house,markers,rnd,shadow}){
 const world=group(scene),ground=group(world),actors=[],walls=[],bulbs=[];
 const festive=new T.MeshBasicMaterial({color:0xffffff});
 const fill=new T.PointLight(0xffbd83,.8,5.25);world.add(fill);
 const ice=0xe5f7ff,red=0xcc1309,wood=0x621e11,gold=0xffb52f,black=0x281723,green=0x134340;
 const point=(i,x,z,r,high)=>{const a=i*step;walls.push([cos(a)*x+sin(a)*z,-sin(a)*x+cos(a)*z,r,0,high])};
 function lamp(g,x,y,z,k=1){
   const l=group(g,x,y,z);l.scale.setScalar(k);
   const bulb=orb(l,0xff3016,0,0,0,.231,.272,.231,true);
   bulb.material=festive;if(g.parent===ground)bulbs.push(l);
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
 for(let j=0;j<72;j++){
   const a=tauOf(j,72),r=18.5;
   box(ground,0xa1b4cc,r*sin(a),-.041,r*cos(a),1.7,.032,2.4).rotation.y=a
 }
 function tauOf(i,n){return i*2*Math.PI/n}
 for(let j=0;j<72;j++){
   const a=tauOf(j,72),r=32+rnd()*7,y=5+rnd()*10;
   part(ground,coneGeo,0x334c68,r*sin(a),y*.48,r*cos(a),5,y,5);
   part(ground,coneGeo,0xbfd5e6,r*sin(a),y*.87,r*cos(a),1.48,y*.28,1.48);
   let d=24+rnd()*3;fir(ground,d*sin(a),d*cos(a),1+rnd())
 }
 for(let j=0;j<6;j++){
   const road=group(ground,0,0,0,j*step);
   for(let i=0;i<35;i++){
     const z=5.36+i*.356;
     box(road,0xa7bacf,0,-.036,z,1.82,.035,.329);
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
     for(let h of [6.5,9.1,12.6,17.4,21]){
       const x=(h*.46-.42)*k;fir(road,x,h,.7+rnd()*.83);point(j,x,h,.53,2.24)
     }
     if(j%2===0)for(let h of [13.7,16.75,20.7]){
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
   const x=k*(2.07+(j%2)*1.86),z=11.67+j*1.13;
   const tree=group(orchard,x,0,z);point(5,x,z,.28,2.52);
   cyl(tree,wood,0,.85,0,.133,1.72);
   for(let n=0;n<8;n++){
     let u=.96*sin(n*2.4),v=.94*cos(n*2.4),y=1.68+rnd()*1.31;
     beam(tree,wood,[0,1,0],[u,y,v],.048);
     for(let l=0;l<8;l++)orb(tree,l%3===0?0xffb1a7:0xd62944,u+rnd()*.68-.34,y+rnd()*.49,v+rnd()*.56-.28,.145);
     orb(tree,ice,u,y+.46,v,.356,.093,.31);
     if(n%4===1){cyl(tree,gold,u,y-.23,v,.013,.49);lamp(tree,u,y-.59,v,.62)}
   }
 }
 ground.updateWorldMatrix(true,true);
 for(const b of bulbs)markers.push([world,b.getWorldPosition(new T.Vector3()),'streetLamp',.22]);
 batch(ground);
 // Moving arms retain their own pivot. Character bodies share the same palette as the town.
 stops.slice(1).forEach(({a,z},i)=>{
   const base=group(world,0,0,0,a*step),actor=group(base,0,0,z);
   shadow(base,0,z,2.36,1.84,.03);
   const body=group(actor),arm=group(actor,.33,.93,0);
   const coat=[red,ice,0xda2450][i],hat=[0x214760,0xeb2310,0x361724][i],skin=i===1?ice:0xffd0a5;
   for(let k of [-1,1]){
     plush(body,black,k*.19,.128,.053,.164,.117,.22);
     if(i!==1)cyl(body,hat,k*.18,.34,0,.124,.43)
   }
   plush(body,coat,0,.655,0,.447,i===1?.566:.435,.378);
   for(let k=0;k<3;k++)orb(body,i===1?black:gold,0,.51+k*.149,.372,.038);
   plush(body,coat,-.416,.78,0,.139,.27,.159).rotation.z=-.47;
   plush(body,hat,-.497,.591,.021,.133);
   plush(arm,coat,.146,.093,0,.241,.132,.14).rotation.z=.59;
   plush(arm,hat,.339,.25,0,.128);
   plush(body,i===0?0xffac36:red,0,1,.016,.441,.131,.404);
   plush(body,skin,0,1.372,0,.452,.43,.431);
   for(let k of [-1,1]){
     plush(body,black,.171*k,1.365,.401,.041,.058,.032);
     orb(body,0xffffff,.171*k-.011,1.385,.432,.012,.012,.011,true);
     plush(body,0xff8276,.254*k,1.28,.352,.064,.032,.033);
     beam(body,wood,[0,1.21,.405],[.074*k,1.24,.402],.012)
   }
   if(i===1)part(body,coneGeo,0xff7c07,0,1.295,.518,.068,.268,.063).rotation.x=PI/2;
   plush(body,hat,0,1.635,-.044,.479,.303,.473);
   if(i===2){
     for(let k of [-1,1]){
       plush(body,hat,k*.34,1.834,0,.189);plush(body,red,k*.366,1.781,.15,.114,.055,.094);
       orb(body,gold,k*.368,1.748,.236,.045)
     }
     cyl(arm,wood,.36,.328,.012,.02,.42);
     beam(arm,wood,[.35,.534,0],[.762,.534,0],.02);
     cyl(arm,gold,.75,.367,0,.01,.333);lamp(arm,.75,.063,0,.75)
   }else{
     cyl(body,i===1?red:0x316484,0,1.567,0,.476,.13);
     plush(body,i===1?ice:gold,0,1.951,-.026,.097)
   }
   if(i===0){
     cyl(arm,wood,.342,.576,0,.019,.82);
     for(let j=0;j<3;j++)plush(arm,red,.342,.639+j*.181,0,.105)
   }
   batch(body);batch(arm);actors.push({actor,arm});point(a,0,z,.64,2.14);
   markers.push([actor,new T.Vector3(0,1.08,0),'friend'+(i+1),.96])
 });
 return {world,walls,animate(time,id,elapsed,lampTime,camera){
   const glow=Math.max(0,Math.min(1,lampTime*2,(6-lampTime)*.6));
   festive.color.setRGB(1+glow,1+glow*2.7,1+glow*.4);
   fill.intensity=.66+glow*.54;
   fill.position.copy(camera.position);fill.position.y+=1.25;
   actors.forEach(({actor,arm},i)=>{
     const wave=id===i+1&&elapsed>=0&&elapsed<2.6?sin(Math.PI*elapsed/2.6):0;
     arm.rotation.z=-.39+.12*sin(time*2)+wave*(1+.48*sin(elapsed*11));
     actor.position.y=.065+wave*.23*Math.abs(sin(elapsed*6));
     actor.rotation.y=.14*sin(time*1.4+i)+wave*.28*sin(elapsed*6);
     if(i===1&&wave>0)actor.rotation.y+=Math.PI*(1-cos(Math.PI*elapsed/2.6));
     if(i===2)actor.rotation.z=.15*wave*sin(elapsed*5)
   })
 }}
}
