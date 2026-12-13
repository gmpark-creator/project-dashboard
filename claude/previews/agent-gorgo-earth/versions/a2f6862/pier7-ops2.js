// N4-4 앱 연결: r2 하역을 7부두 장면에 붙인다(pier7-batch.js "한 번에 하나"를 대신함). 박사 4차 지시 반영.
//  - 선석마다 하버크레인 2대(선미·선수 쪽)와 배 앞 리치스태커 2대, 배 앞 적치 줄(자리 사이 6m 통로, 양하 2단), 셔틀 10대, 야적장마다 리치스태커 1대, 벌크 패드 핸들러 1대.
//  - 크레인 공정(pier7-quay.js)과 운송 공정(pier7-haul.js)은 적치 줄로만 이어진다. 도로는 도로 v3(pier7-roads3.js), 야드는 야드 v2, 장부는 장부 v2.
//  - 배(AIS 접안 판정): 선석이 비어 있을 때 받아들인다. 그 배 가운데(갱웨이)에 맞춰 적치 줄·싣는 자리를 잡는다(선석이 비었을 때만 다시 잡음).
//    받아들인 배는 작업 동안 붙잡아 둔다(operationHold). AIS가 떠남을 알리면 새 일을 멈추고, 옮기던 화물이 모두 쉬는 자리에 닿으면 장부에서 은퇴시키고 보내 준다.
//    회차가 끝났는데 배가 그대로면 다음 회차(양하·선적 묶음이 서로 바뀜)를 시작한다.
//  - 진행 저장: /api/simulation/pier7v2(operations-v2.json). 장부·야드·패드·적치 줄을 저장한다. 다시 열 때 옮기던 화물은 다음 쉬는 자리
//    (양하: 적치 줄 또는 야적장, 선적: 적치 줄 또는 배)로 마저 옮겨 놓고, 장비는 처음 자리에서 다시 시작한다.
import * as THREE from 'three';
import {createLedger,CHAINS,TRANSIT} from './pier7-ledger2.mjs';
import {createYard2,bgCargo,YARD2} from './pier7-yard2.mjs';
import {createBatchCargo} from './pier7-batch-cargo.js';
import {createTerminalVehicle} from './pier7-vehicles.js';
import {createHarbourCrane} from './pier7-crane.js';
import {createPierCheckpoint} from './pier7-checkpoint.js';
import {relayFrame,modelPose} from './pier7-relay.js';
import {createQuayBuffer,createCraneProcess} from './pier7-quay.js';
import {createHaul,HAUL} from './pier7-haul.js';
import {createCrew} from './pier7-crew.js';
import {createRoads3,ROADS3} from './pier7-roads3.js';
import {createBulkPad} from './pier7-ops.js';
import {canWalk} from './pier7-layout.js';
import {SCENARIO} from './pier7-layout.js';
import {createHoldManifest} from './pier7-cargo-hold.js';
import {coverTypeFor} from './pier7-cover-choice.js';

const WORK_PACE=3.2;
// 방문당 화물 수(설계 4장): 창내 60~120개 + 갑판(+벌크) 합계 250개 이하(야적장 4N+배경 ≤ 1,350). 갑판은 아래 단부터 남긴다(받침 유지).
const VISIT_CARGO=250,strHash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
function visitManifests(visitId,entry){const m=entry.model.userData.manifest,fleet=entry.sc.fleet,hold=createHoldManifest({mmsi:entry.sc.mmsi,name:entry.sc.name},{seed:entry.sc.seed||1,fleet,count:60+strHash(visitId)%61});
  const byId=new Map(m.cargo.map(c=>[c.id,c])),depth=new Map(),d=c=>{if(depth.has(c.id))return depth.get(c.id);const s=c.supportedBy&&byId.get(c.supportedBy),v=s?d(s)+1:0;depth.set(c.id,v);return v;};
  const keep=Math.max(0,VISIT_CARGO-hold.cargo.length-(m.bulk?.length||0)),deck=[...m.cargo].sort((a,b)=>d(a)-d(b)).slice(0,keep);
  return {manifest:{...m,cargo:deck},holdManifest:hold};} // pier7-batch-motion.js 기본 작업 속도와 같게
