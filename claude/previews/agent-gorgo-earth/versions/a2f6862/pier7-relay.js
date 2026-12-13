// N4-2 안벽 인계(relay). 크레인 → 안벽 내려놓는 자리 → (검수) → 안벽 리치스태커 → 셔틀 → 야드 리치스태커 → 야드 칸. 선적은 반대.
// 이 단계는 한 번에 화물 하나만 처리한다(동시 작업은 N4-3). 장부는 pier7-ledger2.mjs, 야드는 pier7-yard2.mjs, 차로는 안쪽 배치 v2.
//
// 안벽 띠 배치(안벽에서 안쪽으로 v, 안벽을 따라 u, 단위 m). 리치스태커 몸 11×4.4m가 제자리에서 돌 때 쓰는 반경 √(5.5²+2.2²)=5.92m까지 넣었다.
//   크레인 차체 끝 v=10+반폭(서쪽 7, 남쪽 6) → 0.68m 띄워 40ft 내려놓는 자리(안벽과 나란히) → 7.35m 안쪽에 리치스태커가 선다
//   → 7.75m 안쪽에 셔틀이 선다(서쪽은 차로 v34 위, 남쪽은 차로 v36에서 3m 안벽 쪽으로 비켜 선다).
//   리치스태커가 돌 때 화물 자리·셔틀과 각각 약 0.2m 떨어진다. 도달 거리 7.35/7.75m(한계 10.1m).
import * as THREE from 'three';
import {insidePolygon} from './pier7-layout.js';
import {createTrafficLayout,yardRoute,reversePath,line,makePath,footprint,polygonsOverlap,rectPolygon} from './pier7-traffic.js';
import {sampleVehiclePath,createBatchMotion} from './pier7-batch-motion.js';
import {handlingObstacles} from './pier7-handling-collision.js';
import {CHAINS} from './pier7-ledger2.mjs';

export const RELAY_LAYOUT=Object.freeze({westX:34,southZ:-36});
export const RELAY=Object.freeze({craneV:10,gap:.68,slotHalf:1.219,slotHalfLength:6.096,reachSlot:7.35,reachShuttle:7.75,sideOffset:13,rsHalfLength:5.5,rsHalfWidth:2.2,
  apronCarryY:9.5,yardCarryY:17.6,cruiseY:44,hookGap:2,groundY:3,bedLift:1.55,apronLift:.05,yardCorridorX:240.2,yardHomeZ:-85,yardBayZ:-115.25,
  speeds:{shuttle:5,unpark:1.6,rs:2,rsTurn:.35,hoist:.5,reach:.6,craneTravel:.8},inspectionS:20,
  crane:{approach:20,lower:15,hoist:15,slew:30,place:15,retreat:10}});
