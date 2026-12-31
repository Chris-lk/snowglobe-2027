'use strict';
// Small rigid assemblies share pivots across the tabletop and street models.
function makeKeepsakes({T,group,plush,orb,cyl,beam,part,coneGeo,batch,box}){
 const wood=0x85341b,red=0xd11c16,ivory=0xffefd0,gold=0xffb947,hair=0x37191c,skin=0xffd3ac,teal=0x15515a;
 const pi=Math.PI;
 function plum(p,x,y,z,r,color=red){
   for(let n=0;n<5;n++){
     const a=n*pi*.4;
     orb(p,color,x+.57*r*Math.sin(a),y+.57*r*Math.cos(a),z,.44*r,.44*r,.25*r)
   }
   orb(p,gold,x,y,z+r*.24,.26*r,.26*r,.16*r,true)
 }
 function snowman(actor){
   const body=group(actor),head=group(actor,0,1.395,.015),eyes=group(head,0,-.044,0);
   const arm=group(actor,.326,.88,0),hand=group(actor,-.326,.88,0);
   const coat=0xf1fbff;
   plush(body,coat,0,.61,0,.452,.526,.424);
   for(let d of [-1,1])plush(body,coat,.171*d,.117,.05,.144,.117,.205);
   for(const p of [arm,hand]){
     beam(p,0x62331d,[0,0,0],[0,-.41,0],.042);
     for(const s of [-1,1])beam(p,0x62331d,[0,-.29,0],[s*.104,-.405,0],.029)
   }
   plush(body,red,0,.992,0,.398,.13,.342);
     for(let j=-3;j<=3;j++)plush(body,gold,j*.093,.993,.339*Math.sqrt(1-(j*.093/.4)**2),.011,.098,.013);
     for(let j=0;j<2;j++)plush(body,teal,0,.958+j*.067,0,.404,.013,.35);
     plush(body,red,-.225,.812,.317,.09,.21,.072).rotation.z=-.24;
     for(let j=0;j<3;j++)orb(body,hair,0,.78-j*.153,.417,.038)

   plush(head,coat,0,0,0,.482,.426,.432);
   for(const d of [-1,1]){
     const iris=group(eyes,.171*d,.012,.403,.33*d);
     plush(iris,0x36191b,0,0,0,.063,.079,.024);
     plush(iris,0x9b5521,0,-.024,.015,.051,.048,.014);
     plush(iris,0x2d171d,0,.013,.021,.047,.046,.012);
     orb(iris,0xfff9ee,-.019,.035,.035,.018,.018,.008,true);
     orb(iris,0xffd187,.026,-.035,.029,.009,.009,.005,true);
     plush(head,0xff927e,d*.264,-.123,.343,.07,.035,.023).rotation.y=d*.54
   }
   part(head,coneGeo,0xff7715,0,-.095,.498,.055,.22,.056).rotation.x=pi/2;
   for(let n=-5;n<5;n++){
     const pt=k=>[k*.014,-.178+k*k*.0014,.398+k*k*.00032];
     beam(head,0x802f25,pt(n),pt(n+1),.008)
   }
   plush(head,teal,0,.323,-.022,.532,.289,.497);
   for(let n=0;n<30;n++)plush(head,teal,.473*Math.sin(n*pi/15),.191,.419*Math.cos(n*pi/15),.076,.104,.077);
   plush(head,ivory,0,.652,0,.13);
   for(let j=0;j<32;j++){
     const a=j*pi/16;
     for(let k=0;k<4;k++){
       const h=.324+.049*k,r=Math.sqrt(1-((h-.323)/.289)**2);
       orb(head,(j+k)%4?0x1b6968:0xffca66,.53*r*Math.sin(a),h,.496*r*Math.cos(a)-.022,.019,.034,.019).rotation.z=(k%2?.37:-.37)
     }
     orb(head,ivory,.106*Math.sin(a),.656+.044*Math.sin(j*2.4),.106*Math.cos(a),.043)
   }
   for(let j=0;j<24;j++){
     const a=j*pi/12;
     orb(body,j%3?gold:ivory,.403*Math.sin(a),.993,.347*Math.cos(a),.012,.087,.012)
   }
   for(let j=0;j<5;j++)beam(body,ivory,[-.331+j*.036,.65,.334],[-.36+j*.037,.558,.347],.012);
   plum(head,.19,.229,.463,.069);
   return {body,head,eyes,hand,arm}
 }
 return {snowman,plum}
}
