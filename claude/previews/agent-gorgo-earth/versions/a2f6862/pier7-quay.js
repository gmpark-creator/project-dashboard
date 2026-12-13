// r2 배 앞 적치 줄 + 공정 A·A′(크레인 양하·선적, 벌크 포함), r2-process-split.md 0-1·2·4장.
//  - 적치 줄: 크레인 다리 바로 안쪽 한 줄(서쪽 v18.9, 남쪽 v17.9)에 40ft를 안벽과 나란히 둔다. 자리 사이에 6m 통로(박사 4차 지시: 차량이 지나갈 수 있게).
//    배 가운데 앞은 비운다: 갱웨이 사람 통로(±6m) + 셔틀 싣는 자리(배 앞 리치스태커 2대가 번갈아 서는 곳, 회전 원 두 개 거리).
//    그 바깥에서 띠 끝(72번 u60~160, 73번 u52~168)까지 바깥쪽으로 잡는다. 고정 시설(가로등)에 걸리면 바깥쪽으로 최대 3m 옮겨 보고, 안 되면 뺀다.
//    양하는 2단(크레인이 위에 얹고, 운송은 위부터 집는다), 선적은 1단.
//  - 공정 A(양하): 크레인은 자기 쪽(갱웨이 기준) 화물을 적부 순서(덮인 화물이 없는 것부터)대로 집어,
//    지금 서는 자리에서 ±30m 안의 자기 쪽 빈 적치 자리에 내려놓는다. 셔틀·리치스태커·야적장은 보지 않는다.
//    멈추는 경우: 닿는 적치 자리가 모두 참(「배 앞 적치 줄 가득 — 운송 대기」), 가운데 구역 통행권, 고르고(사람)가 인양 구역에 있음.
//  - 검수: 적치 줄에 내려놓고 20초 뒤 검수원이 번호·손상을 확인한다. 검수 전에는 운송이 집지 않는다(R3).
import * as THREE from 'three';
import {createBatchMotion} from './pier7-batch-motion.js';
import {RELAY,relayFrame,cranePathClear,modelPose,act} from './pier7-relay.js';
import {ROADS3} from './pier7-roads3.js';
import {footprint,footprintBox,polygonsOverlap,rectPolygon} from './pier7-traffic.js';

