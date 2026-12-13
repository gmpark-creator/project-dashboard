import * as THREE from 'three';
import {sampleVehiclePath} from './pier7-batch-motion.js';
import {connectRoute,reversePath,routeFromLoop,line,makePath} from './pier7-traffic.js';
export function buildBatchTasks({job,cargo,truck,handler,crane,base,shipPose,slot,quay,bay,recovery=null}){
 const tasks=[],size=cargo.size,gap=cargo.type==='bulk'?2.3:2,shipYaw=shipPose.yaw,deckYaw=quay.yaw,cruise=44;
 const corridor=cargo.type==='bulk'?306:232;let h={x:handler.root.position.x,z:handler.root.position.z,yaw:handler.root.rotation.y};
 const action=(name,extra={})=>tasks.push({type:'action',name,...extra});
 const drive=(unit,path,speed=3,reverse=false)=>{if(path.length>.01)tasks.push({type:'vehicle',unitId:unit.id,points:sampleVehiclePath(path),spacing:.5,speed,reverse});};
 function turn(yaw){tasks.push({type:'turn',unitId:handler.id,yaw,duration:Math.max(.6,Math.abs(Math.atan2(Math.sin(yaw-h.yaw),Math.cos(yaw-h.yaw)))/.45)});h.yaw=yaw;}
 function move(x,z){if(Math.hypot(x-h.x,z-h.z)<.01)return;turn(Math.atan2(x-h.x,z-h.z));drive(handler,makePath([line([h.x,h.z],[x,z])]),1.2);h={...h,x,z};}
 function head(y,reach){tasks.push({type:'head',unitId:handler.id,y,reach,size,ft:cargo.lengthFt||40,duration:Math.max(2,Math.abs(y-9)/1.1,Math.abs(reach-2)/1.1)});}
 function cargoTurn(yaw){action('handlerYaw',{yaw});tasks.push({type:'cargoTurn',unitId:handler.id,yaw,duration:2.5});}
 function goStock(){head(15,2);move(corridor,h.z);move(corridor,slot.approach.z);move(slot.approach.x,slot.approach.z);turn(slot.approach.yaw);head(15,slot.approach.reach);head(slot.position[1],slot.approach.reach);}
 function leaveStock(){head(15,slot.approach.reach);head(15,2);move(corridor,h.z);}
 const bayRoot={x:bay.point[0],z:bay.point[1]-(cargo.type==='bulk'?6:9.8)},bayReach=cargo.type==='bulk'?6:9.8,deckY=3+1.55+size[1]/2;
 function goBay(pickup=true){head(15,2);move(corridor,h.z);move(corridor,bayRoot.z);move(bayRoot.x,bayRoot.z);turn(0);head(15,bayReach);if(pickup)head(deckY,bayReach);}
 function home(){head(15,2);move(corridor,h.z);move(corridor,cargo.type==='bulk'?-96:-140);if(cargo.type==='bulk')move(334,-96);turn(0);head(9,2);}
 function cranePrepare(){const d=Math.hypot(base.x-crane.root.position.x,base.z-crane.root.position.z);if(d>.01)tasks.push({type:'craneTravel',x:base.x,z:base.z,duration:Math.max(3,d/.8)});action('deploy');}
 const hookPoint=p=>[p[0],p[1]+size[1]/2+gap,p[2]];
 function hook(point,yaw,duration,polar=false){tasks.push({type:'hook',point,yaw,duration,polar,gap});}
 function craneWork(direction){const ship=shipPose.position,deck=[quay.point[0],deckY,quay.point[1]],from=direction==='unload'?ship:deck,to=direction==='unload'?deck:ship,fromYaw=direction==='unload'?shipYaw:deckYaw,toYaw=direction==='unload'?deckYaw:shipYaw;
  cranePrepare();hook([from[0],cruise,from[2]],fromYaw,6,true);hook(hookPoint(from),fromYaw,7);action('handoff',{owner:'crane'});hook([from[0],cruise,from[2]],fromYaw,7);hook([to[0],cruise,to[2]],toYaw,12,true);hook(hookPoint(to),toYaw,7);action('handoff',{owner:direction==='unload'?'truck':'ship'});hook([to[0],cruise,to[2]],toYaw,5);
 }
 const unpark=()=>drive(truck,reversePath(truck.parking.arrive),1.6,true);
 if(recovery){
  let at='unknown';const near=p=>Math.hypot(truck.root.position.x-p[0],truck.root.position.z-p[1])<1,identify=p=>Math.hypot(p[0]-bay.point[0],p[1]-bay.point[1])<1?'bay':Math.hypot(p[0]-quay.point[0],p[1]-quay.point[1])<1?'quay':Math.hypot(p[0]-truck.parking.entry[0],p[1]-truck.parking.entry[1])<1?'loop':'park';
  const previous=recovery.motion?.tasks[recovery.motion.index];if(previous?.type==='vehicle'&&previous.unitId===truck.id){const start=Math.floor(recovery.motion.distance),points=[[truck.root.position.x,truck.root.position.z,truck.root.rotation.y-(previous.reverse?Math.PI:0)],...previous.points.slice(start+1)];tasks.push({...previous,points});const end=points.at(-1);at=identify(end);}
  else if(near(bay.point))at='bay';else if(near(quay.point))at='quay';else if(near(truck.parking.entry))at='loop';else if(near(truck.parking.point))at='park';
  if(at==='unknown')throw Error('Recovery has no safe truck route');
  if(cargo.owner==='crane'){const p=crane.hook.position.toArray(),deck=[quay.point[0],deckY,quay.point[1]];hook([p[0],44,p[2]],crane.hook.rotation.y,6);hook([deck[0],44,deck[2]],deckYaw,12,true);hook(hookPoint(deck),deckYaw,7);action('returnHandoff',{owner:'truck'});hook([deck[0],44,deck[2]],deckYaw,5);}
  else if(crane.state.outriggers==='deployed'&&!crane.state.carriedId){const p=crane.hook.position.toArray();hook([p[0],44,p[2]],crane.hook.rotation.y,5);}
  if(['crane','truck'].includes(cargo.owner)){
   if(at==='quay'){drive(truck,connectRoute(quay,bay),3);at='bay';}if(at!=='bay')throw Error('Loaded recovery truck is not at a transfer bay');
   goBay();action('returnHandoff',{owner:'handler'});head(15,bayReach);cargoTurn(cargo.type==='bulk'?0:Math.PI/2);head(15,2);
  }
  if(['crane','truck','handler'].includes(cargo.owner)){if(cargo.owner==='handler'){head(15,handler.reach);head(15,2);}goStock();action('returnHandoff',{owner:'yard'});leaveStock();}
  home();if(at==='bay')drive(truck,connectRoute(bay,truck.parking),4);else if(at==='quay')drive(truck,connectRoute(quay,truck.parking),4);else if(at==='loop')drive(truck,routeFromLoop(truck.parking.entry,truck.parking),4);
  if(!['crane','truck','handler'].includes(cargo.owner))action('cancel');return tasks;
 }
 if(job.direction==='unload'){
  unpark();drive(truck,routeFromLoop(truck.parking.entry,quay),4);craneWork('unload');drive(truck,connectRoute(quay,bay),3);
  goBay();action('handoff',{owner:'handler'});head(15,bayReach);cargoTurn(cargo.type==='bulk'?0:Math.PI/2);head(15,2);goStock();action('handoff',{owner:'yard'});leaveStock();home();drive(truck,connectRoute(bay,truck.parking),4);
 }else{
  unpark();drive(truck,routeFromLoop(truck.parking.entry,bay),4);goStock();action('handoff',{owner:'handler'});leaveStock();goBay(false);head(15,bayReach);cargoTurn(Math.PI/2);head(deckY,bayReach);action('handoff',{owner:'truck'});head(15,bayReach);home();drive(truck,connectRoute(bay,quay),3);craneWork('load');drive(truck,connectRoute(quay,truck.parking),4);
 }
 return tasks;
}
