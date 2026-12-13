import * as THREE from 'three';
import {toyKit,toyMaterial,bakeMiniature} from './miniature-kit.js';

// The same ivory, muted green and terracotta used by the domestic vehicles.
export function buildToyAircraft(){
 const plane=new THREE.Group(),body=new THREE.Group();plane.name='orbital-airliner';body.name='miniature-aircraft-body';plane.add(body);
 const {ball,box,mesh}=toyKit(body),ivory='#ece8db',green='#59796f',rust='#b77c5b',dark='#344b50';
 ball(.125,.118,.81,0,0,0,ivory);ball(.127,.060,.67,0,-.052,-.04,'#c5ceca');ball(.097,.094,.13,0,0,.73,ivory);
 function panel(draw,color,y=0){const s=new THREE.Shape();draw(s);const g=new THREE.ExtrudeGeometry(s,{depth:.028,bevelEnabled:true,bevelSegments:1,bevelSize:.007,bevelThickness:.006,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,y-.014,0);return mesh(g,color);}
 panel(s=>{s.moveTo(-.10,-.09);s.lineTo(-.84,.10);s.lineTo(-.91,.20);s.lineTo(-.84,.28);s.lineTo(-.10,.12);s.lineTo(.10,.12);s.lineTo(.84,.28);s.lineTo(.91,.20);s.lineTo(.84,.10);s.lineTo(.10,-.09);s.closePath();},'#d7dfd9',-.012);
 panel(s=>{s.moveTo(-.055,.48);s.lineTo(-.34,.65);s.lineTo(-.34,.72);s.lineTo(.34,.72);s.lineTo(.34,.65);s.lineTo(.055,.48);s.closePath();},green,.01);
 const finShape=new THREE.Shape();finShape.moveTo(-.73,.015);finShape.lineTo(-.66,.32);finShape.lineTo(-.56,.32);finShape.lineTo(-.40,.015);finShape.closePath();
 const fin=new THREE.ExtrudeGeometry(finShape,{depth:.025,bevelEnabled:false});fin.rotateY(-Math.PI/2);fin.translate(.0125,0,0);mesh(fin,green);
 const windshield=mesh(new THREE.SphereGeometry(1,20,12),toyMaterial('#45616b',{roughness:.3,metalness:.1}),0,.091,.49);windshield.scale.set(.094,.046,.17);
 box(.008,.005,.18,0,.137,.49,ivory,.001);
 for(const side of[-1,1]){
  for(let i=0;i<6;i++)ball(.006,.023,.030,side*.123,.043,.24-i*.13,dark);
  box(.008,.017,.57,side*.125,-.001,-.07,rust,.001);
  ball(.062,.069,.24,side*.38,-.066,.12,ivory);ball(.066,.071,.055,side*.38,-.066,.31,green);
  box(.018,.035,.09,side*.88,.015,-.20,green,.001);box(.028,.005,.16,side*.76,.013,-.15,rust,.001);
 }
 bakeMiniature(body);const propellers=[];
 for(const side of[-1,1]){
  const prop=new THREE.Group();prop.position.set(side*.38,-.066,.375);body.add(prop);const pk=toyKit(prop);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,blade=pk.box(.026,.27,.014,-Math.sin(a)*.082,Math.cos(a)*.082,0,'#374546',.002);blade.rotation.z=a;}
  pk.ball(.038,.038,.032,0,0,.025,ivory);const blur=pk.mesh(new THREE.CircleGeometry(.22,20),new THREE.MeshBasicMaterial({color:'#a9b9b1',transparent:true,opacity:.055,side:THREE.DoubleSide,depthWrite:false}));blur.position.z=-.008;propellers.push(prop);
 }
 const size=new THREE.Box3().setFromObject(plane).getSize(new THREE.Vector3());plane.userData={modelSize:Math.max(size.x,size.y,size.z),body,propellers,style:'terrain-miniature-turboprop'};plane.visible=false;return plane;
}

export function animateToyAircraft(plane,{elapsed,reducedMotion}){
 const {body,propellers}=plane.userData,t=elapsed*.001;
 for(const [i,p]of propellers.entries())p.rotation.z=reducedMotion?i*.7:t*(34+i*2);
 body.rotation.z=reducedMotion?0:Math.sin(t*1.4)*.006;body.rotation.x=reducedMotion?0:Math.sin(t*1.2)*.004;
 body.position.y=0;body.scale.setScalar(1);
}
