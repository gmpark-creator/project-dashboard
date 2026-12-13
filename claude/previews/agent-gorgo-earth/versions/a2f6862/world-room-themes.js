// Eight inhabited places, each with its own architectural shell and furnishings.
// Kremlin inspiration: https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture/view/bolshoy-kremlevskiy-dvorets-moskovskogo-kremlya/
// These are original interpretations, not measured replicas of the real offices.
import * as THREE from 'three';
import {THEMES,canvasTex} from './rooms.js';
import {box,cyl,sph,grp,P,beam,surface,floor,walls,brickwork,arch,windowGrid,ring,column,plaque,reception,seat,rug,chandelier,portal,catalogueStand,bake} from './world-room-kit.js';

function books(r,z,height=2.7){
 const g=grp(r,-4.66,0,z);box(g,.52,height,1.6,0,height/2,0,'#594734');
 for(let row=0;row<5;row++){box(g,.62,.055,1.65,.03,.23+row*.49,0,'#9b7c50');for(let i=0;i<9;i++)box(g,.3,.29+(i%3)*.045,.13,.18,.41+row*.49,-.66+i*.16,['#4b6153','#8b5147','#b6a078','#48616c'][i%4]);}return g;
}
function ship(r,x,z,color,scale=1){const g=grp(r,x,0,z,-.2);g.scale.setScalar(scale);box(g,2,.12,.8,0,.2,0,'#695944');for(const xx of[-.7,.7])box(g,.08,.28,.45,xx,.08,0,'#7b735e');box(g,1.8,.25,.54,0,.45,0,color);box(g,1.5,.05,.48,0,.6,0,'#e6deca');box(g,.5,.28,.42,.42,.77,0,'#e6e8dc');cyl(g,.025,.7,-.2,1,0,'#7a8380');box(g,.42,.16,.3,.42,.99,0,'#bba67b');return g;}
function tea(r,x,z,color){const g=P.table(r,x,z,0,1.9,.9,color);g.scale.y=.6;for(const xx of[-.45,.4])cyl(r,.07,.1,x+xx,.55,z,'#ded8c1');const pot=sph(r,.14,x,.59,z,'#566f66');pot.scale.y*=.8;cyl(r,.07,.035,x,.71,z,'#566f66');return g;}
function feature(r,...names){r.parent.userData.features=names;}