// rsClear: 리치스태커 두 대의 회전 원(5.92m)이 겹치지 않는 거리
export const QUAY=Object.freeze({bayOffset:6.3,bayShift:4.4,passGap:6,rsClear:2*Math.hypot(5.5,2.2)+.1,gangwayClear:6,tiersUnload:2,tiersLoad:1,craneReach:30,craneGangway:20,midZone:12,craneU:[45,155],tierHeight:2.591,maxShipReach:44});
const slotV=f=>RELAY.craneV+f.halfDepth+RELAY.gap+RELAY.slotHalf;
// 선석 하나의 적치 줄. mid = 배 가운데(갱웨이)의 u, headU = 셔틀 싣는 자리의 u(도로 v3 headFor)
export function createQuayBuffer({berth,mid,headU=mid,tiers=QUAY.tiersUnload,fixed=[]}){
  const f=relayFrame(berth),[u0,u1]=ROADS3.rsBands[berth].u,v=slotV(f),first=QUAY.gangwayClear+RELAY.slotHalfLength,slots=[];
  const pitch=2*RELAY.slotHalfLength+QUAY.passGap,blocked=(u)=>{const [x,z]=f.toWorld(u,v),L=RELAY.slotHalfLength+.3,H=RELAY.slotHalf+.3,b=f.west?{x0:x-H,x1:x+H,z0:z-L,z1:z+L}:{x0:x-L,x1:x+L,z0:z-H,z1:z+H};return fixed.some(o=>o.x0<b.x1&&o.x1>b.x0&&o.z0<b.z1&&o.z1>b.z0);};
  // 가운데에는 벌크 자리 2곳(headU±6.3)과 지게차 통로를 둔다 → 컨테이너 자리는 그만큼 바깥에서 시작
  const start={low:Math.min(mid-first,headU-QUAY.rsClear-QUAY.bayShift),high:Math.max(mid+first,headU+QUAY.rsClear+QUAY.bayShift)};
  for(const side of ['low','high']){const dir=side==='low'?-1:1;let next=start[side];
    for(let k=0;;k++){if(next<u0-1e-9||next>u1+1e-9)break;let u=null;
      for(let d=0;d<=3+1e-9;d+=.05){const c=next+dir*d;if(c<u0-1e-9||c>u1+1e-9)break;if(!blocked(c)){u=c;break;}}
      if(u===null){next+=dir*pitch;continue;}const [x,z]=f.toWorld(u,v);slots.push({id:`buf:${berth}:${side}:${k}`,berth,side,u:+u.toFixed(3),v,x,z,yaw:f.slotYaw,stack:[],reserved:[],tiers});next=u+dir*pitch;}}
  slots.sort((a,b)=>a.u-b.u);
  // 벌크 자리(박사 5차 지시): 3×2×7m 덩어리를 안벽과 나란히 놓는다(셔틀 바닥 방향과 같음). headU±6.3에 하나씩, 대형 지게차가 가운데 통로(±2.6, 지게차 회전 원 2.3m)에서 집는다.
  // 위치는 리치스태커 회전 원(5.92m) 두 개 — 싣는 자리(headU)와 기다리는 자리(headU±11.94) — 를 모두 피하는 자리다(덩어리 u 2.6~10.0, v 17.2~20.6).
  const bays=[];for(const [side,dir] of [['low',-1],['high',1]]){const u=headU+dir*QUAY.bayOffset;if(u<u0||u>u1)continue;const [x,z]=f.toWorld(u,v);bays.push({id:`bay:${berth}:${side}`,bay:true,berth,side,u,v,x,z,yaw:f.slotYaw,stack:[],reserved:[],tiers:1});}
  const byId=new Map([...slots,...bays].map(s=>[s.id,s])),boxes=new Map();
  const position=(s,tier)=>[s.x,RELAY.groundY+RELAY.apronLift+(tier+.5)*QUAY.tierHeight,s.z];
  // a: 안벽에 직각(v) 쪽 반폭, b: 안벽과 나란한(u) 쪽 반폭. 벌크 자리는 세로라 둘이 바뀐다.
  const box=s=>{const a=s.bay?1.7:RELAY.slotHalf,b=s.bay?3.7:RELAY.slotHalfLength;return f.west?{x0:s.x-a,x1:s.x+a,z0:s.z-b,z1:s.z+b,apronSlot:s.id}:{x0:s.x-b,x1:s.x+b,z0:s.z-a,z1:s.z+a,apronSlot:s.id};};
  const room=s=>s.bulk?0:s.tiers-s.stack.length-s.reserved.length;
  // 화물 중심 높이: 컨테이너는 단 높이로, 벌크(3×2×7m 덩어리)는 바닥에 바로
  const positionFor=(s,tier,cargo)=>cargo?.type==='bulk'?[s.x,RELAY.groundY+RELAY.apronLift+cargo.size[1]/2,s.z]:position(s,tier);
  const buf={berth,mid,headU,frame:f,slots,bays,allSlots:()=>[...slots,...bays],position,positionFor,box,room,
    get:id=>byId.get(id),
    sideSlots:side=>slots.filter(s=>s.side===side),
    full:side=>slots.filter(s=>!side||s.side===side).every(s=>room(s)<=0),
    reserve(s,cargoId){if(room(s)<=0)throw Error('Quay buffer slot is full');s.reserved.push(cargoId);return s.stack.length+s.reserved.length-1;},
    unreserve(s,cargoId){s.reserved=s.reserved.filter(id=>id!==cargoId);},
    // 내려놓기: 예약한 순서대로만(아래 단이 먼저 놓여야 위 단)
    land(s,cargoId){if(s.reserved[0]!==cargoId)throw Error('Quay buffer landing out of order');s.reserved.shift();s.stack.push(cargoId);return s.stack.length-1;},
    top:s=>s.stack.at(-1)||null,
    pickTop(s,cargoId){if(s.stack.at(-1)!==cargoId)throw Error('Quay buffer cargo is not on top');s.stack.pop();if(s.bulk===cargoId)s.bulk=null;},
    tierOf(s,cargoId){const i=s.stack.indexOf(cargoId);return i>=0?i:s.stack.length+s.reserved.indexOf(cargoId);},
    count:()=>slots.reduce((n,s)=>n+s.stack.length,0),capacity:()=>slots.reduce((n,s)=>n+s.tiers,0),
    snapshot:()=>({berth,mid,headU,slots:[...slots,...bays].map(s=>({id:s.id,side:s.side,u:s.u,stack:[...s.stack],reserved:[...s.reserved],bulk:s.bulk||null}))})};
  buf.boxes=boxes;return buf;
}

