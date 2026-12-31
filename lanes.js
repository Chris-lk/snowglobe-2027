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
       v.arms[0].rotation.x=-.24;
       v.arms[0].rotation.z=-.25+greet*(-1.94+.23*sin(time*8));
       v.root.rotation.x=.046*speaking;
       v.arms[1].rotation.x=-1.18+.36*sin(time*3+x)
     });return v
   }
   const smooth=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
   function reach(v,k,x,y,z){
     const arm=v.arms[k];
     v.root.updateMatrix();
     const target=new T.Vector3(x,y,z).applyMatrix4(v.root.matrix.clone().invert()).sub(arm.position);
     arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),target.clone().normalize());
     arm.scale.y=Math.min(1.83,target.length()/.342)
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
     const kid=player(-.76,.06,.71,1.18,'一起把雪拍结实吧！'),friend=player(.71,.04,.68,-1.25,'这顶帽子刚刚好！');
     const snowman=group(stall,0,0,.13),hat=group(snowman,0,1.007,0);
     const baseBall=group(stall),face=group(stall),scarf=group(stall);
     orb(baseBall,ice,0,.325,.13,.366,.352,.366);
     const snowHead=group(stall);
     orb(snowHead,ice,0,.826,.13,.253);batch(snowHead);
     for(const d of [-1,1]){
       orb(face,ink,d*.089,.846,.369,.023);
       orb(face,0xff9184,d*.147,.794,.333,.036,.022,.012);
       beam(scarf,wood,[.26*d,.427,.13],[.46*d,.55,.12],.017)
     }
     for(let i=-2;i<=2;i++)orb(face,ink,i*.029,.739+.005*i*i,.366,.009);
     for(let i=0;i<3;i++)orb(scarf,ink,0,.462-i*.117,.13+Math.sqrt(.366**2-(.137-i*.117)**2),.024);
     part(face,coneGeo,0xf67713,0,.805,.425,.035,.119,.035).rotation.x=1.57;
     orb(scarf,red,0,.604,.13,.263,.065,.256);
     box(scarf,red,.169,.484,.38,.097,.241,.042).rotation.z=.22;
     for(const g of [baseBall,face,scarf])batch(g);
     orb(hat,0xab1523,0,.036,0,.213,.152,.211);
     cyl(hat,red,0,0,0,.232,.081);
     cyl(hat,gold,0,.016,0,.234,.015);orb(hat,ice,0,.187,0,.064);batch(hat);
     const pile=group(stall,-.36,.116,.283);
     orb(pile,ice,0,0,0,.139,.126,.144);batch(pile);
     beats.push(time=>{
       const f=time%15,step=(a,b)=>smooth(a,b,f);
       const roll=step(.4,4),stack=step(4,7),cap=step(7.4,10.3),melt=1-step(14,15);
       const push=step(0,1)-step(3.4,4.9),lift=step(3,4)-step(6.7,7.6),dress=step(7,8)-step(10,11);
       const r=(.47+.53*roll)*melt;
       baseBall.scale.setScalar(r);
       baseBall.position.set(-.63*(1-roll),0,.13*(1-r));
       baseBall.rotation.z=-roll*2.5;
       baseBall.position.x+=.325*r*sin(baseBall.rotation.z);
       baseBall.position.y=.325*r*(1-cos(baseBall.rotation.z));
       const x=.54*(1-stack),y=.253+.573*stack+.17*sin(stack*Math.PI);
       face.scale.setScalar(melt);face.position.set(x,(y-.826)*melt,.13*(1-melt));
       snowHead.position.copy(face.position);snowHead.scale.copy(face.scale);
       face.visible=stack>.97;
       face.rotation.y=-.75*(1-stack);
       scarf.scale.setScalar(step(6.6,7.4)*melt);
       hat.position.set(.46*(1-cap),.32+.687*cap+.37*sin(cap*PI),.26*(1-cap));
       hat.scale.setScalar(step(6.8,7.5)*melt);hat.rotation.z=.21*(1-cap)+.045*sin(f*3)*dress;
       kid.root.position.x=-1.024+.48*roll-.12*step(4,5);
       kid.root.rotation.x=.076+.39*push;
       kid.head.rotation.x=.27*push-.16*dress;
       friend.root.position.x=.93-.34*stack+.14*step(7,8)-.17*dress;
       friend.root.rotation.x=.044+.35*lift*(1-stack)+.17*dress*(1-cap);
       friend.head.rotation.x=.36*(1-stack)-.25*dress;
       for(const k of [0,1]){
         kid.arms[k].rotation.set(-.42-.86*push-.14*sin(f*5)*push,0,k?.16:-.16);
         friend.arms[k].rotation.set(-.44-lift*(.37+1.38*stack)-dress*(.62+1.61*cap),0,k?.13:-.13)
       }
       pile.scale.setScalar(.69+.06*sin(f*3));
       pile.position.x=-.375;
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
       const v=player(d*1.05,d?-.04:-1.05,d<0?.78:1,-d*1.24,'添一双筷子，一起吃年夜饭。');
       cyl(props,wood,d*1.05,.23,d?-.04:-1.05,.238,.46);
       v.root.position.y=.51-.38*v.root.scale.x;
       for(const leg of v.legs)leg.rotation.x=-1.26;
       const cup=group(v.arms[1],0,-.308,.047);cyl(cup,ice,0,0,0,.064,.128);batch(cup);
       beats.push(time=>{const sip=Math.max(0,cos(time*1.28+d*2.09))**2;
         const arm=v.arms[1];arm.rotation.x=-1.94-.32*sip;
         cup.rotation.x=-arm.rotation.x-.41*sip;
         v.head.rotation.y=.21*sin(time*1.28+d);
         v.root.rotation.x=.049-.11*sip})
     }
   }else{
     const v=player(0,id===84?.07:-.1,1.033,0,({12:'刚包的饺子，趁热吃。',24:'刚刚熬好的糖，尝一颗吧！',72:'挑一盏花灯，把春天带回去。',84:'送你一个福，带回去贴在门上。'})[id]);
     box(props,wood,0,.394,.568,2.52,.786,.65);box(props,0xcc8742,0,.807,.568,2.64,.078,.707);
     if(id===12){
       const dough=group(stall,0,.869,.406);orb(dough,ice,0,0,0,.16,.025,.139);batch(dough);
       const pin=group(stall);beam(pin,0xaa5a22,[-.26,0,0],[.26,0,0],.035);batch(pin);
       const filling=group(stall);orb(filling,0x953c1f,0,0,0,.064,.039,.045);
       for(let j=-1;j<=1;j++)orb(filling,0x6f9f41,j*.033,.025,.012,.014);batch(filling);
       const pleats=group(stall,0,.87,.406);
       for(let j=-3;j<=3;j++)orb(pleats,ice,j*.034,.093-.005*j*j,0,.026,.033,.027);
       batch(pleats);
       const bowl=group(stall,.43,.9,.418);
       cyl(bowl,teal,0,0,0,.131,.1);cyl(bowl,0xaf4c1f,0,.055,0,.113,.018);batch(bowl);
       v.root.position.z=.008;
       for(let j=0;j<10;j++){
         const x=j%2?.74:-.74,z=.337+.108*Math.floor(j/2);
         orb(props,ice,x,.916,z,.118,.067,.047);
         for(let m=-2;m<=2;m++)orb(props,ice,x+m*.038,.97-m*m*.01,z,.023)
       }
       beats.push(time=>{
         const f=time%9,step=(a,b)=>smooth(a,b,f);
         const roll=step(0,2.8),rest=step(2.75,3.6),scoop=step(3.65,4.22),drop=step(4.22,5.48),fold=step(5.54,7.16),reset=step(8,9);
         const pinch=(step(5.4,6.4)-step(7.16,7.9))*(.85+.15*sin(f*12));
         const z=.416+.103*sin(f*5)*(1-rest)+.31*rest;
         pin.position.set(0,.92-.035*rest,z);pin.rotation.x=sin(f*5)*2;
         pin.scale.setScalar(1-reset);
         dough.scale.set(.6+.4*roll-.24*fold,2.4-1.4*roll+1.72*fold,1-.59*fold);
         dough.position.y=.872+.032*fold;
         dough.scale.multiplyScalar((1-reset)*step(0,.38));
         pleats.scale.setScalar(fold*(1-reset));
         filling.position.set(.43*(1-drop),.986-.064*drop+.13*sin(PI*drop),.415);
         filling.scale.setScalar(scoop*(1-fold));
         for(const k of [0,1]){
           const d=k?1:-1,work=step(2.8,3.75);
           const handX=d*(.187-.106*pinch)+(k?.195*(scoop-drop):0);
           reach(v,k,handX,.984+(k?.114*sin(PI*drop):0)+.032*pinch,.405+(z-.405)*(1-work))
         }
         v.head.rotation.x=.19+.033*sin(f*5)*(1-rest)-.13*step(7,8);
         v.head.rotation.y=.29*(scoop-drop)
       })
     }
     if(id===24){
       const stick=group(v.arms[1],0,-.299,.018);
       cyl(stick,wood,0,-.225,0,.012,.54);
       for(let j=0;j<4;j++)orb(stick,red,0,-.174-j*.112,0,.065);batch(stick);
       cyl(props,ink,.42,.926,.56,.243,.162);cyl(props,gold,.42,1.01,.56,.227,.022,true);
       for(let j=0;j<4;j++){
         cyl(props,wood,-.91+.123*j,1.083,.5,.012,.532);
         for(let k=0;k<3;k++)orb(props,red,-.91+.123*j,1.146+.122*k,.5,.066)
       }
       beats.push(time=>{
         const show=(.5+.5*Math.cos(time*1.57))**2;
         const arm=v.arms[1];
         // Keep the skewer upright in stall space, independent of the elbow.
         arm.rotation.set(-1.99-.43*show,0,-.93-.14*show,'ZYX');
         arm.scale.y=1.32;
         stick.quaternion.copy(arm.quaternion).invert();
         stick.rotateZ(Math.PI-.19-.06*show);
         stick.scale.y=.85;
         v.head.rotation.y=.21*show
       })
     }
     if(id===84){
       v.root.scale.setScalar(1.08);v.root.position.z=.013;
       for(const d of [-1,1]){
         const words=d<0?'瑞雪迎春到':'红梅送福来';
         for(let j=0;j<5;j++)tablet(stall,words[j],.21,.21,d*1.04,1.808-.21*j,.41)
       }
       const paper=document.createElement('canvas');paper.width=paper.height=256;
       const g=paper.getContext('2d'),map=new T.CanvasTexture(paper);
       const plaque=new T.Mesh(new T.PlaneGeometry(.568,.568),new T.MeshBasicMaterial({map}));
       plaque.position.set(.035,.853,.582);plaque.rotation.x=-Math.PI/2;stall.add(plaque);
       const paths=[[[44,27],[65,43]],[[25,77],[82,70],[56,113],[15,158]],[[57,111],[53,228]],[[66,123],[88,152]],[[106,36],[222,31]],[[122,64],[125,105]],[[122,64],[208,60],[205,106]],[[125,105],[207,103]],[[105,134],[108,226]],[[105,134],[221,130],[217,223]],[[162,133],[161,219]],[[111,177],[217,174]],[[110,220],[217,220]]];
       const brush=group(stall);cyl(brush,wood,0,.201,0,.017,.385);orb(brush,ink,0,.029,0,.021,.041,.021);batch(brush);
       brush.rotation.z=-.31;brush.rotation.x=-.57;
       const nib=group(brush);
       cyl(nib,gold,0,.085,0,.02,.023);
       part(nib,coneGeo,ink,0,.028,0,.024,.059,.024).rotation.z=Math.PI;batch(nib);
       cyl(props,ink,.78,.896,.58,.162,.097);

       beats.push(time=>{
         const f=(time%12)*.75;
         const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
         const show=ease((f-5.9)/.8)-ease((f-8)/.8);
         plaque.rotation.x=-Math.PI/2+show*1.36;
         plaque.position.set(.035-.265*show,.853+.284*Math.cos(plaque.rotation.x),.582+.057*show);
         g.fillStyle='#ba0d08';g.fillRect(0,0,256,256);
         g.strokeStyle='#ffcd6b';g.lineWidth=4;g.strokeRect(7,7,242,242);
         g.lineCap=g.lineJoin='round';g.lineWidth=15;g.strokeStyle='#33151b';
         let [x,y]=paths[0][0];
         paths.forEach((path,n)=>{
           const progress=Math.min(1,Math.max(0,(f*2.45-n)*1.25))*(path.length-1);
           if(!progress)return;
           g.beginPath();g.moveTo(...path[0]);
           for(let j=0;j<progress;j++){
             const t=Math.min(1,progress-j);
             x=path[j][0]*(1-t)+path[j+1][0]*t;y=path[j][1]*(1-t)+path[j+1][1]*t;g.lineTo(x,y)
           }
           g.stroke()
         });
         map.needsUpdate=true;
         const index=Math.floor(f*2.45),between=ease((f*2.45-index-.8)*5);
         if(index<12){
           x+=(paths[index+1][0][0]-x)*between;y+=(paths[index+1][0][1]-y)*between
         }
         const dip=ease((f-5.32)/.65),back=ease((f-8.46)/.54);
         const p=(128-y)*.568/256;
         brush.position.set(.035+(x-128)*.568/256,.857+.047*Math.sin(between*Math.PI),.582-p);
         brush.position.lerp(new T.Vector3(.745,.951,.56),dip);
         brush.position.lerp(new T.Vector3(.035+(44-128)*.568/256,.857,.582-(128-27)*.568/256),back);
         brush.position.y+=.16*(Math.sin(dip*Math.PI)+Math.sin(back*Math.PI));
         brush.rotation.z=(-.26+.75*ease((x-90)/115))*(1-dip)+.34*dip;
         reach(v,0,-.24-.205*show,.962+.21*show,.37+.128*show);
         const grip=new T.Vector3(0,.218,0).applyQuaternion(brush.quaternion).add(brush.position);
         reach(v,1,grip.x,grip.y,grip.z);
         v.head.rotation.y=brush.position.x*.52;
         v.head.rotation.x=.205-p*.18-.245*show
       })
     }
     if(id===72){
       for(let j of [-2,-1,1,2]){
         const y=1.055+.042*Math.abs(j%2);
         orb(props,j%2?red:0xffaf2f,j*.411,y,.551,.164,.192,.161,true);
         for(let d of [-1,1])cyl(props,gold,j*.411,y+d*.175,.55,.104,.042,true)
       }
       const cat=group(stall,.94,0,.989);
       const marmalade=0xef8839,cream=0xffebc5,tabby=0xa84420;
       orb(cat,marmalade,.038,.185,-.015,.313,.182,.207);
       orb(cat,cream,-.074,.133,.064,.191,.106,.146);
       for(let j=-1;j<=1;j++)orb(cat,tabby,.106+j*.074,.301,.037,.019,.057,.095).rotation.x=.51;
       for(let d of [-1,1])orb(cat,cream,-.185+d*.091,.087,.176,.082,.061,.084);
       orb(cat,marmalade,-.181,.279,.082,.203,.178,.17);
       for(const d of [-1,1]){
         const x=-.181+d*.129;
         part(cat,coneGeo,marmalade,x,.43,.067,.09,.186,.071).rotation.z=-.27*d;
         part(cat,coneGeo,0xffb18d,x,.439,.102,.061,.124,.047).rotation.z=-.27*d;
         orb(cat,cream,-.181+d*.045,.242,.222,.069,.055,.04);
         for(let j=-1;j<=1;j++)orb(cat,ink,-.181+d*.081+j*.019,.302-.008*j*j,.242-j*d*.007,.014,.008,.009).rotation.z=-j*.51;
         for(let j=0;j<2;j++)beam(cat,cream,[-.181+d*.087,.243-j*.024,.231],[-.181+d*.212,.262-j*.047,.211],.004);
         orb(cat,tabby,-.181+d*.068,.404,.177,.015,.049,.022).rotation.x=-.51
       }
       orb(cat,0xbd593d,-.181,.257,.265,.019,.014,.012);
       orb(cat,red,-.142,.173,.044,.18,.058,.165);
       orb(cat,gold,-.053,.161,.204,.034);
       for(let j=0;j<12;j++){
         const a=j*.206;
         orb(cat,j>8?cream:j%3?marmalade:tabby,.135+.198*cos(a),.09+.035*cos(a),.222*sin(a),.069,.065,.064)
       }
       batch(cat);
       beats.push(time=>{
         cat.scale.y=1+.035*sin(time*2.6);
         v.arms[1].rotation.set(-2.04-.09*sin(time*1.8),-.36,.14);
       })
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
         const arm=v.arms[0];
         arm.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.22,0,-2.14-.18*sin(time*6))),smooth(0,1,k));
         arm.scale.y+=(1.17-arm.scale.y)*k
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
 batch(scenery,true);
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