const designs={
 moscow:{name:'kremlin-palace',label:'크렘린 궁전 접견홀',wall:'#f0e8d7',accent:'#7b3d35',wood:'#79563d',trim:'#bd9c57',height:4.65,door:{height:3.05},build(r){
  feature(r,'palace-colonnade','arched-windows','gilded-mouldings','chandeliers','parquet');
  floor(r,'parquet','#c0a47a','#8c6e49');walls(r,4.65,'#ece4d2','#e5dcc8','#e7d9b3');
  for(const y of[.32,1.03,4.1,4.37]){box(r,10,.055,.09,0,y,-3.42,'#b99b5f');box(r,.09,.055,7,-4.92,y,0,'#b99b5f');}
  for(const x of[-4.5,-1.3,1.65,4.65])column(r,x,-3.12,4.3,'#f3eee0','#c2a164');
  for(const x of[.2,3.15]){
   arch(r,x,.8,-3.42,2.1,3.15,'#bda16a','world-moscow');
   for(const side of[-1,1]){box(r,.22,2.7,.18,x+side*1.12,2.2,-3.22,'#8c433b');box(r,.31,.09,.22,x+side*1.12,1.15,-3.1,'#c5a66c');}
   box(r,2.5,.13,.2,x,4.04,-3.18,'#d2b575');
  }
  for(const z of[-2.65,-.7,.9]){
   const panel=grp(r,-4.87,2.05,z,Math.PI/2);box(panel,1.2,2.3,.04,0,0,0,'#bda16a');box(panel,1.08,2.18,.05,0,0,.03,'#e9e0cd');ring(panel,0,.4,.07,.25,'#c1a267');
  }
  chandelier(r,-2.7,-2.6,4.0,'#b29456');chandelier(r,2.55,-2.3,4.0,'#b29456');
  rug(r,.3,1.1,4.4,3.4,'#854439','#cdb378');
  const table=P.table(r,.45,1.1,0,2.7,1.15,'#79563d');for(const x of[-.65,1.55])box(r,.09,.6,.09,x,.4,1.1,'#bd9c57');table.rotation.y=-.05;
  for(const x of[-1.35,2.2])seat(r,x,1.45,'#8b4b40','#ae8c4e');
  reception(r,{wood:'#f0e6d0',trim:'#b99b5f'});plaque(r,'МОСКВА / MOSCOW','KREMLIN PALACE · RECEPTION','#754138','#bda16a',3.68,-1.25);
 }},
 vladivostok:{name:'far-east-maritime-hall',label:'극동 항만 관제홀',accent:'#365863',wood:'#665747',trim:'#b79861',height:4.1,door:{round:true,height:2.65},build(r){
  feature(r,'brick-arcade','steel-trusses','harbour-panorama','compass-inlay','ships-wheel');
  floor(r,'stone','#b3b8ac','#c3c5b8');walls(r,4.1,'#c6b7a0','#b29b80','#596b69');brickwork(r,6.9,3.6,-4.98,1.95,0,'#b28b6b',Math.PI/2);brickwork(r,10,3.6,0,1.95,-3.48,'#b28b6b');
  arch(r,1.25,.75,-3.4,6.2,3.0,'#48626a','world-vladivostok');
  for(const x of[-.8,1.25,3.3])box(r,.075,2.15,.12,x,1.82,-3.22,'#576f75');
  for(const x of[-4.5,-1.7,4.6]){beam(r,[x,.05,-3.12],[x,3.9,-3.12],.14,'#51646a');for(const y of[.7,1.6,2.5,3.4])sph(r,.035,x,y,-3.02,'#b4b6a8');}
  for(const x of[-3,-.5,2,4.5])beam(r,[x,3.88,-3.1],[x-1.3,3.1,-3.1],.085,'#647778');box(r,10,.14,.2,0,3.85,-3.1,'#51646a');
  const compass=canvasTex(512,512,(c,w,h)=>{c.fillStyle='#b8bba9';c.fillRect(0,0,w,h);c.strokeStyle='#526c70';c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,210,0,7);c.stroke();for(let i=0;i<16;i++){const t=i*Math.PI/8;c.save();c.translate(w/2,h/2);c.rotate(t);c.fillStyle=i%2?'#e2d4ad':'#48616a';c.beginPath();c.moveTo(-15,0);c.lineTo(0,-190);c.lineTo(15,0);c.fill();c.restore();}});
  const inlay=surface(r,3,3,.4,.015,1.25,compass);inlay.rotation.x=-Math.PI/2;
  const helm=grp(r,1,0,1.25);box(helm,1.8,.85,.7,0,.425,0,'#496571');box(helm,1.9,.08,.8,0,.9,0,'#baaa85');ring(helm,0,1.37,.08,.36,'#9c784e');for(let i=0;i<8;i++){const t=i*Math.PI/4;beam(helm,[0,1.37,.08],[Math.cos(t)*.46,1.37+Math.sin(t)*.46,.08],.035,'#a88653');}cyl(helm,.04,.5,0,1.14,0,'#a88653');
  ship(r,-1.4,2.5,'#486878');P.globe(r,2.75,2.6);reception(r,{wood:'#556971',trim:'#b6a174'});plaque(r,'ВЛАДИВОСТОК','GOLDEN HORN · PORT OPERATIONS','#365863','#baa16b',2.9,-1.2);
 }},
 london:{name:'oak-gothic-library',label:'오크 서가 해양 자료실',accent:'#344e43',wood:'#594632',trim:'#ad925d',height:4.25,door:{height:2.8},build(r){
  feature(r,'gothic-windows','oak-panelling','library-shelves','fireplace','green-leather');
  floor(r,'parquet','#a78a60','#6e573e');walls(r,4.25,'#b9b5a1','#6a5740','#554630');
  box(r,10,1.22,.09,0,.62,-3.43,'#584d3a');for(let x=-4.5;x<5;x+=.75){box(r,.045,1.25,.09,x,.66,-3.34,'#a58b5e');box(r,.55,.035,.09,x+.3,.25,-3.34,'#a58b5e');}
  for(const x of[.25,3.1]){arch(r,x,1.24,-3.4,2.05,2.75,'#8f8262','world-london',0,true);box(r,2.25,.12,.2,x,1.2,-3.16,'#b0a081');}
  for(const x of[-4.65,-1.1,1.65,4.55]){box(r,.2,4.1,.26,x,2.05,-3.15,'#6a553b');beam(r,[x,3.1,-3.15],[x+.5,3.94,-3.15],.11,'#9a8054');}
  books(r,-2.5,3.5);books(r,-.8,3.5);
  // A shallow stone fireplace on the left wall, clear of the exit.
  const fire=grp(r,-4.72,0,.73,Math.PI/2);box(fire,1.25,1.15,.35,0,.58,0,'#9a8e74');box(fire,.83,.73,.04,0,.4,.19,'#343934');box(fire,1.45,.13,.5,0,1.18,0,'#b8aa8b');for(const x of[-.23,.13])beam(fire,[x,.15,.24],[x+.25,.3,.24],.1,'#816044');
  rug(r,.6,1.35,4.2,2.75,'#455f4d','#c0aa7c');P.table(r,.5,1.25,0,2.65,1.05,'#6a5239');box(r,2.25,.022,.8,.5,.83,1.25,'#395648');
  for(const x of[-.45,1.45]){cyl(r,.09,.03,x,.86,1.25,'#aa925b');cyl(r,.018,.3,x,1.02,1.25,'#aa925b');box(r,.34,.14,.2,x,1.22,1.25,'#58765b');}
  seat(r,.5,2.35,'#3a5545','#5d4932',2.2);P.globe(r,2.9,2.6);reception(r,{wood:'#5e4933',trim:'#af955f'});P.poster(r,-2.6,3.13,-3.33,0,2.3,.7,'LONDON','MARITIME READING ROOM','#344e43','#b49a63');
 }},
 papendrecht:{name:'dutch-canal-workshop',label:'운하 옆 해양 설계 아틀리에',accent:'#3b6272',wood:'#b69772',trim:'#c4b28a',height:3.85,door:{height:2.6},build(r){
  feature(r,'timber-beams','canal-windows','delft-tilework','drafting-table','ship-display');
  floor(r,'stone','#afb7b2','#d5d8cb');walls(r,3.85,'#e4e5da','#ddd8c7','#b49972');brickwork(r,6.8,2.8,-4.98,1.9,0,'#ba8a6b',Math.PI/2);
  windowGrid(r,1.1,2.4,-3.38,6.8,2.35,'#e8e5d4','world-papendrecht',6,3);
  for(const x of[-4.6,-1.95,4.6]){box(r,.16,3.7,.2,x,1.85,-3.1,'#9d805b');beam(r,[x,3.65,-3.1],[x+.45,3.1,-3.1],.13,'#ad8e64');}box(r,10,.18,.25,0,3.65,-3.1,'#9d805b');box(r,.23,.18,7,-4.9,3.65,0,'#9d805b');
  const delft=canvasTex(640,128,(c,w,h)=>{c.fillStyle='#edeadb';c.fillRect(0,0,w,h);for(let i=0;i<10;i++){c.strokeStyle='#597e9a';c.lineWidth=3;c.strokeRect(i*64+1,1,62,126);c.beginPath();c.ellipse(i*64+32,64,18,38,0,0,7);c.stroke();for(const sy of[-1,1]){c.beginPath();c.arc(i*64+32,64+sy*23,8,0,7);c.stroke();}}});surface(r,6.4,.7,-4.85,.8,-.3,delft,Math.PI/2);
  P.blueprint(r,.65,1.25,-.12);ship(r,2.1,2.6,'#9f7151',1.05);seat(r,-.7,2.65,'#6f9694','#a28a69',1.4);reception(r,{wood:'#d1c0a0',trim:'#527686'});
  // Tulips in a blue ceramic pot rather than the common office plant.
  cyl(r,.18,.32,-4.25,.16,-2.9,'#527798');for(let i=0;i<5;i++){const x=-4.25+(i-2)*.075;beam(r,[x,.3,-2.9],[x,.75+(i%2)*.1,-2.9],.016,'#6f8968');const flower=sph(r,.07,x,.77+(i%2)*.1,-2.9,i%2?'#c38f52':'#a8604d');flower.scale.y*=1.3;}
  plaque(r,'PAPENDRECHT','RIVER WORKS · DESIGN ATELIER','#3b6272','#b89e71',3.07,-.7);
 }},
 murmansk:{name:'arctic-ship-bridge',label:'북극 쇄빙선 브리지',accent:'#385b69',wood:'#516871',trim:'#b1844f',height:3.75,door:{round:true,height:2.55},build(r){
  feature(r,'hull-ribs','porthole-windows','bridge-console','arctic-chart','safety-orange');
  floor(r,'deck','#9a9a83','#aba995');walls(r,3.75,'#b5c8c9','#a8bdc0','#526c74');
  for(const x of[-4.7,-2.1,.4,2.9,4.65]){box(r,.14,3.6,.16,x,1.8,-3.32,'#6c858a');beam(r,[x,2.95,-3.32],[x,3.6,-2.8],.14,'#6c858a');}
  for(const z of[-2.8,-1,.8]){box(r,.15,3.1,.12,-4.94,1.55,z,'#71898d');beam(r,[-4.94,3.05,z],[-4.4,3.6,z],.13,'#71898d');}
  for(const x of[-.6,1.45,3.5]){
   const g=grp(r,x,2.52,-3.3);const texture=canvasTex(256,256,(c,w,h)=>{const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#618b9e');gradient.addColorStop(1,'#d8e3dc');c.fillStyle=gradient;c.fillRect(0,0,w,h);c.fillStyle='#ecede2';c.beginPath();c.moveTo(0,190);c.lineTo(90,90);c.lineTo(156,176);c.lineTo(256,114);c.lineTo(256,256);c.lineTo(0,256);c.fill();c.fillStyle='#7396a4';c.fillRect(0,210,w,46);});
   const glass=new THREE.Mesh(new THREE.CircleGeometry(.66,40),new THREE.MeshBasicMaterial({map:texture}));g.add(glass);ring(g,0,0,.04,.71,'#5b7780',0,.095);for(let i=0;i<8;i++){const a=i*Math.PI/4;sph(g,.032,Math.cos(a)*.71,Math.sin(a)*.71,.14,'#c1ae83');}
  }
  box(r,10,.08,.1,0,1.45,-3.35,'#b38450');
  const bridge=grp(r,1.1,0,-2.5);box(bridge,6.2,.78,.75,0,.39,0,'#465f69');box(bridge,6.35,.12,1,0,.84,0,'#718b8e');for(let i=0;i<3;i++){box(bridge,.95,.3,.08,-1.8+i*1.8,1.05,-.25,'#354e58');box(bridge,.83,.22,.02,-1.8+i*1.8,1.05,-.2,'#99bec0');for(let j=0;j<3;j++)cyl(bridge,.025,.03,-2.1+i*1.8+j*.18,.92,.1,j%2?'#b88c53':'#b8c6b3');}
  P.blueprint(r,.45,1.25,0);ship(r,1.85,2.65,'#536e7b');P.lockers(r,-4.55,-.3,Math.PI/2,2,'#718b8d');reception(r,{wood:'#516b73',trim:'#b1844f'});P.poster(r,-3.35,2.65,-3.34,0,1.7,.7,'МУРМАНСК','ARCTIC BRIDGE','#385b69','#c4b087');
 }},
 shanghai:{name:'jiangnan-courtyard-salon',label:'강남식 월문 물류 접견당',accent:'#704639',wood:'#654b3b',trim:'#b89b66',height:4.05,door:{height:2.8},build(r){
  feature(r,'moon-gate','geometric-lattice','redwood-joinery','hanging-lanterns','tea-salon');
  floor(r,'terracotta','#b8b6a0','#d5cfb6');walls(r,4.05,'#e5dfcd','#e0d6bf','#66513d');
  for(const x of[-4.6,-1.6,1.65,4.65]){box(r,.18,3.9,.2,x,1.95,-3.22,'#654b3b');box(r,.4,.1,.4,x,.1,-3.2,'#847e67');}
  for(const x of[0,3.1]){windowGrid(r,x,2.25,-3.36,2.7,2.3,'#735640','world-shanghai',4,4);for(let i=0;i<4;i++){const m=box(r,.42,.42,.035,x-.95+i*.63,3.01,-3.15,'#735640');m.rotation.z=Math.PI/4;box(r,.36,.36,.045,x-.95+i*.63,3.01,-3.12,'#d8d0b4').rotation.z=Math.PI/4;}}
  box(r,10,.22,.28,0,3.8,-3.14,'#624d38');box(r,.28,.22,7,-4.9,3.8,0,'#624d38');
  // Circular moon gate, recessed garden scene and lattice on the left wall.
  const gate=grp(r,-4.86,1.8,-.3,Math.PI/2);const garden=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#bac4aa';c.fillRect(0,0,w,h);c.fillStyle='#e0dcca';c.fillRect(0,h*.7,w,h*.3);c.strokeStyle='#6c7e59';c.lineWidth=6;for(let i=0;i<4;i++){c.beginPath();c.moveTo(30+i*57,h);c.lineTo(40+i*48,0);c.stroke();}c.fillStyle='#899c70';for(let i=0;i<24;i++){c.beginPath();c.ellipse((i*71)%w,(i*43)%h,23,5,-.5,0,7);c.fill();}});
  const round=new THREE.Mesh(new THREE.CircleGeometry(1.15,48),new THREE.MeshBasicMaterial({map:garden}));gate.add(round);ring(gate,0,0,.04,1.22,'#6d5341',0,.13);for(const yy of[-.72,.72])box(gate,1.75,.045,.07,0,yy,.12,'#71523a');
  for(const x of[-.55,2.65]){const lamp=grp(r,x,3.45,-2.45);cyl(lamp,.015,.5,0,.25,0,'#846640');const shade=sph(lamp,.25,0,-.07,0,'#a75d43');shade.scale.y*=1.3;for(const yy of[-.36,.22])cyl(lamp,.17,.06,0,yy,0,'#ad925b');}
  rug(r,.3,1.3,3.9,2.75,'#82917a','#c9bf96');tea(r,.4,1.2,'#6b4f3b');seat(r,-1.2,1.7,'#a89c79','#674e39');seat(r,2,1.7,'#a89c79','#674e39');
  const vase=sph(r,.24,-4.05,.42,-2.8,'#d9ddcc');vase.scale.y*=1.6;cyl(r,.1,.22,-4.05,.81,-2.8,'#66877a');P.plant(r,-4.03,-2.8,.6);reception(r,{wood:'#6d503b',trim:'#b89b66'});P.poster(r,-2.9,2.8,-3.34,0,2.3,.72,'上海 / SHANGHAI','JIANGNAN COURTYARD','#704639','#b89b66');
 }},
 tokyo:{name:'shoji-tatami-reception',label:'쇼지와 다다미 해운 접견실',accent:'#465a46',wood:'#9f8964',trim:'#6f654c',height:3.45,door:{shoji:true,height:2.5},build(r){
  feature(r,'tatami-mats','shoji-screens','tokonoma-alcove','low-tea-table','dry-garden');
  floor(r,'tatami','#b6b88d','#c7c59e');walls(r,3.45,'#e7e1ce','#dcd6bf','#776c51');
  // Paper screens, rather than a timber grid placed over an office window.
  for(let i=0;i<6;i++){
   const x=-.6+i*.92;box(r,.87,2.62,.045,x,1.88,-3.4,i%2?'#e8e4d0':'#efebd8');
   for(const xx of[-.44,0,.44])box(r,.035,2.7,.07,x+xx,1.88,-3.31,'#a3916d');for(let j=0;j<7;j++)box(r,.9,.028,.07,x,.56+j*.44,-3.31,'#a3916d');
  }
  for(const x of[-4.65,-1.18,4.6])box(r,.17,3.4,.19,x,1.7,-3.22,'#806e50');box(r,10,.19,.24,0,3.25,-3.15,'#806e50');box(r,.24,.19,7,-4.9,3.25,0,'#806e50');
  const nook=grp(r,-4.82,0,-1.1,Math.PI/2);box(nook,2.15,2.75,.08,0,1.55,0,'#b7aa8c');box(nook,2.4,.14,.55,0,.15,.14,'#8e7656');box(nook,.78,1.6,.025,0,1.86,.08,'#746c50');box(nook,.63,1.36,.025,0,1.86,.1,'#e4ddc4');
  const ink=canvasTex(180,320,(c,w,h)=>{c.fillStyle='#e8e1c9';c.fillRect(0,0,w,h);c.strokeStyle='#6a7861';c.lineWidth=4;c.beginPath();c.moveTo(50,h);c.bezierCurveTo(140,190,40,110,90,35);c.stroke();for(let i=0;i<8;i++){c.beginPath();c.ellipse(70+(i%3)*25,60+i*28,24,5,-.7,0,7);c.fillStyle='#67745b';c.fill();}});surface(nook,.56,1.25,0,1.86,.12,ink);
  cyl(nook,.14,.3,.65,.36,.16,'#546754');beam(nook,[.65,.5,.16],[.48,1.0,.16],.018,'#607855');sph(nook,.09,.48,1.0,.16,'#c0a48b');
  tea(r,.3,1.25,'#846d4e');for(const x of[-.6,1.2])box(r,.65,.08,.5,x,.06,2.1,'#687b62');
  // A shallow karesansui tray borders the open side without blocking stands.
  box(r,1.5,.08,2.0,3.95,.02,2.15,'#8d8064');box(r,1.36,.04,1.86,3.95,.08,2.15,'#d8d4bc');for(let i=0;i<7;i++)box(r,1.2,.008,.014,3.95,.104,1.45+i*.22,'#b9b49d');for(const [x,z,s]of[[3.7,1.8,.23],[4.2,2.25,.31],[3.68,2.6,.17]]){const stone=sph(r,s,x,.16,z,'#899084');stone.scale.multiply(new THREE.Vector3(1,.8,.75));}
  reception(r,{wood:'#b7a27a',trim:'#78694c',height:.62});P.poster(r,-2.9,2.4,-3.34,0,2.3,.72,'東京 / TOKYO','SHOJI · MARITIME RECEPTION','#465a46','#aa9671');
 }},
 barcelona:{name:'catalan-modernist-atelier',label:'카탈루냐 모더니즘 프로젝트실',accent:'#8a6346',wood:'#b29268',trim:'#d4bc87',height:4.3,door:{height:2.8},build(r){
  feature(r,'branching-columns','coloured-glass','catalan-vault','trencadis-mosaic','curved-bench');
  floor(r,'mosaic','#d2b992','#c7aa80');walls(r,4.3,'#e5d7b8','#d6bc94','#d5bd8b');
  for(const x of[-.1,3.1]){
   arch(r,x,.72,-3.38,2.3,3.25,'#bd9b6a','world-barcelona',0,true);
   // Warm coloured glass geometry is distinct from the painted city outside.
   for(let row=0;row<3;row++)for(let col=0;col<3;col++){const tile=box(r,.45,.55,.025,x-.58+col*.58,1.2+row*.65,-3.2,['#b98d50','#6b948b','#c5af73','#ad795a','#87a4a0'][(row+col*2)%5],{transparent:true,opacity:.58});tile.rotation.z=.05*(col-1);}
  }
  for(const x of[-4.55,-1.55,1.6,4.65]){
   cyl(r,.14,2.75,x,1.4,-3.04,'#d6c398');for(const side of[-1,1])beam(r,[x,2.6,-3.04],[x+side*.65,4.05,-3.04],.15,'#d8c99f');
  }
  for(const z of[-2.4,-.3,1.1]){beam(r,[-4.83,.12,z],[-4.83,2.8,z],.17,'#d6c398');beam(r,[-4.83,2.7,z],[-4.25,4.07,z],.14,'#d6c398');}
  // A narrow fragment of brick vault leaves the cutaway interior open.
  for(let i=0;i<14;i++){const t=i/13*Math.PI,m=box(r,10,.09,.25,0,3.62+Math.sin(t)*.48,-3.0+Math.cos(t)*.38,i%2?'#c19670':'#d5ae82');m.rotation.x=-t;}
  const mosaic=canvasTex(768,128,(c,w,h)=>{c.fillStyle='#e2d3b2';c.fillRect(0,0,w,h);const cols=['#517d82','#b88851','#d6bd7d','#8a9e83'];for(let i=0;i<140;i++){const x=(i*83)%w,y=(i*43)%h;c.save();c.translate(x,y);c.rotate(i*1.3);c.fillStyle=cols[i%4];c.fillRect(-9,-9,18,18);c.restore();}});
  surface(r,6.6,.62,-4.83,.65,-.1,mosaic,Math.PI/2);
  const bench=grp(r,.4,0,2.3);for(let i=0;i<7;i++){const t=-.85+i*.28,x=Math.sin(t)*2.2,z=Math.cos(t)*.7;box(bench,.63,.42,.5,x,.21,z,'#c5ac7c');box(bench,.64,.11,.54,x,.47,z,'#e3d7b6');box(bench,.62,.42,.13,x,.68,z+.24,['#79999a','#c6ad73','#a58562'][i%3]);}
  P.blueprint(r,1.3,1.05,0);const turbine=grp(r,-1.1,0,1.2);P.turbine(turbine,0,0,.2);turbine.scale.setScalar(.72);reception(r,{wood:'#d2bb8c',trim:'#92764e'});P.poster(r,-2.95,2.3,-3.34,0,2.25,.72,'BARCELONA','MODERNISME · OFFSHORE ATELIER','#8a6346','#d4bc87');
 }},
};

for(const [id,d]of Object.entries(designs))THEMES[id]={
 view:'world-'+id,wall:d.wall||'#e5dfcd',wain:d.wood,sign:[d.accent,d.wood,d.trim],sofa:false,rug:null,
 shell(root){root.userData.architecture=d.name;root.userData.worldOffice=id;const architecture=grp(root,0,0,0);d.build(architecture);bake(architecture);},
 door(root){return portal(root,id==='tokyo'?'#e9e2ca':d.wood,d.trim,d.door);},
 kiosk(root,texture,index,count){return catalogueStand(root,texture,index,count,d.wood,d.trim);},
 build(){},
};
