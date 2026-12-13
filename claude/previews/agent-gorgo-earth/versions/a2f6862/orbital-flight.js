import * as THREE from 'three';
import {buildToyAircraft,animateToyAircraft} from './toy-aircraft.js';
import {createFlightEffects} from './flight-effects.js';

const clamp=THREE.MathUtils.clamp;
const smooth=t=>t*t*(3-2*t);
const forwardAxis=new THREE.Vector3(0,0,1);

// Axis/angle interpolation stays on the sphere, including the date line and poles.
function greatCircle(from,to,radius){
 const axis=new THREE.Vector3().crossVectors(from,to),sin=axis.length(),cos=clamp(from.dot(to),-1,1),angle=Math.atan2(sin,cos);
 if(sin>1e-7)axis.divideScalar(sin);
 else axis.crossVectors(from,Math.abs(from.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0)).normalize();
 const normalAt=t=>t>=1?to.clone():from.clone().applyAxisAngle(axis,angle*clamp(t,0,1));
 const pointAt=t=>normalAt(t).multiplyScalar(radius+.24+.66*Math.sin(Math.PI*clamp(t,0,1)));
 return {angle,axis,normalAt,pointAt};
}

export function createOrbitalFlight({scene,camera,controls,radius,overview,onArrive}){
 const plane=buildToyAircraft(),effects=createFlightEffects(scene,radius),route=new THREE.Group();route.name='orbital-flight-route';route.visible=false;scene.add(route,plane);
 const planned=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineDashedMaterial({color:'#d8e1d2',transparent:true,opacity:.42,dashSize:.12,gapSize:.11,depthWrite:false}));
 const trail=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:'#d6e0cb',roughness:.82}));
 route.add(planned,trail);
 const markers=[];
 for(const color of ['#b6c8ae','#bd936c']){
  const marker=new THREE.Mesh(new THREE.RingGeometry(.10,.15,32),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.92,depthWrite:false}));
  markers.push(marker);route.add(marker);
 }
 const panel=document.createElement('aside');panel.className='globe-flight';panel.hidden=true;panel.setAttribute('aria-label','비행 현황');
 panel.innerHTML='<div class="globe-flight-caption"><span>✈</span><small>GORGO AIR</small><output></output></div><div class="globe-flight-destination"><span></span><b>→</b><strong></strong></div><div class="globe-flight-track"><i></i></div><p role="status" aria-live="polite"></p>';
 document.body.append(panel);
 const output=panel.querySelector('output'),origin=panel.querySelector('.globe-flight-destination span'),destination=panel.querySelector('strong'),progressBar=panel.querySelector('i'),statusText=panel.querySelector('p');
 const basis=new THREE.Matrix4(),right=new THREE.Vector3(),up=new THREE.Vector3(),forward=new THREE.Vector3();
 let flight=null,lastStatus='',oldMinDistance=controls.minDistance;
 const orbitalMinimum=()=>overview()/1.24*1.08;
 function restore(){controls.minDistance=oldMinDistance;plane.visible=false;route.visible=false;effects.reset();panel.hidden=true;document.body.classList.remove('globe-flying');}
 function cancel(){if(!flight)return;flight=null;restore();}
 function begin({id,from,to,originName,destinationName,fast=false,reducedMotion=false}){
  cancel();oldMinDistance=controls.minDistance;
  const path=greatCircle(from.clone().normalize(),to.clone().normalize(),radius);
  const points=Array.from({length:161},(_,i)=>path.pointAt(i/160));
  planned.geometry.dispose();planned.geometry=new THREE.BufferGeometry().setFromPoints(points);
  const curve=new THREE.Curve();curve.getPoint=t=>path.pointAt(t);trail.geometry.dispose();trail.geometry=new THREE.TubeGeometry(curve,160,.014,6,false);
  planned.computeLineDistances();trail.geometry.setDrawRange(0,0);
  markers.forEach((m,i)=>{const normal=i?to:from;m.position.copy(normal).normalize().multiplyScalar(radius+.07);m.quaternion.setFromUnitVectors(forwardAxis,normal);});
  // Flush OrbitControls' residual drag before the cinematic takes ownership.
  const damping=controls.enableDamping;controls.enableDamping=false;controls.update();controls.enableDamping=damping;
  controls.target.set(0,0,0);controls.minDistance=orbitalMinimum();
  const distance=Math.max(camera.position.length(),overview());camera.position.normalize().multiplyScalar(distance);controls.update();
  // Look a little across the route, so its arc reads against the curved Earth.
  const cameraFrom=camera.position.clone().normalize(),startView=path.normalAt(.14).addScaledVector(path.axis,.28).normalize();
  const cameraTurn=new THREE.Quaternion().setFromUnitVectors(cameraFrom,startView);
  const duration=reducedMotion?500:clamp(4300+path.angle*1800,4600,9200)/(fast?3:1);
  flight={id,path,to:to.clone(),start:performance.now(),framing:reducedMotion?0:850,duration,arrival:reducedMotion?100:950,cameraFrom,cameraTurn,startView,follow:true,reducedMotion,progress:0,phase:'departure'};
  plane.visible=true;route.visible=true;panel.hidden=false;document.body.classList.add('globe-flying');
  origin.textContent=originName;destination.textContent=destinationName;lastStatus='';update(flight.start);
 }
 function update(now){
  if(!flight)return;
  const f=flight,elapsed=Math.max(0,now-f.start),t=clamp((elapsed-f.framing)/f.duration,0,1),e=f.reducedMotion?t:smooth(t);
  f.progress=e;f.phase=elapsed<f.framing?'departure':t<1?'cruise':'arrival';
  const normal=f.path.normalAt(e);plane.position.copy(f.path.pointAt(e));
  // Nose follows the great-circle tangent and the shallow climb/descent.
  const a=Math.max(0,e-.001),b=Math.min(1,e+.001);
  forward.subVectors(f.path.pointAt(b),f.path.pointAt(a));
  if(forward.lengthSq()<1e-10)forward.crossVectors(f.path.axis,normal);
  forward.normalize();right.crossVectors(normal,forward).normalize();up.crossVectors(forward,right).normalize();
  plane.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,forward));
  if(!f.reducedMotion)plane.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(forwardAxis,-.15*Math.sin(e*Math.PI*2)));
  animateToyAircraft(plane,{elapsed,phase:f.phase,reducedMotion:f.reducedMotion,arrivalProgress:clamp((elapsed-f.framing-f.duration)/f.arrival,0,1)});
  trail.geometry.setDrawRange(0,Math.floor(e*160)*36);
  if(f.follow){
   let view;
   if(elapsed<f.framing)view=f.cameraFrom.clone().applyQuaternion(new THREE.Quaternion().slerp(f.cameraTurn,smooth(clamp(elapsed/f.framing,0,1))));
   else view=(f.reducedMotion?f.path.normalAt(.5):f.path.normalAt(e+.14*(1-e))).addScaledVector(f.path.axis,.28).normalize();
   camera.position.copy(view.multiplyScalar(camera.position.length()));controls.target.set(0,0,0);
  }
  output.textContent=Math.round(e*100)+'%';progressBar.style.width=(e*100)+'%';
  panel.dataset.phase=f.phase;
  const text=f.phase==='departure'?'출발 준비':f.phase==='arrival'?'도착 · '+destination.textContent:'비행 중 · '+destination.textContent;
  if(lastStatus!==text){statusText.textContent=text;lastStatus=text;}
  if(elapsed>=f.framing+f.duration+f.arrival){flight=null;restore();onArrive(f.id,f.to);}
 }
 // Keep the aircraft readable without letting it fill the screen at any zoom.
 function afterCamera(){
  if(!flight)return;
  camera.updateMatrixWorld();
  const depth=-plane.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
  const px=innerWidth<700?68:100;
  plane.scale.setScalar(clamp(px*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(.1,depth)/innerHeight/plane.userData.modelSize,.12,6));
  effects.update(flight,performance.now(),plane,camera);
 }
 function resize(){if(flight){controls.minDistance=orbitalMinimum();const distance=Math.max(camera.position.length(),controls.minDistance);camera.position.normalize().multiplyScalar(distance);}}
 return {plane,route,effects,begin,update,afterCamera,cancel,resize,releaseCamera(){if(flight)flight.follow=false;},get active(){return !!flight;},snapshot(){return flight&&{id:flight.id,progress:flight.progress,phase:flight.phase,following:flight.follow,start:flight.start,framing:flight.framing,duration:flight.duration,arrival:flight.arrival,angle:flight.path.angle};}};
}
