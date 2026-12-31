'use strict';
function newYearLion({T,base,group,shadow,mark,beats}){
 const cloth=new T.Texture(art.lion);cloth.needsUpdate=true;cloth.anisotropy=4;
 const root=group(base),head=group(root,0,1.41,.49),coat=group(root,0,.713,-.195);
 const face=new T.ShaderMaterial({
   uniforms:{cloth:{value:cloth},blink:{value:0}},side:T.DoubleSide,
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D cloth;uniform float blink;varying vec3 v;
     vec3 sampleAt(vec2 xy){return texture2D(cloth,vec2(xy.x,1254.-xy.y)/1254.).rgb;}
     void main(){
       vec3 p=v/.00265;
       float y=305.-p.y;
       float a=abs(p.x);
       vec2 iris=vec2((a-113.)/84.,(y-319.)/69.);
       float lid=blink*(1.-smoothstep(.77,1.16,length(iris)));
       float fy=y+lid*clamp(iris.y*4.,-1.,1.)*54.;
       vec3 front=sampleAt(vec2(313.+p.x,fy));
       vec3 back=sampleAt(vec2(313.-p.x,y+627.));
       vec3 side=sampleAt(vec2(964.-p.z*.98,y));
       float flank=smoothstep(.36,.62,a/(length(p.xz)+.01)-.38);
       vec3 color=mix(mix(back,front,smoothstep(-40.,40.,p.z)),side,flank);
       gl_FragColor=vec4(color*(.945+.055*p.y/265.+.04*max(0.,p.z/230.)),1.);
     }`
 });
 // Horizontal rings around the dome, brow, muzzle and chin.
 const rows=[[38,1,1],[56,25,23],[85,52,63],[109,104,102],[135,167,136],[166,215,167],[201,249,185],[235,272,194],[271,278,194],[296,271,196],[320,270,196],[338,272,198],[352,274,201],[369,272,204],[392,270,209],[419,265,203],[446,259,188],[470,247,168],[488,208,150],[511,185,130],[532,154,103],[546,81,75],[563,51,44],[575,1,1]];
 const points=[],indices=[],N=72;
 rows.forEach(([y,r,z],j)=>{
   for(let i=0;i<N;i++){
     const a=i*2*PI/N,x=r*sin(a),front=Math.max(0,cos(a));
     const bump=(u,v,w,h)=>Math.exp(-(((Math.abs(x)-u)/w)**2+((y-v)/h)**2));
     const relief=front*(43*bump(0,375,109,65)+26*bump(0,352,38,22)+28*bump(114,319,76,68)+29*bump(131,217,97,68)+12*bump(180,445,91,49));
     points.push(x*.00265,(305-y)*.00265,(cos(a)*z+relief)*.00265);
     const k=j*N+i,next=j*N+(i+1)%N;
     if(j)indices.push(k-N,k,next,next,next-N,k-N)
   }
 });
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(points,3));shell.setIndex(indices);
 const skull=new T.Mesh(shell,face);skull.castShadow=true;head.add(skull);
 // Rounded costume pieces, each with its own UV patch on the embroidery sheet.
 const fabric=new T.MeshBasicMaterial({map:cloth});
 function piece(parent,x,y,z,rx,ry,rz,u,v,w,h,side=false){
   const g=new T.SphereGeometry(1,32,20),pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
     const s=side?-pos.getZ(i):pos.getX(i);
     g.attributes.uv.setXY(i,(u+s*w)/1254,1-(v-pos.getY(i)*h)/1254)
   }
   const m=new T.Mesh(g,fabric);m.scale.set(rx,ry,rz);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
 }
 const ears=[],legs=[];
 for(const d of [-1,1]){
   const ear=group(head,d*.512,.451,-.06);ears.push(ear);
   piece(ear,0,0,0,.246,.246,.175,313+d*186,124,83,80);
   piece(ear,0,0,-.08,.237,.237,.122,313+d*186,752,83,78);
   for(const n of [-1,1]){
     const leg=group(root,.261*d,.55,n*.492-.19);legs.push(leg);
     piece(leg,0,-.155,0,.165,.264,.182,770,1045,58,63);
     piece(leg,0,-.292,0,.181,.087,.193,748,1097,61,23);
     piece(leg,0,-.422,.05,.173,.126,.215,1148,1145,52,29)
   }
 }
 piece(coat,0,0,0,.47,.388,.849,935,924,248,113,true);
 const tail=group(coat,0,.172,-.71);
 piece(tail,0,.16,-.08,.163,.167,.17,1165,794,56,51);
 shadow(base,0,-.07,2.09,2.89,.037);
 mark(head,64,0,0,0,.81);mark(root,64,0,.71,0,.77);
 beats.push(time=>{
   const elapsed=time-(showAt[64]??-100);
   const bow=Math.sin(PI*Math.min(1,Math.max(0,elapsed/2.6)))**2;
   const sway=.065*sin(time*1.49);
   head.position.set(sway,1.408+.018*sin(time*2.1)-.327*bow,.477+.139*bow);
   head.rotation.set(.027*sin(time*1.88)+.418*bow,.23*sin(time*.95)*(1-bow),.058*sin(time*1.46));
   face.uniforms.blink.value=Math.max(0,1-Math.abs(time%4.68-2.24)*8);
   coat.rotation.x=.11*bow;coat.position.y=.713+.012*sin(time*2.1)-.052*bow;
   ears.forEach((ear,j)=>ear.rotation.z=(j?1:-1)*(.11+.051*sin(time*3.4)+bow*.21));
   legs.forEach((leg,j)=>{leg.rotation.x=(j%2?.11:-.19)*bow;leg.position.y=.55-.023*bow});
   tail.rotation.z=.69*sin(time*2.9);tail.rotation.x=.22*cos(time*3.1)
 })
}
