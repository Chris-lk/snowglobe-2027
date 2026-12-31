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
 // A continuous silk sleeve shared by the stage and the moving procession.
 function dance(id,base){
   const puppet=group(base),head=group(puppet),face=group(head),jaw=group(head,0,-.13,.12);
   const vermilion=0xdd2614,butter=0xffdc83,ivory=0xffefca,ink=0x391320;
   function curl(parent,col,points,r){
     const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
     part(parent,new T.TubeGeometry(path,16,r,6),col,0,0,0,1,1,1)
   }
   orb(face,vermilion,0,.04,0,.47,.398,.434);
   orb(face,0xa41012,0,.02,-.195,.442,.383,.372);
   orb(face,ink,0,-.118,.345,.33,.084,.252);
   orb(jaw,red,0,-.062,.232,.306,.084,.256);
   orb(jaw,0xfa6852,0,-.01,.253,.26,.057,.221);
   orb(face,butter,0,-.04,.418,.335,.129,.241);
   orb(face,0xf8521c,0,.006,.469,.31,.13,.218);
   for(const d of [-1,1]){
     // Twig antlers, swept ears and silk streamers.
     curl(face,gold,[[d*.219,.31,-.117],[d*.315,.499,-.185],[d*.302,.63,-.264],[d*.42,.77,-.336]],.046);
     curl(face,butter,[[d*.31,.539,-.192],[d*.46,.59,-.202],[d*.516,.676,-.246]],.032);
     orb(face,butter,d*.416,.77,-.336,.049);
     orb(face,0xd81b10,d*.435,.274,-.128,.114,.237,.099).rotation.z=-d*.9;
     orb(face,gold,d*.453,.29,-.055,.072,.174,.056).rotation.z=-d*.9;
     for(let i=0;i<5;i++){
       const a=i*.6;
       orb(face,i%2?0xf96c18:gold,d*(.31+.135*sin(a)),.306-.132*i,-.246,.145,.139,.309).rotation.x=.54-i*.275
     }
     orb(face,ivory,d*.28,.133,.265,.205,.194,.161);
     orb(face,0xa2440f,d*.296,.138,.342,.155,.159,.113);
     orb(face,ink,d*.295,.15,.377,.131,.14,.102);
     orb(face,0xfffbee,d*.295-.043,.204,.467,.044,.048,.028,true);
     orb(face,butter,d*.295+.039,.103,.471,.018,.018,.013,true);
     curl(face,ivory,[[d*.1,.268,.366],[d*.24,.355,.325],[d*.41,.35,.24],[d*.54,.39,.116]],.047);
     orb(face,ink,d*.136,.051,.659,.053,.034,.019);
     orb(face,ivory,d*.22,-.124,.493,.036,.052,.033);
     curl(face,butter,[[d*.22,-.027,.576],[d*.454,-.019,.536],[d*.715,.083,.293],[d*.764,.16,.15],[d*.673,.172,.122]],.016);
     for(let i=0;i<3;i++)orb(face,ivory,d*(.322+i*.049),-.079-i*.039,.217-i*.079,.074,.076,.171).rotation.x=-.57
   }
   orb(face,gold,0,.336,.265,.119,.137,.077);
   orb(face,jade,0,.344,.317,.079,.096,.049);
   for(let i=-3;i<=3;i++)orb(jaw,i%2?butter:ivory,i*.049,-.159,.27,.036,.151-.016*Math.abs(i),.046).rotation.x=.44;
   batch(face);batch(jaw);head.scale.setScalar(.77);
   const tex=document.createElement('canvas');tex.width=1024;tex.height=256;
   const pen=tex.getContext('2d'),shade=pen.createLinearGradient(0,0,0,256);
   for(const [p,c] of [[0,'#a81a0a'],[.25,'#ffba46'],[.44,'#e32812'],[.68,'#a90d0b'],[.75,'#ffb741'],[1,'#a81a0a']])shade.addColorStop(p,c);
   pen.fillStyle=shade;pen.fillRect(0,0,1024,256);
   for(let i=0;i<=16;i++)for(let j=0;j<=8;j++){
     const x=i*64+(j%2)*32,y=j*32;
     pen.beginPath();pen.arc(x,y,32,-PI/2,PI/2);
     pen.lineWidth=5;pen.strokeStyle='#ffd979';pen.stroke();
     pen.beginPath();pen.arc(x,y,22,-1.25,1.25);pen.lineWidth=2;pen.strokeStyle='#ff8834';pen.stroke()
   }
   pen.fillStyle='#ffcf68';pen.fillRect(0,32,1024,64);
   pen.fillStyle='#cf6119';for(let k=0;k<30;k++)pen.fillRect(k*36,32,3,64);
   const geom=new T.BufferGeometry(),N=48,M=16,uv=[],indices=[],vertices=new T.BufferAttribute(new Float32Array((N+1)*(M+1)*3),3);
   for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
     const k=i*(M+1)+j;uv.push(i/N,j/M);
     if(i*j)indices.push(k-M-2,k-1,k,k-M-2,k,k-M-1)
   }
   geom.setAttribute('position',vertices);geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);
   geom.boundingSphere=new T.Sphere(new T.Vector3(0,1.72,0),2.55);
   vertices.setUsage(T.DynamicDrawUsage);
   puppet.add(new T.Mesh(geom,new T.MeshBasicMaterial({map:new T.CanvasTexture(tex)})));
   const tail=group(puppet);
   for(let j=-2;j<=2;j++){
     orb(tail,j%2?gold:vermilion,.079,.056*j,0,.23-.026*Math.abs(j),.067,.066).rotation.z=j*.31
   }
   batch(tail);
   const parade=group(world),float=puppet.clone();parade.add(float);float.scale.setScalar(.69);
   float.position.set(0,0,18.58);float.rotation.y=PI;
   puppet.scale.setScalar(.82);
   const crews=[puppet,float].map((parent,k)=>Array.from({length:4},(_,i)=>{
     const root=group(parent),rig=silkToys(T,group,root,!!(i%2),{coat:[0xbd1321,0xe04114,0x146459,0xb91d35][i],variant:i});
     root.scale.setScalar(.534);
     const pole=group(parent);
     cyl(pole,0x7e230d,0,.5,0,.018,1);cyl(pole,gold,0,.91,0,.024,.067,true);batch(pole);
     shadow(root,0,0,1.6,1.01,.026);
     return {root,rig,pole}
   }));
   mark(head,id,0,0,0,.76);mark(base,id,0,1.19,0,1.5);mark(float,id,0,1.2,0,1.22);
   point(id/16,0,14.45,1.62,2.1);
   const top=new T.Vector3(),up=new T.Vector3(0,1,0),hand=new T.Vector3();
   beats.push(time=>{
     const play=time-showAt[id]<3,u=time*2.12,amp=.216+(play?.082:0);
     const height=f=>1.72+amp*sin(u-6.72*f)+.085*cos(u*.42);
     const depth=f=>.064+.15*cos(u-5*f);
     base.position.x=.055+.081*sin(time*.6);base.position.z=14.06+.117*sin(time*.73);base.rotation.y=.06*cos(time*.6);
     parade.rotation.y=time*.09;
     for(let i=0;i<=N;i++){
       const f=i/N,y=height(f),z=depth(f),r=(.235-.078*f)*(1-.77*Math.pow(f,9));
       for(let j=0;j<=M;j++){
         const a=j*2*PI/M,ridge=j===4?.055*(1-cos(i*PI/2)):0;
         vertices.setXYZ(i*(M+1)+j,-1.05+2.49*f,y+(r+ridge)*sin(a),z+r*cos(a))
       }
     }
     vertices.needsUpdate=true;
     for(const [k,parent] of [puppet,float].entries()){
       const [h,,end]=parent.children;
       h.position.set(-1.075,height(0),depth(0)+.12);
       h.rotation.set(-.056+.091*sin(u), (k?-1.32:-.33)+.19*sin(u*.8),.066*sin(u));
       h.children[1].rotation.x=.09+.082*sin(u*2);
       end.position.set(1.42,height(1),depth(1));end.rotation.z=-.48*cos(u-6.72);
       crews[k].forEach(({root,rig,pole},i)=>{
         const f=i*.297,x=-1.05+2.49*f,phase=time*(k?5.4:3.2)+i*2.4;
         root.position.set(x-.173,.005,0);root.rotation.y=k?-1.21:.063;
         rig.head.rotation.set(-.14+.058*sin(phase*.55),.096*sin(phase),0);
         root.userData.fabric.value=Math.max(0,1-Math.abs((time+i*.83)%4.1-1.74)*10);
         rig.legs.forEach((leg,n)=>leg.rotation.x=(n?1:-1)*(k?.34:.12)*sin(phase));
         rig.arms[0].rotation.x=-.39+.23*sin(phase);
         const arm=rig.arms[1];arm.rotation.x=-1.49-.25*sin(u-6.72*f);arm.rotation.z=.24;
         hand.set(-.02,-.354,.026).applyEuler(arm.rotation).add(arm.position).multiplyScalar(.534).applyEuler(root.rotation).add(root.position);
         top.set(x,height(f),depth(f)).sub(hand);
         pole.position.copy(hand);pole.scale.y=top.length();pole.quaternion.setFromUnitVectors(up,top.normalize())
       })
     }
   })
 }
 for(const id of [8,32,64,88]){
   const base=group(world,0,0,0,id*step/16),spot=group(base,0,0,14.45);
   if(id===8||id===88)booth(id,spot);else if(id===64){newYearLion({T,base:spot,group,shadow,mark,beats});point(4,0,14.45,1.62,2.1)}else dance(id,spot)
 }
 const lake=group(world,0,0,0,3*step);
 for(let j=0;j<10;j++){
   const float=group(lake);
   for(let k=0;k<8;k++){
     const petal=group(float,0,0,0,k*PI/4);
     orb(petal,k%2?0xff8051:0xff3249,0,.086,.137,.087,.068,.153,true).rotation.x=-.44
   }
   cyl(float,gold,0,.124,0,.1,.15,true);orb(float,0xfff2a9,0,.257,0,.046,.103,.046,true);
   batch(float);float.traverse(o=>o.layers.enable(1));mark(float,48,0,.12,0,.31);
   beats.push(time=>{
     const d=j%2?1:-1,f=(time*.031+j*.317)%1;
     float.position.set(d*(.43+.83*sin(PI*f)+.09*cos(time*.9+j)),.043,17.61-6.63*f);
     float.rotation.y=time*.29+j;float.scale.setScalar(Math.min(1,f*10,(1-f)*10)*(time-showAt[48]<3?1.32:1))
   })
 }
 return time=>beats.forEach(fn=>fn(time))
}
