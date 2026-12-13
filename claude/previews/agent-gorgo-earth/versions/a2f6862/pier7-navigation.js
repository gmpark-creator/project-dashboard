// I2: metres, avatar foot state independent from every camera mode/preset.
import * as THREE from 'three';
import {makePerson} from './people.js';
import {SHIP_SPACE} from './data/pier7-ship-space.js';
const A=SHIP_SPACE.avatar,clamp=THREE.MathUtils.clamp;
export function createPierNavigator({root,camera,canWalk,obstacles,occluders,groundY=3}) {
  const avatar=new THREE.Group();avatar.name='p7-gorgo';
  const person=makePerson();
  // Own the clones: disposing this scene must not dispose the map's shared person assets.
  person.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone();}});
  avatar.add(person);person.updateMatrixWorld(true);
  const core=new THREE.Box3().setFromObject(person.userData.body),scale=A.bodyHeight/core.getSize(new THREE.Vector3()).y;
  person.scale.multiplyScalar(scale);person.position.y=-core.min.y*scale;
  root.add(avatar);
  const spawnHeading=Math.atan2(8,2); // Face the westbound route, clear of the gate post.
  const state={frameId:'pier7-world',footPosition:new THREE.Vector3(...A.spawnFootWorld),heading:spawnHeading,
    supportSurfaceId:'pier7-ground',velocity:new THREE.Vector3(),grounded:true};
  const view={mode:'fps',yaw:spawnHeading,pitch:0,distance:6,target:new THREE.Vector3(),preset:''};
  const orbit={yaw:spawnHeading,pitch:-.65,distance:85,target:new THREE.Vector3(...A.spawnFootWorld)};
  let target=null,gait=0,actualDistance=6,surfaces=null;
  const ray=new THREE.Raycaster(),eye=new THREE.Vector3(),desired=new THREE.Vector3();
  const canStand=(x,z)=>{
    if(!canWalk(x,z))return false;
    for(let i=0;i<8;i++){const angle=i*Math.PI/4;if(!canWalk(x+Math.cos(angle)*A.capsuleRadius,z+Math.sin(angle)*A.capsuleRadius))return false;}
    return !obstacles.some(b=>x>b.x0-A.capsuleRadius&&x<b.x1+A.capsuleRadius&&z>b.z0-A.capsuleRadius&&z<b.z1+A.capsuleRadius);
  };
  if(!canStand(state.footPosition.x,state.footPosition.z))throw Error('Pier 7 spawn is obstructed');
  function syncAvatar(){avatar.position.copy(state.footPosition);avatar.rotation.y=state.heading+Math.PI;avatar.visible=view.mode!=='fps';}
  function setMode(mode){
    if(!['fps','follow','overview'].includes(mode))return;
    view.mode=mode;view.preset='';target=null;
    if(mode==='fps'){view.yaw=state.heading;view.pitch=clamp(view.pitch,-Math.PI*85/180,Math.PI*85/180);}
    if(mode==='follow'){view.yaw=state.heading;view.pitch=-.22;view.distance=6;}
    if(mode==='overview'){view.yaw=orbit.yaw;view.pitch=orbit.pitch;view.distance=orbit.distance;view.target.copy(state.footPosition).y+=.9;}
    syncAvatar();applyCamera();
  }
  function setPreset(key,preset){
    view.mode='overview';view.preset=key;view.yaw=preset.yaw;view.pitch=preset.pitch;
    view.distance=Number.isFinite(preset.distance)?clamp(preset.distance,6,900):preset.pos[1]>10?clamp((preset.pos[1]-groundY)/Math.max(.05,-Math.sin(preset.pitch)),6,900):100;
    const direction=new THREE.Vector3(-Math.sin(view.yaw)*Math.cos(view.pitch),Math.sin(view.pitch),-Math.cos(view.yaw)*Math.cos(view.pitch));
    view.target.fromArray(preset.pos).addScaledVector(direction,view.distance);target=null;syncAvatar();applyCamera();
  }
  function look(dx,dy){
    view.preset='';view.yaw-=dx*.0035;
    const limits=view.mode==='overview'?[-85,-10]:view.mode==='follow'?[-70,45]:[-85,85];
    view.pitch=clamp(view.pitch-dy*.003,limits[0]*Math.PI/180,limits[1]*Math.PI/180);
    if(view.mode==='fps'){state.heading=view.yaw;surfaces?.setHeading(state.heading);}
    if(view.mode==='overview'){orbit.yaw=view.yaw;orbit.pitch=view.pitch;}
    syncAvatar();
    surfaces?.idle();
  }
  function pan(dx,dy,heightPixels){if(view.mode!=='overview')return;
    const unit=2*view.distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/Math.max(1,heightPixels);
    view.target.x+=(-Math.cos(view.yaw)*dx-Math.sin(view.yaw)*dy)*unit;
    view.target.z+=(Math.sin(view.yaw)*dx-Math.cos(view.yaw)*dy)*unit;view.preset='';
  }
  function zoom(delta){if(view.mode==='fps')return;
    view.distance=clamp(view.distance*Math.exp(clamp(delta,-500,500)*.0015),view.mode==='follow'?4:6,view.mode==='follow'?12:900);
    if(view.mode==='overview')orbit.distance=view.distance;
  }
  const moveScale={follow:1,fps:1};
  function setMoveScale(mode,value){const n=Math.min(8,Math.max(1,Math.round(Number(value))));if(!Number.isFinite(n)||!(mode in moveScale))return false;moveScale[mode]=n;return true;}
  function walkTo(x,z){if(canStand(x,z))target={x,z};}
  function stop(){target=null;state.velocity.set(0,0,0);}
  function reset(){surfaces?.reset();stop();state.footPosition.fromArray(A.spawnFootWorld);state.frameId='pier7-world';state.supportSurfaceId='pier7-ground';state.heading=spawnHeading;view.pitch=0;setMode('fps');}
  function restorePose(point,heading,savedCamera){if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite)||!Number.isFinite(heading))return false;
    let support;if(surfaces?.groundSafe(point[0],point[2],point[1])||!surfaces&&canStand(point[0],point[2]))support={y:groundY};else support=surfaces?.sample(point[0],point[2],point[1]);if(!support)return false;
    stop();state.footPosition.set(point[0],support.y,point[2]);state.heading=heading;state.frameId=support.frameId||'pier7-world';state.supportSurfaceId=support.surfaceId||'pier7-ground';surfaces?.commit(support.record?support:null,state.footPosition,state.heading);
    setMode(savedCamera?.mode||'fps');if(savedCamera){if(Number.isFinite(savedCamera.yaw))view.yaw=savedCamera.yaw;if(Number.isFinite(savedCamera.pitch))view.pitch=clamp(savedCamera.pitch,-1.48,1.48);if(Number.isFinite(savedCamera.distance))view.distance=clamp(savedCamera.distance,4,900);if(Array.isArray(savedCamera.target)&&savedCamera.target.length===3&&savedCamera.target.every(Number.isFinite))view.target.fromArray(savedCamera.target);orbit.yaw=view.yaw;orbit.pitch=view.pitch;orbit.distance=view.distance;orbit.target.copy(view.target);}syncAvatar();applyCamera();return true;
  }
  function update(dt,keys){
    dt=clamp(dt,0,.1);const frameHeading=surfaces?.followFrame(state.footPosition);if(frameHeading!=null)state.heading=frameHeading;
    const k=keys;let x=Number(k.has('right'))-Number(k.has('left')),z=Number(k.has('up'))-Number(k.has('down'));
    let dx=0,dz=0;const moveFactor=view.mode==='fps'?moveScale.fps:moveScale.follow,speed=(k.has('shift')?A.runSpeed:A.walkSpeed)*moveFactor;
    if(x||z){target=null;const l=Math.hypot(x,z);x/=l;z/=l;
      const yaw=view.mode==='overview'?state.heading:view.yaw;
      dx=(-Math.sin(yaw)*z+Math.cos(yaw)*x)*speed*dt;dz=(-Math.cos(yaw)*z-Math.sin(yaw)*x)*speed*dt;
      if(view.mode==='follow'&&z>0)state.heading=Math.atan2(-dx,-dz);
    }else if(target){const vx=target.x-state.footPosition.x,vz=target.z-state.footPosition.z,d=Math.hypot(vx,vz);
      if(d<.05)target=null;else{const amount=Math.min(d,speed*dt);dx=vx/d*amount;dz=vz/d*amount;state.heading=Math.atan2(-vx,-vz);}
    }
    const before=state.footPosition.clone(),steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
    const resolve=(x,z)=>{
      if(!surfaces)return canStand(x,z)?{y:groundY}:null;
      if(surfaces.groundSafe(x,z,state.footPosition.y))return {y:groundY};
      return surfaces.sample(x,z,state.footPosition.y);
    };
    let support=null;
    for(let i=0;i<steps;i++){
      const p=state.footPosition,nx=p.x+dx/steps,nz=p.z+dz/steps;
      if((support=resolve(nx,nz))){p.x=nx;p.z=nz;p.y=support.y;}
      else if(dx&&(support=resolve(nx,p.z))){p.x=nx;p.y=support.y;}
      else if(dz&&(support=resolve(p.x,nz))){p.z=nz;p.y=support.y;}else target=null;
    }
    if(support){state.frameId=support.frameId||'pier7-world';state.supportSurfaceId=support.surfaceId||'pier7-ground';surfaces?.commit(support.record?support:null,state.footPosition,state.heading);}
    if(!surfaces)state.footPosition.y=groundY;
    state.velocity.copy(state.footPosition).sub(before).divideScalar(dt||1);
    const moving=state.velocity.length()>.01;gait+=moving?dt*speed*3.8*Math.min(1,3/moveFactor):0;
    person.userData.legs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(gait+i*Math.PI)*.38:0);
    person.userData.arms.forEach((arm,i)=>arm.rotation.x=moving?-Math.sin(gait+i*Math.PI)*.25:0);
    syncAvatar();
  }
  function applyCamera(){
    camera.fov=view.mode==='fps'?70:62;camera.near=.08;camera.updateProjectionMatrix();
    if(view.mode==='fps'){
      camera.position.copy(state.footPosition).y+=A.eyeHeight;camera.rotation.order='YXZ';camera.rotation.set(view.pitch,state.heading,0);actualDistance=0;return;
    }
    const focus=view.mode==='follow'?eye.copy(state.footPosition).add(new THREE.Vector3(0,1.2,0)):view.target;
    desired.set(Math.sin(view.yaw)*Math.cos(view.pitch),-Math.sin(view.pitch),Math.cos(view.yaw)*Math.cos(view.pitch)).multiplyScalar(view.distance).add(focus);
    desired.y=Math.max(groundY+.16,desired.y);actualDistance=focus.distanceTo(desired);
    if(view.mode==='follow'){
      root.updateMatrixWorld(true);const direction=desired.clone().sub(focus).normalize();ray.set(focus,direction);ray.far=actualDistance;
      const hit=ray.intersectObjects([...occluders,...(surfaces?.occluders()||[])],true).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;});if(hit)actualDistance=Math.max(.15,hit.distance-.25);
      camera.position.copy(focus).addScaledVector(direction,actualDistance);
    }else camera.position.copy(desired);
    camera.lookAt(focus);
  }
  function snapshot(){return {avatar:{frameId:state.frameId,footPosition:state.footPosition.toArray(),heading:state.heading,velocity:state.velocity.toArray(),supportSurfaceId:state.supportSurfaceId,grounded:state.grounded,
    bodyHeight:A.bodyHeight,eyeHeight:A.eyeHeight,visible:avatar.visible,framePose:surfaces?.framePose()||{frameId:'pier7-world',footPosition:state.footPosition.toArray(),heading:state.heading}},camera:{mode:view.mode,yaw:view.yaw,pitch:view.pitch,distance:view.distance,actualDistance,target:view.target.toArray(),preset:view.preset,position:camera.position.toArray()},target:target?{...target}:null};}
  syncAvatar();applyCamera();
  return {avatar,person,state,view,canStand,canStandGround:canStand,setSurfaceProvider:value=>{surfaces=value;},setMode,setPreset,setMoveScale,moveScale:()=>({...moveScale}),look,pan,zoom,walkTo,stop,reset,restorePose,update,applyCamera,snapshot};
}