const allowed=e=>e?.session?.operationsAllowed&&e.access?.ready&&e.session.berthState==='mooredInferred'&&e.session.observationState==='current';
const remove=(a,b)=>{const i=a.indexOf(b);if(i>=0)a.splice(i,1);};
export async function createPierOps2({root,ground,obstacles,getShips,getSource,getAvatar,getVoyage=()=>null,getNavigation=()=>null,onStatus=()=>{},onTransportStatus=()=>{},checkpointFactory=createPierCheckpoint}){
 let storageStatus='',paused=false,disposed=false,enabled=false,acc=0,lagging=false,speed=1,lastError=null,saveClock=0,steps=0;
 const persistence=await checkpointFactory({base:'/api/simulation/pier7v2',onState:s=>{storageStatus=s.message;onTransportStatus(s.message);if(s.readOnly)paused=true;}});
 const saved=persistence.saved;if(saved&&(saved.schemaVersion!==2||saved.scene?.version!==2))throw Error('Unknown r2 operations checkpoint');
 const scene0=saved?.scene||null;let lastSafeQuay=scene0?.lastSafeQuay||null;if(scene0?.navigation?.userPaused)paused=true;if(Number.isInteger(scene0?.speed)&&scene0.speed>=1&&scene0.speed<=8)speed=scene0.speed;
 const ledger=createLedger({saved:saved?.ledger||null});
 const layer=new THREE.Group();layer.name='p7-handling';root.add(layer);layer.visible=false;const inventory=createBatchCargo(root);inventory.layer.visible=false;
 const photoCranes=root.children.filter(o=>o.name==='p7-harbour-crane'),oldCraneBoxes=photoCranes.map(o=>obstacles.find(b=>Math.abs((b.x0+b.x1)/2-o.position.x)<.01&&Math.abs((b.z0+b.z1)/2-o.position.z)<.01)).filter(Boolean);
 const rtg=ground.transferUnits?.[1],rtgOriginal=rtg?{position:rtg.object.position.clone(),boxes:rtg.colliders.map(b=>({...b}))}:null;
 const fixed=obstacles.filter(b=>!ground.containerBoxes.includes(b)&&!ground.bulkBoxes.includes(b)&&!oldCraneBoxes.includes(b));
 const yardFixed=fixed.map(b=>rtg?.colliders.includes(b)?{...b,x0:b.x0+242-rtgOriginal.position.x,x1:b.x1+242-rtgOriginal.position.x,z0:b.z0-240-rtgOriginal.position.z,z1:b.z1-240-rtgOriginal.position.z}:b);
 const yard=createYard2({saved:scene0?.yard||null,obstacles:yardFixed,bgFraction:.05,seed:7}),pad=createBulkPad();
 if(scene0?.pad)for(const s of scene0.pad){const t=pad.slots.find(x=>x.id===s.id);if(!t)throw Error('Saved bulk pad slot no longer exists');t.cargoId=s.cargoId;t.occupied=s.occupied;}
 const roads=createRoads3(),fronts=roads.yardFronts(yard).filter(f=>f.usable),reachable=new Set(fronts.flatMap(f=>f.columns)),unreachable=yard.columns().map(c=>c.id).filter(id=>!reachable.has(id));
 // 선석별 적치 줄: 처음에는 저장값 또는 시나리오 배 위치(배 가운데)
 const defaultMid=b=>{const sc=SCENARIO.ships.find(s=>s.berth===b);return sc?relayFrame(b).uOf(sc.at.x,sc.at.z):b===72?100:105;};
 const makeBuffer=(b,mid)=>createQuayBuffer({berth:b,mid,headU:roads.headFor(b,mid).u,fixed});
 const buffers=new Map();
 for(const b of [72,73]){const sb=scene0?.buffers?.[b],buf=makeBuffer(b,sb?.mid??defaultMid(b));
  if(sb)for(const s of sb.slots){const t=buf.get(s.id);if(!t)throw Error('Saved quay slot no longer exists');t.stack=[...s.stack];t.reserved=[...s.reserved];t.bulk=s.bulk||null;}buffers.set(b,buf);}
 const admitted=new Map((scene0?.admitted||[]).map(a=>[a.visitId,{...a}]));
 // ── 저장에서 다시 열기: 옮기던 화물을 다음 쉬는 자리로 ──
 const reservedSlot=id=>{for(const buf of buffers.values())for(const slot of buf.allSlots())if(slot.reserved.includes(id))return {buf,slot};return {};};
 function settleTransit(){let moved=0;const toYard=[]; // 야적장 칸에 놓기는 아래 단부터(받침이 먼저 있어야 함)
  const state=ledger.snapshot();
  // 예전 프로그램이 다음 회차를 이미 시작했다면 이전 선적에서 비운 적치 칸을 먼저 정리한다.
  for(const s of state.sessions)if(s.cycleIndex>0&&s.phase==='UNLOAD_BATCH')yard.releaseEmpty(s.visitId);
  const jobByCargo=new Map(state.sessions.flatMap(s=>s.jobs.filter(j=>j.phase==='CARRIED'||j.phase==='RESERVED').map(j=>[j.cargoId,{s,j}])));
  const step=(j,owner,locationId)=>{const c=ledger.getCargo(j.cargoId),info=ledger.jobInfo(j.id);ledger.handoff(j.id,{expectedOwner:c.owner,expectedRevision:c.revision,transferSeq:info.transferSeq+1,owner,locationId});};
  const reserveYard=(visitId,c)=>{
    if(c.type==='bulk'){if(!pad.has(c.id))pad.reserve(c.id);return pad.get(c.id).id;}
    if(!yard.has(c.id))yard.reserve(visitId,[c],{excludeColumns:unreachable,prefer:'east'});
    return yard.get(c.id).id;
  };
  const yardArrival=c=>{if(c.type==='bulk')pad.deposit(c.id);else toYard.push(c.id);};
  const unloadToYard=(visitId,j,c)=>{
    const destination=reserveYard(visitId,c),chain=CHAINS.unload;
    for(const owner of chain.slice(chain.indexOf(c.owner)+1))step(j,owner,owner==='yard'?destination:'recovery:'+owner);
    yardArrival(c);
  };
  for(const {s,j} of jobByCargo.values()){const c0=ledger.getCargo(j.cargoId),chain=CHAINS[j.direction],id=c0.id,bulk=c0.type==='bulk';
   const unreserve=()=>{for(const buf of buffers.values())for(const sl of buf.allSlots())sl.reserved=sl.reserved.filter(x=>x!==id);};
   if(j.phase==='RESERVED'&&c0.owner===chain[0]){ledger.cancel(j.id);unreserve();continue;}
   if(c0.owner==='apron')continue;moved++;
   if(j.direction==='unload'){
    if(c0.owner==='crane'){const {buf,slot}=reservedSlot(id);if(!slot)throw Error('Unload cargo has no reserved quay slot');const tier=slot.stack.length;step(j,'apron',slot.id+':'+tier);buf.land(slot,id);if(bulk)slot.bulk=id;continue;}
    unloadToYard(s.visitId,j,c0);
   }else{
    if(c0.owner==='crane'){step(j,'ship',s.mmsi);continue;}
    const {buf,slot}=reservedSlot(id);if(!slot)throw Error('Load cargo has no reserved quay slot');
    for(const owner of chain.slice(chain.indexOf(c0.owner)+1,chain.indexOf('apron')+1))step(j,owner,owner==='apron'?slot.id+':0':'recovery:'+owner);
    buf.land(slot,id);if(bulk)slot.bulk=id;
   }
  }
  // 예전 저장본은 같은 자동 방문이 다른 선석에 붙으면서 이전 선석에 화물을 남길 수 있다.
  // 양하 화물은 야드까지 인계하고 선적 화물은 원래 야드 순서로 돌려보낸다.
  for(const [berth,buf] of buffers)for(const slot of buf.allSlots())while(slot.stack.length){
    const id=buf.top(slot),job=jobByCargo.get(id),visit=job&&admitted.get(job.s.visitId);
    if(!visit||visit.berth===berth)break;
    const {s,j}=job,c=ledger.getCargo(id);
    if(j.direction==='unload'){
      if(!c.inspected){if(c.type==='bulk')ledger.inspectBulk(s.visitId,id);else ledger.inspect(s.visitId,id,{by:'검수사 · 저장 복원'});}
      unloadToYard(s.visitId,j,c);
    }else{
      const destination=reserveYard(s.visitId,c),toYardChain=CHAINS.load.slice(0,CHAINS.load.indexOf('apron')).reverse();
      for(const owner of toYardChain){const cur=ledger.getCargo(id);ledger.recoveryHandoff(j.id,{expectedOwner:cur.owner,expectedRevision:cur.revision,owner,locationId:owner==='yard'?destination:'recovery:'+owner});}
      yardArrival(c);
    }
    buf.pickTop(slot,id);moved++;
  }
  toYard.sort((a,b)=>yard.get(a).position[1]-yard.get(b).position[1]).forEach(id=>yard.deposit(id));
  return moved;}
 const recovered=saved?settleTransit():0;
 // ── 장비 ──
 const units=new Map(),cranes=new Map(),apronRs=new Map(),apronFork=new Map(),yardRs=new Map(),shuttles=[],hiddenOriginals=new Map(),stockBoxes=[];
 for(const [key,x,z]of [['72:low',10,-65],['72:high',10,-145],['73:low',65,-10],['73:high',145,-10]]){const id='BHC'+key.replace(':','-');const c=createHarbourCrane(layer,{id,x,z});c.block={x0:x-7,x1:x+7,z0:z-6,z1:z+6,transportUnit:id};cranes.set(key,c);}
 const decor=[['BHC3',320,-25],['BHC4',350,-180]].map(([id,x,z])=>{const c=createHarbourCrane(layer,{id,x,z});c.travelTo(x,z);c.block={x0:x-7,x1:x+7,z0:z-6,z1:z+6,transportUnit:id};return c;}); // 다른 선석(장식)
 for(const b of [72,73])for(const side of ['low','high']){const f=relayFrame(b),buf=buffers.get(b),[u0,u1]=ROADS3.rsBands[b].u,uw=Math.min(u1,Math.max(u0,buf.headU+(side==='low'?-1:1)*HAUL.rsClear)),[x,z]=f.toWorld(uw,ROADS3.rsBands[b].standV);
  const u=createTerminalVehicle(layer,{id:'BAR'+b+(side==='low'?'L':'H'),type:'reach-stacker',x,z,yaw:f.yawAlong,maxHeadHeight:18,reachM:2});units.set(u.id,u);apronRs.set(b+':'+side,u);}
 for(const b of [72,73]){const f=relayFrame(b),[x,z]=f.toWorld(buffers.get(b).headU,12),u=createTerminalVehicle(layer,{id:'BAF'+b,type:'bulk-handler',x,z,yaw:f.yawInland,maxHeadHeight:13,reachM:6});units.set(u.id,u);apronFork.set(b,u);} // 배 앞 대형 지게차(박사 5차 지시)
 fronts.forEach((fr,i)=>{const u=createTerminalVehicle(layer,{id:'BYR'+i,type:'reach-stacker',x:fr.stand.x,z:fr.stand.z,yaw:fr.stand.yaw,maxHeadHeight:18,reachM:2});units.set(u.id,u);yardRs.set(i,u);});
 const padHandler=createTerminalVehicle(layer,{id:'BBP',type:'bulk-handler',x:HAUL.pad.handlerX,z:roads.bulkFront.z,yaw:-Math.PI/2,maxHeadHeight:13,reachM:4});units.set(padHandler.id,padHandler);
 const place=[['lane72',0],['lane72',1],['staging',0],['staging',1],['staging',2],['staging',3],['staging',4],['staging',5],['staging',6],['staging',7]];
 const stopOf=(line,i)=>{const s=line==='lane72'?roads.stopsFor(72,buffers.get(72).headU)[i]:line==='lane73'?roads.stopsFor(73,buffers.get(73).headU)[i]:null;return s||{x:HAUL.staging[i],z:ROADS3.ring.north,yaw:-Math.PI/2,staging:true};};
 place.forEach(([line,k],i)=>{const s=stopOf(line,k),useLine=s.staging?'staging':line,idx=s.staging?k:k,u=createTerminalVehicle(layer,{id:'BSH'+i,x:s.x,z:s.z,yaw:s.yaw});u.followGap=1.5;units.set(u.id,u);shuttles.push({unit:u,line:useLine,index:idx});});
 // 다시 열 때 장비를 저장된 자리에 둔다(셔틀은 줄 위 자리를 기억해야 하므로 처음 자리에서 시작, 다음 일은 장비의 실제 자세에서 계산). 일하던 화물은 이미 쉬는 자리로 옮겨 놓았다.
 for(const v of scene0?.units||[]){const u=units.get(v.id);if(u&&[v.x,v.z,v.yaw].every(Number.isFinite))u.pose(v.x,v.z,v.yaw,0);}
 for(const v of scene0?.cranes||[]){const c=cranes.get(v.id.replace('BHC','').replace('-',':'));if(c&&[v.x,v.z].every(Number.isFinite)){c.travelTo(v.x,v.z);c.block={...c.block,x0:v.x-7,x1:v.x+7,z0:v.z-6,z1:v.z+6};}}
 // 야적장 배경 컨테이너(재고 장부의 아래 단)
 const bgList=[];for(const c of yard.columns()){const col=yard.snapshot().columns.find(x=>x.id===c.id);for(let t=0;t<(col?.bg||0);t++)bgList.push({c,t,cargo:bgCargo(c.id,t)});}
 if(bgList.length){const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,2.54,12.07),new THREE.MeshStandardMaterial({roughness:.8}),bgList.length),m=new THREE.Matrix4(),col=new THREE.Color();mesh.name='r2-yard-background';
  bgList.forEach((b,i)=>{m.compose(new THREE.Vector3(b.c.x,YARD2.floorY+(b.t+.5)*YARD2.tierHeight,b.c.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2),new THREE.Vector3(1,1,1));mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(b.cargo.color));});mesh.castShadow=mesh.receiveShadow=true;layer.add(mesh);}
 // ── 공정 ──
 const entries=new Map(); // 받아들인 배 중 장면에 있는 것: visitId → entry
 const isActive=v=>admitted.has(v)&&allowed(entries.get(v));
 const events=[];const onProcEvent=e=>{if(e.type==='handoff'&&['yard','yardRs'].includes(e.owner))refreshStock();if(['complete','phase'].includes(e.type))saveSoon=true;events.push(e);if(events.length>200)events.shift();};
 let saveSoon=false;
 let crew=null;const getPeople=()=>crew?.positions()||[];
 const craneProc=createCraneProcess({root,ledger,inventory,cranes,buffers,entries,obstacles,fixed,units,getAvatar,getPeople,pace:WORK_PACE,isActive,onEvent:onProcEvent});
 const haul=createHaul({roads,ledger,yard,inventory,units,buffers,craneProc,apronRs,yardRs,shuttles,obstacles,entries,bulkPad:pad,padHandler,apronFork,getAvatar,getPeople,pace:WORK_PACE,isActive,onEvent:onProcEvent});
 craneProc.restore();haul.restore();craneProc.restoreHosts(scene0?.hatchHosts);
 // 현장 인원(N7): 수신호수·검수사·줄잡이. 장비 상자(리치스태커·지게차·크레인·셔틀)를 피해 비켜 선다.
 crew=createCrew({root,getEntries:()=>entries,cranes,buffers,craneProc,getVoyage,getAvatar,isWorking:isActive,getPhases:()=>ledger.status(),getObstacles:()=>obstacles,canStand:canWalk,getVehicleBoxes:()=>[...units.values(),...cranes.values()].map(o=>o.block)});
 const damageMarks=new Map(),damageSeen=new Set(),damageNotices=[];
 const damageGeometry=new THREE.OctahedronGeometry(.7),damageMaterial=new THREE.MeshBasicMaterial({color:'#ff3030'});
 function updateDamage(){
  const keep=new Set(),seenKeys=new Set();for(const session of ledger.snapshot().sessions)for(const c of session.cargo){
   if(!c.inspected||!c.damage||!inventory.has(c.id))continue;const pose=inventory.pose(c.id);if(!pose)continue;keep.add(c.id);
   let m=damageMarks.get(c.id);if(!m){m=new THREE.Mesh(damageGeometry,damageMaterial);m.name='p7-damaged:'+c.id;layer.add(m);damageMarks.set(c.id,m);}
   m.position.set(pose.position[0],pose.position[1]+c.size[1]/2+1,pose.position[2]);
   const key=session.visitId+':'+session.cycleIndex+':'+c.id;seenKeys.add(key);
   if(!damageSeen.has(key)){damageSeen.add(key);damageNotices.push({tick:steps,text:(entries.get(session.visitId)?.sc.name||session.fleet)+' 포맨 · 손상 검수: '+c.number+' ('+c.damage+')'});if(damageNotices.length>30)damageNotices.shift();}
  }
  for(const key of damageSeen)if(!seenKeys.has(key))damageSeen.delete(key);
  for(const [id,m]of damageMarks)if(!keep.has(id)){m.removeFromParent();damageMarks.delete(id);}
 }
 // ── 화물 그림 ──
 const sessions=()=>ledger.snapshot().sessions;
 function settleCargo(c,entry){if(c.owner==='ship'){if(entry){const p=modelPose(entry,c);inventory.settle(c.id,p.position,p.yaw);}else inventory.hide(c.id);}
  else if(c.owner==='yard'){const p=c.type==='bulk'?(pad.has(c.id)?pad.get(c.id,c.size):null):yard.has(c.id)?yard.get(c.id):null;if(p)inventory.settle(c.id,p.position,p.yaw);}
  else if(c.owner==='apron'){for(const buf of buffers.values())for(const slot of buf.allSlots()){const t=slot.stack.indexOf(c.id);if(t>=0)inventory.settle(c.id,buf.positionFor(slot,t,c),slot.yaw);}}}
 for(const s of sessions()){inventory.add(s.cargo);for(const c of s.cargo)settleCargo(c,null);}
 function hideOriginal(entry){if(hiddenOriginals.has(entry.holder.uuid))return;const hidden=[];entry.model.traverse(o=>{if(o.isInstancedMesh&&o.userData.cargoIds||o.userData.cargoId){hidden.push({o,visible:o.visible});o.visible=false;}});hiddenOriginals.set(entry.holder.uuid,hidden);}
 function refreshStock(){for(const b of stockBoxes)remove(obstacles,b);stockBoxes.length=0;const occ=new Set(yard.snapshot().columns.filter(c=>c.bg||c.slots.some(s=>s.occupied)).map(c=>c.id));for(const c of yard.columns())if(occ.has(c.id))stockBoxes.push({x0:c.x-6.1,x1:c.x+6.1,z0:c.z-1.22,z1:c.z+1.22,stock:c.id});if(enabled)obstacles.push(...stockBoxes);}
 const opBoxes=()=>[...stockBoxes,...[...units.values()].map(u=>u.block),...[...cranes.values(),...decor].map(c=>c.block),...[...buffers.values()].flatMap(b=>[...b.boxes.values()])];
 function setEnabled(value){if(value===enabled)return;enabled=value;
  if(rtg){const dx=value?242-rtgOriginal.position.x:0,dz=value?-240-rtgOriginal.position.z:0;rtg.object.position.set(rtgOriginal.position.x+dx,rtgOriginal.position.y,rtgOriginal.position.z+dz);rtg.colliders.forEach((b,i)=>Object.assign(b,{x0:rtgOriginal.boxes[i].x0+dx,x1:rtgOriginal.boxes[i].x1+dx,z0:rtgOriginal.boxes[i].z0+dz,z1:rtgOriginal.boxes[i].z1+dz}));}
  layer.visible=value;inventory.layer.visible=value;if(ground.photoYard)ground.photoYard.visible=!value;if(ground.photoBulk)ground.photoBulk.visible=!value;photoCranes.forEach(o=>o.visible=!value);
  for(const b of [...ground.containerBoxes,...ground.bulkBoxes,...oldCraneBoxes]){if(value)remove(obstacles,b);else if(!obstacles.includes(b))obstacles.push(b);}
  for(const b of opBoxes()){if(value&&!obstacles.includes(b))obstacles.push(b);else if(!value)remove(obstacles,b);}}
 // 처음엔 적치 줄 상자(복원분)가 obstacles에 들어가 있을 수 있다 → 꺼진 상태로 맞춘다
 for(const b of [...buffers.values()].flatMap(b=>[...b.boxes.values()]))remove(obstacles,b);refreshStock();
 // ── 배 받아들이기·보내기 ──
 const berthBusy=b=>[...admitted.values()].some(a=>a.berth===b)||haul.busyBerth(b)||buffers.get(b).slots.some(s=>s.stack.length||s.reserved.length);
 function placeStock(visitId){const s=sessions().find(s=>s.visitId===visitId),order=s.jobs.filter(j=>j.direction==='load').map(j=>s.cargo.find(c=>c.id===j.cargoId)).sort((a,b)=>(a.level==='hold'?0:1)-(b.level==='hold'?0:1)).reverse();let cur=0; // 해치마다 창내를 먼저 싣는다 → 창내 화물이 위에 오게
  for(const c of order){if(c.type==='bulk'){pad.stock(c.id);continue;}let ok=false;for(let n=0;n<fronts.length;n++){const f=fronts[(cur+n)%fronts.length],keep=new Set(f.columns);try{yard.reserve(visitId,[c],{excludeColumns:yard.columns().map(x=>x.id).filter(id=>!keep.has(id)),prefer:'east'});cur=(cur+n+1)%fronts.length;ok=true;break;}catch{}}
   if(!ok)throw Error('No accessible yard capacity for load stock');yard.deposit(c.id);}}
 // 떠난 지 오래된(은퇴) 배의 기록·야적장 재고·벌크 패드·그림을 치운다. 새 배를 받을 자리(방문 수 16, 야적장, 벌크 패드)가 모자랄 때만, 가장 오래된 것부터.
 function evictRetired(){const s=sessions().find(s=>s.phase==='RETIRED'&&!admitted.has(s.visitId));if(!s)return false;
  const ids=ledger.removeVisit(s.visitId);yard.forgetVisit(s.visitId);for(const slot of pad.slots)if(ids.includes(slot.cargoId)){slot.cargoId=null;slot.occupied=false;}for(const id of ids)inventory.hide(id);refreshStock();saveSoon=true;return true;}
 function admit(visitId,entry,berth,mid){
  const known=sessions().find(s=>s.visitId===visitId);
  if(known){if(known.phase==='RETIRED')ledger.resume(visitId);}
  else{const vm=visitManifests(visitId,entry),m=vm.manifest,need=(m.cargo.length+vm.holdManifest.cargo.length)*2+8,bulkNeed=(m.bulk?.length||0)*2;
   while(sessions().length>=15&&evictRetired());
   while((yard.capacityFor({lengthFt:40,visitId,pool:'B',columnIds:[...reachable]})<need||pad.free()<bulkNeed)&&evictRetired());
   if(yard.capacityFor({lengthFt:40,visitId,pool:'B',columnIds:[...reachable]})<need)throw Error('야드 자리 부족');if(pad.free()<bulkNeed)throw Error('벌크 패드 자리 부족');
   ledger.addVisit({visitId,mmsi:entry.sc.mmsi,fleet:entry.sc.fleet,manifest:m,holdManifest:vm.holdManifest,coverType:coverTypeFor(visitId)});placeStock(visitId);}
  admitted.set(visitId,{visitId,berth,mid});entries.set(visitId,entry);entry.operationHold=true;hideOriginal(entry);
  const s=sessions().find(s=>s.visitId===visitId);inventory.add(s.cargo);for(const c of s.cargo)settleCargo(c,entry);refreshStock();saveSoon=true;}
 function settled(visitId){const s=sessions().find(s=>s.visitId===visitId);return !s.cargo.some(c=>TRANSIT.includes(c.owner))&&!s.jobs.some(j=>['RESERVED','CARRIED'].includes(j.phase));}
 function sync(){if(disposed)return;
  const present=new Map();for(const e of getShips())if(e.kind!=='marker'&&e.session?.visitId&&e.holder.parent)present.set(e.session.visitId,e);
  for(const [v,e] of present){const b=e.sc.berth;if(![72,73].includes(b))continue;
   if(admitted.has(v)){if(admitted.get(v).berth!==b)continue;if(entries.get(v)!==e){entries.set(v,e);hideOriginal(e);for(const c of sessions().find(s=>s.visitId===v).cargo)settleCargo(c,e);}e.operationHold=true;continue;}
   if(!allowed(e)||!persistence.canWrite()||berthBusy(b))continue;
   const mid=relayFrame(b).uOf(e.holder.position.x,e.holder.position.z);
   if(Math.abs(buffers.get(b).mid-mid)>.01){if(!haul.clearLane(b))continue;buffers.set(b,makeBuffer(b,mid));haul.setLane(b);}
   try{admit(v,e,b,mid);lastError=null;}catch(error){lastError='WAITING_RESOURCE: '+error.message;}
  }
  // 떠나는 배: 옮기던 화물이 모두 쉬는 자리에 닿으면 은퇴시키고 보내 준다
  // (다시 열었을 때 AIS 배가 아직 안 왔을 수 있다: 60초 동안 한 번도 안 보이면 떠난 것으로 본다)
  for(const [v,a] of admitted){const ship=present.get(v),e=ship?.sc.berth===a.berth?ship:entries.get(v);if(e&&allowed(e)){a.missingSince=null;continue;}
   if(!e){a.missingSince??=performance.now();if(performance.now()-a.missingSince<60000)continue;}
   if(!settled(v)){if(e)e.operationHold=true;continue;}
   try{ledger.retire(v);}catch(error){lastError='WAITING_RESOURCE: '+error.message;continue;}
   admitted.delete(v);entries.delete(v);if(e){e.operationHold=false;e.transportHold=false;}for(const c of sessions().find(s=>s.visitId===v).cargo)if(c.owner==='ship')inventory.hide(c.id);saveSoon=true;}
  const waiting=[...present.values()].some(e=>[72,73].includes(e.sc.berth)&&allowed(e));
  setEnabled(getSource()==='current'&&(admitted.size>0||waiting));}
 // 회차가 끝났고 배가 그대로면 다음 회차
 function nextCycles(){for(const s of ledger.status())if(s.phase==='CYCLE_COMPLETE'&&isActive(s.visitId)){try{
  ledger.nextCycle(s.visitId);yard.releaseEmpty(s.visitId);saveSoon=true;
  const e=entries.get(s.visitId);for(const c of sessions().find(x=>x.visitId===s.visitId).cargo)settleCargo(c,e);
 }catch(error){lastError='WAITING_RESOURCE: '+error.message;}}}
 // ── 저장 ──
 function snapshotScene(){const navigation=getNavigation();if(navigation?.avatar?.frameId==='pier7-world')lastSafeQuay=[...navigation.avatar.footPosition];
  return {version:2,navigation,lastSafeQuay,speed,paused,admitted:[...admitted.values()],hatchHosts:craneProc.hostsSnapshot(),units:[...units.values()].filter(u=>u.type!=='shuttle').map(u=>({id:u.id,x:u.snapshot().x,z:u.snapshot().z,yaw:u.snapshot().yaw})),cranes:[...cranes.values()].map(c=>({id:c.state.id,x:c.state.x,z:c.state.z})),yard:yard.snapshot(),pad:pad.snapshot(),buffers:Object.fromEntries([...buffers].map(([b,buf])=>[b,buf.snapshot()]))};}
 async function checkpoint(){await persistence.checkpoint({schemaVersion:2,ledger:ledger.snapshot(),scene:snapshotScene()});}
 const save=()=>checkpoint().catch(error=>{lastError=error.message;paused=true;});
 // ── 상태 ──
 const labels={UNLOAD_BATCH:'양하',CLEAR_TRANSFER:'인계 정리',LOAD_BATCH:'선적',CYCLE_COMPLETE:'회차 완료',RETIRED:'접안 대기'};
 function report(){const rows=ledger.status().filter(s=>admitted.has(s.visitId)).map(s=>(entries.get(s.visitId)?.sc.name||s.visitId)+' · '+(s.cycleIndex+1)+'회차 · '+labels[s.phase]+' '+(s.phase==='LOAD_BATCH'?s.loadComplete:s.unloadComplete)+'/'+s.unloadTotal);
  onStatus((rows.join(' / ')||'AIS 접안 본선 대기')+(lagging?' · 배속 처리 지연':''));const cr=[...cranes.keys()].map(k=>craneProc.status(k)).filter(t=>t.includes('가득'));onTransportStatus(lastError||(cr.length?'배 앞 적치 줄 가득 — 운송 대기':'')||storageStatus);}
 function craneJobs(){return [...craneProc.jobs.values()].filter(j=>j.shipPose).map(j=>{const buf=buffers.get(j.slot.berth),apron=buf.positionFor(j.slot,j.tier,j.cargo);return {id:j.id,direction:j.direction,cargoId:j.cargoId,source:j.direction==='unload'?j.shipPose.position:apron,destination:j.direction==='unload'?apron:j.shipPose.position};});}
 function snapshot(){const jobs=craneJobs();return {scope:'r2-ops',enabled,paused,speed,lagging,tick:ledger.clock(),status:lastError||storageStatus,active:jobs[0]?.id||null,jobs,progress:ledger.status(),rigs:[...cranes.values()].map(c=>c.snapshot()),recovered};}
 function transportSnapshot(){return {scope:'r2-ops',yardCapacity:yard.capacity,enabled,status:lastError||storageStatus,vehicles:[...units.values()].map(u=>u.snapshot()),yard:yard.snapshot(),active:null,lines:haul.status().lines};}
 function update(dt){
  crew.group.visible=getSource()==='current';
  // 하역이 꺼져 있어도(입항 중) 줄잡이는 일한다: 인원만 따로 갱신
  if(!disposed&&!paused&&!enabled&&getSource()==='current')crew.update(Math.min(.1,dt)*speed*WORK_PACE);
  if(disposed||paused||!enabled||getSource()!=='current'||!persistence.canWrite())return;const cap=.5,add=Math.min(.1,dt)*speed;lagging=acc+add>cap;acc=Math.min(cap,acc+add);let n=0;
  while(acc>=.05&&n++<10){acc-=.05;ledger.tick();steps++;try{if(steps%40===1){sync();nextCycles();}craneProc.update(.05);haul.update(.05);crew.update(.05*WORK_PACE);if(steps%20===0)updateDamage();}catch(error){lastError='RECOVERY_REQUIRED: '+error.message;paused=true;console.error(error);break;}}
  saveClock+=dt;if(saveSoon||saveClock>15){saveSoon=false;saveClock=0;save();}
  if(steps%20===0)report();}
 return {activeState:()=>{const j=craneJobs()[0];return j?{...j,cargo:ledger.getCargo(j.cargoId)}:null;},admittedVisits:()=>[...admitted.values()].map(({visitId,berth})=>({visitId,berth})),savedNavigation:scene0?{navigation:scene0.navigation,lastSafeQuay:scene0.lastSafeQuay}:null,
  cargoPose:id=>inventory.pose(id),diagnostics:()=>({damageMarkers:damageMarks.size,crane:craneProc.stats(),haul:haul.status(),recovered,crew:crew.snapshot()}),crewSnapshot:()=>getSource()==='current'?crew.snapshot():[],pickCrew:ray=>crew.pick(ray),crewAnnouncements:()=>[...crew.announcements(),...damageNotices].sort((a,b)=>a.tick-b.tick),motionProgress:()=>null,inspect:()=>ledger.snapshot(),layer,yardLayer:inventory.layer,sync,snapshot,transportSnapshot,checkpoint,
  setPaused(value){paused=!!value||!persistence.canWrite();},setSpeed(value){if(!Number.isInteger(value)||value<1||value>8)throw Error('Unsupported simulation speed');speed=value;},update,
  async dispose(){if(disposed)return;paused=true;await checkpoint().catch(()=>{});await persistence.close();disposed=true;setEnabled(false);for(const e of entries.values()){e.operationHold=false;e.transportHold=false;}
   for(const hs of hiddenOriginals.values())for(const {o,visible}of hs)o.visible=visible;for(const m of damageMarks.values())m.removeFromParent();damageMarks.clear();damageGeometry.dispose();damageMaterial.dispose();inventory.dispose();crew.dispose();for(const u of units.values())u.dispose();for(const c of [...cranes.values(),...decor])c.dispose();layer.removeFromParent();}};
}
