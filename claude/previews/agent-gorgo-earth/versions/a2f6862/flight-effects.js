import * as THREE from 'three';
import {softShadow} from './miniature-kit.js';

export function createFlightEffects(scene,radius){
 const group=new THREE.Group();group.name='miniature-flight-effects';group.visible=false;scene.add(group);
 const segments=28,positions=new Float32Array((segments+1)*2*2*3),alpha=new Float32Array((segments+1)*2*2),indices=[];
 for(let lane=0;lane<2;lane++)for(let i=0;i<segments;i++){const a=lane*(segments+1)*2+i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('alpha',new THREE.BufferAttribute(alpha,1));geometry.setIndex(indices);
 const contrail=new THREE.Mesh(geometry,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{strength:{value:0}},vertexShader:'attribute float alpha;varying float vAlpha;void main(){vAlpha=alpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vAlpha;uniform float strength;void main(){gl_FragColor=vec4(.84,.91,.87,vAlpha*strength*.62);}'}));
 contrail.name='fine-twin-contrails';contrail.frustumCulled=false;group.add(contrail);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.14,.151,48),new THREE.MeshBasicMaterial({color:'#b5c8b2',transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));group.add(ring);
 const shadowGroup=new THREE.Group();group.add(shadowGroup);const shadow=softShadow(shadowGroup,1.4,.8,.17),normalAxis=new THREE.Vector3(0,0,1),tangent=new THREE.Vector3(),side=new THREE.Vector3();let strength=0;
 const clamp=t=>Math.min(1,Math.max(0,t));
 function reset(){group.visible=false;strength=0;}
 function update(f,now,plane,camera){
  if(f.reducedMotion){reset();return;}group.visible=true;
  const elapsed=now-f.start,e=f.progress,scale=plane.scale.x,normal=f.path.normalAt(e),arrival=clamp((elapsed-f.framing-f.duration)/f.arrival);
  shadowGroup.position.copy(normal).multiplyScalar(radius+.045);shadowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);shadowGroup.scale.setScalar(scale*.76);shadow.material.uniforms.opacity.value=.14;
  strength=f.phase==='departure'?0:f.phase==='arrival'?1-arrival:clamp((elapsed-f.framing)/650);contrail.material.uniforms.strength.value=strength;
  for(let lane=0;lane<2;lane++)for(let i=0;i<=segments;i++){
   const t=i/segments,behind=(.72+t*2.1)*scale,s=e-behind/((radius+.5)*Math.max(.03,f.path.angle)),n=f.path.normalAt(0).applyAxisAngle(f.path.axis,f.path.angle*s);
   tangent.crossVectors(f.path.axis,n).normalize();side.crossVectors(tangent,camera.position.clone().sub(plane.position)).normalize();
   const lateral=new THREE.Vector3().crossVectors(n,tangent).normalize(),center=n.multiplyScalar(plane.position.length()-.02).addScaledVector(lateral,(lane?1:-1)*.32*scale),width=(.013+t*.018)*scale;
   for(let edge=0;edge<2;edge++){const index=lane*(segments+1)*2+i*2+edge,p=center.clone().addScaledVector(side,(edge?1:-1)*width);geometry.attributes.position.setXYZ(index,p.x,p.y,p.z);geometry.attributes.alpha.setX(index,Math.pow(1-t,1.6));}
  }
  geometry.attributes.position.needsUpdate=true;geometry.attributes.alpha.needsUpdate=true;
  const phase=f.phase==='arrival'?arrival:clamp(elapsed/Math.max(1,f.framing));ring.visible=f.phase!=='cruise'&&phase<1;ring.position.copy(f.path.normalAt(f.phase==='arrival'?1:0)).multiplyScalar(radius+.075);ring.quaternion.setFromUnitVectors(normalAxis,ring.position.clone().normalize());ring.scale.setScalar(scale*(1+phase*.3));ring.material.opacity=(1-phase)*.4;
 }
 return {group,reset,update,snapshot:()=>({visible:group.visible,contrails:group.visible&&strength>.01?2:0,puffs:0,sparkles:0})};
}
