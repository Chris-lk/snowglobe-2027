'use strict';
// Artist-authored cross sections in the reference sheet's pixel coordinates.
// Each closed volume has a pair of UV charts sharing a silhouette.
function silkToys(T,group,actor,girl,local=null){
 const shapes=art.silkShapes??=new Map();
 const sheet=art.silkSheet??=new T.Texture(art.toys27);sheet.needsUpdate=true;sheet.anisotropy=4;
 const profile=art.silkProfile??=new T.Texture(art.profile27);profile.needsUpdate=true;profile.anisotropy=4;
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{variant:{value:local?.variant??2},tint:{value:new T.Color(local?.coat??0xffffff)},style:{value:local?(local.elder?2:1):0},profile:{value:profile},sheet:{value:sheet},blink:{value:0}},
   vertexShader:`attribute vec2 rearUV;attribute vec3 flank;varying vec3 profileUV;attribute float facing;varying vec2 front,back;varying float turn;
     void main(){profileUV=flank;front=uv;back=rearUV;turn=facing;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`uniform float variant;uniform vec3 tint;uniform float style;uniform sampler2D sheet,profile;varying vec3 profileUV;uniform float blink;varying vec2 front,back;varying float turn;
     void main(){
       vec2 pt=front;
       vec2 q=vec2(pt.x*1774.,(1.-pt.y)*887.);
       float cx=q.x>750.?1111.:234.;
       float zone=1.-smoothstep(.54,1.,length(vec2((abs(q.x-cx)-51.)/47.,(q.y-273.)/42.)));
       float mood=(variant-2.)*zone;
       pt.x+=sign(q.x-cx)*mood*.00137;
       pt.y+=mood*(q.y-273.)*.000066;
       float dx=(abs(q.x-cx)-51.)/34.;
       float dy=(q.y-273.)/31.;
       float lid=blink*(1.-smoothstep(.78,1.1,length(vec2(dx,dy))));
       pt.y-=lid*clamp((dy+.1)*3.,-1.,1.)*.032;
       vec3 a=texture2D(sheet,pt).rgb;
       vec3 b=texture2D(sheet,back).rgb;
       float f=smoothstep(-.34,.34,turn);
       vec3 rgb=mix(b,a,f);
       if(profileUV.z>0.){
         float blend=1.-smoothstep(.32,.66,abs(turn));
         rgb=mix(rgb,texture2D(profile,profileUV.xy).rgb,blend);
       }
       if(style>0.){
         float blush=1.-smoothstep(.0,1.,length(vec2((abs(q.x-cx)-73.)/26.,(q.y-308.)/14.)));
         rgb=mix(rgb,vec3(1.,.41,.33),blush*.18*smoothstep(.2,.6,turn));
         if(q.y>353. && q.y<755.){
           float cloth=1.-smoothstep(.16,.52,min(rgb.r,rgb.b));
           float l=dot(rgb,vec3(.36,.5,.14));
           vec3 dye=tint*(.24+2.6*l)+vec3(l*l*.36);
           float gold=smoothstep(.28,.55,rgb.r)*smoothstep(.15,.38,rgb.g)*smoothstep(.14,.36,rgb.r-rgb.b);
           rgb=mix(rgb,dye,cloth*(1.-gold));
         }
         if(style>1. && q.y<348. && (q.y<232.||abs(q.x-cx)>87.||turn<.1)){
           float silver=1.-smoothstep(.24,.58,rgb.r);
           rgb=mix(rgb,vec3(.48,.46,.45)+rgb*.84,silver);
         }
       }
       gl_FragColor=vec4(rgb*(.88+.12*abs(turn)),1.);
     }`
 });
 actor.userData.fabric=mat.uniforms.blink;
 const scale=.0026;
 const front=girl?234:1111,rear=girl?667:1548;
 const attach=(p,x,y,z=0)=>group(p,x*scale,(847-y)*scale,z*scale);
 const body=attach(actor,0,847),head=attach(actor,0,236);
 const solid=(p,color,x,y,z,a,b=a,d=a)=>{
   const m=new T.Mesh(art.silkOrb??=new T.SphereGeometry(1,18,12),new T.MeshPhongMaterial({color,emissive:new T.Color(color).multiplyScalar(.18)}));
   m.position.set(x*scale,y*scale,z*scale);m.scale.set(a*scale,b*scale,d*scale);p.add(m);return m
 };
 // Combine surfaces on the same joint, keeping all vertices and UV charts.
 // Only geometry is shared. Expressions, outfit colours and joints are per actor.
 const joints=new Map();
 function volume(p,rows,originY=847,originX=0,N=24){
   if(!joints.has(p))joints.set(p,[]);
   joints.get(p).push([rows,originY,originX,N])
 }
 function geometry(p,parts){
   const key=JSON.stringify([!!girl,p===body,parts]);
   if(shapes.has(key))return shapes.get(key);
   const points=[],uv=[],tri=[],back=[],facing=[],flank=[];
   for(const [rows,originY,originX,N] of parts)for(const side of [1,-1]){
     const start=points.length/3;
     rows.forEach(([y,r,depth,width=r,x=0,z=0,xUV=x,by=y,bw=width,bx=xUV],j)=>{
       for(let n=0;n<=N;n++){
         const a=Math.PI*(n/N-.5),s=Math.sin(a),c=Math.cos(a);
         const nose=N===48&&side>0?11*Math.exp(-((s/.1)**2+((y-294)/10)**2)):0;
         points.push((x-originX+r*s)*scale,(originY-y)*scale,(z+side*depth*c+nose)*scale);
         // Distribute the brocade around the side seam rather than projecting it flat.
         const u=p===body||originX!==0 ? .974*(.32*s+.68*a/(Math.PI*.5)) : s*(1-.024*s*s);
         uv.push((front+xUV+width*u)/1774,1-y/887);
         back.push((rear-bx-bw*u)/1774,1-by/887);
         facing.push(side*c);
         const skull=N===48;
         const xx=(girl?464:1316)-side*c*depth*(girl?2.05:1.91);
         const yy=girl?192+(y-99)*2.24:106+(y-56)*2.22;
         flank.push(xx/1774,1-yy/887,skull?1:0);
         if(j&&n){
           const b=start+j*(N+1)+n;
           if(side===1)tri.push(b-N-2,b-N-1,b,b-N-2,b,b-1);
           else tri.push(b,b-N-1,b-N-2,b-1,b,b-N-2)
         }
       }
     })
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('rearUV',new T.Float32BufferAttribute(back,2));g.setAttribute('facing',new T.Float32BufferAttribute(facing,1));g.setAttribute('flank',new T.Float32BufferAttribute(flank,3));g.setIndex(tri);
   shapes.set(key,g);return g
 }
 const girlRows=[[99,1,1],[102,43,40],[120,81,75],[153,119,106],[190,134,128],[235,137,132,133],[254,133,131,129],[282,120,122,115],[294,116,117,110],[306,111,110,104],[326,94,86,88],[341,65,64,59],[349,34,29,28],[351,1,1]];
 const boyRows=[[56,1,1],[60,40,33],[78,89,76],[110,123,108],[157,149,135],[197,161,146,156],[241,163,147,157],[266,157,141,149],[292,145,130,138],[314,116,106,113],[334,84,80,77],[347,47,43,41],[351,1,1]];
 if(!local)solid(body,0xf2ae82,0,499,0,42,53,42);
 const skullRows=girl?girlRows:boyRows;
 volume(head,local?.cap?skullRows.map(([y,r,z,w])=>y<220?[220+(y-220)*.6,r*.9,z*.9,w]:[y,r,z,w]):skullRows,236,0,48);
 const legs=[];
 for(const d of [-1,1]){
   if(!local?.cap){if(girl){
     volume(head,[[48,1,1,1,104*d,0,108*d],[58,38,33,30,107*d,0,105*d],[87,63,57,59,119*d,0,123*d],[127,72,68,67,127*d,0,127*d],[157,57,57,49,134*d,0,139*d],[181,29,27,24,138*d,0,138*d],[184,1,1,1,139*d]],236);
     volume(head,[[96,1,1,1,d*103,100],[110,20,11,20,d*107,105],[134,27,15,28,d*113,108],[149,12,7,14,d*110,103],[150,1,1,1,d*110,103]],236);
     volume(head,[[170,1,1,1,139*d,-36],[202,14,13,13,149*d,-36],[225,6,6,6,147*d,-36],[257,9,9,9,148*d,-36],[317,18,15,15,150*d,-36],[321,1,1,1,150*d,-36]],236);

   }else{
     volume(head,[[22,1,1,1,d*117],[29,29,25,29,d*116],[62,57,45,54,d*114],[93,56,51,53,d*115],[133,29,28,26,d*121],[145,1,1,1,d*116]],236);
     volume(head,[[286,1,1,1,d*129,-24],[310,12,13,10,d*137,-24],[362,11,11,10,d*137,-24],[380,32,31,28,d*139,-24],[397,33,33,31,d*139,-24],[414,20,21,16,d*139,-24],[418,1,1,1,d*139,-24]],236)
   }
   }
   const boot=girl?47:55;
   const leg=girl?[[691,1],[720,33],[747,42],[769,43],[780,38],[818,41],[835,43],[845,37],[846,1]]:[[576,1],[595,51],[649,54],[713,56],[742,48],[750,42],[813,44],[830,46],[842,44],[844,1]];
   const foot=local?attach(actor,boot*d,662):body;legs.push(foot);
   volume(foot,leg.map(([y,r])=>[y,r,r*(y>790?1.41:1),r*.85,boot*d,y>790?17:0,boot*d, y,r*.79,(girl?47:52)*d]),local?662:847,local?boot*d:0,18)
 }
 volume(body,girl?[[351,1,1],[356,74,68,81],[371,96,86,94],[399,84,78,77],[443,87,76,61],[510,101,86,70],[557,124,98,94],[606,161,118,144],[629,170,122,161],[649,159,111,154],[655,135,91,125],[676,122,93,111],[716,134,105,127],[724,102,77,65],[725,1,1]]:[[347,1,1],[358,51,55,46],[382,75,69,65],[414,85,78,72],[477,98,84,71],[538,103,89,89],[595,116,99,111],[600,108,90,106],[601,1,1]]);
 if(!girl&&!local)volume(body,[[537,1,1,1,-95,53],[548,31,18,25,-97,54],[584,37,28,31,-96,59],[619,35,23,30,-96,59],[627,1,1,1,-96,56]]);
 const limbs=[];
 for(let d of [-1,1]){
   const sleeve=attach(actor,78*d,412,1);limbs.push(sleeve);
   const x=78*d;
   const rows=[[399,1,1,1,96],[416,37,40,15,97],[448,41,45,24,110],[482,47,52,31,128],[509,52,55,34,143],[527,44,47,22,159],[531,23,23,19,170],[548,17,18,11,188],[562,9,9,4,201],[564,1,1,1,201]];
   volume(sleeve,rows.map(([y,r,b,width,u])=>[y,r,b,width,x,0,d*(u-(girl?4:3)),y,width*.73,d*(u-5)]),412,x,18);
   solid(sleeve,0xffbc8a,-d*8,-136,10,11,15,10);
 }
 for(const [p,parts] of joints)p.add(new T.Mesh(geometry(p,parts),mat));
 const [hand,arm]=limbs;
 if(local){
   body.scale.set(1.16,.788,1.13);
   head.position.y=1.304;head.scale.setScalar(girl?1.17:1.025);
   for(const leg of legs){
     leg.position.y=.38;leg.scale.set(1.03,.79,1.05);
   }
   for(const a of limbs){
     a.position.y=.874;a.position.x*=1.34;a.scale.set(1.06,1.17,1.08)
   }
   return {head,body,arms:limbs,legs}
 }
 const rod=(p,x,y,z,length,rad,color)=>{
   const m=new T.Mesh(new T.CylinderGeometry(rad*scale,rad*scale,length*scale,10),new T.MeshBasicMaterial({color}));p.add(m);m.position.set(x*scale,y*scale,z*scale);return m
 };
 if(!girl){

   const candy=group(arm,0,-139*scale,24*scale);candy.rotation.z=-.98;
   rod(candy,0,84,0,205,3,0xa05523);
   for(let j=0;j<4;j++){
     solid(candy,0xce0d08,0,70+42*j,0,22);
     solid(candy,0xffefb9,-6,76+j*42,20,3)
   }
 }else{
   const lantern=group(arm,0,-143*scale,20*scale);lantern.rotation.z=-.62;
   rod(lantern,49,-13,0,110,3,0xd59836).rotation.z=1.32;rod(lantern,100,-60,0,78,2,0xffae39);
   const glow=(x,y,z,a,b,d,color=0xffdf86)=>{
     const obj=solid(lantern,color,x,y,z,a,b,d);obj.material=new T.MeshBasicMaterial({color});return obj
   };
   glow(84,-120,0,54,37,33);glow(123,-101,0,32,31,31);
   for(let j of [-1,1])glow(117+j*15,-64,0,10,34,11).rotation.z=-j*.34;
   glow(137,-95,26,5,5,4,0x391727);glow(32,-110,0,13,13,13,0xfff7ac);
   for(let j=0;j<5;j++)glow(79+12*sin(j*1.257),-119+12*cos(j*1.257),33,7,7,4,0xdf3822);
   rod(lantern,88,-184,0,52,5,0xb81d11);
   glow(79,-119,41,5,5,4,0xffdf88);
   for(const d of [-1,1]){
     glow(117+d*15,-64,10,4,22,4,0xffa454).rotation.z=-d*.34;
     glow(137,-95,d*26,5,5,4,0x391727)
   }
   glow(88,-158,0,9,8,8,0xf7a22b);
 }
 return {head,body,arm,hand}
}
