// I5 equipment motion in metres. These are animation limits, not a rated load chart.
import * as THREE from 'three';
// minHookY: 훅은 배 창고(홀드) 안으로 부두 바닥 아래까지 내려간다(N5 창내 하역). 맨 아래 단 훅 높이 약 -3m.
export const CRANE_LIMITS=Object.freeze({radius:46,maxHookY:46,minHookY:-12,clearance:2});
const v=a=>new THREE.Vector3(...a),clamp=THREE.MathUtils.clamp;
export function createHarbourCrane(parent,{id,x,z,groundY=3}){
  const root=new THREE.Group();root.name='p7-active-harbour-crane';root.position.set(x,groundY,z);parent.add(root);
  const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.15}));return mats.get(c);};
  const box=(p,s,pos,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),mat(c));m.position.set(...pos);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  const beam=(p,a,b,width,c)=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.BoxGeometry(width,d.length(),width),mat(c));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;p.add(m);return m;};
  const feet=[];
  box(root,[12,2.6,8],[0,2,0],'#285c93');
  for(const sx of[-1,1])for(const sz of[-1,1]){box(root,[2,1.6,1.3],[sx*4,.8,sz*3.5],'#252d33');feet.push({mesh:box(root,[1,1.3,1],[sx*6,.65,sz*4.7],'#c0c7c7'),sx,sz});beam(root,v([sx*3,3,sz*2]),v([sx*1.8,16,sz*1.8]),.45,'#c2cccc');}
  for(let h=5;h<=15;h+=2.5)for(const s of[-1,1]){beam(root,v([-2,h,s*2]),v([2,h+2.5,s*2]),.18,'#96a5a7');beam(root,v([-2,h,s*2]),v([2,h,s*2]),.22,'#c2cccc');}
  const slew=new THREE.Group();root.add(slew);box(slew,[9,4,6],[-3,16,0],'#285c93');box(slew,[3,2.8,3],[3,17,0],'#e2e8e5');box(slew,[.12,1.8,2.8],[4.56,17.2,0],'#213d50');
  const boom=new THREE.Group(),jib=new THREE.Group();slew.add(boom);slew.add(jib);
  function lattice(g,length){for(const y of[-.7,.7])for(const z of[-.7,.7])box(g,[length,.18,.18],[length/2,y,z],'#b8c6c8');for(let x=1;x<length;x+=3)for(const z of[-.7,.7])beam(g,v([x,-.7,z]),v([Math.min(length,x+3),.7,z]),.13,'#849b9f');}
  lattice(boom,32);lattice(jib,26);
  const wire=new THREE.Group();slew.add(wire);const strands=[-.7,.7].map(z=>box(wire,[.075,1,.075],[0,0,z],'#39464b'));
  const hook=new THREE.Group();hook.name='crane-hook:'+id;parent.add(hook);
  box(hook,[1.1,.8,1.1],[0,.45,0],'#39464b');
  box(hook,[2,.3,2],[0,.7,0],'#39464b');
  const spreader=new THREE.Group(),sling=new THREE.Group();hook.add(spreader,sling);
  box(spreader,[2.6,.4,12.2],[0,-1.7,0],'#dab331');
  for(const x of[-1,1])for(const z of[-1,1]){beam(spreader,v([0,0,0]),v([x,-1.5,z*5.8]),.065,'#393e40');beam(sling,v([0,0,0]),v([x*1.2,-2,z*2.5]),.07,'#393e40');}
  for(const x of[-1,1])for(const z of[-5.8,5.8])box(spreader,[.2,.12,.2],[x,-1.96,z],'#45483b');
  const straps=[],cradle=[];
  for(const z of[-2.5,2.5]){cradle.push(box(sling,[2.8,.16,.2],[0,-4.3,z],'#c6a839'));for(const x of[-1.2,1.2])straps.push(box(sling,[.07,1,.07],[x,-3.2,z],'#393e40'));}
  let attachment='spreader',lengthFt=40,disposed=false;
  const state={id,x,z,yaw:0,radius:14,hookY:40,tipY:50,boomAngle:0,jibAngle:0,attachment,outriggers:'deployed',carriedId:null};
  function canReach(point){const p=point.isVector3?point:v(point),r=Math.hypot(p.x-root.position.x,p.z-root.position.z);return r>=5&&r<=CRANE_LIMITS.radius&&p.y>=CRANE_LIMITS.minHookY&&p.y<=CRANE_LIMITS.maxHookY;}
  function pose(point,yaw=hook.rotation.y){
    const p=point.isVector3?point:v(point),dx=p.x-root.position.x,dz=p.z-root.position.z,r=Math.hypot(dx,dz);
    if(!canReach(p))throw Error('Crane target outside animation envelope');
    state.radius=r;state.yaw=Math.atan2(-dz,dx);state.hookY=p.y;state.attachment=attachment;
    slew.rotation.y=state.yaw;
    // Two link inverse kinematics keeps the tip over the vertical hoist at Y50.
    const h=50-(groundY+16),d=Math.hypot(r,h),a=Math.atan2(h,r)+Math.acos(clamp((32*32+d*d-26*26)/(2*32*d),-1,1));
    const elbow=v([32*Math.cos(a),16+32*Math.sin(a),0]);
    boom.position.set(0,16,0);boom.rotation.z=a;jib.position.copy(elbow);jib.rotation.z=Math.atan2(50-groundY-elbow.y,r-elbow.x);
    state.boomAngle=a;state.jibAngle=jib.rotation.z;
    for(const strand of strands){strand.position.x=r;strand.position.y=(50+p.y)/2-groundY;strand.scale.y=50-p.y;}
    hook.position.copy(p);hook.rotation.y=yaw;
  }
  function setAttachment(type,ft=40,bulkHeight=2){attachment=type;lengthFt=ft;spreader.visible=type==='spreader';sling.visible=type==='sling';spreader.scale.z=ft===20?.5:1;state.attachment=type;
    for(const m of cradle)m.position.y=-2.3-bulkHeight;for(const m of straps){m.scale.y=bulkHeight+.3;m.position.y=-2-(bulkHeight+.3)/2;}}
  function grip(mesh,cargoId){if(state.carriedId)throw Error('Crane already carries cargo');hook.attach(mesh);state.carriedId=cargoId;}
  function release(destination){if(!state.carriedId)throw Error('Crane has no cargo');const mesh=hook.children.find(c=>c.userData.handledCargoId===state.carriedId);if(!mesh)throw Error('Cargo attachment missing');destination.attach(mesh);state.carriedId=null;return mesh;}
  function skeleton(point){const p=point.isVector3?point:v(point),dx=p.x-root.position.x,dz=p.z-root.position.z,r=Math.hypot(dx,dz),h=50-(groundY+16),d=Math.hypot(r,h),a=Math.atan2(h,r)+Math.acos(clamp((32*32+d*d-26*26)/(2*32*d),-1,1));
    return [v([root.position.x,groundY+16,root.position.z]),v([root.position.x+dx/r*32*Math.cos(a),groundY+16+32*Math.sin(a),root.position.z+dz/r*32*Math.cos(a)]),v([p.x,50,p.z]),p.clone()];}
  pose(v([x+14,40,z]));
  function travelTo(x,z){if(state.carriedId)throw Error('Cannot move a loaded crane');root.position.set(x,groundY,z);state.x=x;state.z=z;state.outriggers='retracted';hook.visible=false;wire.visible=false;slew.rotation.y=0;boom.rotation.z=1.2;jib.position.set(32*Math.cos(1.2),16+32*Math.sin(1.2),0);jib.rotation.z=1.2+Math.PI;for(const f of feet)f.mesh.position.set(f.sx*4,2,f.sz*3);}
  function deploy(){state.outriggers='deployed';hook.visible=true;wire.visible=true;for(const f of feet)f.mesh.position.set(f.sx*6,.65,f.sz*4.7);pose(v([state.x+14,40,state.z]));}
  return {root,hook,state,canReach,pose,travelTo,deploy,setAttachment,grip,release,skeleton,
    dispose(){if(disposed)return;disposed=true;root.traverse(o=>o.geometry?.dispose());hook.traverse(o=>o.geometry?.dispose());for(const m of mats.values())m.dispose();root.removeFromParent();hook.removeFromParent();},
    snapshot:()=>({...state,hook:hook.position.toArray(),hookYaw:hook.rotation.y,lengthFt,carriedMeshCount:hook.children.filter(c=>c.userData.handledCargoId).length})};
}
