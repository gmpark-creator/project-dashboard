import * as THREE from 'three';
import {buildWorldMiniature} from './world-miniatures.js';

// Fixed globe-space positions separate neighbouring cities once. Neither the
// camera, selection nor an approaching aircraft can push or resize a model.
// Leaders still end at the original geographic coordinates.
const displayLocations={korea:[124,37],moscow:[39,57],vladivostok:[137,47],london:[-5,54],papendrecht:[8,51],murmansk:[31,71],shanghai:[118,29],tokyo:[144,35],barcelona:[0,40]};
export function createWorldLandmarks({scene,camera,radius,project}){
 const entries=new Map();
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function add(place){
  const root=new THREE.Group(),model=buildWorldMiniature(place.id);root.name='landmark:'+place.id;root.userData.placeId=place.id;root.add(model);scene.add(root);
  const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()),extent=Math.max(size.x,size.y,size.z);
  const normal=project(place.lon,place.lat,1),anchor=project(place.lon,place.lat,radius+.06),[lon,lat]=displayLocations[place.id]||[place.lon,place.lat],displayNormal=project(lon,lat,1);
  root.position.copy(displayNormal).multiplyScalar(radius+.18);
  const east=new THREE.Vector3(Math.cos(THREE.MathUtils.degToRad(lon)),0,-Math.sin(THREE.MathUtils.degToRad(lon))),south=new THREE.Vector3().crossVectors(east,displayNormal).normalize();
  root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(east,displayNormal,south));root.rotateY(-.3);root.rotateX(-.37);root.scale.setScalar(1.12/extent);
  const middle=anchor.clone().lerp(root.position,.5).normalize().multiplyScalar(radius+.13);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([anchor,middle,root.position.clone()]),new THREE.LineBasicMaterial({color:model.userData.accent,transparent:true,opacity:.5,depthWrite:false}));scene.add(line);
  const entry={id:place.id,root,model,line,normal,anchor,extent,screen:{visible:false}};entries.set(place.id,entry);return entry;
 }
 function update(dt){
  camera.updateMatrixWorld();
  for(const e of entries.values()){
   const p=e.root.position.clone().project(camera),facing=e.root.position.clone().normalize().dot(camera.position.clone().sub(e.root.position).normalize());
   const shown=facing>.08&&Math.abs(p.x)<1.12&&Math.abs(p.y)<1.1;e.root.visible=e.line.visible=shown;
   if(shown&&!reducedMotion.matches)for(const {object,axis,speed} of e.model.userData.animated)object.rotation[axis]+=dt*speed;
   const depth=-e.root.position.clone().applyMatrix4(camera.matrixWorldInverse).z,units=2*Math.max(.1,depth)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/innerHeight,pixels=1.12/units;
   e.screen={visible:shown,x:(p.x*.5+.5)*innerWidth,y:(-p.y*.5+.5)*innerHeight,badgeX:(p.x*.5+.5)*innerWidth+Math.min(24,pixels*.35),badgeY:(-p.y*.5+.5)*innerHeight+12,pixels};
  }
 }
 function pick(ray){const hits=ray.intersectObjects([...entries.values()].filter(e=>e.root.visible).map(e=>e.root),true);for(const hit of hits){let p=hit.object;while(p&&!p.userData.placeId)p=p.parent;if(p)return p.userData.placeId;}return null;}
 return {add,update,pick,entries,arrive(){}};
}