const V=a=>new THREE.Vector3(...a);
export const sweep=Math.hypot(RELAY.rsHalfLength,RELAY.rsHalfWidth);
export const relayLayout=()=>createTrafficLayout(RELAY_LAYOUT);
export function relayFrame(berth){
  const west=berth===72;
  return {west,berth,toWorld:(u,v)=>west?[v,-u]:[u,-v],uOf:(x,z)=>west?-z:x,vOf:(x,z)=>west?x:-z,
    yawInland:west?Math.PI/2:Math.PI,yawQuay:west?-Math.PI/2:0,yawAlong:west?Math.PI:Math.PI/2,slotYaw:west?0:Math.PI/2,halfDepth:west?7:6};
}
// 크레인 하나(안벽 위치 along)와 내려놓는 자리 쪽(side ±1)의 안벽 배치
// 셔틀은 차로 위(서쪽 v34, 남쪽 v36)에 곧게 선다. 차로를 벗어나는 곡선은 18.5m 차체 모서리가 안벽 쪽으로 휘어 리치스태커와 맞물리므로 쓰지 않는다.
// 리치스태커는 회전 원(5.92m)이 내려놓는 자리와 셔틀에서 각각 0.2m 이상 떨어지고 두 곳 모두 10.1m 안에 닿는 자리(서쪽 v26.25, 남쪽 v26.0).
export function apronStation(berth,along,side,cargoSize=[2.438,2.591,12.192]){
  const f=relayFrame(berth),slotV=RELAY.craneV+f.halfDepth+RELAY.gap+RELAY.slotHalf,stopV=f.west?RELAY_LAYOUT.westX:-RELAY_LAYOUT.southZ,
    standV=Math.max(slotV+RELAY.slotHalf+sweep+.2,stopV-10.0),u=along+side*RELAY.sideOffset;
  if(standV>stopV-1.6-sweep-.2+1e-9)throw Error('Apron strip too narrow for the reach stacker turning circle');
  const w=(uu,vv)=>f.toWorld(uu,vv),[bx,bz]=w(along,RELAY.craneV),[sx,sz]=w(u,slotV),[tx,tz]=w(u,standV),[px,pz]=w(along,standV),[qx,qz]=w(u,stopV);
  return {frame:f,berth,along,side,u,base:{x:bx,z:bz},craneBlock:{x0:bx-7,x1:bx+7,z0:bz-6,z1:bz+6},
    slot:{id:`apron:${berth}:${along}:${side}`,u,v:slotV,position:[sx,RELAY.groundY+RELAY.apronLift+cargoSize[1]/2,sz],yaw:f.slotYaw},
    stand:{x:tx,z:tz,v:standV},park:{x:px,z:pz,yaw:f.yawAlong},stop:{x:qx,z:qz,v:stopV,yaw:f.west?0:Math.PI/2},reachSlot:+(standV-slotV).toFixed(3),reachShuttle:+(stopV-standV).toFixed(3),
    bedY:RELAY.groundY+RELAY.bedLift+cargoSize[1]/2};
}
// 안벽 배치가 고정 시설·땅 경계와 부딪히지 않는가(크레인 차체, 화물 자리, 리치스태커 회전 원, 대기·이동 통로, 셔틀 차체)
export function stationBoxes(st){
  const f=st.frame,box=(u0,u1,v0,v1)=>{const a=f.toWorld(u0,v0),b=f.toWorld(u1,v1);return {x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])};};
  const L=RELAY.slotHalfLength,uMin=Math.min(st.along,st.u)-RELAY.rsHalfLength,uMax=Math.max(st.along,st.u)+RELAY.rsHalfLength;
  return {crane:st.craneBlock,slot:box(st.u-L-.3,st.u+L+.3,st.slot.v-RELAY.slotHalf-.3,st.slot.v+RELAY.slotHalf+.3),
    turn:box(st.u-sweep,st.u+sweep,st.stand.v-sweep,st.stand.v+sweep),parkTurn:box(st.along-sweep,st.along+sweep,st.stand.v-sweep,st.stand.v+sweep),lane:box(uMin,uMax,st.stand.v-RELAY.rsHalfWidth,st.stand.v+RELAY.rsHalfWidth),
    shuttle:box(st.u-9.25,st.u+9.25,st.stop.v-1.6,st.stop.v+1.6)};
}
const overlaps=(a,b,m=0)=>a.x0<b.x1+m&&a.x1>b.x0-m&&a.z0<b.z1+m&&a.z1>b.z0-m;
export function stationFree(st,fixed,{extra=[]}={}){
  const boxes=stationBoxes(st),all=[...fixed,...extra];
  for(const [name,b] of Object.entries(boxes)){
    if(![[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]].every(p=>insidePolygon(...p)))return {ok:false,reason:name+'-outside-land'};
    const hit=all.find(o=>overlaps(b,o));if(hit)return {ok:false,reason:name+'-blocked',hit};
  }
  // 셔틀이 차로에서 들어오고 나가는 직선 구간이 차로 위에 있어야 한다
  if(st.frame.west){if(st.stop.z>-48.1||st.stop.z<-178)return {ok:false,reason:'shuttle-route'};}
  else if(st.stop.x<70||st.stop.x>209)return {ok:false,reason:'shuttle-route'}; // 진입·진출 직선 24m가 남쪽 차로 직선(x46~233) 안
  return {ok:true};
}
export const modelPose=(entry,c)=>{entry.model.updateMatrixWorld(true);const p=entry.model.localToWorld(V(c.centre)),q=entry.model.getWorldQuaternion(new THREE.Quaternion());return {position:p.toArray(),yaw:new THREE.Euler().setFromQuaternion(q,'YXZ').y};};
// 크레인 경로 사전 검사(기존 I7 방식): 붐·와이어가 장애물에 닿지 않고, 매달린 화물 상자가 길에서 아무것도 관통하지 않는가
export function cranePathClear({root,rig,base,from,to,fromYaw,toYaw,cargo,exclude=[]}){
  const old=rig.root.position.clone();rig.root.position.set(base.x,RELAY.groundY,base.z);let clear=true,hit=null;
  try{
    const collision=handlingObstacles(root,{exclude:[rig.root,rig.hook,...exclude].filter(Boolean),cargoId:cargo.id,centre:[base.x,RELAY.groundY,base.z]});
    const gap=RELAY.hookGap,lift=p=>V(p).add(new THREE.Vector3(0,cargo.size[1]/2+gap,0)),a=lift(from),b=lift(to),hA=V([a.x,RELAY.cruiseY,a.z]),hB=V([b.x,RELAY.cruiseY,b.z]);
    const segments=[[V([base.x+14,40,base.z]),hA,true,false,fromYaw],[hA,a,false,false,fromYaw],[a,hA,false,true,fromYaw],[hA,hB,true,true,null],[hB,b,false,true,toYaw],[b,hB,false,false,toYaw]];
    for(const [s,e,polar,loaded,yaw]of segments){
      const n=Math.max(8,Math.ceil(s.distanceTo(e)/.45));
      for(let i=0;i<=n&&clear;i++){const t=i/n;let p;
        if(polar){const aa=Math.atan2(s.z-base.z,s.x-base.x),ba=Math.atan2(e.z-base.z,e.x-base.x),ang=aa+Math.atan2(Math.sin(ba-aa),Math.cos(ba-aa))*t,r=THREE.MathUtils.lerp(Math.hypot(s.x-base.x,s.z-base.z),Math.hypot(e.x-base.x,e.z-base.z),t);p=V([base.x+Math.cos(ang)*r,THREE.MathUtils.lerp(s.y,e.y,t),base.z+Math.sin(ang)*r]);}
        else p=s.clone().lerp(e,t);
        if(!rig.canReach(p)){clear=false;hit='reach';break;}
        const pts=rig.skeleton(p);for(let k=1;k<pts.length;k++){const h=collision.intersectsBeam(pts[k-1],pts[k],k===3?.8:2.1);if(h){clear=false;hit=h;break;}}
        if(clear&&loaded){const w=yaw??THREE.MathUtils.lerp(fromYaw,toYaw,t),cs=Math.abs(Math.cos(w)),sn=Math.abs(Math.sin(w)),hx=(cargo.size[0]*cs+cargo.size[2]*sn)/2,hz=(cargo.size[2]*cs+cargo.size[0]*sn)/2,top=p.y-gap;
          const h=collision.intersects(new THREE.Box3(V([p.x-hx,top-cargo.size[1],p.z-hz]),V([p.x+hx,top,p.z+hz])));if(h){clear=false;hit=h;}}
      }
      if(!clear)break;
    }
  }finally{rig.root.position.copy(old);rig.root.updateMatrixWorld(true);}
  return {clear,hit};
}

