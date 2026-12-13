// N4-3 동시 하역 제어기. 장비마다 실행기를 따로 두고, 정류 지점마다 통행권(먼저 요청한 순서)을 두어 교착을 막는다.
//  - 크레인: 선석마다 2대(배 가운데 기준 아래쪽 low / 위쪽 high). 갱웨이 ±20m에는 서지 않고, 가운데 ±12m 화물은 한 대씩(가운데 구역 통행권).
//  - 안벽 리치스태커: 크레인마다 1대. 정해진 순서 없이 지금 할 수 있는 일을 고른다(N4-3 보완).
//    양하: 검수 끝난 화물을 미리 들고, 그 크레인으로 보낸 빈 셔틀 중 정류 지점에 먼저 선 셔틀에 싣는다(셔틀-화물은 실을 때 정한다).
//    선적: 정류 지점에 먼저 선 셔틀의 화물부터 받아 그 작업의 안벽 자리에 놓는다.
//  - 셔틀: 공용. 양하는 크레인이 화물을 집기 시작하면 가까운 빈 셔틀을 그 크레인 정류 지점으로 보낸다(크레인마다 최대 2대).
//    실은 뒤 비어 있는 야드 통로를 고른다. 야드 통로 입구는 통행권이 있을 때만 향한다. 일이 없으면 차로를 돈다.
//  - 야드 리치스태커: 야드 통로마다 1대. 셔틀은 동쪽 차로의 통로 입구에 서고, 그 통로 전담 리치스태커가 통로 안 열에 쌓는다.
// 교착이 생기지 않는 이유: 정류 지점에 선 셔틀은 그 지점 리치스태커만 기다린다. 안벽 리치스태커는 셔틀이 서 있을 때만 그 셔틀과 일하고
// (미리 든 화물은 그 크레인으로 보낸 아무 셔틀에나 싣는다), 야드 리치스태커의 일 순서는 통로 통행권 순서와 같다.
// 차로에서 앞차가 서 있으면 뒤차는 기다리지만, 앞차의 대기는 차로 이동 없이 풀리므로 고리가 생기지 않는다.
//  - 벌크(KYOWA): 크레인 슬링 → 안벽 받침(내려놓는 자리) → 안벽 벌크 핸들러 → 셔틀 → 패드 벌크 핸들러 → 벌크 패드.
//    안벽 벌크 핸들러는 배 가운데(갱웨이) 앞 띠에서 기다린다(컨테이너 안벽 자리는 가운데 ±12m를 비운다). 벌크를 다루는 크레인 쪽은
//    그쪽 컨테이너 작업을 멈추고 리치스태커를 띠 끝(u60/u160, 차로 모퉁이를 피한 자리)으로 비킨 뒤에만 벌크를 받는다. 끝나면 핸들러가 돌아온 뒤 컨테이너를 다시 받는다.
//    패드는 동쪽 차로 바깥(x264), 셔틀은 동쪽 차로 z-56(벌크 정류 지점)에 서고 패드 벌크 핸들러가 차로 동쪽에서 받는다.
import * as THREE from 'three';
import {createBatchMotion} from './pier7-batch-motion.js';
import {RELAY,relayLayout,relayFrame,apronStation,stationFree,cranePathClear,modelPose,unitCursor,rsTurn,rsMove,rsHead,act,drive} from './pier7-relay.js';
import {line,reversePath,footprint,polygonsOverlap,rectPolygon} from './pier7-traffic.js';
import {insidePolygon} from './pier7-layout.js';

export const OPS=Object.freeze({southLaneZ:-36,laneEastX:245,eastStraight:[-178,-48],shuttleHalf:9.25,cranePipeline:2,loadPipeline:4,stopQueue:2,mouthRange:230,gangwayFree:12,bulkPipeline:2,bulkCarryY:6.8,bulkCarryReach:4,rsAside:{low:60,high:160},standU:{72:[60,160],73:[52,999]},midZone:12,gangwayHalf:20,admitEvery:10});
// 야드 통로: 열의 리치스태커 접근선(approach z)을 묶는다. 셔틀 정류 지점이 동쪽 차로 직선 구간에 들어가야 쓸 수 있다.
export function yardAisles(yard){
  const cols=yard.columns(),zs=[...new Set(cols.map(c=>+c.approach.z.toFixed(3)))].sort((a,b)=>b-a),clusters=[];
  for(const z of zs){const last=clusters.at(-1);if(last&&Math.abs(last.at(-1)-z)<3)last.push(z);else clusters.push([z]);}
  return clusters.map((zsC,index)=>{const zMid=zsC.reduce((a,b)=>a+b,0)/zsC.length;
    return {index,zMid,approaches:zsC,usable:zMid<=OPS.eastStraight[1]-OPS.shuttleHalf&&zMid>=OPS.eastStraight[0]+OPS.shuttleHalf,
      columns:cols.filter(c=>zsC.some(z=>Math.abs(z-c.approach.z)<1e-3)).map(c=>c.id),
      stand:{x:OPS.laneEastX-RELAY.reachShuttle,z:zMid,yaw:Math.PI/2},stop:{x:OPS.laneEastX,z:zMid}};});
}
// 벌크 패드: 동쪽 차로 바깥 x264에 9m 간격 6칸(덩어리 3×2×7m, 길이 방향 z). 핸들러는 x252.5에서 차로(x245)의 셔틀과 주고받는다.
export const BULK_PAD=Object.freeze({x:264,z0:-60,pitch:9,count:6,handlerX:252.5,mouthZ:-56,reach:6});
export function createBulkPad(){
  const slots=Array.from({length:BULK_PAD.count},(_,k)=>({id:'bulkPad:'+k,x:BULK_PAD.x,z:BULK_PAD.z0-k*BULK_PAD.pitch,cargoId:null,occupied:false}));
  const of=id=>{const s=slots.find(s=>s.cargoId===id);if(!s)throw Error('Bulk lot has no pad slot');return s;};
  const pad={slots,has:id=>slots.some(s=>s.cargoId===id),free:()=>slots.filter(s=>!s.cargoId).length,
    reserve(id){if(pad.has(id))return;const s=slots.find(s=>!s.cargoId);if(!s)throw Error('Bulk pad is full');s.cargoId=id;s.occupied=false;},
    get(id,size=[3,2,7]){const s=of(id);return {id:s.id,position:[s.x,RELAY.groundY+size[1]/2,s.z],yaw:0,occupied:s.occupied};},
    deposit(id){const s=of(id);if(s.occupied)throw Error('Bulk pad slot already occupied');s.occupied=true;},
    pickup(id){const s=of(id);if(!s.occupied)throw Error('Bulk pad slot is empty');s.cargoId=null;s.occupied=false;},
    stock(id){pad.reserve(id);of(id).occupied=true;},
    box(id){const s=of(id);return {x0:s.x-1.6,x1:s.x+1.6,z0:s.z-3.6,z1:s.z+3.6,padSlot:s.id};},
    snapshot:()=>slots.map(s=>({...s}))};
  return pad;
}
export function mouthRoute(z){const zIn=Math.min(z+20,OPS.eastStraight[1]),zOut=Math.max(z-20,OPS.eastStraight[0]),x=OPS.laneEastX;
  return {arrive:line([x,zIn],[x,z]),depart:line([x,z],[x,zOut]),entry:[x,zIn],exit:[x,zOut],point:[x,z],yaw:Math.PI};}

