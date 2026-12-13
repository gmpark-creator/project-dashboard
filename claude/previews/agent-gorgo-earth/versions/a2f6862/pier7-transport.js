// I6: bounded yard exchanges on the same 20 Hz clock as the cranes.
import * as THREE from 'three';
import {createTerminalVehicle} from './pier7-vehicles.js';
import {createWorkingYard} from './pier7-yard.js';
import {footprint,footprintBox,polygonsOverlap,rectPolygon,quayRoute,yardRoute,parkingRoute,connectRoute,reversePath,routeFromLoop} from './pier7-traffic.js';
import {insidePolygon} from './pier7-layout.js';
const V=a=>new THREE.Vector3(...a),remove=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1);},broad=(a,b,m=0)=>a.x0<b.x1+m&&a.x1>b.x0-m&&a.z0<b.z1+m&&a.z1>b.z0-m;
export function createPierTransport({root,ground,obstacles,getAvatar=()=>null,onStatus=()=>{}}){
  const layer=new THREE.Group();layer.name='p7-yard-transport';layer.visible=false;root.add(layer);
  const yard=createWorkingYard({root,ground,obstacles}),pairs=new Map(),units=[],history=[],reservations=new Map();let enabled=false,active=null,tick=0,disposed=false,lastStatus='',accumulator=0;
  const trucks=Array.from({length:4},(_,i)=>{const parking=parkingRoute(i),unit=createTerminalVehicle(layer,{id:'SH'+(i+1),x:parking.point[0],z:parking.point[1],yaw:parking.yaw});unit.parking=parking;unit.pair=null;unit.everUsed=false;units.push(unit);return unit;});
  function status(text){if(lastStatus!==text){lastStatus=text;onStatus(text);}}
  function setEnabled(value){enabled=!!value;layer.visible=enabled;yard.setEnabled(enabled);for(const u of units){if(enabled&&!obstacles.includes(u.block))obstacles.push(u.block);else if(!enabled)remove(obstacles,u.block);}}
  function allowed(p){return p.allowed(p.entry);}
  function handoff(p,c,expected,next,parent,position,yaw=0){p.handoff(c,expected,next);if(parent){parent.attach(c.object);if(position){c.object.position.copy(parent.worldToLocal(V(position)));c.object.quaternion.copy(parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw));}}history.push({pair:p.id,cargoId:c.id,from:expected,to:next,revision:c.revision,tick});if(history.length>100)history.shift();}
  function register({entry,outgoing,incoming,point,west,padBoxes=[],handoff:transfer,allowed:canOperate}){
    const truck=trucks.find(t=>!t.pair);if(!truck)throw Error('I6 shuttle pool is reserved');
    const id=entry.session.visitId+':transport:'+outgoing.id,quay=quayRoute([point.x,point.z],west),p={id,entry,outgoing,incoming,truck,quay,padBoxes,handoff:transfer,allowed:canOperate,phase:'WAIT_UNLOAD',reason:null,route:null,distance:0,tasks:[],taskTime:0,craneJob:null};
    const storage=yard.reservePair(p,incoming,outgoing);p.storage=storage;p.yard=yardRoute(storage.source.position[2],incoming.isBulk);const type=incoming.isBulk?'bulk-handler':'reach-stacker',reach=incoming.isBulk?6:9.8;p.handlerOffsetX=0;p.handlerZReach=reach;p.handlerYaw=0;p.headCentre=9;p.handler=createTerminalVehicle(layer,{id:'HANDLER'+(units.length-3),type,x:incoming.isBulk?334:225,z:storage.source.position[2]-reach,yaw:0});units.push(p.handler);if(enabled)obstacles.push(p.handler.block);
    incoming.object.position.fromArray(storage.source.position);incoming.object.rotation.set(0,storage.source.yaw,0);transfer(incoming,'quay:outbound','yard:'+storage.source.id);
    truck.pair=id;p.phase='UNPARK_PENDING';pairs.set(id,p);entry.transportHold=true;return p;
  }
  function ready(job){const p=job.transport;if(!p)return false;return job.direction==='unload'?p.phase==='WAIT_UNLOAD'&&!p.truck.carried:p.phase==='WAIT_LOAD'&&p.truck.carried===p.incoming.id;}
  function targetParent(job){return job.transport.truck.anchor;}
  function cranePickup(job){const p=job.transport;if(job.direction==='load'){if(p.truck.carried!==job.cargo.id)throw Error('Shuttle has no reserved outbound cargo');handoff(p,job.cargo,'truck:'+p.truck.id,'crane:'+job.crane.state.id);p.truck.clear();p.phase='CRANE_LOAD';}else p.phase='CRANE_UNLOAD';}
  function craneRelease(job){const p=job.transport;if(job.direction==='unload'){handoff(p,job.cargo,'crane:'+job.crane.state.id,'truck:'+p.truck.id,null);p.truck.attach(job.cargo.object,job.cargo.id);}}
  function craneSource(job){return job.direction==='load'?job.cargo.object.getWorldPosition(new THREE.Vector3()):null;}
  function craneComplete(job){const p=job.transport;p.phase=job.direction==='unload'?'TO_YARD_PENDING':'PARK_PENDING';}
  function collision(unit,pose,ignore=null){const poly=footprint(pose.x,pose.z,pose.yaw,unit.length,unit.width),box=footprintBox(poly);
    if(!poly.every(p=>insidePolygon(...p)))return '부두 바깥';
    for(const b of obstacles){if(b===unit.block||b.transportUnit===unit.id||b.handlingPad||ignore?.includes(b))continue;if(broad(box,b,.2)&&polygonsOverlap(poly,rectPolygon(b),.2))return b.transportUnit?`다른 차량 ${b.transportUnit}`:`시설/적치 구역 @ ${[b.x0,b.x1,b.z0,b.z1].map(n=>n.toFixed(1)).join(',')}`;}
    return null;
  }
  function pedestrian(unit,pose){const a=getAvatar();if(!a)return false;const pos=a.isVector3?a:V(a);if(pos.y>8||pos.y+1.83<3)return false;const poly=footprint(pose.x,pose.z,pose.yaw,unit.length+1.5,unit.width+1.5),box={x0:pos.x-.5,x1:pos.x+.5,z0:pos.z-.5,z1:pos.z+.5};return polygonsOverlap(poly,rectPolygon(box));}
  function checkRoute(p,path,reverse=false){for(let d=0;d<=path.length;d+=.6){const at=path.sample(d),pose={...at,yaw:at.yaw+(reverse?Math.PI:0)},hit=collision(p.truck,pose,p.padBoxes);if(hit)return hit;}return null;}
  function drive(p,path,arrival,{reverse=false}={}){const hit=checkRoute(p,path,reverse);if(hit){p.reason='운송 경로 대기 · '+hit;p.retryAt=tick+20;return false;}
    if(reservations.size)throw Error('Terminal lane already reserved');reservations.set('terminal-loop',p.id);p.route=path;p.distance=0;p.reverse=reverse;p.arrival=arrival;p.phase='DRIVING';p.reason=null;active=p;return true;
  }
  function releaseRoad(){reservations.clear();}
  function park(p){return drive(p,connectRoute(p.atYard?p.yard:p.quay,p.truck.parking),'PARKED');}
  function dispatch(p){if(p.retryAt>tick)return false;
    if(p.phase==='TO_YARD_PENDING'||p.phase==='RETURN_PENDING')return drive(p,connectRoute(p.quay,p.yard),p.phase==='RETURN_PENDING'?'YARD_RETURN':'YARD_EXCHANGE');
    if(p.phase==='QUAY_PENDING')return drive(p,routeFromLoop(p.truck.parking.entry,p.quay),'EMPTY_QUAY');
    if(p.phase==='YARD_SUPPLY_PENDING')return drive(p,routeFromLoop(p.truck.parking.entry,p.yard),'YARD_SUPPLY');
    if(p.phase==='PARK_PENDING')return park(p);
    if(p.phase==='UNPARK_PENDING')return drive(p,reversePath(p.truck.parking.arrive),'UNPARKED',{reverse:true});
    if(p.phase==='SUPPLY_PENDING')return drive(p,reversePath(p.truck.parking.arrive),'SUPPLY_UNPARKED',{reverse:true});
    return false;
  }
  function lift(p,centre){p.tasks.push({type:'lift',value:centre});}
  function move(p,x){p.tasks.push({type:'move',value:x});}
  function action(p,type,c,slot){p.tasks.push({type,c,slot});}
  function receivingTasks(p,c,slot){const from=p.yard.point[0]-p.handlerOffsetX;
    move(p,from);lift(p,c.object.getWorldPosition(new THREE.Vector3()).y);action(p,'truckPickup',c);lift(p,c.isBulk?8:10.5);move(p,slot.position[0]-p.handlerOffsetX);lift(p,slot.position[1]);action(p,'yardDrop',c,slot);lift(p,c.isBulk?8:10.5);
  }
  function supplyingTasks(p){const c=p.incoming,slot=p.storage.source,h=p.handler;
    move(p,slot.position[0]-p.handlerOffsetX);lift(p,slot.position[1]);action(p,'yardPickup',c,slot);lift(p,c.isBulk?8:10.5);move(p,p.yard.point[0]-p.handlerOffsetX);lift(p,3+1.55+c.size[1]/2);action(p,'truckDrop',c);lift(p,c.isBulk?8:10.5);
  }
  function beginYard(p,mode){p.route=null;p.tasks=[];p.taskTime=0;p.atYard=true;p.yardMode=mode;p.handlingCargo=mode==='return'?p.incoming:p.outgoing;
    if(mode==='exchange')receivingTasks(p,p.outgoing,p.storage.destination);else if(mode==='return')receivingTasks(p,p.incoming,p.storage.source);
    if(mode!=='return'&&allowed(p))supplyingTasks(p);
    move(p,p.incoming.isBulk?334:225);p.phase='YARD_HANDLING';active=p;
  }
  function driveStep(p){const speed=p.reverse?1.6:p.truck.carried?3:4,next=Math.min(p.route.length,p.distance+speed*.05),look=Math.min(p.route.length,next+speed*speed/6+1),at=p.route.sample(next),future=p.route.sample(look),pose={...at,yaw:at.yaw+(p.reverse?Math.PI:0)};
    const hit=collision(p.truck,pose,p.padBoxes);if(hit||pedestrian(p.truck,pose)||pedestrian(p.truck,{...future,yaw:future.yaw+(p.reverse?Math.PI:0)})){p.reason=hit?'차로 장애물 해소 대기: '+hit:'고르고 통과 대기';status(p.reason);return;}
    p.reason=null;p.truck.pose(at.x,at.z,pose.yaw,(next-p.distance)*(p.reverse?-1:1));p.distance=next;
    if(next<p.route.length-.001)return;
    const arrival=p.arrival;p.route=null;releaseRoad();
    if(arrival==='YARD_EXCHANGE')beginYard(p,'exchange');else if(arrival==='YARD_RETURN')beginYard(p,'return');else if(arrival==='YARD_SUPPLY')beginYard(p,'supply');
    else if(arrival==='QUAY'){p.atYard=false;p.phase=allowed(p)?'WAIT_LOAD':'RETURN_PENDING';active=null;}
    else if(arrival==='PARKED'){p.atYard=false;p.phase=p.incoming.owner.startsWith('ship:')?'DONE':'PAUSED';active=null;}
    else if(arrival==='UNPARKED'){p.atYard=false;p.phase='QUAY_PENDING';active=null;}
    else if(arrival==='SUPPLY_UNPARKED'){p.atYard=false;p.phase='YARD_SUPPLY_PENDING';active=null;}
    else if(arrival==='EMPTY_QUAY'){p.atYard=false;p.phase='WAIT_UNLOAD';active=null;}
  }
  function yardStep(p){const task=p.tasks[0],h=p.handler,c=p.handlingCargo||p.incoming;if(!task){
      if(p.truck.carried===p.incoming.id){if(!allowed(p)){beginYard(p,'return');return;}if(drive(p,connectRoute(p.yard,p.quay),'QUAY'))return;p.phase='YARD_ROUTE_WAIT';releaseRoad();active=null;return;}
      p.phase='PARK_PENDING';releaseRoad();active=null;return;
    }
    if(task.type==='move'){const x=h.root.position.x,delta=THREE.MathUtils.clamp(task.value-x,-.06,.06),pose={x:x+delta,z:h.root.position.z,yaw:p.handlerYaw},hit=collision(h,pose);
      if(hit||pedestrian(h,pose)){p.reason=hit?'인계 장비 통로 대기: '+hit:'고르고 통과 대기';status(p.reason);return;}h.pose(pose.x,pose.z,pose.yaw,-delta);if(Math.abs(task.value-pose.x)<.001)p.tasks.shift();return;
    }
    if(task.type==='lift'){const target=task.value,current=p.headCentre??(c.isBulk?8:9),next=THREE.MathUtils.clamp(target-current,-.06,.06)+current;
      const carried=p.truck.carried===p.incoming.id?p.incoming:p.handlingCargo||p.incoming;
      const pos=h.anchor.getWorldPosition(new THREE.Vector3()),a=getAvatar();if(a){const v=a.isVector3?a:V(a);if(Math.abs(v.x-pos.x)<carried.size[0]/2+1&&Math.abs(v.z-pos.z)<carried.size[2]/2+1&&v.y+1.83>next-carried.size[1]/2-.4&&v.y<next+carried.size[1]/2){p.reason='화물 아래 고르고 통과 대기';return;}}
      h.setHeadCargoCentre(next,carried.size,carried.item.lengthFt||40);p.headCentre=next;if(Math.abs(next-target)<.001)p.tasks.shift();return;
    }
    const item=task.c;
    if(task.type==='truckPickup'){if(p.truck.carried!==item.id)throw Error('Truck/cargo attachment mismatch');handoff(p,item,'truck:'+p.truck.id,'handler:'+h.id,h.anchor);p.truck.clear();h.attach(item.object,item.id);p.handlingCargo=item;}
    if(task.type==='yardDrop'){yard.deposit(task.slot,item.id);handoff(p,item,'handler:'+h.id,'yard:'+task.slot.id,yard.layer,task.slot.position,task.slot.yaw);h.clear();}
    if(task.type==='yardPickup'){
      if(!allowed(p)){p.tasks=[];lift(p,item.isBulk?8:10.5);move(p,item.isBulk?334:225);return;}
      yard.pickup(task.slot,item.id);handoff(p,item,'yard:'+task.slot.id,'handler:'+h.id,h.anchor);h.attach(item.object,item.id);p.handlingCargo=item;
    }
    if(task.type==='truckDrop'){const at=p.truck.anchor.getWorldPosition(new THREE.Vector3());at.y+=item.size[1]/2;handoff(p,item,'handler:'+h.id,'truck:'+p.truck.id,p.truck.anchor,at.toArray(),p.yard.yaw);p.truck.attach(item.object,item.id);h.clear();}
    p.tasks.shift();
  }
  function step(){if(!enabled||disposed)return;tick++;
    for(const p of pairs.values()){
      if(!allowed(p)&&p.phase==='UNPARK_PENDING')p.phase='PAUSED';if(!allowed(p)&&p.phase==='WAIT_UNLOAD')p.phase='PARK_PENDING';if(!allowed(p)&&p.phase==='WAIT_LOAD')p.phase='RETURN_PENDING';
      if(allowed(p)&&p.phase==='PAUSED'&&p.incoming.owner.startsWith('yard:'))p.phase=p.outgoing.owner.startsWith('ship:')?'UNPARK_PENDING':'SUPPLY_PENDING';
      p.entry.transportHold=[...pairs.values()].some(q=>q.entry===p.entry&&!['DONE','PAUSED'].includes(q.phase));
    }
    if(active){if(active.phase==='DRIVING')driveStep(active);else if(active.phase==='YARD_HANDLING')yardStep(active);return;}
    for(const p of pairs.values()){
      if(p.phase==='YARD_ROUTE_WAIT'&&p.retryAt<=tick){if(drive(p,connectRoute(p.yard,p.quay),'QUAY'))return;}
      if(!['DONE','PAUSED'].includes(p.phase)){dispatch(p);return;}
    }
    status([...pairs.values()].some(p=>!['DONE','PAUSED'].includes(p.phase))?'야드·선박 인계 대기':'야드 운송 완료');
  }
  function update(dt=.05){if(disposed||!enabled)return;accumulator+=Math.min(.25,dt);let count=0;while(accumulator>=.05&&count++<5){accumulator-=.05;step();}}
  function retire(entry){for(const [id,p]of pairs)if(p.entry===entry){if(active===p||p.truck.carried||p.handler.carried)throw Error('Cannot retire an attached transport job');yard.release(id);remove(obstacles,p.handler.block);p.handler.dispose();remove(units,p.handler);p.truck.pair=null;pairs.delete(id);}entry.transportHold=false;}
  return {layer,yard,setEnabled,register,ready,targetParent,cranePickup,craneRelease,craneSource,craneComplete,update,retire,
    snapshot:()=>({scope:'I6-yard-exchange',enabled,tick,status:lastStatus,active:active?.id||null,reservations:[...reservations],yard:yard.snapshot(),vehicles:units.map(u=>u.snapshot()),pairs:[...pairs.values()].map(p=>({id:p.id,phase:p.phase,truckId:p.truck.id,handlerId:p.handler.id,reason:p.reason,remainingTasks:p.tasks.map(t=>t.type),distance:p.distance,pathLength:p.route?.length||0,source:p.storage.source.id,destination:p.storage.destination.id})),history:[...history]}),
    dispose(){disposed=true;setEnabled(false);reservations.clear();for(const u of units)u.dispose();yard.dispose();layer.removeFromParent();pairs.clear();}};
}
