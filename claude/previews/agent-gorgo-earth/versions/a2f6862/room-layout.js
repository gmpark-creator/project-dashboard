// Spatial identity shared by the miniature room and its accessible action panel.
import * as THREE from 'three';
import {P,box,cyl,sph,grp,canvasTex} from './rooms.js';

const families={
 international:['moscow','vladivostok','london','papendrecht','murmansk','shanghai','tokyo','barcelona'],
 office:['skybiz','bifc','cheongwadae'],
 executive:['snc-logix'],
 service:['imm-jungang','imm-gamcheon','customs','mof-busan','bpa','hrdk-busan'],
 logistics:['intergis-7','newport-cfs','pohang-steel','jindo-wind','jindo'],
 laboratory:['quarantine','icheon-semi','asan-display','ulsan-battery','kori-nuclear'],
 learning:['centum-school','pnu','busan-science','cheomseongdae'],
 culture:['cinema-center','concert-hall','sajik','asiad'],
 library:['haeundae-library','haeundae-reading'],
};
const identities={
 international:{activity:'문서와 업무를 안내해요',prop:'clipboard',windows:[.95,3.55],light:'linear',seats:[[-2.6,-2.15]]},
 office:{activity:'오늘의 업무를 시작해요',prop:'tablet',windows:[.95,3.55],light:'linear',seats:[[-3.3,-2.15],[-1.9,-2.15],[-0.5,-2.15]]},
 service:{activity:'필요한 창구를 찾아요',prop:'clipboard',windows:[3.55],light:'linear',seats:[[-3.3,-1.95],[-1.4,-1.95],[0.5,-1.95]]},
 logistics:{activity:'현장과 화물을 확인해요',prop:'radio',windows:[2.9],light:'linear',seats:[[-3.5,-2.5],[-1.9,-2.5],[-0.3,-2.5]]},
 laboratory:{activity:'자료를 관찰하고 비교해요',prop:'clipboard',windows:[3.55],light:'linear',seats:[[-3.5,-2.3],[-1.8,-2.3],[-0.2,-2.3]]},
 learning:{activity:'궁금한 것을 탐구해요',prop:'book',windows:[2.9],light:'pendant',seats:[[-3.6,-2.4],[-1.9,-2.4],[-0.3,-2.4]]},
 culture:{activity:'이곳의 이야기를 만나요',prop:'programme',windows:[],light:'spot',seats:[[-3.5,-2.55],[-1.8,-2.55],[-0.2,-2.55]]},
 library:{activity:'책 한 권, 쉬어 가는 시간',prop:'book',windows:[1.2,3.55],light:'pendant',seats:[[-3.7,-2.3],[-2.2,-2.3],[-0.7,-2.3]]},
 // 서울 본사 경영진 사무실: 스카이비즈 35층(20×12m)보다 넓은 24×14m. 패치 총괄은 단상(높이 .28) 위 대형 책상에서 일한다.
 executive:{activity:'패치 업무를 총괄해요',prop:'tablet',size:{w:24,d:14,wall:4.8},windows:[-10.6,-7.9,7.9,10.6],windowSize:[2.6,2.9],windowY:2.95,sign:[0,4.0],signSize:[6,1],light:'chandelier',spotDz:2.7,seats:[[0,-5.5,.28]]},
};
const DEFAULT_SIZE={w:10,d:7,wall:3.4}; // size가 없는 유형의 기본 방(10 × 7m, 벽 3.4m)
export function layoutOf(id){if(/^ship-\d+$/.test(id))return {family:'bridge',size:DEFAULT_SIZE,activity:'선박 브릿지',prop:'radio',windows:[],light:'linear',seats:[]};const family=Object.keys(families).find(k=>families[k].includes(id))||'office';const custom=id==='skybiz'?{activity:'35층 통합 업무실',seats:[[-7,-3.7],[-4.9,-3.7],[-2.8,-3.7]]}:id==='centum-school'?{activity:'기초과학과 영어를 함께 배워요',seats:[[-4,-2.2],[-2.3,-2.2],[-.6,-2.2]]}:{};return {family,size:DEFAULT_SIZE,...identities[family],...custom};}
export function seatOf(id,slot){const L=layoutOf(id),[x,z,y=0]=L.seats[slot-1]||[];return x==null?null:{x,y,z,spot:new THREE.Vector3(x,0,z+(L.spotDz??1.15))};}

