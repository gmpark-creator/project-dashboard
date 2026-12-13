// Cutaway navigation bridge, shared by all AIS vessels. Instruments are scenery;
// received vessel values are presented separately by ship-bridge.js.
import * as THREE from 'three';
import {THEMES,box,cyl,canvasTex,grp,P} from './rooms.js';
import {beam,surface,ring,bake} from './world-room-kit.js';

const navy='#283e49',steel='#74898b',ivory='#e6e8dc',teal='#366d72',brass='#b99d62';
function ocean(){return canvasTex(1536,420,(c,w,h)=>{
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#a2c8d6');sky.addColorStop(.53,'#e0ebe6');sky.addColorStop(.55,'#648e9c');sky.addColorStop(1,'#356375');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#eef3ea';c.globalAlpha=.65;for(const [x,y,r]of[[150,80,90],[650,54,105],[1100,95,110]]){c.beginPath();c.ellipse(x,y,r,15,0,0,Math.PI*2);c.fill();}c.globalAlpha=1;
 c.strokeStyle='#b1ccc6';for(let i=0;i<45;i++){const x=(i*173)%w,y=h*.62+(i*47)%(h*.36);c.beginPath();c.moveTo(x,y);c.lineTo(x+18+(i%4)*12,y);c.stroke();}
 // The vessel's own forward deck makes the outlook recognisably nautical.
 c.fillStyle='#b6beb1';c.beginPath();c.moveTo(w*.30,h);c.lineTo(w*.47,h*.72);c.lineTo(w*.53,h*.72);c.lineTo(w*.70,h);c.fill();
 c.strokeStyle='#e9eadd';c.lineWidth=4;for(const s of[-1,1]){c.beginPath();c.moveTo(w*(.5+s*.21),h);c.lineTo(w*(.5+s*.035),h*.72);c.stroke();}c.fillStyle=navy;c.fillRect(w*.497,h*.61,5,h*.25);
 });}
function instrument(kind){return canvasTex(512,320,(c,w,h)=>{
 c.fillStyle='#112f38';c.fillRect(0,0,w,h);c.fillStyle='#a8d4bf';c.font='bold 23px sans-serif';c.fillText(kind==='radar'?'RADAR · DISPLAY':kind==='chart'?'ELECTRONIC CHART':'CONNING · BRIDGE',22,34);
 c.strokeStyle='#4a7878';c.lineWidth=2;
 if(kind==='radar'){
  for(const r of[35,65,95]){c.beginPath();c.arc(256,184,r,0,Math.PI*2);c.stroke();}for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(256,184);c.lineTo(256+Math.cos(a)*100,184+Math.sin(a)*100);c.stroke();}
  c.fillStyle='#416d63';c.beginPath();c.moveTo(256,184);c.arc(256,184,96,-1.7,-.9);c.closePath();c.fill();c.fillStyle='#d6dbac';c.beginPath();c.moveTo(256,174);c.lineTo(250,191);c.lineTo(262,191);c.fill();
 }else if(kind==='chart'){
  for(let i=1;i<8;i++){c.beginPath();c.moveTo(i*64,55);c.lineTo(i*64,h);c.moveTo(0,55+i*35);c.lineTo(w,55+i*35);c.stroke();}
  c.fillStyle='#6c9984';c.beginPath();c.moveTo(0,70);c.lineTo(120,78);c.lineTo(168,140);c.lineTo(128,225);c.lineTo(0,270);c.fill();c.strokeStyle='#ddcf81';c.lineWidth=3;c.setLineDash([8,6]);c.beginPath();c.moveTo(230,290);c.lineTo(310,190);c.lineTo(390,85);c.stroke();c.setLineDash([]);
 }else{
  c.strokeStyle='#b0b982';c.lineWidth=6;c.beginPath();c.arc(256,170,90,Math.PI,Math.PI*2);c.stroke();c.lineWidth=2;for(let i=0;i<=10;i++){const a=Math.PI+i*Math.PI/10;c.beginPath();c.moveTo(256+Math.cos(a)*72,170+Math.sin(a)*72);c.lineTo(256+Math.cos(a)*86,170+Math.sin(a)*86);c.stroke();}c.beginPath();c.moveTo(256,170);c.lineTo(256,94);c.stroke();c.fillStyle='#9ac8bb';c.font='22px sans-serif';c.fillText('PORT',82,245);c.fillText('STBD',365,245);
 }
 c.fillStyle='#7ba19e';c.font='16px sans-serif';c.fillText('BRIDGE EQUIPMENT',22,h-14);
 });}
function display(r,x,y,z,kind,w=1.05,h=.68){box(r,w+.12,h+.12,.12,x,y,z,navy);const s=surface(r,w,h,x,y,z+.065,instrument(kind));s.material.emissive=new THREE.Color('#ffffff');s.material.emissiveMap=s.material.map;s.material.emissiveIntensity=.3;return s;}
function consoleUnit(r,x,z,ry,kind){const g=grp(r,x,0,z,ry);box(g,2.35,.9,.88,0,.45,0,steel);box(g,2.48,.12,1.04,0,.96,0,navy);box(g,2.24,.62,.13,0,1.28,-.34,navy);display(g,-.39,1.28,-.25,kind,1.15,.56);display(g,.73,1.28,-.25,'conning',.65,.56);
 for(let i=0;i<6;i++)box(g,.1,.025,.08,-.86+i*.22,1.04,.27,i===4?'#bb7760':'#b9c6b2');box(g,.4,.02,.17,.7,1.04,.25,'#899c99');return g;}