export function createOps({root,ledger,yard,inventory,units,cranes,apronRs,yardRs,shuttles,obstacles,fixed,entries,bulkPad=null,bulkHandlers=null,getAvatar=()=>null,pace=1,onEvent=()=>{}}){
  // cranes: Map 'berth:low|high' → crane, apronRs: Map 같은 키 → RS unit, yardRs: Map 통로 index → RS unit, shuttles: [{unit,start:[x,z]}] (순환 차로 위)
  const layout=relayLayout(),aisles=yardAisles(yard),usable=aisles.filter(a=>a.usable),aisleOfColumn=new Map();
  for(const a of aisles)for(const id of a.columns)aisleOfColumn.set(id,a);
  const unusableColumns=aisles.filter(a=>!a.usable).flatMap(a=>a.columns);
  // 순환 차로 직선 위의 한 점을 경로 끝점으로(진입·진출 20m)
  const W=layout.westX,S=layout.southZ,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  function holdRoute([x,z]){let entry,exit;
    if(Math.abs(x-W)<.01){entry=[W,cl(z-20,-178,S-12)];exit=[W,cl(z+20,-178,S-12)];}
    else if(Math.abs(z-S)<.01){entry=[cl(x-20,W+12,233),S];exit=[cl(x+20,W+12,233),S];}
    else if(Math.abs(x-OPS.laneEastX)<.01){entry=[x,cl(z+20,-178,S-12)];exit=[x,cl(z-20,-178,S-12)];}
    else if(Math.abs(z+190)<.01){entry=[cl(x+20,W+12,233),z];exit=[cl(x-20,W+12,233),z];}
    else throw Error('Hold point is not on a straight lane '+x+','+z);
    return {arrive:line(entry,[x,z]),depart:line([x,z],exit),entry,exit,point:[x,z]};}
  // 셔틀 경유점(순환 방향 순서): 서쪽 → 남쪽 → 동쪽 → 북쪽. 경유점에 닿을 때마다 다음 일을 정하므로,
  // 동쪽 차로에는 야드 통로 입구 40m 앞(경로 연결에 필요한 최소 거리)마다 경유점을 둔다.
  const eastStops=[];for(const z of usable.map(a=>a.zMid+40).sort((a,b)=>b-a))if(z<=S-32&&z>=-158&&(!eastStops.length||eastStops.at(-1)-z>=41))eastStops.push(z);
  const CRUISE=[[W,-150],[W,-90],[80,S],[125,S],[170,S],[213,S],...(eastStops.length?eastStops:[-132.4]).map(z=>[OPS.laneEastX,z]),[180,-190],[80,-190]];
  const cargoJob=new Map(),ledgerJobOf=cargoId=>cargoJob.get(cargoId);
  const tokens=new Map(),jobs=new Map(),reservedSlots=new Map(),apronBoxes=new Map(),padBoxes=new Map(),locks=new Map(),executors=[];
  let ticks=0,simTime=0,aisleCursor=0,lastProgress=0;const pendingAisle=new Map();
  // 통로 고르기: 이 화물의 길이·묶음으로 남은 자리에서 아직 칸을 예약하지 않은(통행권 대기 중) 작업 수를 뺀다
  const pendKey=(a,job)=>a.index+':'+(job.cargo.lengthFt||40);
  const bumpPending=(job,d)=>pendingAisle.set(pendKey(job.aisle,job),(pendingAisle.get(pendKey(job.aisle,job))||0)+d);
  function pickAisle(job,skip=null){for(let n=0;n<usable.length;n++){const a=usable[(aisleCursor+n)%usable.length];if(a===skip)continue;
      const room=yard.capacityFor({lengthFt:job.cargo.lengthFt||40,visitId:job.visitId,pool:job.cargo.pool,columnIds:a.columns})-(pendingAisle.get(pendKey(a,job))||0);
      if(room>=1){aisleCursor=(aisleCursor+n+1)%usable.length;return a;}}return null;}
  // ── 통행권 ──
  const tok=k=>{if(!tokens.has(k))tokens.set(k,{holder:null,queue:[]});return tokens.get(k);};
  const request=(k,id)=>{const t=tok(k);if(t.holder!==id&&!t.queue.includes(id))t.queue.push(id);};
  const acquire=(k,id)=>{const t=tok(k);if(t.holder===id)return true;if(t.holder===null&&t.queue[0]===id){t.queue.shift();t.holder=id;return true;}return false;};
  const release=(k,id)=>{const t=tok(k);if(t.holder===id)t.holder=null;};
  const tokenFree=k=>{const t=tok(k);return t.holder===null&&!t.queue.length;};
  // ── 실행기 ──
  function makeExecutor(kind,key,unit,crane=null){
    const ex={kind,key,unit,crane,queue:[],leg:null,job:null,loc:null,pendingRelease:[],idleSince:0};
    ex.motion=createBatchMotion({units,crane,obstacles,getAvatar,pace,isOpen:key=>gateOpen(key),cargoSize:()=>ex.leg?.size||[2.438,2.591,12.192],getCargoObject:()=>ex.leg&&inventory.get(ex.leg.cargoId),
      onAction:task=>onAction(task,ex),onComplete:()=>{const leg=ex.leg;ex.leg=null;ex.idleSince=ticks;leg?.onDone?.();}});
    executors.push(ex);return ex;
  }
  const craneEx=new Map([...cranes].map(([k,c])=>[k,makeExecutor('crane',k,null,c)]));
  const rsAEx=new Map([...apronRs].map(([k,u])=>[k,makeExecutor('apronRs',k,u)]));
  const rsYEx=new Map([...yardRs].map(([k,u])=>[k,makeExecutor('yardRs',k,u)]));
  // 벌크 핸들러: 안벽(갱웨이 앞 대기) 1대, 패드 1대
  const aex=bulkHandlers?.apron?makeExecutor('bulkA','bulk:apron',bulkHandlers.apron):null,pex=bulkHandlers?.pad?makeExecutor('bulkPad','bulk:pad',bulkHandlers.pad):null;
  const poseOf=u=>({x:u.root.position.x,z:u.root.position.z,yaw:u.root.rotation.y});
  if(aex){aex.isBulk=true;aex.home=poseOf(aex.unit);aex.side=null;}
  if(pex){pex.isBulk=true;pex.home={x:BULK_PAD.handlerX,z:BULK_PAD.mouthZ,yaw:-Math.PI/2};}
  if(bulkPad)for(const s of bulkPad.slots)if(s.occupied){const b=bulkPad.box(s.cargoId);padBoxes.set(s.cargoId,b);obstacles.push(b);}
  const BULK_MOUTH={index:'bulk',zMid:BULK_PAD.mouthZ,columns:[],usable:true};
  const keyOf=j=>j.berth+':'+j.side;
  const atPose=(u,p,yaw)=>Math.hypot(u.root.position.x-p.x,u.root.position.z-p.z)<.05&&(yaw===undefined||Math.abs(Math.atan2(Math.sin(u.root.rotation.y-yaw),Math.cos(u.root.rotation.y-yaw)))<1e-3);
  const shuttleEx=shuttles.map(s=>{const ex=makeExecutor('shuttle',s.unit.id,s.unit);ex.loc={kind:'stop',route:holdRoute(s.start)};return ex;});
  const pushLeg=(ex,leg)=>ex.queue.push(leg);
  const load=ex=>ex.queue.length+(ex.motion.busy()?1:0);
  // ── 대기 조건 ──
  function gateOpen(key){
    const [type,id,extra]=key.split('|'),job=jobs.get(id);
    if(type==='mid'){request(extra,id);return acquire(extra,id);}
    if(!job)return false;
    if(type==='apronReady'){const c=ledger.getCargo(job.cargoId);return c.owner==='apron'&&c.inspected;}
    if(type==='atStop')return !!job.flags.atStop;
    if(type==='atMouth')return !!job.flags.atMouth;
    if(type==='yardTop'){if(job.bulk)return bulkPad.get(job.cargoId).occupied;const p=yard.get(job.cargoId);return p.occupied&&p.top;}
    return false;
  }
  const gate=(t,type,job,label,extra='')=>t.push({type:'gate',key:[type,job.id,extra].join('|'),label});
  // ── 셔틀 경로 ──
  // 주기장(막다른 곳, 후진 출차)은 쓰지 않는다: 후진해 차로로 나오는 셔틀이 지나가는 셔틀과 마주 보고 서로 막는다.
  // 셔틀은 순환 차로 위에서 출발하고, 일이 없으면 다음 경유점까지 차로를 따라 돈다(움직이는 차는 다른 차를 영원히 막지 않는다).
  function routeTo(ex,target,t){drive(t,ex.unit,layout.connectRoute(ex.loc.route,target),RELAY.speeds.shuttle);}
  const stopRoute=st=>({...layout.quayRoute([st.stop.x,st.stop.z],st.frame.west),point:[st.stop.x,st.stop.z]});
  function shuttleLeg(ex,job,where){
    const leg={jobId:job.id,cargoId:job.cargoId,size:job.cargo.size,kind:'shuttle-'+where,onStart:()=>departFrom(ex)};
    leg.build=()=>{const target=where==='stop'?stopRoute(job.st):mouthRoute(job.aisle.zMid),t=[];leg.route=target;routeTo(ex,target,t);act(t,'arrived',{jobId:job.id,where});return t;};
    return leg;
  }
  // 양하용 빈 셔틀: 크레인 key의 정류 지점(st) 하나로 간다. 어느 화물을 실을지는 안벽 리치스태커가 실을 때 정한다.
  function dispatchLeg(ex,st){const leg={jobId:'dispatch',cargoId:null,kind:'shuttle-dispatch',onStart:()=>departFrom(ex)};
    leg.build=()=>{const target=stopRoute(st),t=[];leg.route=target;routeTo(ex,target,t);act(t,'arrived',{jobId:null,where:'stop'});return t;};return leg;}
  const freeShuttle=s=>!s.job&&!s.dispatch&&s.queue.every(l=>l.kind==='cruise')&&(!s.leg||s.leg.kind==='cruise');
  // 차로 거리로 가장 가까운 빈 셔틀(지금 돌고 있는 구간의 끝에서부터)
  function nearestFree(target){let best=null,bd=Infinity;for(const s of shuttleEx){if(!freeShuttle(s))continue;const from=s.leg?.kind==='cruise'&&s.leg.route?s.leg.route:s.loc.route,d=layout.connectRoute(from,target).length;if(d<bd){bd=d;best=s;}}return best;}
  // 지금 자리에서 차로를 따라 가장 가까운 앞쪽 경유점
  const cruiseRoutes=CRUISE.map(holdRoute);
  function cruiseLeg(ex){const leg={jobId:'cruise',cargoId:null,kind:'cruise',onStart:()=>departFrom(ex)};
    leg.build=()=>{let target=null,best=Infinity;for(const r of cruiseRoutes){const d=layout.connectRoute(ex.loc.route,r).length;if(d<best){best=d;target=r;}}const t=[];leg.route=target;routeTo(ex,target,t);act(t,'cruised');return t;};return leg;}
  function departFrom(ex){for(const [k,id]of ex.pendingRelease)release(k,id);ex.pendingRelease=[];}
  // ── 크레인 동작 ──
  const craneLeg=job=>({jobId:job.id,cargoId:job.cargoId,size:job.cargo.size,kind:'crane',build:()=>craneLegTasks(job)});
  function craneLegTasks(job){
    const t=[],rig=job.crane,base=job.st.base,C=RELAY.crane,cargo=job.cargo,gap=job.bulk?2.3:RELAY.hookGap,top=p=>[p[0],p[1]+cargo.size[1]/2+gap,p[2]];
    const hook=(point,yaw,duration,polar=false)=>t.push({type:'hook',point,yaw,duration,polar,gap});
    const far=Math.hypot(base.x-rig.state.x,base.z-rig.state.z);
    if(far>.01){t.push({type:'craneTravel',x:base.x,z:base.z,duration:Math.max(3,far/RELAY.speeds.craneTravel)});act(t,'deploy');}else if(rig.state.outriggers!=='deployed')act(t,'deploy');
    act(t,'attach');
    const ship=job.shipPose.position,apron=job.st.slot.position,midKey='mid:'+job.berth;
    if(job.direction==='unload'){
      if(job.midZone)gate(t,'mid',job,'가운데 구역 대기',midKey);
      hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.approach,true);hook(top(ship),job.shipPose.yaw,C.lower);act(t,'handoff',{owner:'crane'});hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.hoist);
      if(job.midZone)act(t,'releaseMid',{key:midKey});
      hook([apron[0],RELAY.cruiseY,apron[2]],job.st.slot.yaw,C.slew,true);hook(top(apron),job.st.slot.yaw,C.place);act(t,'handoff',{owner:'apron'});hook([apron[0],RELAY.cruiseY,apron[2]],job.st.slot.yaw,C.retreat);
    }else{
      hook([apron[0],RELAY.cruiseY,apron[2]],job.st.slot.yaw,C.approach,true);gate(t,'apronReady',job,'안벽 화물·검수 대기');hook(top(apron),job.st.slot.yaw,C.lower);act(t,'handoff',{owner:'crane'});hook([apron[0],RELAY.cruiseY,apron[2]],job.st.slot.yaw,C.hoist);
      if(job.midZone)gate(t,'mid',job,'가운데 구역 대기',midKey);
      hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.slew,true);hook(top(ship),job.shipPose.yaw,C.place);act(t,'handoff',{owner:'ship'});hook([ship[0],RELAY.cruiseY,ship[2]],job.shipPose.yaw,C.retreat);
      if(job.midZone)act(t,'releaseMid',{key:midKey});
    }
    return t;
  }
  // ── 안벽 리치스태커·벌크 핸들러(지금 할 수 있는 일을 고른다) ──
  // 벌크 핸들러는 덩어리를 낮게(중심 6.8m) 4m 앞에 든다(덩어리 폭 3m가 차체에 닿지 않게). 돌 때 덩어리 방향은 그대로 두므로 띠(받침·셔틀) 안에서 돈다.
  const carryOf=ex=>ex.isBulk?OPS.bulkCarryY:RELAY.apronCarryY,backOf=ex=>ex.isBulk?OPS.bulkCarryReach:2;
  const rsLift=(t,c,ex,reach,y,owner,cargo)=>{const carry=carryOf(ex),back=backOf(ex);rsHead(t,c,carry,reach,cargo);rsHead(t,c,y,reach,cargo);act(t,'handoff',{owner});rsHead(t,c,carry,reach,cargo);rsHead(t,c,carry,back,cargo);};
  const rsGoTo=(t,c,ex,x,z,yaw,cargo)=>{rsHead(t,c,carryOf(ex),backOf(ex),cargo);rsMove(t,c,x,z);rsTurn(t,c,yaw);};
  const rsGo=(t,c,ex,st,yaw,cargo)=>rsGoTo(t,c,ex,st.stand.x,st.stand.z,yaw,cargo);
  const rsLeg=(kind,job,ex,fill,cargoId=job.cargoId)=>({jobId:job.id,cargoId:cargoId||null,size:job.cargo.size,kind,build:()=>{const t=[],c=unitCursor(ex.unit);fill(t,c);return t;}});
  // 양하 ① 안벽 자리 → 장비
  const rsPickLeg=(job,ex)=>rsLeg('apronRs-pick',job,ex,(t,c)=>{rsGo(t,c,ex,job.st,job.st.frame.yawQuay,job.cargo);rsLift(t,c,ex,job.st.reachSlot,job.st.slot.position[1],'apronRs',job.cargo);});
  // 양하 ② 장비 → 정류 지점(st)에 선 셔틀
  const rsToShuttleLeg=(job,ex,st)=>rsLeg('apronRs-place',job,ex,(t,c)=>{rsGo(t,c,ex,st,st.frame.yawInland,job.cargo);rsLift(t,c,ex,st.reachShuttle,st.bedY,'shuttle',job.cargo);});
  // 선적: 셔틀 → 장비 → 그 작업의 안벽 자리
  const rsFromShuttleLeg=(job,ex)=>rsLeg('apronRs-load',job,ex,(t,c)=>{const st=job.st;rsGo(t,c,ex,st,st.frame.yawInland,job.cargo);rsLift(t,c,ex,st.reachShuttle,st.bedY,'apronRs',job.cargo);rsTurn(t,c,st.frame.yawQuay);rsLift(t,c,ex,st.reachSlot,st.slot.position[1],'apron',job.cargo);});
  // 셔틀이 설 자리 옆으로 미리 가서 셔틀 쪽을 본다(이미 그 자세면 하지 않는다)
  function rsPrep(ex,st,cargo){if(atPose(ex.unit,st.stand,st.frame.yawInland))return;const held=ex.holding&&jobs.get(ex.holding);
    pushLeg(ex,{jobId:'prep',cargoId:held?held.cargoId:null,size:cargo.size,kind:'apronRs-prep',build:()=>{const t=[],c=unitCursor(ex.unit);rsGo(t,c,ex,st,st.frame.yawInland,cargo);return t;}});}
  // 띠 위의 한 점으로 옮기기(리치스태커 비키기, 벌크 핸들러 돌아가기). 든 화물이 없을 때만 쓴다.
  const DEFAULT_SIZE=[2.438,2.591,12.192];
  function moveLeg(ex,p,kind){pushLeg(ex,{jobId:kind,cargoId:null,size:DEFAULT_SIZE,kind,build:()=>{const t=[],c=unitCursor(ex.unit);rsGoTo(t,c,ex,p.x,p.z,p.yaw,{size:DEFAULT_SIZE,lengthFt:40});return t;}});}
  function asidePoint(key){const [b,side]=key.split(':'),berth=Number(b),u=OPS.rsAside[side],f=relayFrame(berth),st=apronStation(berth,u-RELAY.sideOffset,1);return {x:st.stand.x,z:st.stand.z,yaw:f.yawAlong};}
  const bulkReadyKeys=new Set();
  const bulkWanted=key=>bulkReadyKeys.has(key)||[...jobs.values()].some(j=>j.bulk&&keyOf(j)===key);
  function steerApron(ex,keys){
    if(ex.motion.busy()||ex.queue.length)return;
    const mine=[...jobs.values()].filter(j=>keys.includes(keyOf(j))&&!!j.bulk===!!ex.isBulk),byTick=(a,b)=>a-b;
    // 선적: 정류 지점에 먼저 선 셔틀부터
    if(!ex.holding){const at=mine.filter(j=>j.direction==='load'&&j.flags.atStop&&!j.rsTaken).sort((a,b)=>byTick(a.flags.atStop,b.flags.atStop))[0];
      if(at){at.rsTaken=true;pushLeg(ex,rsFromShuttleLeg(at,ex));return;}}
    const sent=shuttleEx.filter(s=>s.dispatch&&keys.includes(s.dispatch.key)&&!!s.dispatch.bulk===!!ex.isBulk);
    if(ex.holding){const job=jobs.get(ex.holding),s=sent.filter(s=>s.dispatch.arrived).sort((a,b)=>byTick(a.dispatch.arrived,b.dispatch.arrived))[0];
      if(s){const st=s.dispatch.st;s.dispatch=null;s.job=job.id;job.shuttle=s;job.stopSt=st;onEvent({type:'arrived',jobId:job.id,where:'stop',shuttle:s.unit.id,tick:ticks});pushLeg(ex,rsToShuttleLeg(job,ex,st));return;}
      const next=sent.sort((a,b)=>byTick(a.dispatch.since,b.dispatch.since))[0];if(next)rsPrep(ex,next.dispatch.st,job.cargo);return;}
    // 양하: 검수 끝난 화물을 미리 든다(그 크레인으로 빈 셔틀이 오고 있고, 선적 작업이 섞이지 않을 때만)
    if(sent.length&&!mine.some(j=>j.direction==='load')){const ready=mine.filter(j=>{if(j.direction!=='unload'||j.rsTaken)return false;const c=ledger.getCargo(j.cargoId);return c.owner==='apron'&&c.inspected;}).sort((a,b)=>byTick(a.admitTick,b.admitTick))[0];
      if(ready){ready.rsTaken=true;pushLeg(ex,rsPickLeg(ready,ex));return;}}
    // 선적 셔틀이 오고 있으면 그 자리 옆에서 기다린다
    const coming=mine.filter(j=>j.direction==='load'&&j.state==='toApron'&&!j.rsTaken).sort((a,b)=>byTick(a.admitTick,b.admitTick))[0];if(coming){rsPrep(ex,coming.st,coming.cargo);return;}
    // 벌크 핸들러: 벌크 일이 없으면 갱웨이 앞 대기 자리로 돌아간다. 돌아온 뒤에야 그쪽 컨테이너 작업을 다시 받는다.
    if(ex.isBulk&&!mine.length&&!(ex.side&&bulkReadyKeys.has(ex.side))){if(!atPose(ex.unit,ex.home,ex.home.yaw))moveLeg(ex,ex.home,'bulk-home');else ex.side=null;}
  }
  function steerApronRs(key,rex){
    if(rex.motion.busy()||rex.queue.length)return;
    // 이 크레인 쪽에 벌크가 있으면 컨테이너 일을 마친 뒤 띠 끝으로 비킨다
    if(aex&&bulkWanted(key)){if(!rex.holding&&![...jobs.values()].some(j=>!j.bulk&&keyOf(j)===key)){const p=asidePoint(key);if(!atPose(rex.unit,p,p.yaw))moveLeg(rex,p,'rs-aside');}return;}
    steerApron(rex,[key]);
  }
  // ── 야드 리치스태커(통로 전담) ──
  const yardRsLeg=(job,ex)=>({jobId:job.id,cargoId:job.cargoId,size:job.cargo.size,kind:'yardRs',build:()=>yardRsTasks(job,ex)});
  function yardRsTasks(job,ex){
    const t=[],c=unitCursor(ex.unit),a=job.aisle,slot=yard.get(job.cargoId),cargo=job.cargo,low=RELAY.apronCarryY,bedY=RELAY.groundY+RELAY.bedLift+cargo.size[1]/2;
    // 이 열·앞줄 더미 위로 0.6m 띄울 만큼만 든다(전에는 늘 5단 높이 17.6m). 통로 리치스태커만 이 두 열을 바꾸므로 다리 시작 때 정해도 된다
    const high=Math.min(RELAY.yardCarryY,Math.max(low,slot.position[1],yard.passTop(slot.columnId)+cargo.size[1]/2+.6));
    const toStand=()=>{rsHead(t,c,low,2,cargo);rsMove(t,c,a.stand.x,a.stand.z);rsTurn(t,c,a.stand.yaw);};
    const atShuttle=owner=>{gate(t,'atMouth',job,'셔틀 도착 대기');rsHead(t,c,low,RELAY.reachShuttle,cargo);rsHead(t,c,bedY,RELAY.reachShuttle,cargo);act(t,'handoff',{owner});rsHead(t,c,low,RELAY.reachShuttle,cargo);rsHead(t,c,low,2,cargo);};
    const toColumn=()=>{rsHead(t,c,low,2,cargo);rsMove(t,c,slot.approach.x,slot.approach.z);rsTurn(t,c,slot.approach.yaw);rsHead(t,c,high,2,cargo);};
    const turnCargo=yaw=>{t.push({type:'cargoTurn',unitId:ex.unit.id,yaw,duration:6});act(t,'lockYaw',{yaw});};
    if(job.direction==='unload'){toStand();atShuttle('yardRs');toColumn();turnCargo(Math.PI/2);rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,slot.position[1],slot.approach.reach,cargo);act(t,'handoff',{owner:'yard'});rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,high,2,cargo);toStand();}
    else{toColumn();gate(t,'yardTop',job,'위 화물 먼저');rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,slot.position[1],slot.approach.reach,cargo);act(t,'handoff',{owner:'yardRs'});rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,high,2,cargo);turnCargo(Math.PI);toStand();atShuttle('shuttle');}
    return t;
  }
  // ── 패드 벌크 핸들러: 차로 동쪽 x252.5에서 셔틀과 주고받고, x258에서 동쪽을 보고 패드(x264)에 놓는다 ──
  const padLeg=(job,ex)=>({jobId:job.id,cargoId:job.cargoId,size:job.cargo.size,kind:'bulkPad',build:()=>padTasks(job,ex)});
  function padTasks(job,ex){
    const t=[],c=unitCursor(ex.unit),cargo=job.cargo,h=ex.home,carry=OPS.bulkCarryY,back=OPS.bulkCarryReach,slot=bulkPad.get(job.cargoId,cargo.size),bedY=RELAY.groundY+RELAY.bedLift+cargo.size[1]/2,reachS=h.x-OPS.laneEastX,R=BULK_PAD.reach;
    const home=()=>{rsHead(t,c,carry,back,cargo);rsMove(t,c,h.x,h.z);rsTurn(t,c,h.yaw);};
    const atShuttle=owner=>{gate(t,'atMouth',job,'셔틀 도착 대기');rsHead(t,c,carry,reachS,cargo);rsHead(t,c,bedY,reachS,cargo);act(t,'handoff',{owner});rsHead(t,c,carry,reachS,cargo);rsHead(t,c,carry,back,cargo);};
    const toPad=()=>{rsHead(t,c,carry,back,cargo);rsMove(t,c,slot.position[0]-R,slot.position[2]);rsTurn(t,c,Math.PI/2);};
    const padLift=owner=>{rsHead(t,c,carry,R,cargo);rsHead(t,c,slot.position[1],R,cargo);act(t,'handoff',{owner});rsHead(t,c,carry,R,cargo);rsHead(t,c,carry,back,cargo);};
    if(job.direction==='unload'){home();atShuttle('yardRs');toPad();padLift('yard');home();}
    else{toPad();padLift('yardRs');home();atShuttle('shuttle');}
    return t;
  }
  // ── 안벽 배치 고르기 ──
  function planStation(job){
    const f=relayFrame(job.berth),mid=f.uOf(job.entry.holder.position.x,job.entry.holder.position.z),u=f.uOf(job.shipPose.position[0],job.shipPose.position[2]);
    const lo=job.side==='low'?45:mid+OPS.gangwayHalf,hi=job.side==='low'?mid-OPS.gangwayHalf:155;if(lo>hi)return null;
    const others=[...cranes.values()].filter(c=>c!==job.crane).map(c=>c.block),reserved=[...reservedSlots.values()].map(r=>r.box);
    for(const offset of [0,-8,8,-16,16,-24,24,-32,32,-40,40]){
      const along=THREE.MathUtils.clamp(Math.round(u+offset),lo,hi);
      for(const side of [1,-1]){
        const st=apronStation(job.berth,along,side,job.cargo.size);if(reservedSlots.has(st.slot.id))continue;
        // 갱웨이 앞 ±12m 띠는 벌크 핸들러 대기 자리. 벌크는 비킨 리치스태커(u60/u160)에서 14m 넘게 떨어진 자리만
        if(Math.abs(st.u-mid)<OPS.gangwayFree)continue;
        // 차로 모퉁이를 도는 셔틀(18.5m)이 띠 쪽으로 휘는 곳에는 서지 않는다(셔틀 궤적으로 계산):
        // 72번 u60 안쪽(남서 모퉁이에서 꼬리가 x30·z-48까지), u160 바깥(북서 모퉁이를 나오는 앞 모서리가 x31·z-170까지), 73번 u52 안쪽(앞 모서리가 z-30까지)
        const [uMin,uMax]=OPS.standU[job.berth]||[-Infinity,Infinity];if(st.u<uMin||st.u>uMax)continue;
        if(job.bulk&&(job.side==='low'?st.u<OPS.rsAside.low+14:st.u>OPS.rsAside.high-14))continue;
        if(!stationFree(st,fixed,{extra:[...others,...reserved]}).ok)continue;
        if(Math.hypot(job.shipPose.position[0]-st.base.x,job.shipPose.position[2]-st.base.z)>44)continue;
        const [from,to,fy,ty]=job.direction==='unload'?[job.shipPose.position,st.slot.position,job.shipPose.yaw,st.slot.yaw]:[st.slot.position,job.shipPose.position,st.slot.yaw,job.shipPose.yaw];
        if(cranePathClear({root,rig:job.crane,base:st.base,from,to,fromYaw:fy,toYaw:ty,cargo:job.cargo,exclude:[...units.values()].map(x=>x.root)}).clear)return {st,mid,u};
      }
    }
    return null;
  }
  const slotBox=(st,cargo)=>{const bulk=cargo?.type==='bulk',L=bulk?cargo.size[2]/2+.1:RELAY.slotHalfLength,h=bulk?cargo.size[0]/2+.1:RELAY.slotHalf,[x,,z]=st.slot.position;return st.frame.west?{x0:x-h,x1:x+h,z0:z-L,z1:z+L,apronSlot:st.slot.id}:{x0:x-L,x1:x+L,z0:z-h,z1:z+h,apronSlot:st.slot.id};};
  // ── 작업 받아들이기 ──
  function tryAdmit(j){
    const p0=placeOf(j);if(!p0)return false;const {entry,cargo,berth,shipPose,mid,u,side,key}=p0,bulk=cargo.type==='bulk',cex=craneEx.get(key),rex=rsAEx.get(key);if(!cex||!rex)return false;
    const inFlight=[...jobs.values()].filter(x=>keyOf(x)===key);
    if(bulk){ // 벌크: 핸들러 둘이 있고, 이 크레인 쪽 컨테이너 작업이 없고, 리치스태커가 비켜 있을 때만
      if(!aex||!pex||inFlight.some(x=>!x.bulk)||(aex.side&&aex.side!==key)||inFlight.filter(x=>x.bulk).length>=OPS.bulkPipeline)return false;
      const p=asidePoint(key);if(rex.motion.busy()||rex.queue.length||!atPose(rex.unit,p,p.yaw))return false;
      if(j.direction==='load'&&!bulkPad.has(cargo.id))throw Error('Bulk load lot is not on the pad');if(j.direction==='unload'&&bulkPad.free()<1)return false;}
    else if(bulkWanted(key)||(aex&&aex.side===key))return false; // 이 쪽은 벌크 차례(핸들러가 돌아올 때까지)
    if(!bulk&&(j.direction==='unload'?load(cex)>=OPS.cranePipeline:inFlight.filter(x=>x.direction==='load').length>=OPS.loadPipeline))return false;
    const job={id:j.id,visitId:j.visitId,cargoId:j.cargoId,cargo,bulk,direction:j.direction,entry,berth,side,crane:cex.crane,shipPose,flags:{},inspectAt:null,admitTick:ticks,midZone:Math.abs(u-mid)<OPS.midZone};
    const plan=planStation(job);if(!plan)return false;job.st=plan.st;
    if(bulk)job.aisle=BULK_MOUTH;
    else if(j.direction==='unload'){
      // 통로만 정한다. 칸은 통로 통행권을 얻을 때(= 그 통로 리치스태커가 처리하는 순서) 예약해야 같은 열의 쌓는 순서가 어긋나지 않는다.
      // 여기서 고른 통로는 자리 계산용 임시 통로다. 셔틀에 실은 뒤 비어 있는 통로로 바꿀 수 있다.
      const placed=pickAisle(job);if(!placed)return false;job.aisle=placed;bumpPending(job,1);
    }else{const p=yard.get(cargo.id),a=aisleOfColumn.get(p.columnId);if(!a?.usable)throw Error('Load cargo is in a column without a usable aisle');
      // 야드에서 위에 있는 화물이 모두 이미 받은 작업일 때만(그 통로 리치스태커가 위부터 꺼낸다)
      const col=yard.snapshot().columns.find(c=>c.id===p.columnId),above=col.slots.filter(s=>s.occupied&&s.tier>yard.get(cargo.id).id.split(':').pop()*1);if(above.some(s=>!jobs.has(ledgerJobOf(s.cargoId))))return false;job.aisle=a;}
    if(!bulk&&!rsYEx.has(job.aisle.index))throw Error('No yard reach stacker for aisle '+job.aisle.index);
    if(!ledger.reserve(j.id,['job:'+j.id]))return false;
    job.shuttle=null;jobs.set(job.id,job);cargoJob.set(job.cargoId,job.id);reservedSlots.set(job.st.slot.id,{jobId:job.id,box:slotBox(job.st,cargo)});job.rsA=bulk?aex:rex;job.rsY=bulk?pex:rsYEx.get(job.aisle.index);job.state='admitted';
    if(bulk)aex.side=key;
    pushLeg(cex,craneLeg(job));
    if(j.direction==='load')request('aisle:'+job.aisle.index,job.id);
    onEvent({type:'admit',jobId:job.id,direction:job.direction,berth,side,slot:job.st.slot.id,aisle:job.aisle.index,tick:ticks});
    return true;
  }
  // 작업의 선석·크레인 쪽(배 가운데 기준)
  function placeOf(j){const entry=entries.get(j.visitId);if(!entry)return null;const cargo=ledger.getCargo(j.cargoId),berth=entry.sc.berth,f=relayFrame(berth),shipPose=modelPose(entry,cargo),mid=f.uOf(entry.holder.position.x,entry.holder.position.z),u=f.uOf(shipPose.position[0],shipPose.position[2]),side=u<mid?'low':'high';
    return {entry,cargo,berth,shipPose,mid,u,side,key:berth+':'+side};}
  function admit(){
    for(const s of ledger.status())if(s.phase==='CLEAR_TRANSFER'){try{ledger.clearTransfer(s.visitId);}catch{}}
    const ready=[];for(const s of ledger.status()){if(!['UNLOAD_BATCH','LOAD_BATCH'].includes(s.phase))continue;for(const j of ledger.readyJobs(s.visitId))if(!jobs.has(j.id))ready.push(j);}
    // 벌크가 준비된 크레인 쪽은 컨테이너를 더 받지 않는다(리치스태커가 비켜야 벌크를 받을 수 있다)
    bulkReadyKeys.clear();if(aex)for(const j of ready)if(ledger.getCargo(j.cargoId).type==='bulk'){const p=placeOf(j);if(p)bulkReadyKeys.add(p.key);}
    for(const j of ready)tryAdmit(j);
  }
  // ── 작업 진행(통행권을 얻으면 다음 다리) ──
  // 양하 셔틀이 다음 일을 정하는 순간(정류 지점·경유점): 비어 있는 통로 중 차로 거리 mouthRange 안에서 가장 가까운 곳
  // (멀리서 통로 차례를 잡으면 그 통로 리치스태커가 셔틀을 기다리며 논다)
  const why={};const note=k=>why[k]=(why[k]||0)+1;
  function nearAisle(job,from){let best=null,bd=Infinity;note('decide');for(const a of usable){if(!tokenFree('aisle:'+a.index)){note('busy'+a.index+(tok('aisle:'+a.index).holder?.includes(':load:')?'L':'U'));continue;}
      const room=yard.capacityFor({lengthFt:job.cargo.lengthFt||40,visitId:job.visitId,pool:job.cargo.pool,columnIds:a.columns})-(pendingAisle.get(pendKey(a,job))||0)+(a===job.aisle?1:0);if(room<1){note('full'+a.index);continue;}
      const d=layout.connectRoute(from,mouthRoute(a.zMid)).length;if(d>OPS.mouthRange)note('far'+a.index);if(d<=OPS.mouthRange&&d<bd){bd=d;best=a;}}if(best)note('got');return best;}
  function advance(){
    for(const job of jobs.values()){
      const key=job.berth+':'+job.side;
      if(job.direction==='unload'){
        const sh=job.shuttle,deciding=job.state==='onShuttle'&&!sh.hold&&!sh.motion.busy()&&!sh.queue.length;
        if(deciding&&job.bulk){ // 벌크: 벌크 정류 지점이 비어 있고 가까울 때만
          if(tokenFree('aisle:bulk')&&layout.connectRoute(sh.loc.route,mouthRoute(BULK_MOUTH.zMid)).length<=OPS.mouthRange){request('aisle:bulk',job.id);acquire('aisle:bulk',job.id);bulkPad.reserve(job.cargoId);
            pushLeg(sh,shuttleLeg(sh,job,'mouth'));pushLeg(pex,padLeg(job,pex));job.state='toYard';}}
        else if(deciding){const a=nearAisle(job,sh.loc.route);if(a&&a!==job.aisle){bumpPending(job,-1);job.aisle=a;job.rsY=rsYEx.get(a.index);bumpPending(job,1);}
          if(a){request('aisle:'+a.index,job.id);acquire('aisle:'+a.index,job.id);const keep=new Set(job.aisle.columns);
          try{yard.reserve(job.visitId,[job.cargo],{excludeColumns:yard.columns().map(c=>c.id).filter(id=>!keep.has(id)),prefer:'east'});}
          catch(e){ // 그 사이 자리가 찼다: 통행권을 돌려주고 다른 통로로
            release('aisle:'+job.aisle.index,job.id);bumpPending(job,-1);const other=pickAisle(job,job.aisle);if(!other)throw Error('No yard room for cargo on shuttle '+job.cargoId);job.aisle=other;job.rsY=rsYEx.get(other.index);bumpPending(job,1);continue;}
          bumpPending(job,-1);pushLeg(job.shuttle,shuttleLeg(job.shuttle,job,'mouth'));pushLeg(job.rsY,yardRsLeg(job,job.rsY));job.state='toYard';}}
      }else{
        // 선적: 통로 차례가 오면 그때 가장 가까운 빈 셔틀을 정한다(차례를 기다리며 빈 셔틀이 묶여 돌지 않게)
        if(job.state==='admitted'){const t=tok('aisle:'+job.aisle.index);if(t.holder===null&&t.queue[0]===job.id){const sex=nearestFree(mouthRoute(job.aisle.zMid));
          if(sex&&acquire('aisle:'+job.aisle.index,job.id)){sex.queue=sex.queue.filter(l=>l.kind!=='cruise');sex.job=job.id;job.shuttle=sex;onEvent({type:'bind',jobId:job.id,shuttle:sex.unit.id,tick:ticks});
            pushLeg(sex,shuttleLeg(sex,job,'mouth'));pushLeg(job.rsY,job.bulk?padLeg(job,job.rsY):yardRsLeg(job,job.rsY));job.state='toYard';}}}
        else if(job.state==='onShuttle'){pushLeg(job.shuttle,shuttleLeg(job.shuttle,job,'stop'));job.state='toApron';}
      }
      if(job.inspectAt!==null&&simTime>=job.inspectAt){job.inspectAt=null;const c=ledger.getCargo(job.cargoId);if(c.owner==='apron'){if(job.bulk){ledger.inspectBulk(job.visitId,c.id);onEvent({type:'inspect',jobId:job.id,bulk:true,tick:ticks});}else{const r=ledger.inspect(job.visitId,c.id,{by:'checker:'+key});onEvent({type:'inspect',jobId:job.id,number:r.number,damage:r.damage,tick:ticks});}}}
    }
    // 양하 빈 셔틀 보내기: 크레인이 본선에서 든(아직 셔틀을 정하지 않은) 화물 수만큼, 크레인마다 최대 stopQueue대
    for(const key of rsAEx.keys()){
      const waiting=[...jobs.values()].filter(j=>j.direction==='unload'&&j.berth+':'+j.side===key&&j.craneStarted&&!j.shuttle).sort((a,b)=>a.admitTick-b.admitTick);
      const sent=shuttleEx.filter(s=>s.dispatch?.key===key),aimed=new Set(sent.map(s=>s.dispatch.st.slot.id));let need=Math.min(waiting.length,OPS.stopQueue)-sent.length;
      for(const j of waiting){if(need<=0)break;if(aimed.has(j.st.slot.id))continue;const s=nearestFree(stopRoute(j.st));if(!s)break;
        s.queue=s.queue.filter(l=>l.kind!=='cruise');s.dispatch={key,st:j.st,since:ticks,arrived:0,bulk:!!j.bulk};aimed.add(j.st.slot.id);pushLeg(s,dispatchLeg(s,j.st));need--;onEvent({type:'dispatch',key,shuttle:s.unit.id,tick:ticks});}
    }
    for(const [key,rex] of rsAEx)steerApronRs(key,rex);
    if(aex)steerApron(aex,aex.side?[aex.side]:[]);
    // 셔틀은 정류 지점에서 화물을 주고받는 동안(hold)만 멈춘다. 일이 없거나 통행권을 기다리는 셔틀은 다음 경유점까지 돈다.
    for(const ex of shuttleEx)if(!ex.hold&&!ex.motion.busy()&&!ex.queue.length)pushLeg(ex,cruiseLeg(ex));
  }
  // ── 인계 ──
  function unitOf(job,owner){return owner==='apronRs'?job.rsA.unit:owner==='yardRs'?job.rsY.unit:owner==='shuttle'?job.shuttle.unit:null;}
  function onAction(task,ex){
    if(task.name==='deploy'){ex.crane.deploy();return;}
    if(task.name==='attach'){const job=jobs.get(ex.leg.jobId),c=job.cargo;ex.crane.setAttachment(c.type==='bulk'?'sling':'spreader',c.lengthFt||40,c.size[1]);return;}
    if(task.name==='releaseMid'){release(task.key,ex.leg.jobId);return;}
    if(task.name==='lockYaw'){locks.set(ex.unit.id,task.yaw);return;}
    if(task.name==='cruised'){ex.loc={kind:'stop',route:ex.leg.route};return;}
    if(task.name==='arrived'&&!task.jobId){ex.loc={kind:'stop',route:ex.leg.route};ex.hold=true;ex.dispatch.arrived=ticks;return;}
    if(task.name==='arrived'){const job=jobs.get(task.jobId);ex.loc={kind:'stop',route:ex.leg.route};ex.hold=true;if(task.where==='stop')job.flags.atStop=ticks;else job.flags.atMouth=true;onEvent({type:'arrived',jobId:job.id,where:task.where,shuttle:ex.unit.id,tick:ticks});return;}
    if(task.name!=='handoff')throw Error('Unknown ops action '+task.name);
    const job=jobs.get(ex.leg.jobId),c=ledger.getCargo(job.cargoId),owner=task.owner,info=ledger.jobInfo(job.id),slotId=job.st.slot.id;
    const locationId=owner==='ship'?job.entry.sc.mmsi:owner==='yard'?(job.bulk?bulkPad.get(c.id).id:yard.get(c.id).id):owner==='apron'?slotId:owner==='crane'?job.crane.state.id:unitOf(job,owner).id;
    if(!job.bulk&&owner==='yardRs'&&c.owner==='yard'&&!yard.get(c.id).top)throw Error('Yard source is not an accessible top cargo');
    ledger.handoff(job.id,{expectedOwner:c.owner,expectedRevision:c.revision,transferSeq:info.transferSeq+1,owner,locationId});lastProgress=ticks;
    const object=inventory.get(c.id)||inventory.take(c.id);
    if(c.owner==='crane')job.crane.release(inventory.layer);
    else if(['apronRs','yardRs','shuttle'].includes(c.owner)){const u=unitOf(job,c.owner);u.clear();locks.delete(u.id);}
    else if(c.owner==='apron'){const b=apronBoxes.get(slotId);if(b){const i=obstacles.indexOf(b);if(i>=0)obstacles.splice(i,1);}apronBoxes.delete(slotId);reservedSlots.delete(slotId);}
    else if(c.owner==='yard'){if(job.bulk){const b=padBoxes.get(c.id);if(b){const i=obstacles.indexOf(b);if(i>=0)obstacles.splice(i,1);}padBoxes.delete(c.id);bulkPad.pickup(c.id);}else yard.pickup(c.id);}
    if(owner==='crane'){job.crane.grip(object,c.id);if(job.direction==='unload')job.craneStarted=ticks;}
    else if(owner==='apronRs'||owner==='yardRs'){const u=unitOf(job,owner);u.attach(object,c.id);locks.set(u.id,new THREE.Euler().setFromQuaternion(object.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y);if(owner==='apronRs'&&job.direction==='unload')job.rsA.holding=job.id;}
    else if(owner==='shuttle'){unitOf(job,owner).attach(object,c.id);job.state='onShuttle';const s=job.shuttle;s.hold=false;
      if(job.direction==='unload')job.rsA.holding=null;
      // 선적: 실은 즉시 이 통로 통행권은 떠날 때 반납한다. 양하: 다음 통행권(야드 통로)을 얻을 때까지 실은 채 돈다
      else s.pendingRelease.push(['aisle:'+job.aisle.index,job.id]);}
    else if(owner==='apron'){inventory.settle(c.id,job.st.slot.position,job.st.slot.yaw);const box=slotBox(job.st,job.cargo);apronBoxes.set(slotId,box);obstacles.push(box);job.inspectAt=simTime+RELAY.inspectionS;}
    else if(owner==='yard'){if(job.bulk){bulkPad.deposit(c.id);const s=bulkPad.get(c.id,job.cargo.size);inventory.settle(c.id,s.position,s.yaw);const b=bulkPad.box(c.id);padBoxes.set(c.id,b);obstacles.push(b);}else{yard.deposit(c.id);const s=yard.get(c.id);inventory.settle(c.id,s.position,s.yaw);}finish(job);}
    else if(owner==='ship'){inventory.settle(c.id,job.shipPose.position,job.shipPose.yaw);yard.releaseEmpty(job.visitId);finish(job);}
    // 셔틀에서 화물을 내리면 그 셔틀의 이번 작업 역할은 끝
    if((owner==='yardRs'&&job.direction==='unload')||(owner==='apronRs'&&job.direction==='load')){const s=job.shuttle;s.job=null;s.hold=false;}
    // 양하 통로 통행권은 리치스태커가 열에 다 쌓았을 때 넘긴다(다음 셔틀이 입구에 미리 와서 차로를 막고 기다리지 않게)
    if(owner==='yard')release('aisle:'+job.aisle.index,job.id);
    onEvent({type:'handoff',jobId:job.id,owner,cargoId:c.id,tick:ticks});
  }
  function finish(job){job.state='done';jobs.delete(job.id);onEvent({type:'complete',jobId:job.id,bulk:!!job.bulk,direction:job.direction,berth:job.berth,side:job.side,ticks:ticks-job.admitTick});}
  // 리치스태커가 돌아도 든 화물의 방향은 유지(스프레더 회전), 화물 돌리기 동작 중에는 동작이 방향을 정한다
  function holdYaw(ex){if(!ex.unit||ex.kind==='shuttle')return;const yaw=locks.get(ex.unit.id);if(yaw===undefined||ex.motion.taskType()==='cargoTurn')return;const o=ex.unit.carried&&inventory.get(ex.unit.carried);if(!o)return;
    o.quaternion.copy(ex.unit.anchor.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw));const tool=ex.unit.root.getObjectByName('cargo-tool:'+ex.unit.id);if(tool)tool.rotation.y=yaw-ex.unit.root.rotation.y;}
  function update(dt=.05){
    ticks++;simTime+=dt*pace;
    if(ticks%OPS.admitEvery===1)admit();
    advance();
    for(const ex of executors){
      // 동작 목록은 시작하는 순간 장비의 실제 자세에서 만든다(앞 일을 하는 동안 만들면 출발점이 어긋난다)
      if(!ex.motion.busy()&&ex.queue.length){ex.leg=ex.queue.shift();ex.leg.onStart?.();if(ex.leg.build)ex.leg.tasks=ex.leg.build();ex.motion.begin(ex.leg.jobId+':'+ex.leg.kind+':'+ticks,ex.leg.tasks);}
      ex.motion.step(dt);holdYaw(ex);
    }
  }
  // 막힌 장비 진단: 지금 동작(회전이면 남은 각도 여러 점, 주행이면 다음 몇 점)에서 겹치는 장애물
  function blockInfo(ex){const snap=ex.motion.snapshot();if(!snap||!ex.unit)return null;const t=snap.tasks[snap.index];if(!t||!['turn','vehicle'].includes(t.type))return null;const u=ex.unit,poses=[];
    if(t.type==='turn'){const a=u.root.rotation.y,d=Math.atan2(Math.sin(t.yaw-a),Math.cos(t.yaw-a));for(let k=1;k<=6;k++)poses.push([u.root.position.x,u.root.position.z,a+d*k/6]);}
    else{const i=Math.floor(snap.distance);for(let k=1;k<=6;k++){const p=t.points[Math.min(t.points.length-1,i+k)];poses.push([p[0],p[1],p[2]+(t.reverse?Math.PI:0)]);}}
    const hits=[];for(const [x,z,yaw]of poses){const g=u.followGap||0,poly=footprint(x+Math.sin(yaw)*g/2,z+Math.cos(yaw)*g/2,yaw,u.length+g,u.width);if(!poly.every(q=>insidePolygon(...q)))hits.push('outside-land@'+[x,z].map(n=>n.toFixed(1)));for(const b of obstacles)if(b!==u.block&&!b.handlingPad&&b.transportUnit!==u.id&&polygonsOverlap(poly,rectPolygon(b),.1))hits.push(b.transportUnit||b.stock||b.apronSlot||(b.lamp?'lamp':'fixed@'+[b.x0,b.z0].map(n=>n.toFixed(1)).join(',')));}
    return [...new Set(hits)];}
  function diagnostics(){return {why,cruise:CRUISE,aisleZ:usable.map(a=>+a.zMid.toFixed(1)),ticks,simTime:Math.round(simTime),jobs:[...jobs.values()].map(j=>({id:j.id.slice(-24),dir:j.direction,state:j.state,berth:j.berth,side:j.side,aisle:j.aisle?.index,shuttle:j.shuttle?.unit.id})),
    executors:executors.map(ex=>({key:ex.key,kind:ex.kind,at:ex.unit?[+ex.unit.root.position.x.toFixed(1),+ex.unit.root.position.z.toFixed(1),+ex.unit.root.rotation.y.toFixed(2)]:null,busy:ex.motion.busy(),blockedBy:ex.motion.status()&&/대기/.test(ex.motion.status())&&!/도착|검수|구역|위 화물|주기장/.test(ex.motion.status())?blockInfo(ex):undefined,queue:ex.queue.length,leg:ex.leg?.kind||null,task:ex.motion.taskType(),reason:ex.motion.status(),job:ex.job||null})),
    tokens:[...tokens].filter(([,t])=>t.holder||t.queue.length).map(([k,t])=>({k,holder:t.holder?.slice(-20)||null,queue:t.queue.length}))};}
  return {bulkPad,bulkApron:aex,bulkPadEx:pex,tokenOf:k=>tokens.get(k)||null,update,admit,diagnostics,aisles,usableAisles:usable,unusableColumns,executors,activeJobs:()=>jobs.size,lastProgress:()=>lastProgress,ticks:()=>ticks,simTime:()=>simTime,reservedSlots:()=>[...reservedSlots.keys()],apronOccupied:()=>[...apronBoxes.keys()]};
}