// ── 장비별 동작 목록(다리). 커서는 장비의 예상 자세를 따라가며 시간·이동을 계산한다 ──
export function unitCursor(unit){const s=unit.snapshot();return {unit,x:s.x,z:s.z,yaw:s.yaw,y:s.headArgs?.[0]??9,reach:s.reach??0};}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function rsTurn(tasks,c,yaw){const d=Math.abs(wrap(yaw-c.yaw));if(d<1e-4){c.yaw=yaw;return;}tasks.push({type:'turn',unitId:c.unit.id,yaw,duration:Math.max(1.2,d/RELAY.speeds.rsTurn)});c.yaw=yaw;}
export function rsMove(tasks,c,x,z){const dist=Math.hypot(x-c.x,z-c.z);if(dist<.01)return;rsTurn(tasks,c,Math.atan2(x-c.x,z-c.z));tasks.push({type:'vehicle',unitId:c.unit.id,points:sampleVehiclePath(makePath([line([c.x,c.z],[x,z])])),spacing:.5,speed:RELAY.speeds.rs});c.x=x;c.z=z;}
export function rsHead(tasks,c,y,reach,cargo){tasks.push({type:'head',unitId:c.unit.id,y,reach,size:cargo.size,ft:cargo.lengthFt||40,duration:Math.max(2,Math.abs(y-c.y)/RELAY.speeds.hoist,Math.abs(reach-c.reach)/RELAY.speeds.reach)});c.y=y;c.reach=reach;}
export const act=(tasks,name,extra={})=>tasks.push({type:'action',name,...extra});
export const drive=(tasks,unit,path,speed,reverse=false)=>{if(path.length>.01)tasks.push({type:'vehicle',unitId:unit.id,points:sampleVehiclePath(path),spacing:.5,speed,reverse});};
export function inspectionTasks(cargoId){return [{type:'wait',duration:RELAY.inspectionS},{type:'action',name:'inspect',cargoId}];}
// 크레인: 본선 칸 ↔ 안벽 내려놓는 자리
export function craneLeg({rig,base,from,to,fromYaw,toYaw,cargo,pickOwner='crane',dropOwner}){
  const tasks=[],C=RELAY.crane,gap=cargo.type==='bulk'?2.3:RELAY.hookGap,top=p=>[p[0],p[1]+cargo.size[1]/2+gap,p[2]],far=Math.hypot(base.x-rig.root.position.x,base.z-rig.root.position.z);
  if(far>.01){tasks.push({type:'craneTravel',x:base.x,z:base.z,duration:Math.max(3,far/RELAY.speeds.craneTravel)});act(tasks,'deploy');}
  else if(rig.state.outriggers!=='deployed')act(tasks,'deploy');
  act(tasks,'attach');
  const hook=(point,yaw,duration,polar=false)=>tasks.push({type:'hook',point,yaw,duration,polar,gap});
  hook([from[0],RELAY.cruiseY,from[2]],fromYaw,C.approach,true);hook(top(from),fromYaw,C.lower);act(tasks,'handoff',{owner:pickOwner});
  hook([from[0],RELAY.cruiseY,from[2]],fromYaw,C.hoist);hook([to[0],RELAY.cruiseY,to[2]],toYaw,C.slew,true);hook(top(to),toYaw,C.place);act(tasks,'handoff',{owner:dropOwner});
  hook([to[0],RELAY.cruiseY,to[2]],toYaw,C.retreat);
  return tasks;
}
// 안벽 리치스태커: 내려놓는 자리 ↔ 셔틀
export function apronRsLeg({rs,st,cargo,direction}){
  const tasks=[],c=unitCursor(rs),f=st.frame,carry=RELAY.apronCarryY;
  rsHead(tasks,c,carry,2,cargo);rsMove(tasks,c,st.park.x,st.park.z);rsMove(tasks,c,st.stand.x,st.stand.z);
  const pickAt=(yaw,reach,y,owner)=>{rsTurn(tasks,c,yaw);rsHead(tasks,c,carry,reach,cargo);rsHead(tasks,c,y,reach,cargo);act(tasks,'handoff',{owner});rsHead(tasks,c,carry,reach,cargo);rsHead(tasks,c,carry,2,cargo);};
  if(direction==='unload'){pickAt(f.yawQuay,st.reachSlot,st.slot.position[1],'apronRs');pickAt(f.yawInland,st.reachShuttle,st.bedY,'shuttle');}
  else{pickAt(f.yawInland,st.reachShuttle,st.bedY,'apronRs');pickAt(f.yawQuay,st.reachSlot,st.slot.position[1],'apron');}
  rsMove(tasks,c,st.park.x,st.park.z);rsTurn(tasks,c,st.park.yaw);
  return tasks;
}
// 야드 리치스태커: 셔틀(야드 정차 지점) ↔ 야드 칸. 야드 v2 열 동쪽 세로 통로와 열 사이 통로로 다닌다.
// 세로 통로는 x240.2: 마지막 열(x≤234.0)에서 회전 반경 5.92m+0.3m 떨어져 어느 높이에서 돌아도 열을 쓸지 않는다(동쪽 차로 가장자리에 걸치므로 셔틀이 지나가면 기다린다).
export function yardRsLeg({rs,bay,slot,cargo,direction,home}){
  const tasks=[],c=unitCursor(rs),stand={x:bay.point[0],z:bay.point[1]-RELAY.reachShuttle},bedY=RELAY.groundY+RELAY.bedLift+cargo.size[1]/2,cx=RELAY.yardCorridorX,low=RELAY.apronCarryY,high=RELAY.yardCarryY;
  const atBay=owner=>{rsHead(tasks,c,low,2,cargo);rsMove(tasks,c,cx,c.z);rsMove(tasks,c,cx,stand.z);rsMove(tasks,c,stand.x,stand.z);rsTurn(tasks,c,0);rsHead(tasks,c,low,RELAY.reachShuttle,cargo);rsHead(tasks,c,bedY,RELAY.reachShuttle,cargo);act(tasks,'handoff',{owner});rsHead(tasks,c,low,RELAY.reachShuttle,cargo);rsHead(tasks,c,low,2,cargo);};
  const atStack=owner=>{rsHead(tasks,c,low,2,cargo);rsMove(tasks,c,cx,c.z);rsMove(tasks,c,cx,slot.approach.z);rsMove(tasks,c,slot.approach.x,slot.approach.z);rsTurn(tasks,c,slot.approach.yaw);rsHead(tasks,c,high,2,cargo);rsHead(tasks,c,high,slot.approach.reach,cargo);rsHead(tasks,c,slot.position[1],slot.approach.reach,cargo);act(tasks,'handoff',{owner});rsHead(tasks,c,high,slot.approach.reach,cargo);rsHead(tasks,c,high,2,cargo);rsHead(tasks,c,low,2,cargo);};
  if(direction==='unload'){atBay('yardRs');atStack('yard');}else{atStack('yardRs');atBay('shuttle');}
  rsMove(tasks,c,cx,c.z);rsMove(tasks,c,home.x,home.z);rsTurn(tasks,c,home.yaw);
  return tasks;
}
// 셔틀: 주기장 ↔ 안벽 정차 ↔ 야드 정차
export function shuttleRoutes({layout,shuttle,st,bay}){
  const quay={...layout.quayRoute([st.stop.x,st.stop.z],st.frame.west),point:[st.stop.x,st.stop.z]},park=shuttle.parking;
  return {quay,unpark:t=>drive(t,shuttle,reversePath(park.arrive),RELAY.speeds.unpark,true),
    toQuay:t=>drive(t,shuttle,layout.routeFromLoop(park.entry,quay),RELAY.speeds.shuttle),toBay:t=>drive(t,shuttle,layout.routeFromLoop(park.entry,bay),RELAY.speeds.shuttle),
    quayToBay:t=>drive(t,shuttle,layout.connectRoute(quay,bay),RELAY.speeds.shuttle),bayToQuay:t=>drive(t,shuttle,layout.connectRoute(bay,quay),RELAY.speeds.shuttle),
    quayToPark:t=>drive(t,shuttle,layout.connectRoute(quay,park),RELAY.speeds.shuttle),bayToPark:t=>drive(t,shuttle,layout.connectRoute(bay,park),RELAY.speeds.shuttle)};
}
// 화물 하나의 전체 인계를 한 줄로 이은 동작 목록(N4-2 순차 실행용). N4-3은 같은 다리를 장비별로 따로 돌린다.
export function buildRelayJob({direction,rig,st,shipPose,yardSlot,cargo,rsA,rsY,shuttle,layout,bay,yardHome}){
  const t=[],r=shuttleRoutes({layout,shuttle,st,bay}),ship=shipPose.position,apron=st.slot.position;
  if(direction==='unload'){
    r.unpark(t);r.toQuay(t);
    t.push(...craneLeg({rig,base:st.base,from:ship,to:apron,fromYaw:shipPose.yaw,toYaw:st.slot.yaw,cargo,dropOwner:'apron'}));
    t.push(...inspectionTasks(cargo.id));
    t.push(...apronRsLeg({rs:rsA,st,cargo,direction}));
    r.quayToBay(t);
    t.push(...yardRsLeg({rs:rsY,bay,slot:yardSlot,cargo,direction,home:yardHome}));
    r.bayToPark(t);
  }else{
    r.unpark(t);r.toBay(t);
    t.push(...yardRsLeg({rs:rsY,bay,slot:yardSlot,cargo,direction,home:yardHome}));
    r.bayToQuay(t);
    t.push(...apronRsLeg({rs:rsA,st,cargo,direction}));
    t.push(...inspectionTasks(cargo.id));
    t.push(...craneLeg({rig,base:st.base,from:apron,to:ship,fromYaw:st.slot.yaw,toYaw:shipPose.yaw,cargo,dropOwner:'ship'}));
    r.quayToPark(t);
  }
  return {tasks:t,quay:r.quay};
}