export function buildReception(r,id,accent){const {family}=layoutOf(id),wood=family==='library'?'#a77749':'#d5cbb5';
 const counter=(x,z,w=1.6)=>{const g=grp(r,x,0,z);box(g,w,.67,.55,0,.335,0,family==='laboratory'?'#e5ece9':wood);box(g,w+.08,.06,.63,0,.7,0,accent);box(g,w-.12,.05,.02,0,.55,.29,'#d8b76f');return g;};
 if(family==='international'){
  const g=counter(-2.6,-1.35,2.75);box(g,.45,.28,.035,.65,.91,-.12,'#31464a');box(g,.39,.22,.02,.65,.91,-.095,'#8bbaba');box(g,.35,.015,.2,.65,.75,.1,'#f6f1e3');box(g,.38,.02,.28,-.7,.75,.07,'#e8ddbd');
 }else if(family==='service'){
  for(const [i,x]of [-3.3,-1.4,0.5].entries()){counter(x,-1.2);P.poster(r,x,1.28,-1.25,0,.42,.35,String(i+1).padStart(2,'0'),'',accent,'#d8b76f');}
 }else if(family==='office'){
  for(const x of [-3.3,-1.9,-0.5]){const g=counter(x,-1.35,1.25);box(g,.4,.27,.03,0,.9,-.12,'#31464a');box(g,.35,.22,.02,0,.9,-.095,'#8bbaba');box(g,.31,.015,.15,0,.75,.1,'#f6f1e3');}
 }else if(family==='logistics'){
  const g=counter(-1.95,-1.7,4.7);for(let i=0;i<3;i++){box(g,.6,.35,.04,-1+i,.93,-.12,'#283e48');box(g,.54,.27,.01,-1+i,.93,-.095,'#6a9c9d');}P.hazardLine(r,-2.6,-.7,0,3.8);
 }else if(family==='laboratory'){
  const g=counter(-1.9,-1.5,4.65);for(const x of[-.7,.55]){cyl(g,.09,.23,x,.86,0,'#8dbdc0');box(g,.27,.02,.2,x+.2,.76,.06,'#e9dfbf');}
 }else if(family==='culture'){
  counter(-1.95,-1.7,4.6);for(let i=0;i<5;i++)box(r,.18,.02,.28,-3.5+i*.25,.75,-1.65,i%2?'#d9b96c':'#f7e9c8');
 }else if(family==='library'){
  const g=counter(-2.2,-1.45,4.5);for(let i=0;i<3;i++)box(g,.42,.055,.3,-.5,.76+i*.06,.04,['#4e7964','#e4c780','#bd785a'][i]);box(g,.3,.025,.4,.55,.75,.04,'#fff6de');
 }else if(family==='executive'){
  buildExecutiveDesk(r); // 접수 카운터 없음: 2단 단상 + 호두나무 대형 책상 + 가죽 의자
 }else{counter(-2,-1.55,4.7);P.globe(r,-4.1,-1.4);}
 // Light fixtures stay close to the rear wall so they do not cover faces or the floor.
 const mode=layoutOf(id).light;
 if(mode==='linear'){for(const x of[-2.6,2.5]){box(r,2.1,.08,.22,x,3.35,-1.9,'#6c7978');box(r,1.98,.025,.19,x,3.29,-1.9,'#fff8dc');}}
 else if(mode==='pendant'){for(const x of[-2.7,2.8]){cyl(r,.015,.5,x,3.65,-2.7,'#695539');cyl(r,.24,.12,x,3.35,-2.7,'#b79b65');}}
 else if(mode==='chandelier'){ // 단상 위가 아닌 중앙 통로 위에 걸어 MATT의 얼굴·이름표를 가리지 않는다
  for(const z of[2.6,6.0]){const g=grp(r,0,3.95,z);g.userData.chandelier=true;cyl(g,.03,.7,0,.35,0,GOLD);cyl(g,.18,.3,0,.08,0,'#f3e6bf');
   for(const [R,y] of[[.95,0],[.62,.22]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(R,.035,8,32),new THREE.MeshStandardMaterial({color:GOLD,metalness:.5,roughness:.35}));ring.rotation.x=Math.PI/2;ring.position.y=y;g.add(ring);}
   for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;const arm=box(g,.03,.03,.7,Math.cos(a)*.3,.11,Math.sin(a)*.3,GOLD);arm.rotation.y=-a+Math.PI/2;arm.rotation.x=0;}
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2;sph(g,.07,Math.cos(a)*.95,-.05,Math.sin(a)*.95,'#fff3c4');}
   for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;sph(g,.06,Math.cos(a)*.7,.2,Math.sin(a)*.7,'#fff3c4');}
   g.traverse(m=>{m.castShadow=false;});}} // 샹들리에는 바닥에 큰 그림자를 만들지 않는다
 else{for(const x of[-3,0,3]){const light=new THREE.SpotLight('#ffe4b5',4,9,.65,.7);light.position.set(x,3.6,-2.8);light.target.position.set(x,0,1);r.add(light,light.target);}}
}

