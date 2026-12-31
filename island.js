'use strict';
// All coordinates are local to a single turntable. +Z faces the visitor at zero degrees.
async function makeTown(T) {
 let renderer;
 try{
   renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 }catch(first){
   try{
     renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'})
   }catch(error){
     error.graphics=true;throw error
   }
 }
 renderer.domElement.addEventListener('webglcontextlost',()=>showCard27('3D 绘图中断'));
 renderer.setClearColor(0x000000,0);
 await yieldTown();
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,60),town=new T.Group();
 scene.add(town);
 camera.position.set(0,8.7,17.4);camera.lookAt(0,1.72,0);camera.updateMatrixWorld();
 const lit=new T.HemisphereLight(0xffefdf,0xedd7d1,.66);scene.add(lit);
 const sun=new T.DirectionalLight(0xffe2bf,.44);sun.position.set(4,6,4);scene.add(sun);
 const rim=new T.DirectionalLight(0x91cfff,.39);rim.position.set(-4,3,-5);scene.add(rim);
 const warm=new T.PointLight(0xff923d,.54,5);warm.position.set(-1,2.2,3);town.add(warm);
 const {sin,cos,PI}=Math, tau=2*PI;
 let state=37571;function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const red=0xb51008,dark=0x480d09,wood=0x83270f,roof=0x152534,gold=0xf3ae41,ice=0xe5f7ff,cream=0xffe9bc,coal=0x1b0d0b;
 const matte=new T.MeshLambertMaterial({side:T.DoubleSide}),shine=new T.MeshBasicMaterial({side:T.DoubleSide});
 const boxGeo=new T.BoxGeometry(),roundGeo=new T.SphereGeometry(1,compactGPU?9:12,compactGPU?6:9),beadGeo=new T.SphereGeometry(1,compactGPU?6:7,compactGPU?4:5),tubeGeo=new T.CylinderGeometry(1,1,1,12),thinGeo=new T.CylinderGeometry(1,1,1,6),coneGeo=new T.CylinderGeometry(.01,1,1,14);
 function group(parent,x=0,y=0,z=0,ry=0){let n=new T.Group();parent.add(n);n.position.set(x,y,z);n.rotation.y=ry;return n}
 function part(p,geo,color,x,y,z,a,b,d,bright=false){
   let n=new T.Mesh(geo,bright?shine:matte);p.add(n);n.position.set(x,y,z);n.scale.set(a,b,d);n.userData.paint=color;return n
 }
 const box=(p,col,x,y,z,a,b,d,l)=>part(p,boxGeo,col,x,y,z,a,b,d,l);
 const orb=(p,col,x,y,z,a,b=a,d=a,l)=>part(p,a<.12?beadGeo:roundGeo,col,x,y,z,a,b,d,l);
 const cyl=(p,col,x,y,z,a,b,l)=>part(p,compactGPU&&a<.095?thinGeo:tubeGeo,col,x,y,z,a,b,a,l);
 function beam(p,col,u,v,r,lit=false){
   let a=new T.Vector3(...u),b=new T.Vector3(...v),mid=a.clone().lerp(b,.5);
   let n=cyl(p,col,...mid.toArray(),r,a.distanceTo(b),lit);
   n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return n
 }
 // Batch each rigid collection independently. Animated groups retain their pivots.
 const blocks=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 function batch(root,partition=false,receiveShadow=false){
   const buckets=new Map();root.updateWorldMatrix(true,true);
   const inv=root.matrixWorld.clone().invert();
   root.traverse(o=>{
     if(!o.isMesh)return;
     const xyz=o.matrixWorld.elements;
     const tile=4;
     const sector=partition?Math.floor(xyz[12]/tile)+','+Math.floor(xyz[14]/tile):'';
     const key=o.geometry.uuid+o.material.uuid+sector;
     if(!buckets.has(key))buckets.set(key,[]);
     buckets.get(key).push(o)
   });
   root.clear();
   const surfaces=new Map();
   buckets.forEach(list=>{
     if(partition){
       const key=list[0].geometry.uuid+list[0].material.uuid;
       if(!surfaces.has(key))surfaces.set(key,[]);
       surfaces.get(key).push(list);
       return
     }
     // Three r128 checks geometry bounds, so each rigid batch needs its own
     // local volume. Keep the vertex/index buffers shared between batches.
     const base=list[0].geometry,geo=new T.BufferGeometry();
     geo.index=base.index;geo.attributes=base.attributes;
     if(!base.boundingBox)base.computeBoundingBox();
     const bounds=new T.Box3(),box=new T.Box3(),matrix=new T.Matrix4(),paint=new T.Color();
     const n=new T.InstancedMesh(geo,list[0].material,list.length);
     list.forEach((o,i)=>{
       matrix.multiplyMatrices(inv,o.matrixWorld);
       n.setMatrixAt(i,matrix);n.setColorAt(i,paint.set(o.userData.paint));
       bounds.union(box.copy(base.boundingBox).applyMatrix4(matrix))
     });
     geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
     n.frustumCulled=true;n.matrixAutoUpdate=false;root.add(n);
   });
   // Group static tiles by material and geometry. A camera move only
   // repacks a surface when its visible set of tiles actually changes.
   for(const tiles of surfaces.values()){
     const first=tiles[0][0],base=first.geometry;
     if(!base.boundingBox)base.computeBoundingBox();
     const mesh=new T.InstancedMesh(base,first.material,tiles.reduce((n,a)=>n+a.length,0));
     mesh.frustumCulled=false;mesh.receiveShadow=receiveShadow;mesh.matrixAutoUpdate=false;
     root.add(mesh);
     let offset=0;
     const matrix=new T.Matrix4(),box=new T.Box3(),paint=new T.Color();
     const cells=tiles.map(tile=>{
       const bounds=new T.Box3(),start=offset;
       for(const o of tile){
         bounds.union(box.copy(base.boundingBox).applyMatrix4(o.matrixWorld));
         mesh.setMatrixAt(offset,matrix.multiplyMatrices(inv,o.matrixWorld));
         mesh.setColorAt(offset++,paint.set(o.userData.paint))
       }
       return {bounds,start,end:offset,visible:true}
     });
     const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor.array.slice();
     for(const cell of cells){
       cell.m=matrices.subarray(cell.start*16,cell.end*16);
       cell.c=colors.subarray(cell.start*3,cell.end*3)
     }
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     mesh.instanceColor.setUsage(T.DynamicDrawUsage);
     blocks.push({mesh,cells})
   }
 }
 const lastProjection=new T.Matrix4();
 function updateTiles(){
   if(lastProjection.equals(projection))return;
   lastProjection.copy(projection);
   for(const {mesh,cells} of blocks){
     let start=-1,count=0;
     for(const cell of cells){
       const visible=frustum.intersectsBox(cell.bounds);
       if(visible!==cell.visible){if(start===-1)start=count;cell.visible=visible}
       if(!visible)continue;
       if(start!==-1){
         mesh.instanceMatrix.array.set(cell.m,count*16);
         mesh.instanceColor.array.set(cell.c,count*3)
       }
       count+=cell.end-cell.start
     }
     mesh.visible=count>0;mesh.count=count;
     if(start!==-1&&count>start){
       mesh.instanceMatrix.updateRange.offset=start*16;mesh.instanceMatrix.updateRange.count=(count-start)*16;
       mesh.instanceColor.updateRange.offset=start*3;mesh.instanceColor.updateRange.count=(count-start)*3;
       mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
     }
   }
 }
 const details=group(town),markers=[],lanterns=[],glows=[],scenery=[];
 const dot=document.createElement('canvas');dot.width=dot.height=64;
 const brush=dot.getContext('2d'),grad=brush.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#fff');grad.addColorStop(.34,'rgba(255,255,255,.38)');grad.addColorStop(1,'rgba(255,255,255,0)');
 brush.fillStyle=grad;brush.fillRect(0,0,64,64);const soft=new T.CanvasTexture(dot);
 const shadowMat=new T.MeshBasicMaterial({map:soft,color:0x3b2330,transparent:true,opacity:.57,depthWrite:false});
 const plane=new T.PlaneGeometry();
 function shadow(g,x,z,r,d=r,y=.024){
   const m=new T.Mesh(plane,shadowMat);m.scale.set(r,d,1);m.rotation.x=-PI/2;m.position.set(x,y,z);g.add(m)
 }
 function halo(p,x,y,z,r,intensity){
   const mat=new T.SpriteMaterial({map:soft,blending:T.AdditiveBlending,depthWrite:false,color:0xff8b24,opacity:intensity});
   const obj=new T.Sprite(mat);obj.scale.setScalar(r);obj.position.set(x,y,z);p.add(obj);glows.push([obj,intensity]);return obj
 }
 function lantern(p,x,y,z,k=.8){
   const l=group(p,x,y,z);l.scale.setScalar(k);lanterns.push(l);
   cyl(l,gold,0,-.135,0,.012,.27);
   orb(l,0xff2609,0,-.44,0,.235,.244,.235,true);
   for(let i=0;i<12;i++){let a=i*PI/6;orb(l,0xda1d04,.11*sin(a),-.44,.11*cos(a),.131,.24,.131,true)}
   for(let h of [-.208,-.677])cyl(l,0xffbb48,0,h,0,.112,.052,true);
   cyl(l,red,0,-.797,0,.042,.193);orb(l,gold,0,-.73,0,.044);
   markers.push([l,new T.Vector3(0,-.44,0),'lights',.33*k]);
   halo(l,0,-.44,.12,1.36,.62);
 }
 // Single curved roof profile reused at every scale, with upturned corners.
 function roofPanel(){
   const v=[],ids=[],n=compactGPU?9:14;
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
     let u=i/n,f=j/n*2-1,x=f*(.12+u*.88);
     v.push(x,(1-u)**1.62+.35*u**2*f**4,u);
     let a=i*(n+1)+j;
     if(i*j)ids.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ids);g.computeVertexNormals();return g
 }
 const panel=roofPanel();
 function eaves(p,y,r,h){
   for(let i=0;i<4;i++){
     let f=group(p,0,y,0,i*PI/2);
     part(f,panel,roof,0,0,0,r,h,r);part(f,panel,ice,0,.055,0,r*.95,h,r*.95);
     let pt=x=>[x*r,h*.35*x**4,r];
     for(let j=-5;j<5;j++){
       let a=pt(j/5),b=pt((j+1)/5);
       beam(f,roof,a,b,.049);beam(f,gold,[a[0],a[1]-.045,r],[b[0],b[1]-.045,r],.013,true);
       orb(f,ice,a[0]*.955,a[1]+.055,r*.944,.102,.057,.091)
     }
     for(let j=-6;j<=6;j++){
       const x=j/6;
       beam(f,0x394960,[x*r,h*.35*x**4-.022,r],[x*r*.934,h*.35*x**4+.033,r*.93],.033)
     }
     orb(f,gold,r,h*.35,r,.057,.06,.056,true)
   }
 }
 const moonRim=new T.TorusGeometry(.39,.035,6,32);
 function house(p,x,z,r,h,rot=0,open=false,decor=true,style=0){
   let u=group(p,x,0,z,rot);
   box(u,0x69514c,0,.083,0,r*1.68,.165,r*1.68);
   box(u,ice,0,.176,0,r*1.75,.05,r*1.75);
   for(let i=0;i<4;i++){
     let side=group(u,0,0,0,i*PI/2),d=r*.69;
     cyl(side,red,d,h*.5,d,.057,h);
     cyl(side,gold,d,.24,d,.073,.065);
     box(side,wood,0,h-.14,d,1.5*r,.13,.095);
     box(side,gold,0,h-.075,d,1.56*r,.024,.115,true);
     if(open){box(side,red,0,.36,d,1.4*r,.07,.06);continue}
     box(side,style===2?0xe3c496:style===1?0x194346:dark,0,h/2,d-.055,1.39*r,h,.09);
     if(style===2){
       cyl(side,0xffbe55,0,h*.52,d+.025,.39,.055,true).rotation.x=PI/2;
       part(side,moonRim,wood,0,h*.52,d+.061,1,1,1);
       for(let k=-2;k<=2;k++)box(side,wood,k*.135,h*.52,d+.07,.019,Math.sqrt(.39**2-(k*.135)**2)*2,.02);
       for(let k of [-1,1])box(side,wood,0,h*.52+k*.14,d+.08,.72,.023,.018);
       box(side,wood,0,.39,d+.03,1.38*r,.16,.06);
       continue
     }
     if(style===1){
       for(let k=-2;k<=2;k++){
         const flap=group(side,k*.292,h-.215,d+.119);
         flap.rotation.x=-.22;
         box(flap,0x186263,0,-.134,0,.279,.287,.024);
         box(flap,gold,0,-.25,.017,.279,.016,.012);
         box(flap,0xffd594,0,-.123,.017,.088,.088,.014).rotation.z=PI/4
       }
     }
     for(let j of [-1,1]){
       box(side,0xff9b26,j*d*.48,h*.55,d,d*.74,h*.52,.025,true);
       box(side,0xffdc76,j*d*.48,h*.53,d+.018,d*.67,h*.36,.01,true)
     }
     for(let j=-4;j<=4;j++)box(side,wood,d*j/5,h*.54,d+.034,.024,h*.58,.03);
     if(i===0)for(const dir of [-1,1]){
       const window=group(side,dir*d*.488,h*.463,d+.057);
       box(window,red,0,0,0,.173,.173,.019).rotation.z=.785;
       for(let n=0;n<4;n++)orb(window,0xffc062,.052*sin(n*PI/2),.052*cos(n*PI/2),.013,.029,.029,.009,true)
     }
     for(let k of [.32,.61,.74])box(side,wood,0,h*k,d+.045,1.35*r,.024,.03)
   }
   eaves(u,h,r,r*.64);
   if(style===3){
     const turret=group(u,0,h+.26,0);
     box(turret,wood,0,.34,0,1.13,.71,1.13);
     for(let j=0;j<4;j++){
       const face=group(turret,0,0,0,j*PI/2);
       box(face,0xffad47,0,.44,.57,1.04,.35,.02,true);
       for(let k=-3;k<=3;k++)box(face,red,k*.17,.445,.59,.034,.42,.034);
       box(face,gold,0,.22,.58,1.19,.043,.059)
     }
     eaves(turret,.71,.89,.61)
   }
   if(decor){lantern(u,r*.77,h-.04,r*.82,.73);lantern(u,-r*.77,h-.04,r*.82,.73)}
   return u
 }
 const land=group(town);
 cyl(details,0x774124,0,-.52,0,5.11,.94);
 cyl(details,gold,0,-.34,0,5.135,.055,true);
 cyl(details,0xc7dded,0,-.12,0,5.13,.22);
 const mats=[];
 const lightPool=new T.MeshBasicMaterial({map:soft,color:0xff901d,blending:T.AdditiveBlending,transparent:true,opacity:.68,depthWrite:false});
 function pool(p,x,z,r){
   let m=new T.Mesh(plane,lightPool);m.scale.set(r,r,1);m.rotation.x=-PI/2;m.position.set(x,.051,z);p.add(m)
 }
 function bank(){
   for(let i=0;i<96;i++){
     let a=tau*i/96,r=4.93;
     orb(details,i%3?ice:0xf9f7ec,r*sin(a),-.115,r*cos(a),.25+rnd()*.16,.15+rnd()*.12,.36);
   }
 }
 bank();
 const snowBase=details.clone();
 for(let j=0;j<6;j++){
   let base=group(town,0,0,0,j*PI/3);scenery.push(base);
   shadow(base,0,3.14,4.35,3.12);
   shadow(base,-1.62,2.51,1.86,1.78);
   pool(base,.2,3.83,2.4)
 }
 // Pagoda with a lit lattice on every side.
 const tower=group(town);
 cyl(tower,0x817067,0,.125,0,1.53,.25);cyl(tower,ice,0,.265,0,1.54,.065);
 for(let j=0;j<5;j++){
   let s=1.03-j*.116;
   let floor=group(tower,0,[.29,1.57,2.49,3.31,4.02][j]);
   floor.scale.setScalar(s);house(floor,0,0,1.31,j===0?1.32:1.1,.08,false,j===0)
 }
 cyl(tower,gold,0,5.01,0,.035,.73,true);
 for(let i=0;i<5;i++)orb(tower,gold,0,4.99+i*.083,0,.129-i*.019,.049,.129-i*.019,true);
 orb(tower,gold,0,5.426,0,.064,.128,.064,true);halo(tower,0,5.4,0,.81,.51);
 function pine(g,x,z,s){
   let p=group(g,x,0,z);p.scale.setScalar(s);
   cyl(p,wood,0,.43,0,.096,.81);
   for(let i=0;i<4;i++){
     let r=.54-i*.083,h=.83+i*.35;
     part(p,coneGeo,0x084642,0,h,0,r,.91,r);part(p,coneGeo,ice,0,h+.092,0,r*.94,.875,r*.94);
     for(let j=0;j<8;j++){let a=j*PI/4+i;orb(p,ice,sin(a)*r*.73,h-.197,cos(a)*r*.73,r*.26,.092,r*.27)}
   }
 }
 for(let j=0;j<6;j++){
   let p=scenery[j];
   pine(p,-1.62,2.53,.83+rnd()*.34);
   pine(p,-1.97,3.41,.53+rnd()*.32);
   for(let k=0;k<12;k++)orb(p,ice,-1.98+rnd()*.96,.033,2.5+rnd()*1.32,.11+rnd()*.28,.083+rnd()*.107,.21)
 }
 const front=scenery[0];
 function pond(p,x,z,a,d){
   let water=cyl(p,0x225263,x,.012,z,1,.034);water.scale.set(a,.034,d);
   for(let i=0;i<55;i++){
     let f=rnd()*tau,s=rnd()*.86;
     const wave=box(land,i%3?0xffce71:0x87bcca,x+a*s*sin(f),.039,z+d*s*cos(f),.035+rnd()*.23,.006,.017,true);
     wave.position.applyAxisAngle(new T.Vector3(0,1,0),p.rotation.y);wave.rotation.y=p.rotation.y;mats.push([wave,wave.scale.x])
   }
 }
 pond(front,1.08,3.24,.68,1.56);
 const bridge=group(front,1.08,0,3.25);
 for(let j=-8;j<=8;j++){
   let x=j*.118,y=.07+.39*(1-(j/8)**2);
   box(bridge,0x9d4b20,x,y,0,.125,.121,.78);box(bridge,ice,x,y+.074,0,.13,.04,.79);
   for(let d of [-1,1]){
     if(j%2===0){
       cyl(bridge,red,x,y+.18,d*.357,.042,.39);orb(bridge,gold,x,y+.396,d*.357,.067)
     }
     if(j<8)beam(bridge,red,[x,y+.32,d*.357],[x+.118,.78-.39*((j+1)/8)**2,d*.357],.043)
   }
 }
 house(front,-1.17,1.91,.85,1.43,.18);
 const street=scenery[1];
 house(street,-.91,2.99,.81,1.53,.57);
 house(street,.89,3.13,.83,1.26,-.51);
 for(let d of [-1,1])cyl(street,wood,1.28*d,1.08,3.95,.045,2.16);
 for(let j=-3;j<=3;j++){
   let y=1.89+.25*(j/3)**2;
   lantern(street,j*.399,y,3.95,.6);
   if(j<3)beam(street,gold,[j*.399,y,3.95],[(j+1)*.399,1.89+.25*((j+1)/3)**2,3.95],.012)
 }
 const lake=scenery[2];
 pond(lake,0,3.57,1.39,1.03);house(lake,0,2.87,1.16,1.59,.25,true);
 pine(lake,1.47,3.63,.76);
 const stall=scenery[3];
 house(stall,0,2.98,1.22,1.65,0,true);
 box(stall,red,0,.49,3.91,1.83,.68,.49);box(stall,gold,0,.83,3.91,1.93,.064,.56);
 for(let j=-4;j<=4;j++){
   let u=group(stall,j*.18,.84,3.91);u.rotation.z=-j*.055;
   cyl(u,gold,0,.22,0,.011,.5);
   for(let k=0;k<3;k++)orb(u,k===1?0xff6105:0xe50707,0,.17+k*.126,0,.076)
 }
 const grove=scenery[4];pine(grove,-.62,3.1,1.31);pine(grove,.37,2.72,.83);
 const man=group(grove,.33,0,3.91);
 orb(man,ice,0,.425,0,.464,.49,.46);orb(man,ice,0,1,0,.367);
 for(let k of [-1,1])orb(man,coal,.13*k,1.054,.345,.038);
 part(man,coneGeo,0xf56c04,0,.95,.443,.073,.224,.073).rotation.x=PI/2;
 cyl(man,red,0,.811,0,.366,.126);box(man,red,.17,.674,.39,.129,.34,.07);
 part(man,coneGeo,red,0,1.461,0,.373,.49,.373);orb(man,ice,0,1.717,0,.084);
 for(let k of [-1,1])beam(man,wood,[.309*k,.53,0],[.74*k,.928,0],.04);
 const wishes=scenery[5];
 cyl(wishes,wood,0,.87,3.17,.16,1.74);
 for(let j=0;j<13;j++){
   let a=j*2.4,x=sin(a)*(j%3===0?.47:.96),z=3.17+cos(a)*.78,y=1.72+rnd()*.67;
   beam(wishes,wood,[0,.67,3.17],[x,y,z],.058);
   for(let i=0;i<13;i++)orb(wishes,i%3?0xbf1910:0xff5733,x+rnd()*.62-.31,y+rnd()*.37,z+rnd()*.53-.26,.131);
   orb(wishes,ice,x,y+.39,z,.32,.079,.32);
   cyl(wishes,gold,x,y-.24,z,.011,.55);
   box(wishes,red,x,y-.64,z,.137,.34,.054).rotation.z=x*.25;
   if(j%4===0)lantern(wishes,x,y-.12,z+.24,.63)
 }
 
 const sheep=group(town,-.72,0,3.95);
 sheep.name='瑞雪 · 铃铛羊';
 const body=group(sheep),head=group(sheep,0,1.188,.37),tail=group(sheep,0,.747,-.537);
 const fluff=0xfff3d9,apricot=0xffdeb2;
 const smooth=new T.SphereGeometry(1,20,14);
 const plush=(g,col,x,y,z,a,b=a,d=a,l=false)=>part(g,smooth,col,x,y,z,a,b,d,l);
 // Small, softly shaded locks spread over each ellipsoid, including its back.
 const tuftGeo=new T.SphereGeometry(1,10,7);
 const curlGeo=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:16},(_,i)=>{
   const a=i*.42,r=.61-i*.034;
   return new T.Vector3(r*cos(a),r*sin(a),.74+i*.014)
 })),15,.159,5,false);
 function fleece(g,cy,rx,ry,rz,n,size,mask){
   plush(g,fluff,0,cy,0,rx,ry,rz);
   for(let i=0;i<n;i++){
     const a=i*2.39996,y=2*(i+.5)/n-1,r=Math.sqrt(1-y*y),x=r*sin(a),z=r*cos(a);
     if(mask&&mask(x,y,z))continue;
     const k=size*(1+.13*sin(i*17.13)),px=x*rx*.95,py=cy+y*ry*.95,pz=z*rz*.95;
     const tuft=part(g,tuftGeo,[0xfff9e9,0xffebcc,0xfff4de,0xffefd7][i%4],px,py,pz,k,k*.95,k*.88);
     tuft.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(x,y,z));
     tuft.rotateZ(a*3);
     if(i%3!==0)part(g,curlGeo,0xfff7df,px,py,pz,k,k,k*.89).quaternion.copy(tuft.quaternion)
   }
 }
 for(const side of [-1,1])for(const front of [-1,1]){
   const x=side*.208,z=front*.316+side*.035;
   plush(body,0x573021,x,.072,z+.016,.101,.078,.116);
   plush(body,0xffe6bf,x,.242,z,.103,.198,.11);
   plush(body,fluff,x,.357,z,.135,.146,.134)
 }
 fleece(body,.669,.431,.362,.553,114,.103);
 fleece(head,.075,.438,.402,.413,110,.092,(x,y,z)=>z>.42&&y<.41&&Math.abs(x)<.77);
 plush(tail,fluff,0,0,-.04,.127,.132,.134);
 for(let i=0;i<7;i++)orb(tail,0xfff4df,.087*sin(i),.087*cos(i),-.113,.059);
 // A cream muzzle set forward of the wool. Eyes, reflections and smile turn with it.
 plush(head,apricot,0,.006,.206,.387,.335,.318);
 plush(head,0xffe3bc,0,-.086,.397,.223,.155,.153);
 const ears=[],eyes=[];
 for(const k of [-1,1]){
   const ear=group(head,k*.363,.101,.035);ears.push(ear);
   plush(ear,fluff,k*.156,-.114,.013,.258,.124,.091).rotation.z=-k*.62;
   plush(ear,0xffb49b,k*.169,-.123,.062,.202,.085,.053).rotation.z=-k*.62;
   plush(ear,0xffc3a5,k*.192,-.159,.08,.141,.062,.038).rotation.z=-k*.62;
   batch(ear);
   const curve=Array.from({length:17},(_,i)=>{
     const f=i/16;
     return new T.Vector3(k*(.234+.228*f),.36+.182*sin(f*2.49)-.048*f,.008-.16*f)
   });
   for(let i=0;i<16;i++){
     const v=curve[i],r=.092-.0039*i;
     plush(head,i%3?0xcd803c:0xb97134,v.x,v.y,v.z,r,r*.91,r*.89)
   }
   const eye=group(head,k*.164,.052,.488);
   eye.rotation.y=k*.36;
   plush(eye,0x532915,0,0,0,.063,.069,.037);
   plush(eye,0x281712,0,.006,.014,.056,.058,.035);
   plush(eye,0xffffff,-.018,.026,.046,.016,.015,.007,true);
   plush(eye,0xffc066,.016,-.032,.039,.009,.006,.004,true);
   batch(eye);eyes.push(eye);
   plush(head,0xffc0a0,k*.254,-.031,.443,.059,.026,.009).rotation.y=k*.63;
   const smile=j=>[k*j*.014,-.099-.024*sin(j*PI/6)+.001*j,.551-.0014*j];
   for(let i=0;i<6;i++)beam(head,0x582718,smile(i),smile(i+1),.007)
 }
 plush(head,0x633021,0,-.054,.548,.041,.025,.02);
 beam(head,0x582718,[0,-.062,.55],[0,-.099,.55],.007);
 for(let i=-2;i<=2;i++){
   const x=i*.117,y=.313+.016*cos(i*3)-.013*i*i,z=.346-.018*i*i;
   part(head,tuftGeo,fluff,x,y,z,.096,.102,.093);
   part(head,curlGeo,0xfff9e6,x,y,z,.095,.096,.094).rotation.z=.85*i
 }
 // Overlapping crimson wraps and stitched plum flowers around the full collar.
 function flower(g,x,y,z,angle,r){
   const knot=group(g,x,y,z,angle);
   for(let j=0;j<5;j++){
     const a=j*tau/5;
     orb(knot,0xffca62,r*sin(a),r*cos(a),0,r*.54,r*.79,.008).rotation.z=-a
   }
   orb(knot,0xffe690,0,0,.006,r*.52,r*.52,.01,true)
 }
 for(let j=0;j<3;j++){
   const band=group(body,0,.807+j*.053,.361);
   band.rotation.z=(j-1)*.105;
   plush(band,0xa51116,0,0,0,.485,.103,.474);
   for(let i=0;i<70;i++){
     const a=tau*i/70;
     orb(band,i%2?0xb71318:0xc62420,.475*sin(a),0,.461*cos(a),.035,.05,.035).rotation.z=i%2?.33:-.33
   }
 }
 for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12;
   flower(body,.515*sin(a),.861,.361+.496*cos(a),a,.029)
 }
 const ribbons=[];
 for(let i=0;i<2;i++){
   const end=group(sheep,.401,.876-i*.073,.238);ribbons.push(end);
   const length=i?.62:.739;
   for(let j=0;j<18;j++){
     const f=j/17;
     plush(end,j%2?0xba1013:0xc41b17,.134*f,.053*sin(f*6),-length*f,.052,.092,.056)
   }
   for(let j=1;j<=2;j++){
     const f=j*.38;
     flower(end,.134*f+.051,.053*sin(f*6),-length*f,PI/2,.029)
   }
   for(let j=-2;j<=2;j++)beam(end,0xffbe48,[.134,j*.032,-length],[.154,.036*j-.061,-length-.11],.011);
   batch(end)
 }
 const charm=group(sheep,0,.792,.868);
 cyl(charm,0xf8aa29,0,-.027,0,.028,.079);
 plush(charm,0xe89b21,0,-.118,0,.098,.104,.093);
 cyl(charm,0xffda65,0,-.122,0,.105,.018,true);
 plush(charm,0xfff2ac,-.036,-.074,.073,.019,.014,.009,true);
 orb(charm,0x502414,0,-.152,.087,.017);
 beam(charm,0x502414,[0,-.15,.091],[0,-.21,.049],.006);
 batch(charm);
 shadow(land,-.72,3.96,1.99,1.51,.06);markers.push([sheep,new T.Vector3(0,.94,.23),'pet',.83]);
 const rigid=group(town);
 scene.updateMatrixWorld(true);
 // Detach moving lights before combining the static mesh batches.
 lanterns.forEach(n=>town.attach(n));glows.forEach(([n])=>{if(!lanterns.includes(n.parent))town.attach(n)});
 for(let base of scenery){
   base.children.filter(o=>o.material===shadowMat||o.material===lightPool).forEach(o=>land.attach(o));rigid.attach(base)
 }
 rigid.attach(details);rigid.attach(tower);batch(rigid,true);batch(body);batch(tail);
 const face=group(head);head.children.filter(n=>n.isMesh).forEach(n=>face.attach(n));batch(face);
 lanterns.forEach(n=>{
   let f=group(n);n.children.filter(o=>o.isMesh).forEach(o=>f.attach(o));batch(f)
 });
 // Distant scenery is only visible when looking out from street level.
 await yieldTown();
 const outskirts=await buildOutskirts({T,scene,group,box,cyl,orb,part,beam,plush,coneGeo,batch,house,markers,rnd,shadow,snowBase,pine,pool,halo});
 // A single rig for both eye-level and chase views. +Z is the doll's front.
 const hero=group(scene),player=silkToys(T,group,hero,false,{coat:0xb51119});
 const cuffs=[];
 for(const [j,arm] of player.arms.entries()){
   const d=j?1:-1;
   const wrist=group(arm,0,-.345,.008);cuffs.push(wrist);
   cyl(wrist,0x8b1412,0,0,0,.119,.075);
   for(const h of [-.033,.034])cyl(wrist,0xf6ba4a,0,h,0,.12,.009);
   for(let n=0;n<12;n++)orb(wrist,0xffdd84,.119*sin(n*PI/6),0,.119*cos(n*PI/6),.009,.019,.009);
   plush(wrist,0xffc49a,0,-.098,0,.083,.097,.064);
   plush(wrist,0xffc197,-d*.076,-.104,.025,.037,.065,.033).rotation.z=-d*.48;
   for(let f=0;f<4;f++)plush(wrist,0xffcba9,d*(f-1.5)*.036,-.17+Math.abs(1.6-f)*.013,0,.022,.054,.032);
   batch(wrist)
 }
 shadow(hero,0,0,1.46,1.09,.049);
 function dress(time,w){
   const follow=w.view==='follow',reach=w.stride,beat=sin(w.phase)*reach;
   hero.visible=!w.free&&feature!=='film';
   if(!hero.visible)return;
   player.head.visible=follow;
   hero.position.set(w.pos.x,.008,w.pos.z);hero.rotation.y=(follow&&tour?tour.heading??w.yaw:w.yaw)+PI;
   hero.scale.setScalar(follow?1:1.04);
   player.body.scale.z=follow?1.13:.85;
   player.head.rotation.set(.03*sin(time*2),.068*sin(time),.031*beat);
   player.body.rotation.y=.058*beat;
   const elapsed=time-w.wave;
   const lift=elapsed>=0&&elapsed<2.4?Math.min(1,elapsed*2.7,(2.4-elapsed)*2.4):0;
   const wave=lift*lift*(3-2*lift);
   player.arms.forEach((arm,j)=>{
     const side=j?1:-1,q=j?0:wave;
     arm.rotation.order='YXZ';
     arm.position.z=follow?.003:.095;
     arm.position.x=side*(follow?.272:.247);
     arm.scale.x=arm.scale.z=follow?1.02:.81;
     cuffs[j].scale.setScalar(follow?1:.75);
     if(follow){
       arm.rotation.set(-.38*side*beat,0,side*(.22+q*(2+.24*sin(time*9))));
       arm.scale.y=1.04;
     }else{
       const swing=.5*(reach-side*beat);
       arm.scale.y=1.19+.09*q;
       arm.rotation.set(-.63-.75*swing+.03*sin(time*2.3)-1.38*q+.75*q*swing,-side*(.037+.102*swing+.226*q),.009);
     }
     cuffs[j].rotation.x=.075*side*reach*cos(w.phase-.3)-.12*q;
     cuffs[j].rotation.z=.04*beat+q*.31*sin(elapsed*7);
     const leg=player.legs[j];
     leg.position.z=follow?0:.063;
     leg.scale.z=follow?1.05:1.34;
     leg.rotation.x=.52*beat*side;
     leg.position.y=.38+.06*Math.max(0,-side*cos(w.phase))*reach-.038*beat*beat
   });
   if(follow){
     const pitch=Math.max(-1.02,Math.min(.15,w.pitch-.14));
     const d=(comfortable?2.3:tour?3.32:2.95)/Math.sqrt(w.magnification);
     const dt=Math.max(0,Math.min(.08,time-(w.camAt??time)));w.camAt=time;
     const offset=tour?.held ? (comfortable?.24:.57) : 0;
     w.shoulder=(w.shoulder||0)+(offset-(w.shoulder||0))*(1-Math.exp(-dt*2.6));
     const dx=sin(w.yaw),dz=cos(w.yaw);
     let r=d,hard=d;
     for(let s=.18;s<=d+(comfortable?.36:0);s+=.08){
       const x=w.pos.x+s*dx+w.shoulder*dz,z=w.pos.z+s*dz-w.shoulder*dx;
       if(!allowed(x,2.12-s*Math.tan(pitch),z)||outskirts.locals.some(v=>{
         const m=v.root.matrixWorld.elements;
         return v.root.visible&&Math.hypot(m[12]-x,m[14]-z)<.51&&2.12-s*Math.tan(pitch)<1.93*v.root.scale.y
       })){hard=Math.min(d,Math.max(.46,s-.18));r=Math.max(.46,hard-(comfortable?.36:0));break}
     }
     w.boom=Math.min(hard,(w.boom??r)+(r-(w.boom??r))*(1-Math.exp(-dt*3)));
     r=w.boom;
     const lift=w.lift=comfortable?(w.lift||0)+(Math.max(0,1-r/2.3)-(w.lift||0))*(1-Math.exp(-dt*2)):Math.max(0,1-r/2.6);
     camera.position.set(w.pos.x+r*dx+w.shoulder*dz,2.12-r*Math.tan(pitch)+.68*lift,w.pos.z+r*dz-w.shoulder*dx);
     camera.rotation.x=pitch-.17-(comfortable?.08:.48)*lift;
     camera.rotation.y+=Math.atan2(w.shoulder,r+2.4)
   }else{
     // Keep the horizon level while the limbs move.
     const x=camera.position.x-.376*sin(w.yaw),z=camera.position.z-.376*cos(w.yaw);
     if(comfortable){
       const dt=Math.max(0,Math.min(.06,time-(w.camAt??time)));w.camAt=time;
       w.eye=allowed(x,camera.position.y,z)?Math.min(.27,(w.eye||0)+dt*.54):Math.max(0,(w.eye||0)-dt*2);
       const ex=w.pos.x-w.eye*sin(w.yaw),ez=w.pos.z-w.eye*cos(w.yaw);
       if(allowed(ex,camera.position.y,ez)){camera.position.x=ex;camera.position.z=ez}
     }else if(allowed(x,camera.position.y,z)){
       camera.position.x=x;camera.position.z=z
     }
   }
 }
 // Reflect the moving lake cast only. Exclude terrain and the lake plane itself.
 const reflected=new T.PerspectiveCamera(),lakeTarget=new T.WebGLRenderTarget(compactGPU?256:384,compactGPU?256:384);
 reflected.layers.set(1);
 for(const light of [sun,rim,lit])light.layers.enable(1);
 const projected=new T.Matrix4();
 const iceFilm=new T.Mesh(new T.CircleGeometry(1,48),new T.ShaderMaterial({
   uniforms:{source:{value:lakeTarget.texture},projected:{value:projected},tick:{value:0}},
   vertexShader:`uniform mat4 projected; varying vec4 uvp; varying vec2 at;
    void main(){vec4 w=modelMatrix*vec4(position,1.);at=w.xz;uvp=projected*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform sampler2D source; uniform float tick; varying vec4 uvp; varying vec2 at;
    void main(){
      vec2 p=uvp.xy/uvp.w*.5+.5;
      p.x+=.0017*sin(at.y*35.+tick*1.4);
      vec4 c=texture2D(source,clamp(p,.001,.999));
      gl_FragColor=vec4(c.rgb*vec3(.83,.94,1.),c.a*.41);
    }`,depthWrite:false,transparent:true
 }));
 iceFilm.rotation.x=-PI/2;iceFilm.position.set(0,.019,-14.2);iceFilm.scale.set(5.93,3.57,1);scene.add(iceFilm);
 const lakeBounds=new T.Sphere(iceFilm.position,6);
 let nextIce=-1;
 function icePass(time){
   iceFilm.visible=frustum.intersectsSphere(lakeBounds)&&(camera.userData.map?zoom>2.4:camera.position.z<-4);
   iceFilm.material.uniforms.tick.value=time;
   if(!iceFilm.visible||time<nextIce&&time>nextIce-.12)return;
   nextIce=time+(compactGPU?.11:.075);
   reflected.position.copy(camera.position);reflected.position.y=.038-camera.position.y;

   // Reconstruct from the view vector for orbit cameras as well.
   camera.getWorldDirection(q);q.y*=-1;reflected.lookAt(q.add(reflected.position));
   reflected.projectionMatrix.copy(camera.projectionMatrix);reflected.updateMatrixWorld();
   projected.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
   renderer.setRenderTarget(lakeTarget);renderer.render(scene,reflected);renderer.setRenderTarget(null)
 }
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(512,512);
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,far:42});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.001;sun.shadow.normalBias=.024;
 scene.add(sun.target);sheep.traverse(o=>{if(o.isMesh)o.castShadow=true});
 hero.traverse(o=>{if(o.isMesh)o.castShadow=true});
 // A single repeated highlight along each wet stone lane.
 const sheen=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec3 p;varying vec2 at;void main(){p=(modelMatrix*vec4(position,1.)).xyz;at=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 p; varying vec2 at;
   void main(){
     float h=abs(fract(at.y*6.+.5)-.5);
     float shine=exp(-h*h*19.)*pow(abs(2.*at.x-1.),2.);
     float grain=.66+.22*sin(90.*p.x+120.*p.z)+.12*cos(30.*p.z-24.*p.x);
     float grazing=1.-abs(normalize(cameraPosition-p).y);
     gl_FragColor=vec4(1.,.56,.16,shine*grain*grazing*.47);
   }`
 });
 for(let j=0;j<6;j++){
   const road=group(outskirts.world,0,0,0,j*PI/3);
   const reflection=new T.Mesh(plane,sheen);
   reflection.scale.set(1.78,12.816,1);reflection.position.set(0,-.014,11.768);
   reflection.rotation.x=-PI/2;road.add(reflection)
 }
 const mist=new T.FogExp2(0x29466a,.036);
 const focus=new T.Vector3(),aim=new T.Vector3();
 const q=new T.Vector3();
 let resolution=0,lastShadow=-1,shadowMode;
 function render(ctx,time,angle,zoom,lamp,pet,size,hits,elevation,walk,placeId=0,guest){
   const newSize=Math.min(walk?(compactGPU?1024-160*qualityDrop:1540):(compactGPU?860-96*qualityDrop:1090),Math.max(520,Math.round(size/32)*32));
   const aspect=walk?walk.w/walk.h:1;
   const rw=Math.round(newSize*Math.min(1,aspect)),rh=Math.round(newSize/Math.max(1,aspect));
   if(resolution!==rw*10000+rh){resolution=rw*10000+rh;renderer.setSize(rw,rh,false)}
   camera.aspect=aspect;camera.near=.035;
   outskirts.horizon.visible=!!walk;scene.fog=walk?mist:null;
   camera.userData.map=!walk;camera.far=walk?60:155;
   if(walk){
     town.rotation.y=0;
     camera.fov=aspect<1?(walk.view==='follow'?74:70):60;camera.zoom=walk.magnification;
     camera.position.copy(walk.pos);
     camera.rotation.set(walk.pitch,walk.yaw,0,'YXZ');dress(time,walk)
   }else{
     hero.visible=false;town.rotation.y=0;
     camera.fov=37;camera.zoom=1;
     const radius=91/zoom;
     const a=stops[placeId].a*step;
     const r=mapFocused?stops[placeId].z:0;
     aim.set(r*sin(a),mapFocused?1.48:1.1,r*cos(a));
     focus.lerp(aim,mapBlend);
     camera.position.set(radius*Math.cos(elevation)*sin(angle),radius*Math.sin(elevation),radius*Math.cos(elevation)*cos(angle)).add(focus);
     camera.lookAt(focus)
   }
   camera.updateProjectionMatrix();
   {
     const visitor=walk||guest;
     outskirts.animate(time,visitor.friend,time-visitor.greetAt,lamp,camera)
   }
   mats.forEach(([o,v],j)=>o.scale.x=v*(.6+.49*sin(time*3+j*163)));
   sheep.visible=!walk||camera.position.distanceToSquared(sheep.position)<225;
   sheep.position.y=0;
   sheep.rotation.y=-.74;
   head.rotation.z=.046*sin(time*1.5)+.095*Math.max(0,1-pet/2);
   head.rotation.x=.028*sin(time*2.4)-.188+(pet>0&&pet<1.2?.15*sin(pet*PI/1.2):0);
   const response=pet>=0&&pet<1.6?sin(pet*PI/1.6):0;
   head.rotation.y=.47+.092*sin(time*.67)+.23*response;
   ribbons.forEach((end,i)=>{end.rotation.x=(i?-.32:.15)+.071*sin(time*2.9+i);end.rotation.y=-.30-.04*sin(time*2.5+i)})
   body.scale.y=1+.011*sin(time*2.25);
   ears.forEach((ear,n)=>ear.rotation.z=(n?1:-1)*(.056*sin(time*2+n)+response*.26*sin(pet*9+n)));
   charm.rotation.z=.058*sin(time*2)+response*.24*sin(pet*7);
   tail.rotation.y=(.16+response*.38)*sin(time*5);
   eyes.forEach(o=>o.scale.y=Math.min(1,.09+Math.abs(time%3.5-1.4)*10));
   lanterns.forEach((o,i)=>o.rotation.z=.07*sin(time*1.7+i));
   glows.forEach(([o,k],i)=>{
     const flicker=Math.max(0,Math.min(1,(lamp-i*.04)*4));o.material.opacity=k*(1+.21*sin(time*3+i)+flicker);o.scale.setScalar(1.26+1.57*flicker)
   });
   warm.intensity=.55+Math.max(0,Math.min(1,lamp*1.6))*.87;
   {
     camera.updateMatrixWorld();
     frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
     updateTiles()
   }
   const center=walk?walk.pos:focus;
   sun.target.position.set(center.x,0,center.z);
   sun.position.set(center.x+9,14,center.z+8);
   renderer.shadowMap.autoUpdate=false;
   icePass(time);
   const mode=walk?walk.view:'globe';
   const changed=mode!==shadowMode;
   if(changed){
     shadowMode=mode;
     hero.traverse(o=>{if(o.isMesh)o.castShadow=mode==='follow'})
   }
   renderer.shadowMap.needsUpdate=changed||!sun.shadow.map||((!!walk||zoom>2)&&time-lastShadow>=(compactGPU?.14+qualityDrop*.055:.068));
   if(renderer.shadowMap.needsUpdate)lastShadow=time;
   renderer.render(scene,camera);
   if(walk)ctx.drawImage(renderer.domElement,0,0,walk.w,walk.h);
   else ctx.drawImage(renderer.domElement,-473,-473,946,946);
   const order=[];
   markers.forEach(([o,p,kind,r,model=0])=>{
     if(!walk)return;
     if(walk&&kind.startsWith('local')&&(!o.visible||!o.parent.visible))return;
     if(!model&&(kind.startsWith('fair')||kind.startsWith('local')||kind.startsWith('friend')||kind==='streetLamp')&&!walk)return;
     q.copy(p).applyMatrix4(o.matrixWorld);
     if(!walk&&q.z<-.63&&elevation<.85)return;
     let distance=camera.position.distanceTo(q);
     if(walk&&distance>(kind==='lights'||kind==='streetLamp'?5:9))return;
     q.project(camera);
     if(q.z>1||q.z< -1)return;
     if(walk)order.push([(q.x+1)*walk.w/2,(1-q.y)*walk.h/2,Math.max(24,Math.min(kind==='streetLamp'?43:108,r*walk.h*camera.projectionMatrix.elements[5]/(2*distance))),kind==='streetLamp'?'lights':kind,distance]);
     else order.push([q.x*473,-q.y*473,Math.max(43,r*1470/distance),kind,distance])
   });
   hits.push(...order.sort((a,b)=>b[4]-a[4]))
 }
 let ceremony;
 function renderCeremony(args){
   if(!ceremony)ceremony=createCeremony({T,group,box,cyl,orb,beam,batch,renderer});
   resolution=0;
   ceremony(args)
 }
 return {render,renderCeremony,scene,camera,town,locals:outskirts.locals,walls:outskirts.walls}
}

