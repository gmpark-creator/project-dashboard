import * as THREE from 'three';
import {insidePolygon} from './pier7-layout.js';
import {footprint,footprintBox,polygonsOverlap,rectPolygon} from './pier7-traffic.js';
// 컨테이너 1개 양하·선적 기준 시간(모의 약 300초)에 맞추는 작업 속도 배율. 차량·훅·헤드 이동에 같은 배율을 적용한다.
const WORK_PACE=3.2;
const vec=a=>new THREE.Vector3(...a),clone=x=>JSON.parse(JSON.stringify(x));
export function sampleVehiclePath(path,spacing=.5){const points=[];for(let d=0;d<path.length;d+=spacing){const p=path.sample(d);points.push([p.x,p.z,p.yaw]);}const p=path.sample(path.length);points.push([p.x,p.z,p.yaw]);return points;}
export function createBatchMotion({units,crane,obstacles,getAvatar=()=>null,getPeople=()=>[],onAction=()=>{},onComplete=()=>{},cargoSize=()=>[2.438,2.591,12.192],getCargoObject=()=>null,saved=null,pace=WORK_PACE,isOpen=()=>true}){
 let active=saved?clone(saved):null,reason=null;
 const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
 const people=()=>{const a=getAvatar();return [...(a?[a]:[]),...getPeople()];};
 function personUnderLift(point,size,yaw){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),avatar=getAvatar();
  for(const a of [...(avatar?[avatar]:[]),...getPeople()]){
   const v=a.isVector3?a:vec(a),dx=v.x-point.x,dz=v.z-point.z;
   if(Math.abs(dx*cs-dz*sn)<size[0]/2+.7&&Math.abs(dx*sn+dz*cs)<size[2]/2+.7&&v.y+1.83>point.y-size[1]/2-.5&&v.y<point.y+size[1]/2+.5)
    return a===avatar?'인양 구역 고르고 통과 대기':'인양 구역 현장 인원 통과 대기';
  }return null;
 }
 function vehicleBlocked(unit,pose){const g=unit.followGap||0,polygon=footprint(pose.x+Math.sin(pose.yaw)*g/2,pose.z+Math.cos(pose.yaw)*g/2,pose.yaw,unit.length+g,unit.width),box=footprintBox(polygon); // 차간 거리는 진행 방향 앞에만 적용
  if(!polygon.every(p=>insidePolygon(...p)))return '부두 경계 안의 경로 확보 대기';
  for(const b of obstacles)if(b!==unit.block&&!b.handlingPad&&b.transportUnit!==unit.id&&box.x0<b.x1&&box.x1>b.x0&&box.z0<b.z1&&box.z1>b.z0&&polygonsOverlap(polygon,rectPolygon(b),.1))return '차로·작업 통로 대기';
  const roster=people(),avatarCount=getAvatar()?1:0,body=footprint(pose.x,pose.z,pose.yaw,unit.length+2,unit.width+2),bounds=footprintBox(body);
  for(const [i,a]of roster.entries()){const p=a.isVector3?a:vec(a);const hit=i>=avatarCount?p.x>bounds.x0-.5&&p.x<bounds.x1+.5&&p.z>bounds.z0-.5&&p.z<bounds.z1+.5:polygonsOverlap(body,rectPolygon({x0:p.x-.5,x1:p.x+.5,z0:p.z-.5,z1:p.z+.5}));if(p.y<9&&p.y+1.83>3&&hit)return i>=avatarCount?'현장 인원 통과 대기':'고르고 통과 대기';}return null;
 }
 function begin(jobId,tasks){if(active)throw Error('Equipment already has a job');active={jobId,tasks:clone(tasks),index:0,elapsed:0,start:null,distance:0};}
 function finishTask(){active.index++;active.elapsed=0;active.start=null;active.distance=0;}
 function step(tickDt=.05){if(!active)return;const dt=tickDt*pace;reason=null;const task=active.tasks[active.index];if(!task){const id=active.jobId;active=null;onComplete(id);return;}
  const unit=task.unitId?units.get(task.unitId):null;
  if(!active.start){if(task.type==='cargoTurn'){const o=getCargoObject();active.start={yaw:new THREE.Euler().setFromQuaternion(o.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y};}else if(unit)active.start={x:unit.root.position.x,z:unit.root.position.z,yaw:unit.root.rotation.y,head:unit.snapshot().headArgs?.[0]||9,reach:unit.reach};else if(crane)active.start={hook:crane.hook.position.toArray(),yaw:crane.hook.rotation.y,x:crane.root.position.x,z:crane.root.position.z};else active.start={};}
  const next=Math.min(1,(active.elapsed+dt)/(task.duration||.05));
  // 대기 조건(N4-3): 다른 장비의 인계·도착을 기다린다. 조건이 열리면 다음 동작으로.
  if(task.type==='gate'){if(!isOpen(task.key,active.jobId)){reason=task.label||'작업 대기';return;}finishTask();return;}
  if(task.type==='action'){const old=active.index;finishTask();try{onAction(task,active.jobId);}catch(e){active.index=old;throw e;}return;}
  if(task.type==='vehicle'){
   const pts=task.points,d=Math.min(pts.length-1,active.distance+(task.speed||3)*dt/(task.spacing||.5)),i=Math.floor(d),a=pts[i],b=pts[Math.min(i+1,pts.length-1)],t=d-i,pose={x:THREE.MathUtils.lerp(a[0],b[0],t),z:THREE.MathUtils.lerp(a[1],b[1],t),yaw:turn(a[2],b[2],t)+(task.reverse?Math.PI:0)};
   reason=vehicleBlocked(unit,pose);if(reason)return;unit.pose(pose.x,pose.z,pose.yaw,(d-active.distance)*(task.spacing||.5)*(task.reverse?-1:1));active.distance=d;
   if(d>=pts.length-1)finishTask();return;
  }
  if(task.type==='turn'){const pose={x:active.start.x,z:active.start.z,yaw:turn(active.start.yaw,task.yaw,next)};reason=vehicleBlocked(unit,pose);if(reason)return;unit.pose(pose.x,pose.z,pose.yaw);}
  else if(task.type==='cargoTurn'){const o=getCargoObject(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),turn(active.start.yaw,task.yaw,next));o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(q);}
  else if(task.type==='head'){
   const y=THREE.MathUtils.lerp(active.start.head,task.y,next),reach=THREE.MathUtils.lerp(active.start.reach,task.reach,next),point=unit.root.localToWorld(new THREE.Vector3(0,0,reach));point.y=y;
   const cargo=getCargoObject();const yaw=cargo?new THREE.Euler().setFromQuaternion(cargo.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y:unit.root.rotation.y;
   reason=personUnderLift(point,cargoSize(active.jobId),yaw);if(reason)return;unit.setReach(reach);unit.setHeadCargoCentre(y,task.size,task.ft||40);
  }
  else if(task.type==='hook'){
   const a=vec(active.start.hook),b=vec(task.point);let point;if(task.polar){const p=crane.root.position,ra=Math.hypot(a.x-p.x,a.z-p.z),rb=Math.hypot(b.x-p.x,b.z-p.z),angle=turn(Math.atan2(a.z-p.z,a.x-p.x),Math.atan2(b.z-p.z,b.x-p.x),next),radius=THREE.MathUtils.lerp(ra,rb,next);point=new THREE.Vector3(p.x+Math.cos(angle)*radius,THREE.MathUtils.lerp(a.y,b.y,next),p.z+Math.sin(angle)*radius);}else point=a.lerp(b,next);
   const size=cargoSize(active.jobId),centre=point.clone(),yaw=turn(active.start.yaw,task.yaw,next);centre.y-=size[1]/2+(task.gap||2);
   reason=personUnderLift(centre,size,yaw);if(reason)return;crane.pose(point,yaw);
  }
  else if(task.type==='craneTravel'){
   const pose={x:THREE.MathUtils.lerp(active.start.x,task.x,next),z:THREE.MathUtils.lerp(active.start.z,task.z,next),yaw:0},proxy={id:'batch-crane',length:12,width:14,block:crane.block};reason=vehicleBlocked(proxy,pose);if(reason)return;crane.travelTo(pose.x,pose.z);Object.assign(crane.block,footprintBox(footprint(pose.x,pose.z,0,12,14)));
  }
  else if(task.type!=='wait')throw Error('Unknown equipment task '+task.type);
  active.elapsed+=dt;if(next>=1)finishTask();
 }
 return {progress:()=>active?({jobId:active.jobId,index:active.index,elapsed:active.elapsed,distance:active.distance}):null,begin,step,taskType:()=>active?.tasks[active.index]?.type||null,busy:()=>!!active,jobId:()=>active?.jobId||null,status:()=>reason,snapshot:()=>active?clone(active):null};
}