function bridge(r,o){
 r.userData.architecture='선박 항해 브릿지';r.userData.features=['전면 파노라마 선창·바다','조타륜·중앙 조종대','레이더·전자해도 콘솔','엔진 텔레그래프','해도 테이블·통신기','수밀 출입문'];
 const g=grp(r,0,0,0);const floor=box(g,12,.22,8,0,-.11,0,'#657776');floor.name='bridge-deck';
 for(let i=0;i<12;i++)box(g,.018,.005,7.8,-5.5+i,.005,0,'#788987');
 box(g,12.25,1.15,.22,0,.575,-4.1,ivory);box(g,.22,3.65,8,-6.1,1.825,0,ivory);box(g,12.2,.17,.28,0,3.62,-4.05,navy);
 const sea=surface(g,11.95,2.25,0,2.35,-4.03,ocean());sea.material=new THREE.MeshBasicMaterial({map:sea.material.map});
 for(let i=0;i<=6;i++){const x=-6+i*2;beam(g,[x,1.18,-3.85],[x*.96,3.52,-4.01],.10,ivory);}
 for(const y of[1.18,3.5])box(g,12,.10,.17,0,y,-3.87,ivory);
 // Wipers on each front pane, with a slim overhead instrument strip.
 for(const x of[-5,-3,-1,1,3,5]){beam(g,[x-.35,1.3,-3.74],[x+.28,2.25,-3.74],.027,navy);box(g,1.1,.17,.18,x,3.37,-3.69,navy);}
 consoleUnit(g,-3.45,-2.65,.16,'radar');consoleUnit(g,0,-2.9,0,'conning');consoleUnit(g,3.45,-2.65,-.16,'chart');
 // Central helm; open aisle behind it for Gorgo to walk through.
 box(g,1.18,.84,.78,0,.42,-1.36,ivory);box(g,1.3,.10,.88,0,.89,-1.36,navy);const helm=grp(g,0,1.25,-.96);helm.rotation.x=-.22;ring(helm,0,0,0,.34,brass,0,.036);cyl(helm,.10,.1,0,0,0,steel).rotation.x=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(helm,[0,0,0],[Math.cos(a)*.34,Math.sin(a)*.34,0],.028,steel);}
 const lever=grp(g,1.35,0,-1.4);box(lever,.5,.9,.52,0,.45,0,steel);box(lever,.57,.08,.62,0,.94,0,navy);for(const x of[-.13,.13]){beam(lever,[x,.96,0],[x,1.28,-.15],.045,brass);box(lever,.14,.09,.09,x,1.28,-.15,navy);}
 // Captain's chair, communications station and chart desk.
 const chair=grp(g,0,0,.05);cyl(chair,.38,.06,0,.05,0,navy);cyl(chair,.055,.55,0,.34,0,steel);box(chair,.72,.16,.62,0,.66,0,navy);box(chair,.72,.72,.14,0,1.04,.29,navy);for(const x of[-.43,.43])box(chair,.1,.08,.58,x,.88,0,steel);
 box(g,2.05,.12,1.2,3.8,.91,1.5,ivory);for(const x of[3.05,4.55])box(g,.09,.87,.9,x,.43,1.5,steel);const chart=surface(g,1.8,.98,3.8,.98,1.5,instrument('chart'));chart.rotation.x=-Math.PI/2;
 const radio=grp(g,-5.45,0,-.2,Math.PI/2);box(radio,1.7,.85,.68,0,.425,0,steel);box(radio,1.8,.09,.78,0,.9,0,navy);display(radio,0,1.13,-.12,'conning',1.25,.32);box(radio,.24,.12,.18,.55,1.02,.23,navy);beam(radio,[.55,1.05,.23],[.55,1.51,.23],.024,navy);
 const plaque=grp(g,-5.96,2.66,-.9,Math.PI/2);P.poster(plaque,0,0,0,0,2.8,.7,o.ship?.name||o.name,'NAVIGATION BRIDGE',navy,brass);
 for(const x of[-4,0,4]){box(g,1.5,.07,.2,x,3.53,-3.25,steel);box(g,1.4,.02,.17,x,3.48,-3.25,'#f4edcf');}
 for(const z of[.45,2.8]){box(g,.08,.85,.08,5.77,.43,z,steel);}beam(g,[5.77,.88,.45],[5.77,.88,2.8],.07,ivory);
 bake(g);
}
function watertightDoor(r){const g=grp(r,-5.92,0,2.2);box(g,.16,2.45,1.4,0,1.225,0,navy);box(g,.08,2.22,1.18,.1,1.14,0,ivory);ring(g,.16,1.08,0,.19,steel,Math.PI/2,.027);for(const z of[-.5,.5])for(const y of[.3,1.96])box(g,.16,.16,.08,.17,y,z,brass);return g;}
function infoStation(r,texture,i){const [x,z]=[[-4.8,.45],[4.55,2.55],[4.55,-.6]][i],g=grp(r,x,0,z,-.3);box(g,.65,.72,.4,0,.36,0,steel);box(g,.72,.82,.10,0,1.09,0,navy);surface(g,.63,.72,0,1.09,.06,texture);return g;}
THEMES['ship-bridge']={size:[12,8],sign:[navy,teal,brass],sofa:false,rug:null,shell:bridge,door:watertightDoor,kiosk:infoStation,build(){}};
