// 센텀의 업무 본부와 통합 학교. 클릭 대상은 공통 interior가 관리한다.
import * as THREE from 'three';
import {THEMES,canvasTex,box,cyl,sph,grp,P} from './rooms.js';
import {surface,bake,portal} from './world-room-kit.js';

const ivory='#ede9dd',walnut='#64503f',brass='#bba16a',green='#365b50',ink='#263e43';
function poster(r,x,y,z,ry,...args){const g=grp(r,x,y,z,ry);return P.poster(g,0,0,0,0,...args);}
function floor(r,w,d,school=false){
 const t=canvasTex(1024,768,(c,cw,ch)=>{c.fillStyle=school?'#cfb88e':'#eeeae0';c.fillRect(0,0,cw,ch);
  for(let y=0;y<12;y++)for(let x=0;x<16;x++){c.strokeStyle=school?'#a28b68':'#c9c5b9';c.lineWidth=school?2:1;c.strokeRect(x*cw/16,y*ch/12,cw/16,ch/12);if(!school){c.strokeStyle='rgba(147,150,142,.14)';c.beginPath();c.moveTo(x*cw/16,y*ch/12);c.bezierCurveTo(x*cw/16+22,y*ch/12+42,x*cw/16+40,y*ch/12+20,(x+1)*cw/16,(y+1)*ch/12);c.stroke();}}
  if(!school){c.strokeStyle='#b59b67';c.lineWidth=5;c.strokeRect(18,18,cw-36,ch-36);c.strokeStyle='#365b50';c.lineWidth=18;c.strokeRect(34,34,cw-68,ch-68);}
 });const m=box(r,w,.22,d,0,-.11,0,new THREE.MeshStandardMaterial({map:t,roughness:.45}));m.name='floor';
}
function skyline(){return canvasTex(2048,420,(c,w,h)=>{
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#d4e4e5');gradient.addColorStop(.6,'#f5ecdb');gradient.addColorStop(1,'#9ebcc2');c.fillStyle=gradient;c.fillRect(0,0,w,h);
 c.fillStyle='#87a5a0';c.beginPath();c.moveTo(0,245);for(let x=0;x<=w;x+=30)c.lineTo(x,210+Math.sin(x*.008)*25+Math.cos(x*.023)*16);c.lineTo(w,300);c.lineTo(0,300);c.fill();
 for(let i=0;i<52;i++){const x=i*41,hh=30+(Math.sin(i*47)+1)*70;c.fillStyle=i%2?'#94b0b4':'#7b9da6';c.fillRect(x,330-hh,26,hh);c.fillStyle='#d7e6df';for(let y=340-hh;y<320;y+=12)c.fillRect(x+4,y,18,3);}
 c.fillStyle='#9ec2c4';c.fillRect(0,330,w,90);c.strokeStyle='#f3e9c9';c.lineWidth=5;c.beginPath();c.moveTo(0,355);c.quadraticCurveTo(w*.5,320,w,355);c.stroke();
});}
function desk(r,x,z,w=1.7){const g=grp(r,x,0,z);box(g,w,.12,.8,0,.82,0,walnut);for(const xx of[-w*.4,w*.4])box(g,.09,.76,.64,xx,.4,0,brass);box(g,.65,.4,.055,0,1.12,-.2,ink);box(g,.57,.31,.015,0,1.13,-.165,'#9dc0bc');box(g,.42,.02,.2,0,.9,.1,'#e4dfcc');return g;}
function chair(r,x,z,ry=0,color=green){const g=grp(r,x,0,z,ry);box(g,.62,.14,.58,0,.48,0,color);box(g,.62,.64,.13,0,.8,-.24,color);for(const xx of[-.22,.22])for(const zz of[-.2,.2])box(g,.05,.45,.05,xx,.23,zz,walnut);return g;}
function shelf(r,x,z,width=2.1,height=2.8){const g=grp(r,x,0,z);box(g,width,height,.35,0,height/2,0,walnut);for(let row=0;row<4;row++){const yy=.25+row*.62;box(g,width-.1,.045,.4,0,yy,0,brass);for(let b=0;b<9;b++){const h=.28+(b%3)*.07;box(g,.13,h,.23,-width*.42+b*width*.1,yy+h/2+.03,.08,[green,'#c2ac7e','#857e70','#c1c5b1'][b%4]);}}}
function door(r,w,d,school){const g=portal(r,school?'#9b7950':walnut,brass);g.position.set(-w/2+.09,0,d/2-1.5);return g;}
function stand(r,texture,x,z,w=1.15,ry=0){const g=grp(r,x,0,z,ry);box(g,w+.18,.1,.6,0,.05,0,walnut);box(g,.18,.85,.18,0,.5,0,brass);box(g,w,1.45,.12,0,1.48,0,ink);surface(g,w-.1,1.32,0,1.49,.068,texture);return g;}
function office(r){
 r.userData.architecture='센텀스카이비즈 35층 · 파노라마 업무 본부';r.userData.features=['35층 파노라마 창','대리석·월넛·브라스','독립 AI 데스크 3석','7개 업무 자료 스테이션','회의실·라운지','240㎡ 확장 공간'];
 const a=grp(r,0,0,0);floor(a,20,12);box(a,20.2,4.3,.2,0,2.15,-6.1,ivory);box(a,.2,4.3,12,-10.1,2.15,0,ivory);
 surface(a,18.8,2.5,0,2.75,-5.97,skyline());
 for(let x=-9.5;x<=9.5;x+=1.9)box(a,.055,2.7,.12,x,2.75,-5.86,brass);
 for(const y of[1.4,4.1])box(a,19.3,.08,.16,0,y,-5.85,walnut);
 for(let z=-5;z<3;z+=1.05){box(a,.06,3.8,.025,-9.97,2,z,walnut);box(a,.08,.035,.9,-9.93,3.92,z,brass);}
 box(a,20,.12,.12,0,.08,-5.94,brass);box(a,.12,.12,12,-9.94,.08,0,brass);
 for(const x of[-7,-4.9,-2.8]){desk(a,x,-2.8);chair(a,x,-3.68,0);}
 poster(a,-9.89,2.55,-2.5,Math.PI/2,3.7,1.2,'CENTUM 35','센텀스카이비즈 35층',green,brass);
 P.poster(a,3.6,1.0,-5.8,0,5.1,.65,'WORK · STUDY · CREATE','통관  /  자격증  /  PANDA  /  마계',green,brass);
 // A generous central aisle separates the meeting suite and lounge.
 box(a,6.1,.025,3.8,-4.8,.015,2.45,'#b8b9a4');box(a,5.2,.14,1.55,-4.8,.9,2.45,walnut);box(a,.16,.85,1,-6.5,.44,2.45,brass);box(a,.16,.85,1,-3.1,.44,2.45,brass);
 for(const x of[-6.6,-4.8,-3]){chair(a,x,1.3,0);chair(a,x,3.65,Math.PI);box(a,.3,.025,.4,x,.99,2.4,'#ece8d9');}
 box(a,5.4,.025,3.9,3,.018,2.9,'#d0c8b6');
 for(const [x,z,ry]of[[2,4.1,0],[4.25,2.8,-Math.PI/2]]){const g=grp(a,x,0,z,ry);box(g,2.4,.42,.9,0,.27,0,green);box(g,2.4,.66,.18,0,.67,.4,green);for(const xx of[-1.2,1.2])box(g,.17,.6,.9,xx,.46,0,green);}
 cyl(a,.85,.1,2.4,.48,2.65,ivory);cyl(a,.13,.44,2.4,.22,2.65,brass);
 shelf(a,-8.7,-5.5,1.4,1.5);shelf(a,8.4,4.9,2.5,2.25);
 for(const [x,z]of[[-8.7,-.2],[-8.8,4.8],[8.9,-5],[6.1,4.8]])P.plant(a,x,z,1.25);
 for(const x of[-6,2,7]){box(a,2.5,.06,.2,x,4,-4.6,brass);box(a,2.4,.025,.17,x,3.95,-4.6,'#fff4d4');}
 bake(a);
}
function school(r){
 r.userData.architecture='센텀초중고 · 과학·영어 통합 배움터';r.userData.features=['기초과학 탐구실','TOEIC 영어 학습실','실험대·현미경','함께 읽는 교실','통합 학교'];
 const a=grp(r,0,0,0);floor(a,12,8,true);box(a,12.2,3.8,.2,0,1.9,-4.1,'#e5e7d9');box(a,.2,3.8,8,-6.1,1.9,0,'#e8dfca');
 box(a,7,1.6,.12,-1.7,2.5,-3.92,walnut);box(a,6.75,1.37,.04,-1.7,2.5,-3.84,green);
 const chalk=canvasTex(1024,240,(c,w,h)=>{c.fillStyle=green;c.fillRect(0,0,w,h);c.fillStyle='#efe9cf';c.textAlign='center';c.font='bold 49px "Malgun Gothic",sans-serif';c.fillText('센텀초중고',w/2,73);c.font='27px "Malgun Gothic",sans-serif';c.fillText('SCIENCE  ×  ENGLISH',w/2,135);c.fillText('F = ma     E = mc²     Hello, world!',w/2,193);});surface(a,6.55,1.22,-1.7,2.5,-3.8,chalk);
 for(const x of[-4,-2.3,-.6])desk(a,x,-1.3,1.4);
 for(const z of[.8,2.5])for(const x of[-3.7,-1.5]){box(a,1.5,.08,.8,x,.85,z,'#d6bb88');for(const xx of[-.58,.58])box(a,.05,.8,.05,x+xx,.42,z,'#637e7a');chair(a,x,z+.6,Math.PI,'#6a9086');box(a,.38,.025,.28,x,.92,z,'#e9e7d5');}
 box(a,2.5,.1,1.15,3.5,.9,1.65,'#d8e4df');box(a,2.25,.8,.9,3.5,.4,1.65,'#9cbbb1');
 for(const x of[2.8,3.6]){cyl(a,.09,.35,x,1.12,1.65,'#aac6cf');cyl(a,.14,.05,x,1.32,1.65,brass);sph(a,.16,x+.2,1.12,1.65,'#98b7a6');}
 P.globe(a,4.6,2.8);shelf(a,4.7,-3.6,1.7,2.9);P.plant(a,-5.35,-3.3,.8);P.plant(a,5.4,3.3,.9);
 poster(a,-5.89,2.2,-.7,Math.PI/2,2.2,1.2,'배우고 · 탐구하고','기초과학  +  TOEIC',green,'#d9aa58');
 bake(a);
}
THEMES.skybiz={size:[20,12],sign:[green,walnut,brass],sofa:false,rug:null,shell:office,door:r=>door(r,20,12,false),recordsPosition:[8.6,0,2.6],kiosk(r,t,i){const positions=[[-.3,-4.7],[1.65,-4.7],[3.6,-4.7],[5.55,-4.7],[7.8,-3.25],[7.8,-1.1],[7.8,1.05]];const [x,z]=positions[i]||[7.8,1.05];return stand(r,t,x,z,1.35,i>3?-.5:0);},build(){}};
THEMES['centum-school']={size:[12,8],sign:[green,walnut,brass],sofa:false,rug:null,shell:school,door:r=>door(r,12,8,true),recordsPosition:[5,0,-.25],kiosk:(r,t,i)=>stand(r,t,1.75+i*1.8,-2.8,1.2),build(){}};