// ── 순차 제어기: 장부(ledger2)·야드(yard2)·화물 표시(inventory)·장비를 묶어 화물 하나씩 인계한다 ──
export function createRelay({root,ledger,yard,inventory,units,cranes,obstacles,fixed,getAvatar=()=>null,pace=1,unitIds,onEvent=()=>{}}){
  const layout=relayLayout(),bay=yardRoute(RELAY.yardBayZ),apronBoxes=new Map(),locks=new Map();let active=null,motion=null,lastReason=null,blockedTicks=0,ticks=0;
  // 안벽 리치스태커는 선석마다 하나(unitIds.apronRs = {72:id,73:id})
  const ids={shuttle:unitIds.shuttle,rsY:unitIds.yardRs},rsAOf=berth=>typeof unitIds.apronRs==='object'?unitIds.apronRs[berth]:unitIds.apronRs;
  // 야드 리치스태커 대기 자리: 셔틀이 동쪽 차로에서 곡선을 도는 구간(z-56~-68, -103~-115, -139~-151)을 피한 세로 통로 위
  const yardHome={x:RELAY.yardCorridorX,z:RELAY.yardHomeZ,yaw:Math.PI};
  function plan(job,entry,cargo){
    if(cargo.type==='bulk')throw Error('N4-2 relay handles containers only');
    const berth=entry.sc.berth,rig=cranes.get(berth===72?'BHC72':'BHC73'),shipPose=modelPose(entry,cargo),f=relayFrame(berth),desired=f.uOf(shipPose.position[0],shipPose.position[2]),mid=f.uOf(entry.holder.position.x,entry.holder.position.z);
    const others=[...cranes.values()].filter(c=>c!==rig).map(c=>c.block);
    for(const offset of [0,-8,8,-16,16,-24,24,-32,32,-40,40,-48,48]){
      const along=THREE.MathUtils.clamp(Math.round(desired+offset),45,155);if(Math.abs(along-mid)<20)continue;
      for(const side of [1,-1]){
        const st=apronStation(berth,along,side,cargo.size);if(apronBoxes.has(st.slot.id))continue;
        const free=stationFree(st,fixed,{extra:[...others,...[...apronBoxes.values()].map(a=>a.box)]});if(!free.ok)continue;
        if(Math.hypot(shipPose.position[0]-st.base.x,shipPose.position[2]-st.base.z)>44)continue;
        const path=cranePathClear({root,rig,base:st.base,from:shipPose.position,to:st.slot.position,fromYaw:shipPose.yaw,toYaw:st.slot.yaw,cargo,exclude:[...units.values()].map(u=>u.root)});
        if(path.clear)return {st,rig,shipPose};
      }
    }
    return null;
  }
  function start(job,entry){
    if(active)throw Error('Relay is busy');
    const cargo=ledger.getCargo(job.cargoId),p=plan(job,entry,cargo);if(!p)return {ok:false,reason:'no-apron-plan'};
    if(job.direction==='unload'&&!yard.has(cargo.id))yard.reserve(job.visitId,[cargo]);
    const yardSlot=yard.get(cargo.id);
    const rsA=rsAOf(entry.sc.berth);if(!units.has(rsA))throw Error('No apron reach stacker for berth '+entry.sc.berth);
    if(!ledger.reserve(job.id,['crane:'+p.rig.state.id,p.st.slot.id,rsA,ids.shuttle,ids.rsY,'yard:'+yardSlot.id]))return {ok:false,reason:'resources'};
    const built=buildRelayJob({direction:job.direction,rig:p.rig,st:p.st,shipPose:p.shipPose,yardSlot,cargo,rsA:units.get(rsA),rsY:units.get(ids.rsY),shuttle:units.get(ids.shuttle),layout,bay,yardHome});
    active={jobId:job.id,visitId:job.visitId,cargoId:cargo.id,direction:job.direction,entry,st:p.st,rig:p.rig,shipPose:p.shipPose,yardSlot,rsA,startTick:ticks,handoffs:[]};
    motion=createBatchMotion({units,crane:p.rig,obstacles,getAvatar,pace,cargoSize:()=>ledger.getCargo(active.cargoId).size,getCargoObject:()=>inventory.get(active.cargoId),onAction,onComplete});
    motion.begin(job.id,built.tasks);onEvent({type:'start',jobId:job.id,direction:job.direction,slot:p.st.slot.id,along:p.st.along,tasks:built.tasks.length});return {ok:true,tasks:built.tasks.length};
  }
  function ownerUnit(owner){return owner==='apronRs'?units.get(active.rsA):owner==='yardRs'?units.get(ids.rsY):owner==='shuttle'?units.get(ids.shuttle):null;}
  function onAction(task){
    const a=active;if(!a)throw Error('No active relay job');const c=ledger.getCargo(a.cargoId);
    if(task.name==='deploy'){a.rig.deploy();return;}
    if(task.name==='attach'){a.rig.setAttachment(c.type==='bulk'?'sling':'spreader',c.lengthFt||40,c.size[1]);return;}
    if(task.name==='inspect'){const r=ledger.inspect(a.visitId,c.id,{by:'checker:'+a.st.slot.id});onEvent({type:'inspect',cargoId:c.id,number:r.number,damage:r.damage});return;}
    if(task.name!=='handoff')throw Error('Unknown relay action '+task.name);
    const owner=task.owner,info=ledger.jobInfo(a.jobId),locationId=owner==='ship'?a.entry.sc.mmsi:owner==='yard'?a.yardSlot.id:owner==='apron'?a.st.slot.id:owner==='crane'?a.rig.state.id:ownerUnit(owner).id;
    if(owner==='yardRs'&&c.owner==='yard'&&!yard.get(c.id).top)throw Error('Yard source is not an accessible top cargo');
    ledger.handoff(a.jobId,{expectedOwner:c.owner,expectedRevision:c.revision,transferSeq:info.transferSeq+1,owner,locationId});a.handoffs.push(owner);
    const object=inventory.get(c.id)||inventory.take(c.id);
    // 이전 소유 해제
    if(c.owner==='crane')a.rig.release(inventory.layer);
    else if(['apronRs','yardRs','shuttle'].includes(c.owner)){ownerUnit(c.owner).clear();locks.delete(ownerUnit(c.owner).id);}
    else if(c.owner==='apron'){const box=apronBoxes.get(a.st.slot.id)?.box;if(box){const i=obstacles.indexOf(box);if(i>=0)obstacles.splice(i,1);}apronBoxes.delete(a.st.slot.id);}
    else if(c.owner==='yard')yard.pickup(c.id);
    // 새 소유 부착
    if(owner==='crane')a.rig.grip(object,c.id);
    else if(owner==='apronRs'||owner==='yardRs'){const u=ownerUnit(owner);u.attach(object,c.id);locks.set(u.id,new THREE.Euler().setFromQuaternion(object.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y);}
    else if(owner==='shuttle'){ownerUnit(owner).attach(object,c.id);}
    else if(owner==='apron'){inventory.settle(c.id,a.st.slot.position,a.st.slot.yaw);const L=RELAY.slotHalfLength,h=RELAY.slotHalf,[x,,z]=a.st.slot.position,w=a.st.frame.west,box=w?{x0:x-h,x1:x+h,z0:z-L,z1:z+L,apronSlot:a.st.slot.id}:{x0:x-L,x1:x+L,z0:z-h,z1:z+h,apronSlot:a.st.slot.id};apronBoxes.set(a.st.slot.id,{cargoId:c.id,box});obstacles.push(box);}
    else if(owner==='yard'){yard.deposit(c.id);const s=yard.get(c.id);inventory.settle(c.id,s.position,s.yaw);}
    else if(owner==='ship'){inventory.settle(c.id,a.shipPose.position,a.shipPose.yaw);yard.releaseEmpty(a.visitId);}
    onEvent({type:'handoff',jobId:a.jobId,owner,cargoId:c.id});
  }
  function onComplete(jobId){const a=active;onEvent({type:'complete',jobId,direction:a.direction,ticks:ticks-a.startTick,handoffs:a.handoffs});active=null;motion=null;}
  // 리치스태커가 화물을 든 채 돌아도 화물 방향(세계 기준)은 유지한다(스프레더 회전 표현)
  function holdYaw(){for(const [id,yaw]of locks){const u=units.get(id),o=u.carried&&inventory.get(u.carried);if(!o)continue;o.quaternion.copy(u.anchor.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw));const tool=u.root.getObjectByName('cargo-tool:'+u.id);if(tool)tool.rotation.y=yaw-u.root.rotation.y;}}
  function update(dt=.05){if(!motion)return;ticks++;motion.step(dt);holdYaw();const r=motion?.status()||null;if(r&&r===lastReason)blockedTicks++;else blockedTicks=0;lastReason=r;}
  // 막힘 진단: 현재 동작의 장비와, 그 자세에서 겹치는 장애물
  function debugTask(){const snap=motion?.snapshot();if(!snap)return null;const t=snap.tasks[snap.index];if(!t?.unitId)return {task:t?.type};const u=units.get(t.unitId),yaw=t.type==='turn'?t.yaw:u.root.rotation.y,poly=footprint(u.root.position.x,u.root.position.z,yaw,u.length,u.width);
    const hits=obstacles.filter(b=>b!==u.block&&!b.handlingPad&&b.transportUnit!==u.id&&polygonsOverlap(poly,rectPolygon(b),.1)).map(b=>({...b}));return {unit:u.id,type:t.type,x:+u.root.position.x.toFixed(2),z:+u.root.position.z.toFixed(2),from:+u.root.rotation.y.toFixed(2),to:t.yaw,hits:hits.slice(0,4)};}
  return {plan,start,update,debugTask,busy:()=>!!active,active:()=>active&&{...active,entry:undefined},status:()=>lastReason,blockedTicks:()=>blockedTicks,layout,bay,apronSlots:()=>[...apronBoxes.entries()].map(([id,a])=>({id,cargoId:a.cargoId})),taskIndex:()=>motion?.progress()?.index??null,taskType:()=>motion?.taskType()??null};
}