// 공정 A·A′. cranes: Map 'berth:low|high' → 크레인, buffers: Map berth → createQuayBuffer, entries: visitId → {sc,holder,model}
//  - 양하(A): 자기 쪽 ready 화물(덮인 것 없음)을 적치 줄 빈 자리에. 벌크(슬링)는 빈 자리 하나를 혼자 쓴다(위에 얹지 않음).
//  - 선적(A′): 자기 쪽 적치 줄에 놓여 검수가 끝난 선적 화물 중, 받칠 화물이 이미 배에 실린 것을 작업 순서대로 배에 싣는다.
//    적치 줄에 가져다 놓는 일은 운송(B′)이 하고 placed()로 알린다. 다음 화물이 적치 줄에 없을 때만 기다린다.
//  - 검수: 적치 줄에 놓이고 20초 뒤(양하·선적 모두). 벌크는 덩어리 확인(inspectBulk).
// isActive(visitId): false이면 그 배의 새 양하를 시작하지 않는다(배가 떠나려 함). 적치 줄의 선적 화물은 마저 싣는다.
export function createCraneProcess({root,ledger,inventory,cranes,buffers,entries,obstacles,fixed,units=new Map(),getAvatar=()=>null,getPeople=()=>[],pace=1,onEvent=()=>{},admitEvery=5,isActive=()=>true}){
  const tokens=new Map(),jobs=new Map(),executors=new Map(),landedAt=new Map(),loadJob=new Map(),shipPoses=new WeakMap();let ticks=0,simTime=0;
  const tok=k=>{if(!tokens.has(k))tokens.set(k,{holder:null,queue:[]});return tokens.get(k);};
  const acquire=(k,id)=>{const t=tok(k);if(t.holder===id)return true;if(!t.queue.includes(id))t.queue.push(id);if(t.holder===null&&t.queue[0]===id){t.queue.shift();t.holder=id;return true;}return false;};
  const release=(k,id)=>{const t=tok(k);if(t.holder===id)t.holder=null;};
  for(const [key,crane] of cranes){const [berth,side]=key.split(':'),ex={key,berth:+berth,side,crane,queue:[],leg:null,wait:null,stats:{busy:0,full:0,mid:0,person:0,idle:0,landed:0,loaded:0}};
    ex.motion=createBatchMotion({units,crane,obstacles,getAvatar,getPeople,pace,isOpen:k=>gateOpen(k),cargoSize:()=>ex.leg?.size||[2.438,2.591,12.192],getCargoObject:()=>ex.leg&&inventory.get(ex.leg.cargoId),
      onAction:task=>onAction(task,ex),onComplete:()=>{const l=ex.leg;ex.leg=null;l?.onDone?.();}});
    executors.set(key,ex);}
  const midOf=entry=>relayFrame(entry.sc.berth).uOf(entry.holder.position.x,entry.holder.position.z);
  function gateOpen(key){const [type,id,extra]=key.split('|');if(type==='mid')return acquire(extra,id);return false;}
  function placeOf(visitId,cargoId){
    const entry=entries.get(visitId),cargo=ledger.getCargo(cargoId),berth=entry.sc.berth;
    // 접안 중 위치는 고정이다. 같은 준비 화물을 검사할 때 복잡한 선체 행렬을 다시 갱신하지 않는다.
    let poses=shipPoses.get(entry);if(!poses){poses=new Map();shipPoses.set(entry,poses);}
    let shipPose=poses.get(cargoId);if(!shipPose){shipPose=modelPose(entry,cargo);poses.set(cargoId,shipPose);}
    const mid=midOf(entry),u=relayFrame(berth).uOf(shipPose.position[0],shipPose.position[2]);
    return {entry,cargo,berth,shipPose,mid,u,side:u<mid?'low':'high'};
  }
  const len=c=>c.lengthFt||(c.size[2]>9?40:20);
  function bases(ex,p){const buf=buffers.get(ex.berth),f=buf.frame,[cLo,cHi]=QUAY.craneU,lo=ex.side==='low'?cLo:p.mid+QUAY.craneGangway,hi=ex.side==='low'?p.mid-QUAY.craneGangway:cHi;if(lo>hi)return [];
    const {x,z}=ex.crane.state,current=f.uOf(x,z),others=[...executors.values()].filter(o=>o!==ex).map(o=>o.crane.block),out=[];
    const positions=new Set([current,...[0,-8,8,-16,16,-24,24,-32,32].map(offset=>Math.round(p.u+offset))].map(u=>THREE.MathUtils.clamp(u,lo,hi)));
    for(const along of positions){const [bx,bz]=f.toWorld(along,RELAY.craneV);
      if(Math.hypot(p.shipPose.position[0]-bx,p.shipPose.position[2]-bz)>QUAY.maxShipReach)continue;
      const cb=footprintBox(footprint(bx,bz,0,12,14)),travel={x0:Math.min(x-7,cb.x0),x1:Math.max(x+7,cb.x1),z0:Math.min(z-6,cb.z0),z1:Math.max(z+6,cb.z1)};
      if([...others,...fixed].some(o=>o.x0<travel.x1&&o.x1>travel.x0&&o.z0<travel.z1&&o.z1>travel.z0))continue;
      out.push({along,base:{x:bx,z:bz}});}
    return out.sort((a,b)=>Math.abs(a.along-current)-Math.abs(b.along-current));}
  const pathClear=(ex,base,from,to,fromYaw,toYaw,cargo,extra=[])=>{const pc=cranePathClear({root,rig:ex.crane,base,from,to,fromYaw,toYaw,cargo,exclude:[...[...units.values()].map(x=>x.root),...extra]});if(!pc.clear)ex.lastHit={hit:typeof pc.hit==='string'?pc.hit:(pc.hit?.name||'?')};return pc.clear;};
  // 양하: 크레인 자리(along)와 적치 자리 — 화물 가까이 서고, ±30m 안의 자기 쪽 빈 자리 중 가까운 곳
  function planUnload(ex,p){
    const buf=buffers.get(ex.berth),bulk=p.cargo.type==='bulk',below=s=>s.reserved.at(-1)||s.stack.at(-1),
      own=(bulk?buf.bays.filter(s=>s.side===ex.side):buf.sideSlots(ex.side)).filter(s=>buf.room(s)>0&&!s.claimed&&(bulk?!s.stack.length&&!s.reserved.length:(!below(s)||ledger.getCargo(below(s)).type==='container'&&len(ledger.getCargo(below(s)))===len(p.cargo)))); // 위 단은 같은 길이 컨테이너 위에만
    if(!own.length)return {reason:'full'};
    let reach=false;
    for(const {along,base} of bases(ex,p)){const near=own.filter(s=>Math.abs(s.u-along)<=QUAY.craneReach).sort((a,b)=>Math.abs(a.u-along)-Math.abs(b.u-along));if(near.length)reach=true;
      for(const s of near){const tier=s.stack.length+s.reserved.length,to=buf.positionFor(s,tier,p.cargo),bottom=tier>0?[inventory.get(below(s))].filter(Boolean):[];
        if(pathClear(ex,base,p.shipPose.position,to,p.shipPose.yaw,s.yaw,p.cargo,bottom))return {base,along,slot:s,tier};}}
    return {reason:reach?'path':'reach'};
  }
  // 선적: 적치 자리(그 화물이 놓인 곳)에서 배 자리로
  function planLoad(ex,p,slot){const buf=buffers.get(ex.berth),from=buf.positionFor(slot,0,p.cargo);
    for(const {along,base} of bases(ex,p)){if(Math.abs(slot.u-along)>QUAY.craneReach)continue;if(pathClear(ex,base,from,p.shipPose.position,slot.yaw,p.shipPose.yaw,p.cargo))return {base,along,slot,tier:0};}
    return null;}
  function craneTasks(ex,job){
    const t=[],rig=ex.crane,base=job.base,C=RELAY.crane,cargo=job.cargo,gap=cargo.type==='bulk'?2.3:RELAY.hookGap,top=p=>[p[0],p[1]+cargo.size[1]/2+gap,p[2]];
    const hook=(point,yaw,duration,polar=false)=>t.push({type:'hook',point,yaw,duration,polar,gap});
    const far=Math.hypot(base.x-rig.state.x,base.z-rig.state.z);
    if(far>.01){t.push({type:'craneTravel',x:base.x,z:base.z,duration:Math.max(3,far/RELAY.speeds.craneTravel)});act(t,'deploy');}else if(rig.state.outriggers!=='deployed')act(t,'deploy');
    act(t,'attach');
    const ship=job.shipPose.position,buf=buffers.get(ex.berth),apron=buf.positionFor(job.slot,job.tier,cargo),midKey='mid:'+ex.berth,mid=()=>{if(job.midZone)t.push({type:'gate',key:['mid',job.id,midKey].join('|'),label:'가운데 구역 대기'});},done=()=>{if(job.midZone)act(t,'releaseMid',{key:midKey});};
    if(job.direction==='unload'){mid();hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.approach,true);hook(top(ship),job.shipPose.yaw,C.lower);act(t,'handoff',{owner:'crane'});hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.hoist);done();
      hook([apron[0],RELAY.cruiseY,apron[2]],job.slot.yaw,C.slew,true);hook(top(apron),job.slot.yaw,C.place);act(t,'handoff',{owner:'apron'});hook([apron[0],RELAY.cruiseY,apron[2]],job.slot.yaw,C.retreat);}
    else{hook([apron[0],RELAY.cruiseY,apron[2]],job.slot.yaw,C.approach,true);hook(top(apron),job.slot.yaw,C.lower);act(t,'handoff',{owner:'crane'});hook([apron[0],RELAY.cruiseY,apron[2]],job.slot.yaw,C.hoist);
      mid();hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.slew,true);hook(top(ship),job.shipPose.yaw,C.place);act(t,'handoff',{owner:'ship'});hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.retreat);done();}
    return t;
  }
  function push(ex,job){jobs.set(job.id,job);ex.wait=null;ex.blockedCargo=null;ex.lastHit=null;ex.queue.push({jobId:job.id,cargoId:job.cargoId,size:job.cargo.size,kind:'crane-'+job.direction,build:()=>craneTasks(ex,job)});
    onEvent({type:'admit',jobId:job.id,direction:job.direction,key:ex.key,slot:job.slot.id,tier:job.tier,along:job.along,tick:ticks});}
  // 경로 탐색은 한 번에 네 건으로 제한하고, 실패한 화물을 뒤로 보내 다음 후보를 검사한다.
  function candidates(ex,items,idOf){
    const failed=ex.failedPlans??=new Map();
    const ids=new Set(items.map(idOf));
    for(const id of failed.keys())if(!ids.has(id))failed.delete(id);
    return items.sort((a,b)=>(failed.get(idOf(a))||0)-(failed.get(idOf(b))||0)).slice(0,4);
  }
  function admit(ex){
    if(ex.queue.length||ex.motion.busy()||ticks<(ex.retryAt||0))return;
    for(const [visitId,entry] of entries){if(entry.sc.berth!==ex.berth)continue;const st=ledger.status().find(s=>s.visitId===visitId);if(!st)continue;
      if(st.phase==='UNLOAD_BATCH'){if(!isActive(visitId))continue;
        const ready=ledger.readyJobs(visitId).filter(j=>!jobs.has(j.id)&&j.direction==='unload').map(j=>({j,p:placeOf(visitId,j.cargoId)})).filter(({p})=>p.side===ex.side);
        let reason=null;
        for(const {j,p} of candidates(ex,ready,({j})=>j.cargoId)){
          const r=planUnload(ex,p);ex.plans=(ex.plans||0)+1;if(!r.slot){reason=r.reason==='full'?'full':reason||r.reason;ex.blockedCargo=j.cargoId;ex.failedPlans.set(j.cargoId,ticks);continue;}
          if(!ledger.reserve(j.id,['job:'+j.id]))return;buffers.get(ex.berth).reserve(r.slot,j.cargoId);
          push(ex,{id:j.id,direction:'unload',visitId,cargoId:j.cargoId,cargo:p.cargo,entry,shipPose:p.shipPose,base:r.base,along:r.along,slot:r.slot,tier:r.tier,midZone:Math.abs(p.u-p.mid)<QUAY.midZone,admitTick:ticks});return;}
        if(ready.length){ex.wait=reason;ex.retryAt=ticks+40;return;}
      }else if(st.phase==='LOAD_BATCH'){
        // 적치 줄 자기 쪽에 놓인 선적 화물: 검수 끝, 받칠 화물이 배에 있음, 아직 크레인 일이 아님 → 작업 순서대로
        const buf=buffers.get(ex.berth),order=new Map(ledger.snapshot().sessions.find(s=>s.visitId===visitId).jobs.map((j,i)=>[j.cargoId,i])),cand=[];
        for(const s of [...buf.sideSlots(ex.side),...buf.bays.filter(b=>b.side===ex.side)]){const id=s.stack[0];if(!id||!loadJob.has(id)||jobs.has(loadJob.get(id))||s.claimed)continue;const c=ledger.getCargo(id);if(c.owner!=='apron'||!c.inspected)continue;
          if(c.supportedBy&&ledger.getCargo(c.supportedBy).owner!=='ship')continue;if(c.level!=='hold'&&zoneBlocked(visitId,c.zone))continue;cand.push({s,c});}
        cand.sort((a,b)=>order.get(a.c.id)-order.get(b.c.id));
        for(const {s,c} of candidates(ex,cand,({c})=>c.id)){const p=placeOf(visitId,c.id),r=planLoad(ex,p,s);ex.plans=(ex.plans||0)+1;if(!r){ex.blockedCargo=c.id;ex.failedPlans.set(c.id,ticks);continue;}
          push(ex,{id:loadJob.get(c.id),direction:'load',visitId,cargoId:c.id,cargo:c,entry,shipPose:p.shipPose,base:r.base,along:r.along,slot:s,tier:0,midZone:Math.abs(p.u-p.mid)<QUAY.midZone,admitTick:ticks});return;}
        ex.wait=cand.length?'path':'no-cargo';if(cand.length)ex.retryAt=ticks+40;return;
      }
    }
    ex.wait='no-cargo';
  }
  function dropBox(buf,slot){if(!slot.stack.length&&!slot.reserved.length){const b=buf.boxes.get(slot.id);if(b){const i=obstacles.indexOf(b);if(i>=0)obstacles.splice(i,1);}buf.boxes.delete(slot.id);}}
  function addBox(buf,slot){if(!buf.boxes.has(slot.id)){const b=buf.box(slot);buf.boxes.set(slot.id,b);obstacles.push(b);}}
  function onAction(task,ex){
    if(task.name==='deploy'){ex.crane.deploy();return;}
    if(task.name==='attach'){const job=jobs.get(ex.leg.jobId),c=job.cargo;ex.crane.setAttachment(c.type==='bulk'?'sling':'spreader',c.lengthFt||40,c.size[1]);return;}
    if(task.name==='releaseMid'){release(task.key,ex.leg.jobId);return;}
    if(task.name==='attachPanel'){ex.crane.setAttachment('spreader',40,.9);return;}
    if(task.name==='panelGrip'||task.name==='panelPlace'){const entry=entries.get(task.visitId),covers=entry.model.userData.hatchCovers,obj=covers.panel(task.panelId),p=panelOwner(task.visitId,task.hatchId,task.panelId);
      ledger.panelHandoff(task.visitId,task.hatchId,task.panelId,{expectedOwner:p.owner,expectedRevision:p.revision,owner:task.name==='panelGrip'?'crane':(p.owner==='crane'&&ledger.hatchWork(task.visitId,task.hatchId).state==='opening'?'quay':'ship')});
      if(task.name==='panelGrip'){obj.userData.handledCargoId=task.panelId;ex.crane.grip(obj,task.panelId);}else{ex.crane.release(covers.hatch(task.hatchId));obj.position.set(task.local.x,task.local.y,task.local.z);obj.rotation.set(0,0,0);}
      onEvent({type:'panel',visitId:task.visitId,hatchId:task.hatchId,panelId:task.panelId,owner:task.name==='panelGrip'?'crane':'placed',key:ex.key,tick:ticks});return;}
    if(task.name!=='handoff')throw Error('Unknown crane action '+task.name);
    const job=jobs.get(ex.leg.jobId),c=ledger.getCargo(job.cargoId),info=ledger.jobInfo(job.id),owner=task.owner,buf=buffers.get(ex.berth);
    const locationId=owner==='crane'?ex.crane.state.id:owner==='ship'?job.entry.sc.mmsi:job.slot.id+':'+job.tier;
    ledger.handoff(job.id,{expectedOwner:c.owner,expectedRevision:c.revision,transferSeq:info.transferSeq+1,owner,locationId});
    const object=inventory.get(c.id)||inventory.take(c.id);
    if(owner==='crane'){if(job.direction==='load'){buf.pickTop(job.slot,c.id);dropBox(buf,job.slot);loadJob.delete(c.id);landedAt.delete(c.id);}ex.crane.grip(object,c.id);}
    else if(owner==='apron'){ex.crane.release(inventory.layer);const tier=buf.land(job.slot,c.id);if(c.type==='bulk')job.slot.bulk=c.id;inventory.settle(c.id,buf.positionFor(job.slot,tier,c),job.slot.yaw);
      addBox(buf,job.slot);landedAt.set(c.id,{at:simTime,visitId:job.visitId,berth:ex.berth});job.landed=ticks;ex.stats.landed++;}
    else{ex.crane.release(inventory.layer);inventory.settle(c.id,job.shipPose.position,job.shipPose.yaw);jobs.delete(job.id);ex.stats.loaded++;onEvent({type:'complete',direction:'load',cargoId:c.id,berth:ex.berth,tick:ticks,simTime});}
    onEvent({type:'handoff',jobId:job.id,owner,cargoId:c.id,slot:job.slot.id,tier:job.tier,key:ex.key,tick:ticks,simTime});
  }
  // 운송(B)이 적치 줄 맨 위 화물을 집어 가면 부른다: 빈 자리 상자를 치우고 작업 기록을 넘긴다
  function released(berth,slot,cargoId){const buf=buffers.get(berth);buf.pickTop(slot,cargoId);dropBox(buf,slot);landedAt.delete(cargoId);const job=[...jobs.values()].find(j=>j.cargoId===cargoId);if(job)jobs.delete(job.id);}
  // 운송(B′)이 선적 화물을 적치 줄에 내려놓으면 부른다(자리는 B′가 reserve로 잡아 둔 곳)
  function placed(berth,slot,cargoId,jobId,visitId){const buf=buffers.get(berth),c=ledger.getCargo(cargoId),tier=buf.land(slot,cargoId);if(c.type==='bulk')slot.bulk=cargoId;addBox(buf,slot);loadJob.set(cargoId,jobId);landedAt.set(cargoId,{at:simTime,visitId,berth});return tier;}
  // ── 해치(N5) ── 해치마다: 양하 갑판 → 열기 → 창내 양하 → 닫기, 선적 열기 → 창내 선적 → 닫기 → 갑판 선적(장부 관문). 떠나는 배는 열린 해치를 닫는다.
  //  - 유압식: 배가 스스로 접는다(2.5분).
  //  - 폰툰형: 그쪽 크레인이 스프레더로 판을 하나씩 들어 같은 배의 옆 해치(닫혀 있고 갑판 화물 없음) 덮개 위에 3단까지 쌓는다(판 하나 2.5~3.5분).
  //    부두에는 크레인 길·적치 줄·리치스태커 띠 때문에 판 둘 자리가 없어서 배 위에 둔다. 판을 얹은 해치(host)는 판이 치워질 때까지 열지 않고 갑판 화물도 받지 않는다.
  //    닫을 때는 맨 위 판부터 제자리에 놓는다. 장부 판 소유: ship → crane → quay(배 위 거치) → crane → ship.
  const HATCH_S={hydraulic:150},moving=new Map(),hosts=new Map(); // hosts: 'visit|hatch' → {host, panels:[id...]}
  const hk=(v,h)=>v+'|'+h,hostOf=(v,j)=>[...hosts.entries()].find(([k,x])=>k.startsWith(v+'|')&&x.host===j);
  const zoneOf=(entry,h)=>entry.model.userData.hatchZones.find(z=>z.id===h);
  const panelPose=(covers,id)=>covers.panel(id).userData.closed;
  const stackPose=(entry,host,layer)=>({x:0,y:15.1+.95*(layer+1),z:zoneOf(entry,host).zc});
  const toWorld=(covers,h,local)=>covers.hatch(h).localToWorld(new THREE.Vector3(local.x,local.y-.2,local.z)).toArray();
  const shipYaw=entry=>new THREE.Euler().setFromQuaternion(entry.model.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y;
  const panelOwner=(v,h,id)=>ledger.snapshot().sessions.find(s=>s.visitId===v).hatches.find(x=>x.id===h).panels.find(p=>p.id===id);
  function chooseHost(v,entry,k,covers){const zk=zoneOf(entry,k);let best=null,bd=Infinity;
    for(const j of covers.ids){if(j===k||moving.has(hk(v,j))||hostOf(v,j)||hosts.has(hk(v,j)))continue;const w=ledger.hatchWork(v,j);if(w.state!=='closed'||w.deckOnShip)continue;
      const d=Math.abs(zoneOf(entry,j).zc-zk.zc);if(d<bd&&d<=30){bd=d;best=j;}}
    return best;}
  function sideOfHatch(entry,h){const f=relayFrame(entry.sc.berth),p=entry.model.localToWorld(new THREE.Vector3(0,15,zoneOf(entry,h).zc)),mid=midOf(entry),u=f.uOf(p.x,p.z);return {side:u<mid?'low':'high',u,mid};}
  function panelLeg(ex,m,entry,covers,id,from,to,toLocal){const zone=zoneOf(entry,m.hatchId),n=covers.panelIds(m.hatchId).length,panel={id,size:[zone.widthM/n-.05,.9,zone.lengthM],type:'panel'},yaw=shipYaw(entry);
    ex.queue.push({jobId:'panel:'+id,cargoId:null,size:panel.size,kind:'crane-panel',build:()=>{const t=[],rig=ex.crane,C=RELAY.crane,gap=RELAY.hookGap,top=p=>[p[0],p[1]+panel.size[1]/2+gap,p[2]],hook=(point,dur,polar=false)=>t.push({type:'hook',point,yaw,duration:dur,polar,gap});
      const sh=sideOfHatch(entry,m.hatchId),obj=covers.panel(id),cands=bases(ex,{u:sh.u,mid:sh.mid,shipPose:{position:from}});let base=cands[0]?.base;
      for(const b of cands)if(pathClear(ex,b.base,from,to,yaw,yaw,panel,[obj])){base=b.base;break;}
      if(!base){const [bx,bz]=relayFrame(ex.berth).toWorld(sh.u,RELAY.craneV);base={x:bx,z:bz};}
      const far=Math.hypot(base.x-rig.state.x,base.z-rig.state.z);if(far>.01){t.push({type:'craneTravel',x:base.x,z:base.z,duration:Math.max(3,far/RELAY.speeds.craneTravel)});act(t,'deploy');}else if(rig.state.outriggers!=='deployed')act(t,'deploy');
      act(t,'attachPanel');hook([from[0],RELAY.cruiseY,from[2]],C.approach,true);hook(top(from),C.lower);act(t,'panelGrip',{visitId:m.visitId,hatchId:m.hatchId,panelId:id});hook([from[0],RELAY.cruiseY,from[2]],C.hoist);
      hook([to[0],RELAY.cruiseY,to[2]],C.slew,true);hook(top(to),C.place);act(t,'panelPlace',{visitId:m.visitId,hatchId:m.hatchId,panelId:id,local:toLocal});hook([to[0],RELAY.cruiseY,to[2]],C.retreat);return t;},
      onDone:()=>{m.remaining--;}});}
  function beginPontoon(v,entry,covers,k,action){const key=hk(v,k),{side}=sideOfHatch(entry,k),ex=executors.get(entry.sc.berth+':'+side);if(!ex)return false;
    let rec=hosts.get(key);if(action==='open'){const j=chooseHost(v,entry,k,covers);if(!j)return false;rec={host:j,panels:covers.panelIds(k)};}else if(!rec)return false;
    ledger.hatchBegin(v,k,action);hosts.set(key,rec);const m={visitId:v,hatchId:k,action,pontoon:true,remaining:rec.panels.length,covers,entry};moving.set(key,m);
    const order=action==='open'?rec.panels.map((id,i)=>[id,i]):rec.panels.map((id,i)=>[id,i]).reverse();
    for(const [id,i] of order){const closed=panelPose(covers,id),stack=stackPose(entry,rec.host,i),from=action==='open'?toWorld(covers,k,closed):toWorld(covers,k,stack),to=action==='open'?toWorld(covers,k,stack):toWorld(covers,k,closed);
      panelLeg(ex,m,entry,covers,id,from,to,action==='open'?stack:closed);}
    onEvent({type:'hatch',visitId:v,hatchId:k,state:action==='open'?'opening':'closing',cover:'pontoon',host:rec.host,tick:ticks});return true;}
  // 다시 열었을 때 움직이던 폰툰 해치: 판을 마저 옮긴 것으로 장부·그림을 맞춘다
  function settlePontoon(v,entry,covers,k,state){const key=hk(v,k);let rec=hosts.get(key);if(!rec){const j=chooseHost(v,entry,k,covers)||covers.ids.find(x=>x!==k);rec={host:j,panels:covers.panelIds(k)};hosts.set(key,rec);}
    const chain=state==='opening'?['ship','crane','quay']:['quay','crane','ship'];
    rec.panels.forEach((id,i)=>{for(;;){const p=panelOwner(v,k,id),at=chain.indexOf(p.owner);if(at>=chain.length-1)break;ledger.panelHandoff(v,k,id,{expectedOwner:p.owner,expectedRevision:p.revision,owner:chain[at+1]});}
      const obj=covers.panel(id),pose=state==='opening'?stackPose(entry,rec.host,i):panelPose(covers,id);obj.position.set(pose.x,pose.y,pose.z);});
    ledger.hatchFinish(v,k);if(state==='closing')hosts.delete(key);}
  function hatchStep(){
    for(const [visitId,entry] of entries){const covers=entry.model?.userData?.hatchCovers,st=ledger.status().find(s=>s.visitId===visitId);if(!covers||!st)continue;
      for(const hatchId of covers.ids){const key=hk(visitId,hatchId);if(moving.has(key))continue;const w=ledger.hatchWork(visitId,hatchId);
        if(w.state==='opening'||w.state==='closing'){if(w.coverType==='pontoon')settlePontoon(visitId,entry,covers,hatchId,w.state);else{ledger.hatchFinish(visitId,hatchId);covers.setProgress(hatchId,w.state==='opening'?1:0);}
          onEvent({type:'hatch',visitId,hatchId,state:w.state==='opening'?'open':'closed',restored:true,tick:ticks});continue;}
        if(w.coverType==='hydraulic'){const shown=covers.progress(hatchId),want=w.state==='open'?1:0;if(shown!==want)covers.setProgress(hatchId,want);}
        else if(w.state==='open'){const rec=hosts.get(key);if(rec)rec.panels.forEach((id,i)=>{const o=covers.panel(id);if(o.parent===covers.hatch(hatchId)){const p=stackPose(entry,rec.host,i);if(o.position.distanceTo(new THREE.Vector3(p.x,p.y,p.z))>.01)o.position.set(p.x,p.y,p.z);}});}
        if(!w.hasHold)continue;
        let action=null;
        if(w.state==='closed'&&isActive(visitId)&&!hostOf(visitId,hatchId)&&ledger.hatchCheck(visitId,hatchId,'open').ok)action='open';
        else if(w.state==='open'&&ledger.hatchCheck(visitId,hatchId,'close').ok&&(!isActive(visitId)||(st.phase==='UNLOAD_BATCH'?!w.holdUnloadPending:st.phase==='LOAD_BATCH'?!w.holdLoadPending:true)))action='close';
        if(!action)continue;
        if(w.coverType==='pontoon'){beginPontoon(visitId,entry,covers,hatchId,action);continue;}
        ledger.hatchBegin(visitId,hatchId,action);moving.set(key,{visitId,hatchId,action,start:simTime,dur:HATCH_S.hydraulic,covers});onEvent({type:'hatch',visitId,hatchId,state:action==='open'?'opening':'closing',tick:ticks});}}
  }
  function hatchTick(){for(const [key,m] of moving){
    if(m.pontoon){if(m.remaining>0)continue;ledger.hatchFinish(m.visitId,m.hatchId);moving.delete(key);if(m.action==='close')hosts.delete(key);onEvent({type:'hatch',visitId:m.visitId,hatchId:m.hatchId,state:m.action==='open'?'open':'closed',cover:'pontoon',tick:ticks,simTime});continue;}
    const p=Math.min(1,(simTime-m.start)/m.dur);m.covers.setProgress(m.hatchId,m.action==='open'?p:1-p,m.action==='open'?'opening':'closing');
    if(p>=1){ledger.hatchFinish(m.visitId,m.hatchId);moving.delete(key);onEvent({type:'hatch',visitId:m.visitId,hatchId:m.hatchId,state:m.action==='open'?'open':'closed',tick:ticks,simTime});}}}
  // 판을 얹은 해치 위에는 갑판 화물을 싣지 않는다(크레인·운송이 확인)
  const zoneBlocked=(visitId,zone)=>!!hostOf(visitId,zone);
  function update(dt=.05){
    ticks++;simTime+=dt*pace;hatchTick();if(ticks%10===1)hatchStep();
    for(const [id,l] of landedAt)if(l.at!=null&&simTime>=l.at+RELAY.inspectionS){l.at=null;const c=ledger.getCargo(id);if(c.owner!=='apron'||c.inspected)continue;
      if(c.type==='bulk'){ledger.inspectBulk(l.visitId,id);onEvent({type:'inspect',cargoId:id,bulk:true,tick:ticks});}else{const slot=buffers.get(l.berth)?.allSlots().find(s=>s.stack.includes(id)),rig=cranes.get(l.berth+':'+slot?.side);const r=ledger.inspect(l.visitId,id,{by:'검수사 · '+(rig?.state.id||l.berth+'번')});onEvent({type:'inspect',cargoId:id,number:r.number,damage:r.damage,tick:ticks});}}
    for(const ex of executors.values()){
      if(ticks%admitEvery===1||(!ex.motion.busy()&&!ex.queue.length))admit(ex);
      if(!ex.motion.busy()&&ex.queue.length){ex.leg=ex.queue.shift();ex.leg.tasks=ex.leg.build();ex.motion.begin(ex.leg.jobId+':crane:'+ticks,ex.leg.tasks);}
      ex.motion.step(dt);
      // 시간 기록: 일함 / 적치 줄 가득 / 가운데 구역 / 고르고 / 그 밖의 대기
      const reason=ex.motion.status(),s=dt*pace;
      if(ex.motion.busy()){if(!reason)ex.stats.busy+=s;else if(reason.includes('가운데'))ex.stats.mid+=s;else if(/고르고|현장 인원/.test(reason))ex.stats.person+=s;else ex.stats.idle+=s;}
      else if(ex.wait==='full')ex.stats.full+=s;else if(ex.wait!=='no-cargo')ex.stats.idle+=s;
    }
  }
  const waitLabels={full:'배 앞 적치 줄 가득 — 운송 대기','no-cargo':'다음 화물 대기',path:'인양 경로 확보 대기',reach:'크레인 작업 위치 확보 대기'};
  const status=key=>{const ex=executors.get(key);return ex.motion.busy()?(ex.motion.status()||'작업 중'):waitLabels[ex.wait]||'준비';};
  // 운송이 집으러 오는 자리(claimed)에는 크레인이 얹지 않는다. 운송은 예약(크레인이 내려놓는 중)이 없는 자리만 집는다.
  // 저장에서 다시 열 때: 적치 줄에 놓인 화물을 작업 기록으로 되살린다(양하는 운송이 집을 수 있게, 선적은 크레인이 실을 수 있게). 검수 전이면 20초 뒤 검수.
  function restore(){const all=ledger.snapshot().sessions;for(const [berth,buf] of buffers)for(const slot of buf.allSlots())slot.stack.forEach((id,tier)=>{const s=all.find(s=>s.cargo.some(c=>c.id===id)),j=s?.jobs.find(j=>j.cargoId===id&&j.phase==='CARRIED'),c=ledger.getCargo(id);if(!j)return;
    if(j.direction==='unload')jobs.set(j.id,{id:j.id,direction:'unload',visitId:s.visitId,cargoId:id,cargo:c,slot,tier,landed:0});else loadJob.set(id,j.id);if(!c.inspected)landedAt.set(id,{at:simTime,visitId:s.visitId,berth});if(buf.boxes&&!buf.boxes.has(slot.id))addBox(buf,slot);});}
  return {update,released,placed,restore,status,zoneBlocked,hostsSnapshot:()=>[...hosts].map(([k,x])=>({key:k,host:x.host,panels:[...x.panels]})),restoreHosts:list=>{for(const x of list||[])hosts.set(x.key,{host:x.host,panels:[...x.panels]});},hatchesMoving:()=>[...moving.values()].map(m=>({visitId:m.visitId,hatchId:m.hatchId,action:m.action})),executors,jobs,landedAt,jobOf:cargoId=>[...jobs.values()].find(j=>j.cargoId===cargoId)||null,tokenOf:k=>tokens.get(k)||null,ticks:()=>ticks,simTime:()=>simTime,
    stats:()=>Object.fromEntries([...executors].map(([k,ex])=>[k,{...ex.stats,wait:ex.wait,status:status(k),plans:ex.plans||0,blockedCargo:ex.blockedCargo||null,lastHit:ex.lastHit||null}]))};
}