// ── 경영진 사무실: 방 뒤쪽 가운데 단상 위 대형 책상(서울 본사 SNC LOGIX) ───────────────
const GOLD='#d4af5a',WALNUT='#5a3a24',DARK_WALNUT='#3e2818';
function buildExecutiveDesk(r){
 // 뒤 벽 호두나무 패널(간판 아래, MATT 뒤 배경)
 box(r,7.6,3.4,.1,0,1.7,-6.85,WALNUT);box(r,7.8,.07,.14,0,3.43,-6.85,GOLD);box(r,7.8,.07,.14,0,.1,-6.85,GOLD);
 for(const i of[-1,0,1])box(r,2.3,2.6,.04,i*2.5,1.75,-6.78,DARK_WALNUT);
 for(const i of[-1,1])box(r,.05,3.3,.14,i*3.8,1.7,-6.85,GOLD);
 // 2단 단상: 바깥 단(.14) + 안쪽 단(.28), 앞·옆 모서리에 금색 테두리
 box(r,9.0,.14,3.9,0,.07,-4.95,'#cfc7b6');box(r,8.0,.28,3.5,0,.14,-5.05,'#e2dccd');
 box(r,9.04,.04,.06,0,.145,-3.02,GOLD);box(r,8.04,.04,.06,0,.285,-3.32,GOLD);
 for(const x of[-4.5,4.5])box(r,.06,.04,3.9,x,.145,-4.95,GOLD);
 for(const x of[-4,4])box(r,.06,.04,3.5,x,.285,-5.05,GOLD);
 // 호두나무 대형 책상
 const d=grp(r,0,.28,-4.35);
 box(d,3.8,.08,1.5,0,.78,0,WALNUT);box(d,3.86,.03,1.56,0,.835,0,'#7a5030');
 box(d,3.6,.74,.06,0,.37,.7,WALNUT);box(d,3.0,.03,.02,0,.58,.735,GOLD);
 for(const x of[-1.45,1.45])box(d,.9,.74,1.3,x,.37,-.02,DARK_WALNUT);
 // 모니터 2대: MATT를 가리지 않게 책상 양끝에 두고 화면은 방 앞쪽(안쪽으로 살짝 꺾어)을 향하게 한다
 for(const [i,x] of[-1.5,1.5].entries()){const m=grp(d,x,.85,-.3,i?-.35:.35);cyl(m,.06,.2,0,.1,0,'#2a2f36');box(m,.78,.46,.04,0,.42,0,'#1b2128');
  const t=canvasTex(160,96,(c,w,h)=>{c.fillStyle='#0f1c24';c.fillRect(0,0,w,h);c.strokeStyle=i?'#e8b43a':'#6fe0b0';c.lineWidth=2;c.beginPath();for(let k=0;k<w;k+=4){const v=h*.6-Math.sin(k*.09+i*2)*h*.18-k*.12;k?c.lineTo(k,v):c.moveTo(k,v);}c.stroke();c.fillStyle='rgba(111,209,255,.35)';for(let k=0;k<4;k++)c.fillRect(10,10+k*10,40+k*12,5);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.7,.38),new THREE.MeshBasicMaterial({map:t}));s.position.set(0,.42,.025);m.add(s);}
 // 명패 「MATT PARK · 패치 총괄」
 box(d,1.0,.05,.22,0,.86,.5,GOLD);const plate=grp(d,0,.95,.5);plate.rotation.x=-.25;box(plate,.92,.17,.025,0,0,0,'#1b2b3d');
 const nameTex=canvasTex(512,96,(c,w,h)=>{c.fillStyle='#1b2b3d';c.fillRect(0,0,w,h);c.strokeStyle=GOLD;c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#f3e6bf';c.textAlign='center';c.textBaseline='middle';c.font="800 40px 'Noto Sans KR','Malgun Gothic',sans-serif";c.fillText('MATT PARK · 패치 총괄',w/2,h/2+2);});
 const np=new THREE.Mesh(new THREE.PlaneGeometry(.88,.15),new THREE.MeshBasicMaterial({map:nameTex}));np.position.set(0,0,.0135);plate.add(np);
 // 등받이 높은 가죽 의자(MATT 뒤)
 const c=grp(r,0,.28,-6.35),leather='#5b1f26';
 box(c,.9,.14,.74,0,.5,0,leather);box(c,.96,1.5,.16,0,1.2,-.32,leather);box(c,.6,.3,.18,0,2.08,-.32,leather);
 for(const x of[-.5,.5])box(c,.12,.4,.64,x,.72,0,'#3e1418');
 box(c,.1,.5,.1,0,.25,0,'#2a2f36');box(c,.7,.05,.7,0,.03,0,'#2a2f36');
}
