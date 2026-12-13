// r2 공정 B·B′(운송): 배 앞 적치 줄 ↔ 야적장·벌크 패드. r2-process-split.md 0-1·2·5·6장. 아직 앱에 연결하지 않는다.
//  - 배 앞 리치스태커(선석당 2대, 박사 4차 지시): 배 가운데(갱웨이) 기준 선미 쪽(low)·선수 쪽(high)을 하나씩 맡고 서로의 구역에 들어가지 않는다.
//    셔틀 싣는 자리(배 가운데 앞)는 통행권(stand)으로 번갈아 쓰고, 기다리는 곳은 싣는 자리에서 회전 원 두 개 거리(자기 쪽)다.
//    양하: 자기 쪽 적치 줄에서 검수가 끝난 맨 위 화물 중 가장 오래 놓인 것을 집어 싣는 자리의 빈 셔틀에 싣는다.
//    선적: 싣는 자리에 선 셔틀의 화물이 자기 쪽이면 내려 받아, 그 화물에 잡아 둔 자기 쪽 적치 자리에 놓는다.
//  - 셔틀(공용): 줄 3개(72 작업 차로, 73 작업 차로, 북쪽 도로 대기 줄). 줄에 든 셔틀은 모두 맨 앞 자리로 달리고 앞차 뒤에 선다(도착 순서 = 줄 순서).
//    빈 셔틀과 선적 화물을 실은 셔틀은 모두 북쪽 도로 대기 줄 맨 앞(x70)을 거친다. 맨 앞에서: 선적 화물이면 그 배 작업 차로로(자리 있을 때),
//    빈 셔틀이면 양하 수요가 있는 작업 차로 또는 야적장 꺼내기(선적)로. 할 일이 없는 빈 셔틀이 맨 앞에 서서 뒤의 선적 셔틀을 막으면 한 바퀴 돈다(빈 차만).
//    양하 화물을 실은 셔틀은 싣는 자리에서 야적장 앞(벌크는 벌크 패드 앞)을 예약한 뒤 곧장 간다(짐을 싣고 도로를 돌지 않는다).
//  - 선적(B′): 배마다 크레인 쪽(low/high)별로 작업 순서대로 최대 3개(자기 쪽 적치 자리 수 이하)를 미리 가져다 둔다.
//    야적장 맨 위에 있고, 그 야적장 앞이 비고, 자기 쪽 빈 적치 자리가 있을 때 시작: 적치 자리·야적장 앞을 잡고, 야적장 리치스태커가 꺼내 와 셔틀을 기다린다.
//  - 야적장 리치스태커(야적장마다 1), 벌크 패드 핸들러(1): 야적장 앞(동쪽 도로)에 선 셔틀과 주고받는다. 셔틀에서 들어 올리거나 셔틀에 실은 뒤
//    그 야적장 앞은 다음 셔틀이 쓸 수 있다. 벌크 패드 앞(z-56)은 첫 야적장 앞과 차체가 겹쳐 함께 잡는다.
//  - 합류 구간 통행권(한 번에 한 대): J1 = 남서 모퉁이(72 출구 S자·순환 도로·73 갈라짐), J2 = 73 합류(x168~221).
// 교착이 없는 이유: 리치스태커·핸들러는 도로를 기다리지 않는다. 셔틀은 앞이 비면 움직이고, 줄의 빈 자리는 리치스태커가 일을 끝내면 생긴다.
// 통행권을 가진 셔틀이 서는 곳(싣는 자리·야적장 앞)은 통행권 구간 밖이다. 대기 줄 맨 앞의 빈 셔틀은 뒤를 막으면 비켜 돈다.
import * as THREE from 'three';
import {createBatchMotion} from './pier7-batch-motion.js';
import {RELAY,relayFrame,unitCursor,rsTurn,rsMove,rsHead,act,drive} from './pier7-relay.js';
import {ROADS3} from './pier7-roads3.js';

// 배 앞 리치스태커가 들고 다니는 높이: 적치 줄 2단 더미(윗면 8.23m) 위로 화물 밑면이 0.3m 뜨게
export const HAUL=Object.freeze({carryY:RELAY.groundY+RELAY.apronLift+2*2.591+2.591/2+.3,rsClear:2*Math.hypot(5.5,2.2)+.1,lookahead:3,staging:[70,91.5,113,134.5,156,177.5,199,220.5],
  J1:{x0:28,x1:100,z0:-80,z1:-30},J2:{x0:168,x1:221,z0:-46,z1:-30},pad:{handlerX:252.5,reach:6,carryY:6.8,carryReach:4}});
const sub=(path,a,b)=>({length:Math.max(0,b-a),sample:d=>path.sample(a+Math.max(0,Math.min(b-a,d)))});
function compose(segs){segs=segs.filter(s=>s.b-s.a>.01);const length=segs.reduce((n,s)=>n+s.b-s.a,0);
  return {length,segs,sample(d){let r=Math.max(0,Math.min(length,d));for(let i=0;i<segs.length;i++){const s=segs[i],L=s.b-s.a;if(r<=L+1e-9||i===segs.length-1)return s.path.sample(s.a+Math.min(r,L));r-=L;}return segs[0].path.sample(segs[0].a);}};}

// isActive(visitId): false이면 그 배의 선적 화물을 새로 가져오지 않는다(배가 떠나려 함). 적치 줄·운송 중인 화물은 마저 옮긴다.
export function createHaul({roads,ledger,yard,inventory,units,buffers,craneProc,apronRs,yardRs,shuttles,obstacles,entries,bulkPad=null,padHandler=null,apronFork=new Map(),getAvatar=()=>null,getPeople=()=>[],pace=1,onEvent=()=>{},isActive=()=>true}){
  // apronRs: Map 'berth:low|high' → RS, buffers: Map berth → 적치 줄(headU = 싣는 자리 u), yardRs: Map 야적장 앞 index → RS, shuttles: [{unit, line, index}]
  const ring=roads.ring,loop=ring.TERMINAL_LOOP,L=loop.length,lanes=roads.lanes,fronts=roads.yardFronts(yard).filter(f=>f.usable);
  const near=(path,x,z)=>{let best=0,bd=Infinity;for(let d=0;d<=path.length;d+=.25){const p=path.sample(d),q=Math.hypot(p.x-x,p.z-z);if(q<bd){bd=q;best=d;}}return best;};
  const roadPath=r=>r==='ring'?loop:lanes[r.slice(4)].path;
  const ringSeg=(a,b)=>{const d=((b-a)%L+L)%L;if(d<.05)return [];return a+d<=L?[{path:loop,a,b:a+d}]:[{path:loop,a,b:L},{path:loop,a:0,b:a+d-L}];};
  function route(from,to){
    if(from.road===to.road&&from.road!=='ring'&&to.d>=from.d-1e-6)return compose([{path:roadPath(from.road),a:from.d,b:to.d}]);
    const segs=[];let at=from.d;
    if(from.road!=='ring'){const lane=lanes[from.road.slice(4)];segs.push({path:lane.path,a:from.d,b:lane.path.length});at=lane.toPos;}
    if(to.road==='ring'){segs.push(...ringSeg(at,to.d));return compose(segs);}
    const lane=lanes[to.road.slice(4)];segs.push(...ringSeg(at,lane.fromPos),{path:lane.path,a:0,b:to.d});return compose(segs);
  }
  const line=(name,road,pts)=>({name,road,stops:pts.map(([x,z])=>({x,z,d:road==='ring'?ring.loopPosition(x,z):near(roadPath(road),x,z)})),members:[]});
  const lines={lane72:line('lane72','lane72',roads.stopsFor(72,buffers.get(72).headU).map(s=>[s.x,s.z])),lane73:line('lane73','lane73',roads.stopsFor(73,buffers.get(73).headU).map(s=>[s.x,s.z])),staging:line('staging','ring',HAUL.staging.map(x=>[x,ROADS3.ring.north]))};
  // 야적장 앞(index) + 벌크 패드 앞('bulk'). 벌크 패드 앞과 차체가 겹치는 야적장 앞은 함께 잡는다.
  const frontState=fronts.map((f,i)=>({i,f,pos:{road:'ring',d:f.ringPos},reservedBy:null,shares:f.sharesWith.includes('bulkFront')}));
  const bulkFront={i:'bulk',pos:{road:'ring',d:roads.bulkFront.ringPos},reservedBy:null};
  const frontOf=i=>i==='bulk'?bulkFront:frontState[i];
  const frontFree=i=>i==='bulk'?!bulkFront.reservedBy&&!frontState.some(f=>f.shares&&f.reservedBy):!frontState[i].reservedBy&&!(frontState[i].shares&&bulkFront.reservedBy);
  // ── 통행권 ──
  const tokens=new Map(),tok=k=>{if(!tokens.has(k))tokens.set(k,{holder:null,queue:[]});return tokens.get(k);};
  const acquire=(k,id)=>{const t=tok(k);if(t.holder===id)return true;if(!t.queue.includes(id))t.queue.push(id);if(t.holder===null&&t.queue[0]===id){t.queue.shift();t.holder=id;return true;}return false;};
  const release=(k,id)=>{const t=tok(k);if(t.holder===id)t.holder=null;};
  const inBox=(b,p)=>p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1;
  function gatedDrive(t,ex,path){const marks=[];
    for(const [key,box] of [['J1',HAUL.J1],['J2',HAUL.J2]]){let enter=null;for(let d=0;d<=path.length;d+=.5){const p=path.sample(d),inside=inBox(box,p);if(inside&&enter===null)enter=d;if(!inside&&enter!==null){marks.push({key,enter,exit:d});enter=null;break;}}
      if(enter!==null)marks.push({key,enter,exit:path.length});}
    const cuts=[];for(const m of marks)cuts.push({d:Math.max(0,m.enter-.5),gate:m.key},{d:m.exit,release:m.key});cuts.sort((a,b)=>a.d-b.d);
    let at=0;for(const c of cuts){if(c.d>at+.01){drive(t,ex.unit,sub(path,at,c.d),RELAY.speeds.shuttle);at=c.d;}
      if(c.gate)t.push({type:'gate',key:'tok|'+c.gate+'|'+ex.unit.id,label:(c.gate==='J1'?'남서 합류':'73 합류')+' 통행 대기'});else act(t,'releaseTok',{key:c.release});}
    if(path.length>at+.01)drive(t,ex.unit,sub(path,at,path.length),RELAY.speeds.shuttle);}
  // ── 실행기 ──
  const executors=[],locks=new Map();let ticks=0,simTime=0;
  function makeEx(kind,unit,extra={}){const ex={kind,unit,queue:[],leg:null,time:{},...extra};
    ex.motion=createBatchMotion({units,crane:null,obstacles,getAvatar,getPeople,pace,isOpen:k=>gateOpen(k,ex),cargoSize:()=>ex.leg?.size||[2.438,2.591,12.192],getCargoObject:()=>ex.leg?.cargoId&&inventory.get(ex.leg.cargoId),
      onAction:task=>onAction(task,ex),onComplete:()=>{const leg=ex.leg;ex.leg=null;leg?.onDone?.();}});executors.push(ex);return ex;}
  const idle=ex=>!ex.motion.busy()&&!ex.queue.length;
  const aEx=new Map([...apronRs].map(([k,u])=>{const [b,side]=k.split(':');return [k,makeEx('apronRs',u,{berth:+b,side,holding:null})];}));
  const apronOf=berth=>[...aEx.values()].filter(e=>e.berth===berth);
  // 배 앞 대형 지게차(박사 5차 지시): 선석당 1대. 벌크 자리(bays)의 벌크를 셔틀에 싣고 내린다. 싣는 자리 통행권(stand)을 리치스태커와 같이 쓴다.
  const fEx=new Map([...apronFork].map(([b,u])=>[+b,makeEx('apronFork',u,{berth:+b,holding:null,side:'mid'})]));
  const yEx=new Map([...yardRs].map(([i,u])=>[i,makeEx('yardRs',u,{front:i})]));
  const pEx=padHandler?makeEx('pad',padHandler,{front:'bulk',home:{x:HAUL.pad.handlerX,z:roads.bulkFront.z,yaw:-Math.PI/2}}):null;
  const sEx=shuttles.map(s=>{const ex=makeEx('shuttle',s.unit,{cargo:null,dir:null,front:null,pickup:null,line:null,pos:null,ready:true});const l=lines[s.line];l.members.push(ex);ex.line=l;ex.pos={road:l.road,d:l.stops[s.index].d};ex.atStop=s.index;return ex;});
  const headOf=l=>l.members.find(m=>m.atStop===0)||null;
  const jobs=new Map(); // cargoId → {jobId,visitId,berth,side,dir,slot,front}
  const pickups=[]; // 선적 꺼내기: {cargoId,jobId,front,shuttle}
  const phaseOf=berth=>{for(const [visitId,e] of entries)if(e.sc.berth===berth){const s=ledger.status().find(s=>s.visitId===visitId);if(s)return s.phase;}return null;};
  function gateOpen(key,ex){const [type,a,b]=key.split('|');
    if(type==='tok')return acquire(a,b);
    if(type==='head'){const h=headOf(lines['lane'+a]);return !!h&&!h.cargo&&idle(h);}
    if(type==='loadHead'){const h=headOf(lines['lane'+a]);return !!h&&h.cargo===b&&idle(h);}
    if(type==='pickup'){const p=pickups.find(p=>p.cargoId===a);return !!p?.shuttle&&p.shuttle.atFront===p.front&&idle(p.shuttle);}
    if(type==='atFront'){const s=sEx.find(s=>s.unit.id===b);return !!s&&s.atFront===(a==='bulk'?'bulk':+a)&&idle(s);}
    if(type==='yardTop'){const p=yard.get(a);return p.occupied&&p.top;}
    return false;}
  // ── 셔틀 ──
  function shuttleLeg(ex,to,kind,onDone){const leg={jobId:kind+':'+ex.unit.id,cargoId:ex.cargo,size:ex.cargo?ledger.getCargo(ex.cargo).size:[2.438,2.591,12.192],kind,
    build:()=>{const path=route(ex.pos,to),t=[];gatedDrive(t,ex,path);leg.routeM=path.length;return t;}};leg.onDone=()=>{ex.pos=to;onDone?.();};ex.queue.push(leg);return leg;}
  function joinLine(ex,l){ex.line=l;l.members.push(ex);ex.atStop=null;ex.atFront=null;shuttleLeg(ex,{road:l.road,d:l.stops[0].d},'to-'+l.name,()=>{ex.atStop=0;});}
  function leaveLine(ex){const l=ex.line;if(!l)return;l.members=l.members.filter(m=>m!==ex);ex.line=null;ex.atStop=null;}
  function toFront(ex,i,kind,onArrive){ex.atFront=null;ex.front=i;shuttleLeg(ex,frontOf(i).pos,kind,()=>{ex.atFront=i;onArrive?.();});}
  function advanceLines(){for(const l of Object.values(lines))for(const m of l.members)if(idle(m)&&m.atStop!==null&&m.atStop!==0&&!m.cargo){m.atStop=null;shuttleLeg(m,{road:l.road,d:l.stops[0].d},'advance-'+l.name,()=>{m.atStop=0;});}}
  // 양하 수요: 적치 줄에 있거나 크레인이 내려놓는 중인 화물 + 리치스태커가 든 화물 − 그 차로의 빈 셔틀
  function need(berth){if(phaseOf(berth)!=='UNLOAD_BATCH')return 0;const buf=buffers.get(berth),l=lines['lane'+berth],demand=buf.allSlots().reduce((n,s)=>n+s.stack.length+s.reserved.length,0)+apronOf(berth).filter(e=>e.holding).length+(fEx.get(berth)?.holding?1:0),empty=l.members.filter(m=>!m.cargo).length;
    return Math.min(l.stops.length-l.members.length,demand-empty);}
  function nearestPickup(ex,maxDistance=Infinity){
    let nearest=null,min=maxDistance;
    for(const p of pickups){if(p.shuttle)continue;const distance=route(ex.pos,frontOf(p.front).pos).length;if(distance<min){nearest=p;min=distance;}}
    return nearest;
  }
  // 도로 위 대기 줄을 지나야 하는 반환 셔틀은 그 자리에서 새 작업을 받아 줄을 추월하지 않는다.
  function beforeStaging(from,to){
    if(!lines.staging.members.length)return true;
    const head=lines.staging.stops[0].d;
    return !route(from,to).segs.some(s=>s.path===loop&&s.a<=head&&s.b>=head);
  }
  function dispatchEmpty(ex){
    ex.cargo=null;ex.dir=null;
    const p=nearestPickup(ex,250);
    if(p&&beforeStaging(ex.pos,frontOf(p.front).pos)){assignPickup(ex,p);return;}
    joinLine(ex,lines.staging);
  }
  function assignPickup(ex,p){p.shuttle=ex;ex.pickup=p;toFront(ex,p.front,'to-pickup');onEvent({type:'pickupShuttle',cargoId:p.cargoId,shuttle:ex.unit.id,tick:ticks});}
  // ── 배 앞 리치스태커 ──
  const standAt=(berth,u)=>{const f=relayFrame(berth),[x,z]=f.toWorld(u,ROADS3.rsBands[berth].standV);return {x,z,f};};
  const waitU=ex=>{const buf=buffers.get(ex.berth),[u0,u1]=ROADS3.rsBands[ex.berth].u;return Math.min(u1,Math.max(u0,buf.headU+(ex.side==='low'?-1:1)*HAUL.rsClear));};
  const headStand=ex=>{const l=lines['lane'+ex.berth],stop=l.stops[0],f=relayFrame(ex.berth);return {u:f.uOf(stop.x,stop.z),reach:f.vOf(stop.x,stop.z)-ROADS3.rsBands[ex.berth].standV,f};};
  const bedOf=cargo=>RELAY.groundY+RELAY.bedLift+cargo.size[1]/2;
  function apronPickLeg(ex,slot,cargoId){const cargo=ledger.getCargo(cargoId),buf=buffers.get(ex.berth),tier=slot.stack.indexOf(cargoId),y=buf.positionFor(slot,tier,cargo)[1];
    ex.queue.push({jobId:'pick:'+cargoId,cargoId,size:cargo.size,kind:'apronRs-pick',build:()=>{const t=[],c=unitCursor(ex.unit),s=standAt(ex.berth,slot.u),reach=ROADS3.rsBands[ex.berth].standV-slot.v;
      rsHead(t,c,HAUL.carryY,2,cargo);rsMove(t,c,s.x,s.z);rsTurn(t,c,s.f.yawQuay);rsHead(t,c,HAUL.carryY,reach,cargo);rsHead(t,c,y,reach,cargo);act(t,'handoff',{owner:'apronRs',cargoId});rsHead(t,c,HAUL.carryY,reach,cargo);rsHead(t,c,HAUL.carryY,2,cargo);return t;}});}
  function apronToShuttleLeg(ex,cargoId){const cargo=ledger.getCargo(cargoId),h=headStand(ex),tokKey='stand'+ex.berth;
    ex.queue.push({jobId:'load:'+cargoId,cargoId,size:cargo.size,kind:'apronRs-load',build:()=>{const t=[],c=unitCursor(ex.unit),s=standAt(ex.berth,h.u),w=standAt(ex.berth,waitU(ex));
      rsHead(t,c,HAUL.carryY,2,cargo);rsMove(t,c,w.x,w.z);t.push({type:'gate',key:'tok|'+tokKey+'|'+ex.unit.id,label:'싣는 자리 차례 대기'});
      rsMove(t,c,s.x,s.z);rsTurn(t,c,h.f.yawInland);t.push({type:'gate',key:'head|'+ex.berth,label:'싣는 자리 셔틀 대기'});
      rsHead(t,c,HAUL.carryY,h.reach,cargo);rsHead(t,c,bedOf(cargo),h.reach,cargo);act(t,'handoff',{owner:'shuttle',cargoId});rsHead(t,c,HAUL.carryY,h.reach,cargo);act(t,'shuttleFree',{berth:ex.berth});rsHead(t,c,HAUL.carryY,2,cargo);rsMove(t,c,w.x,w.z);act(t,'releaseTok',{key:tokKey});return t;}});}
  // 선적: 싣는 자리 셔틀 → 자기 쪽 적치 자리(B′가 잡아 둔 곳)
  function apronFromShuttleLeg(ex,cargoId){const cargo=ledger.getCargo(cargoId),job=jobs.get(cargoId),h=headStand(ex),tokKey='stand'+ex.berth,buf=buffers.get(ex.berth),slot=job.slot,y=buf.positionFor(slot,0,cargo)[1],reachSlot=ROADS3.rsBands[ex.berth].standV-slot.v;
    ex.queue.push({jobId:'unship:'+cargoId,cargoId,size:cargo.size,kind:'apronRs-receive',build:()=>{const t=[],c=unitCursor(ex.unit),s=standAt(ex.berth,h.u),w=standAt(ex.berth,waitU(ex)),ss=standAt(ex.berth,slot.u);
      rsHead(t,c,HAUL.carryY,2,cargo);rsMove(t,c,w.x,w.z);t.push({type:'gate',key:'tok|'+tokKey+'|'+ex.unit.id,label:'싣는 자리 차례 대기'});
      rsMove(t,c,s.x,s.z);rsTurn(t,c,h.f.yawInland);t.push({type:'gate',key:'loadHead|'+ex.berth+'|'+cargoId,label:'선적 셔틀 대기'});
      rsHead(t,c,HAUL.carryY,h.reach,cargo);rsHead(t,c,bedOf(cargo),h.reach,cargo);act(t,'handoff',{owner:'apronRs',cargoId});rsHead(t,c,HAUL.carryY,h.reach,cargo);act(t,'shuttleEmptied',{berth:ex.berth});rsHead(t,c,HAUL.carryY,2,cargo);
      rsMove(t,c,ss.x,ss.z);act(t,'releaseTok',{key:tokKey});rsTurn(t,c,h.f.yawQuay);rsHead(t,c,HAUL.carryY,reachSlot,cargo);rsHead(t,c,y,reachSlot,cargo);act(t,'handoff',{owner:'apron',cargoId});rsHead(t,c,HAUL.carryY,reachSlot,cargo);rsHead(t,c,HAUL.carryY,2,cargo);return t;}});}
  function steerApron(ex){if(!idle(ex))return;const buf=buffers.get(ex.berth);
    if(ex.holding){apronToShuttleLeg(ex,ex.holding);return;}
    // 선적: 싣는 자리에 선 셔틀의 화물이 내 쪽이면
    const h=headOf(lines['lane'+ex.berth]);if(h&&h.cargo&&h.dir==='load'&&!h.claimed&&!jobs.get(h.cargo)?.bulk&&jobs.get(h.cargo)?.side===ex.side){h.claimed=true;apronFromShuttleLeg(ex,h.cargo);return;}
    // 양하: 검수 끝난 맨 위 화물 중 가장 오래 놓인 것(크레인이 내려놓는 중인 자리는 제외)
    if(phaseOf(ex.berth)!=='UNLOAD_BATCH')return;
    let best=null,bt=Infinity;for(const s of buf.slots){const top=s.stack.at(-1);if(s.side!==ex.side||!top||s.reserved.length||s.claimed)continue;const c=ledger.getCargo(top);if(c.owner!=='apron'||!c.inspected)continue;const j=craneProc.jobOf(top);if(!j)continue;const at=j.landed??0;if(at<bt){bt=at;best=s;}}
    if(best){best.claimed=best.stack.at(-1);apronPickLeg(ex,best,best.stack.at(-1));}}
  // ── 배 앞 대형 지게차 ──
  const FK={carry:HAUL.pad.carryY,back:HAUL.pad.carryReach,park:12,reachShuttle:4};
  const yawU=(f,dir)=>f.west?(dir>0?Math.PI:0):(dir>0?Math.PI/2:-Math.PI/2);
  const forkGeo=ex=>{const buf=buffers.get(ex.berth),f=relayFrame(ex.berth),st=lines['lane'+ex.berth].stops[0],stopV=f.vOf(st.x,st.z);return {buf,f,hu:buf.headU,park:f.toWorld(buf.headU,FK.park),corr:v=>f.toWorld(buf.headU,v),stopV};};
  // 양하: 벌크 자리 → 싣는 자리 셔틀. 가운데 통로(headU)로 들어가 옆 벌크 자리의 덩어리를 집고, 싣는 자리에서 덩어리를 안벽과 나란히 돌려 싣는다.
  function forkPickLeg(ex,bay,cargoId){const cargo=ledger.getCargo(cargoId),tokKey='stand'+ex.berth;
    ex.queue.push({jobId:'fpick:'+cargoId,cargoId,size:cargo.size,kind:'apronFork-pick',build:()=>{const g=forkGeo(ex),t=[],c=unitCursor(ex.unit),dir=Math.sign(bay.u-g.hu),reach=Math.abs(bay.u-g.hu),y=g.buf.positionFor(bay,0,cargo)[1],C=g.corr(bay.v),F=g.corr(g.stopV-FK.reachShuttle),P=g.park;
      t.push({type:'gate',key:'tok|'+tokKey+'|'+ex.unit.id,label:'싣는 자리 차례 대기'});
      rsHead(t,c,FK.carry,FK.back,cargo);rsMove(t,c,C[0],C[1]);rsTurn(t,c,yawU(g.f,dir));rsHead(t,c,FK.carry,reach,cargo);rsHead(t,c,y,reach,cargo);act(t,'handoff',{owner:'apronRs',cargoId});rsHead(t,c,FK.carry,reach,cargo);rsHead(t,c,FK.carry,FK.back,cargo);
      rsMove(t,c,F[0],F[1]);rsTurn(t,c,g.f.yawInland);t.push({type:'cargoTurn',unitId:ex.unit.id,yaw:g.f.yawAlong,duration:6});act(t,'lockYaw',{yaw:g.f.yawAlong});
      t.push({type:'gate',key:'head|'+ex.berth,label:'싣는 자리 셔틀 대기'});
      rsHead(t,c,FK.carry,FK.reachShuttle,cargo);rsHead(t,c,bedOf(cargo),FK.reachShuttle,cargo);act(t,'handoff',{owner:'shuttle',cargoId});rsHead(t,c,FK.carry,FK.reachShuttle,cargo);act(t,'shuttleFree',{berth:ex.berth});rsHead(t,c,FK.carry,FK.back,cargo);
      rsMove(t,c,P[0],P[1]);act(t,'releaseTok',{key:tokKey});return t;}});}
  // 선적: 싣는 자리 셔틀 → 벌크 자리(운송이 잡아 둔 곳)
  function forkReceiveLeg(ex,cargoId){const cargo=ledger.getCargo(cargoId),tokKey='stand'+ex.berth;
    ex.queue.push({jobId:'funship:'+cargoId,cargoId,size:cargo.size,kind:'apronFork-receive',build:()=>{const g=forkGeo(ex),t=[],c=unitCursor(ex.unit),bay=jobs.get(cargoId).slot,dir=Math.sign(bay.u-g.hu),reach=Math.abs(bay.u-g.hu),y=g.buf.positionFor(bay,0,cargo)[1],C=g.corr(bay.v),F=g.corr(g.stopV-FK.reachShuttle),P=g.park;
      t.push({type:'gate',key:'tok|'+tokKey+'|'+ex.unit.id,label:'싣는 자리 차례 대기'});
      rsHead(t,c,FK.carry,FK.back,cargo);rsMove(t,c,F[0],F[1]);rsTurn(t,c,g.f.yawInland);t.push({type:'gate',key:'loadHead|'+ex.berth+'|'+cargoId,label:'선적 셔틀 대기'});
      rsHead(t,c,FK.carry,FK.reachShuttle,cargo);rsHead(t,c,bedOf(cargo),FK.reachShuttle,cargo);act(t,'handoff',{owner:'apronRs',cargoId});rsHead(t,c,FK.carry,FK.reachShuttle,cargo);act(t,'shuttleEmptied',{berth:ex.berth});rsHead(t,c,FK.carry,FK.back,cargo);
      rsMove(t,c,C[0],C[1]);rsTurn(t,c,yawU(g.f,dir));t.push({type:'cargoTurn',unitId:ex.unit.id,yaw:bay.yaw,duration:6});act(t,'lockYaw',{yaw:bay.yaw});
      rsHead(t,c,FK.carry,reach,cargo);rsHead(t,c,y,reach,cargo);act(t,'handoff',{owner:'apron',cargoId});rsHead(t,c,FK.carry,reach,cargo);rsHead(t,c,FK.carry,FK.back,cargo);
      rsMove(t,c,P[0],P[1]);act(t,'releaseTok',{key:tokKey});return t;}});}
  function steerFork(ex){if(!idle(ex))return;const buf=buffers.get(ex.berth),h=headOf(lines['lane'+ex.berth]);
    if(h&&h.cargo&&h.dir==='load'&&!h.claimed){const j=jobs.get(h.cargo);if(j?.bulk&&j.berth===ex.berth){h.claimed=true;forkReceiveLeg(ex,h.cargo);return;}}
    if(phaseOf(ex.berth)!=='UNLOAD_BATCH')return;
    for(const b of buf.bays){const top=b.stack.at(-1);if(!top||b.reserved.length||b.claimed)continue;const c=ledger.getCargo(top);if(c.type!=='bulk'||c.owner!=='apron'||!c.inspected||!craneProc.jobOf(top))continue;b.claimed=top;forkPickLeg(ex,b,top);return;}}
  // ── 야적장 ──
  const len=c=>c.lengthFt||(c.size[2]>9?40:20);
  function reserveFront(ex){const c=ledger.getCargo(ex.cargo),job=jobs.get(ex.cargo);
    if(c.type==='bulk'){if(!bulkPad||!pEx||!frontFree('bulk')||bulkPad.free()<1)return null;bulkPad.reserve(c.id);bulkFront.reservedBy=ex;return 'bulk';}
    const others=yard.columns().map(x=>x.id);
    for(const fs of frontState){if(!frontFree(fs.i))continue;const keep=new Set(fs.f.columns);
      if(yard.capacityFor({lengthFt:len(c),visitId:job.visitId,pool:c.pool,columnIds:fs.f.columns})<1)continue;
      try{yard.reserve(job.visitId,[c],{excludeColumns:others.filter(id=>!keep.has(id)),prefer:'east'});}catch{continue;}
      fs.reservedBy=ex;return fs.i;}
    return null;}
  function freeFront(i){frontOf(i).reservedBy=null;}
  function yardUnloadLeg(ex,cargoId,shuttle){const cargo=ledger.getCargo(cargoId),f=fronts[ex.front];
    ex.queue.push({jobId:'yard:'+cargoId,cargoId,size:cargo.size,kind:'yardRs',build:()=>{const t=[],c=unitCursor(ex.unit),slot=yard.get(cargoId),low=RELAY.apronCarryY,bed=bedOf(cargo);
      const high=Math.min(RELAY.yardCarryY,Math.max(low,slot.position[1],yard.passTop(slot.columnId)+cargo.size[1]/2+.6));
      const toStand=()=>{rsHead(t,c,low,2,cargo);rsMove(t,c,f.stand.x,f.stand.z);rsTurn(t,c,f.stand.yaw);};
      toStand();t.push({type:'gate',key:'atFront|'+ex.front+'|'+shuttle.unit.id,label:'셔틀 도착 대기'});rsHead(t,c,low,RELAY.reachShuttle,cargo);rsHead(t,c,bed,RELAY.reachShuttle,cargo);act(t,'handoff',{owner:'yardRs',cargoId,shuttle:shuttle.unit.id});rsHead(t,c,low,RELAY.reachShuttle,cargo);act(t,'shuttleFree',{shuttle:shuttle.unit.id});rsHead(t,c,low,2,cargo);
      rsMove(t,c,slot.approach.x,slot.approach.z);rsTurn(t,c,slot.approach.yaw);rsHead(t,c,high,2,cargo);t.push({type:'cargoTurn',unitId:ex.unit.id,yaw:Math.PI/2,duration:6});act(t,'lockYaw',{yaw:Math.PI/2});
      rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,slot.position[1],slot.approach.reach,cargo);act(t,'handoff',{owner:'yard',cargoId});rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,high,2,cargo);toStand();return t;}});}
  // 선적 꺼내기: 열에서 맨 위 화물을 들어 야적장 앞으로 와서 셔틀을 기다렸다가 싣는다
  function yardLoadLeg(ex,cargoId){const cargo=ledger.getCargo(cargoId),f=fronts[ex.front];
    ex.queue.push({jobId:'yardout:'+cargoId,cargoId,size:cargo.size,kind:'yardRs-out',build:()=>{const t=[],c=unitCursor(ex.unit),slot=yard.get(cargoId),low=RELAY.apronCarryY,bed=bedOf(cargo);
      const high=Math.min(RELAY.yardCarryY,Math.max(low,slot.position[1],yard.passTop(slot.columnId)+cargo.size[1]/2+.6));
      rsHead(t,c,low,2,cargo);rsMove(t,c,slot.approach.x,slot.approach.z);rsTurn(t,c,slot.approach.yaw);rsHead(t,c,high,2,cargo);t.push({type:'gate',key:'yardTop|'+cargoId,label:'위 화물 먼저'});
      rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,slot.position[1],slot.approach.reach,cargo);act(t,'handoff',{owner:'yardRs',cargoId});rsHead(t,c,high,slot.approach.reach,cargo);rsHead(t,c,high,2,cargo);
      t.push({type:'cargoTurn',unitId:ex.unit.id,yaw:Math.PI,duration:6});act(t,'lockYaw',{yaw:Math.PI});rsHead(t,c,low,2,cargo);rsMove(t,c,f.stand.x,f.stand.z);rsTurn(t,c,f.stand.yaw);
      t.push({type:'gate',key:'pickup|'+cargoId,label:'선적 셔틀 대기'});rsHead(t,c,low,RELAY.reachShuttle,cargo);rsHead(t,c,bed,RELAY.reachShuttle,cargo);act(t,'handoff',{owner:'shuttle',cargoId});rsHead(t,c,low,RELAY.reachShuttle,cargo);act(t,'pickupDone',{cargoId});rsHead(t,c,low,2,cargo);return t;}});}
  // 벌크 패드 핸들러: 차로 동쪽 x252.5에서 셔틀(x245)과 주고받고, 패드 칸 서쪽 6m에서 동쪽을 보고 패드(x264)에 놓는다
  function padLeg(ex,cargoId,dir,shuttle=null){const cargo=ledger.getCargo(cargoId),h=ex.home,P=HAUL.pad,reachS=h.x-ROADS3.frontX,bed=bedOf(cargo);
    ex.queue.push({jobId:'pad:'+cargoId,cargoId,size:cargo.size,kind:'pad-'+dir,build:()=>{const t=[],c=unitCursor(ex.unit),slot=bulkPad.get(cargoId,cargo.size);
      const home=()=>{rsHead(t,c,P.carryY,P.carryReach,cargo);rsMove(t,c,h.x,h.z);rsTurn(t,c,h.yaw);};
      const toPad=()=>{rsHead(t,c,P.carryY,P.carryReach,cargo);rsMove(t,c,slot.position[0]-P.reach,slot.position[2]);rsTurn(t,c,Math.PI/2);};
      const padLift=owner=>{rsHead(t,c,P.carryY,P.reach,cargo);rsHead(t,c,slot.position[1],P.reach,cargo);act(t,'handoff',{owner,cargoId});rsHead(t,c,P.carryY,P.reach,cargo);rsHead(t,c,P.carryY,P.carryReach,cargo);};
      if(dir==='unload'){home();t.push({type:'gate',key:'atFront|bulk|'+shuttle.unit.id,label:'셔틀 도착 대기'});rsHead(t,c,P.carryY,reachS,cargo);rsHead(t,c,bed,reachS,cargo);act(t,'handoff',{owner:'yardRs',cargoId,shuttle:shuttle.unit.id});rsHead(t,c,P.carryY,reachS,cargo);act(t,'shuttleFree',{shuttle:shuttle.unit.id});toPad();padLift('yard');home();}
      else{toPad();padLift('yardRs');home();t.push({type:'gate',key:'pickup|'+cargoId,label:'선적 셔틀 대기'});rsHead(t,c,P.carryY,reachS,cargo);rsHead(t,c,bed,reachS,cargo);act(t,'handoff',{owner:'shuttle',cargoId});rsHead(t,c,P.carryY,reachS,cargo);act(t,'pickupDone',{cargoId});rsHead(t,c,P.carryY,P.carryReach,cargo);}
      return t;}});}
  // ── 선적 B′: 크레인 쪽별로 작업 순서대로 미리 가져다 두기 ──
  const sideCache=new WeakMap();
  function sideOf(visitId,cargoId,berth){
    const e=entries.get(visitId);let positions=sideCache.get(e);
    if(!positions){positions=new Map();sideCache.set(e,positions);}
    if(!positions.has(cargoId)){
      const c=ledger.getCargo(cargoId),f=relayFrame(berth),p=e.model.localToWorld(new THREE.Vector3(...c.centre));
      const mid=f.uOf(e.holder.position.x,e.holder.position.z),u=f.uOf(p.x,p.z);
      positions.set(cargoId,{side:u<mid?'low':'high',u});
    }
    return positions.get(cargoId);
  }
  function dispatchLoads(){
    for(const [visitId,e] of entries){const st=ledger.status().find(s=>s.visitId===visitId);if(!st||st.phase!=='LOAD_BATCH'||!isActive(visitId))continue;const berth=e.sc.berth,buf=buffers.get(berth),s=ledger.snapshot().sessions.find(s=>s.visitId===visitId);
      for(const side of ['low','high']){const cap=Math.min(HAUL.lookahead,buf.sideSlots(side).length);
        const active=[...jobs.values()].filter(j=>j.dir==='load'&&j.visitId===visitId&&j.side===side&&ledger.getCargo(j.cargoId).owner!=='ship').length;if(active>=cap)continue;
        // 장부가 시작을 허락한 화물(받칠 화물이 이미 배에 실림, 창내는 해치가 열림) 중 지금 꺼낼 수 있는 것을 작업 순서대로
        // (작업 순서상 앞 화물이 야적장에서 다른 화물 밑에 있거나 그 야적장 앞이 바쁘면 다음 화물을 본다)
        // 미리 가져오기: 받칠 화물이 운송 중이면 위 단도 꺼낸다(배에 올리는 순서는 크레인이 지킴) — 같은 줄 화물이 600초씩 줄줄이 기다리지 않게
        const ready=new Set(ledger.readyJobs(visitId,{prefetch:true}).filter(j=>j.direction==='load').map(j=>j.id));let next=null,c=null,bulk=false,front=null,slot=null;
        for(const j of s.jobs){if(!ready.has(j.id)||sideOf(visitId,j.cargoId,berth).side!==side)continue;const cc=ledger.getCargo(j.cargoId),bk=cc.type==='bulk';let fr;
          if(cc.level!=='hold'&&craneProc.zoneBlocked?.(visitId,cc.zone))continue; // 폰툰 판을 얹은 해치 위 갑판은 판이 치워진 뒤
          if(bk){if(!pEx||!bulkPad?.has(cc.id)||!frontFree('bulk'))continue;fr='bulk';}
          else{if(!yard.has(cc.id))continue;const p=yard.get(cc.id);if(!p.occupied||!p.top)continue;fr=fronts.findIndex(f=>f.columns.includes(p.columnId));if(fr<0)throw Error('Load cargo is not reachable from a yard front');if(!frontFree(fr))continue;}
          const u=sideOf(visitId,cc.id,berth).u,sl=bk?(fEx.has(berth)?buf.bays.find(b=>b.side===side&&!b.stack.length&&!b.reserved.length&&!b.claimed):null):buf.sideSlots(side).filter(x=>!x.stack.length&&!x.reserved.length&&!x.claimed&&!x.bulk).sort((a,b)=>Math.abs(a.u-u)-Math.abs(b.u-u))[0];if(!sl)continue;
          next=j;c=cc;bulk=bk;front=fr;slot=sl;break;}
        if(!next)continue;
        if(!ledger.reserve(next.id,['job:'+next.id],{prefetch:true}))continue;buf.reserve(slot,c.id);
        const pk={cargoId:c.id,jobId:next.id,front,shuttle:null};pickups.push(pk);frontOf(front).reservedBy=pk;
        jobs.set(c.id,{jobId:next.id,visitId,berth,side,dir:'load',slot,front,cargoId:c.id,bulk});
        if(bulk)padLeg(pEx,c.id,'load');else yardLoadLeg(yEx.get(front),c.id);
        onEvent({type:'dispatchLoad',cargoId:c.id,side,berth,front,slot:slot.id,tick:ticks,simTime});}
    }
  }
  // ── 인계 ──
  function onAction(task,ex){
    if(task.name==='releaseTok'){release(task.key,ex.unit.id);return;}
    if(task.name==='lockYaw'){locks.set(ex.unit.id,task.yaw);return;}
    if(task.name==='shuttleFree'){if(task.berth){const h=headOf(lines['lane'+task.berth]);if(h)h.ready=true;}else{const sh=sEx.find(s=>s.unit.id===task.shuttle);freeFront(sh.front);sh.front=null;sh.atFront=null;dispatchEmpty(sh);}return;}
    if(task.name==='shuttleEmptied'){const h=headOf(lines['lane'+task.berth]);h.claimed=false;leaveLine(h);dispatchEmpty(h);return;}
    if(task.name==='pickupDone'){
      const i=pickups.findIndex(p=>p.cargoId===task.cargoId),p=pickups[i];pickups.splice(i,1);freeFront(p.front);
      const sh=p.shuttle,l=lines['lane'+jobs.get(task.cargoId).berth];sh.pickup=null;sh.front=null;sh.atFront=null;sh.dir='load';
      joinLine(sh,l.members.length<l.stops.length&&beforeStaging(sh.pos,{road:l.road,d:l.stops[0].d})?l:lines.staging);
      return;
    }
    if(task.name!=='handoff')throw Error('Unknown haul action '+task.name);
    const cargoId=task.cargoId,c=ledger.getCargo(cargoId),owner=task.owner;let job=jobs.get(cargoId);
    if(!job){const cj=craneProc.jobOf(cargoId);job={jobId:cj.id,visitId:cj.visitId,berth:ex.berth,side:cj.slot.side,dir:'unload',slot:cj.slot,cargoId,bulk:c.type==='bulk'};jobs.set(cargoId,job);}
    const info=ledger.jobInfo(job.jobId),object=inventory.get(cargoId)||inventory.take(cargoId);
    const sh=owner==='shuttle'?(job.dir==='unload'?headOf(lines['lane'+ex.berth]):pickups.find(p=>p.cargoId===cargoId).shuttle):(owner==='yardRs'&&job.dir==='unload')||(owner==='apronRs'&&job.dir==='load')?(task.shuttle?sEx.find(s=>s.unit.id===task.shuttle):headOf(lines['lane'+ex.berth])):null;
    const locationId=owner==='yard'?(c.type==='bulk'?bulkPad.get(cargoId).id:yard.get(cargoId).id):owner==='apron'?job.slot.id+':0':owner==='shuttle'?sh.unit.id:ex.unit.id;
    ledger.handoff(job.jobId,{expectedOwner:c.owner,expectedRevision:c.revision,transferSeq:info.transferSeq+1,owner,locationId});
    const lockFrom=()=>locks.set(ex.unit.id,new THREE.Euler().setFromQuaternion(object.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y);
    if(owner==='apronRs'){if(job.dir==='unload'){craneProc.released(ex.berth,job.slot,cargoId);job.slot.claimed=null;ex.holding=cargoId;}else sh.unit.clear();ex.unit.attach(object,cargoId);lockFrom();}
    else if(owner==='shuttle'){ex.unit.clear();locks.delete(ex.unit.id);sh.unit.attach(object,cargoId);sh.cargo=cargoId;if(job.dir==='unload'){ex.holding=null;sh.ready=false;sh.dir='unload';}else sh.dir='load';}
    else if(owner==='yardRs'){if(job.dir==='unload')sh.unit.clear();else if(c.type==='bulk')bulkPad.pickup(cargoId);else yard.pickup(cargoId);ex.unit.attach(object,cargoId);lockFrom();}
    else if(owner==='yard'){ex.unit.clear();locks.delete(ex.unit.id);if(c.type==='bulk')bulkPad.deposit(cargoId);else yard.deposit(cargoId);const p=c.type==='bulk'?bulkPad.get(cargoId,c.size):yard.get(cargoId);inventory.settle(cargoId,p.position,p.yaw);jobs.delete(cargoId);onEvent({type:'complete',direction:'unload',cargoId,berth:job.berth,tick:ticks,simTime});}
    else if(owner==='apron'){ex.unit.clear();locks.delete(ex.unit.id);const tier=craneProc.placed(ex.berth,job.slot,cargoId,job.jobId,job.visitId);inventory.settle(cargoId,buffers.get(ex.berth).positionFor(job.slot,tier,c),job.slot.yaw);}
    onEvent({type:'handoff',jobId:job.jobId,cargoId,owner,unit:ex.unit.id,tick:ticks,simTime});
  }
  function holdYaw(ex){if(ex.kind==='shuttle')return;const yaw=locks.get(ex.unit.id);if(yaw===undefined||ex.motion.taskType()==='cargoTurn')return;const o=ex.unit.carried&&inventory.get(ex.unit.carried);if(!o)return;
    o.quaternion.copy(ex.unit.anchor.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw));const tool=ex.unit.root.getObjectByName('cargo-tool:'+ex.unit.id);if(tool)tool.rotation.y=yaw-ex.unit.root.rotation.y;}
  const loadedLoops={count:0,cruises:0};let toggle=0;
  function steer(){
    // 선적이 끝난 운송 기록을 지운다. 다음 회차는 같은 화물을 새 양하 작업 ID로 사용한다.
    for(const [id,job] of jobs)if(job.dir==='load'&&ledger.getCargo(id).owner==='ship')jobs.delete(id);
    for(const s of ledger.status())if(s.phase==='CLEAR_TRANSFER'){try{ledger.clearTransfer(s.visitId);onEvent({type:'phase',visitId:s.visitId,phase:'LOAD_BATCH',tick:ticks});}catch{}}
    if(ticks%10===1)dispatchLoads(); // 선적 미리 가져오기는 0.5초마다 판단(장부 복사가 무거움)
    for(const ex of aEx.values())steerApron(ex);
    for(const ex of fEx.values())steerFork(ex);
    for(const b of [72,73]){const l=lines['lane'+b],h=headOf(l);if(!h||!idle(h))continue;
      // 양하 화물을 실은 셔틀: 야적장 앞(벌크는 패드 앞)을 잡으면 곧장
      if(h.cargo&&h.dir==='unload'&&h.ready){const fr=reserveFront(h);if(fr===null)continue;leaveLine(h);const p=route(h.pos,frontOf(fr).pos);if(p.length>=L)loadedLoops.count++;
        const cargo=h.cargo;toFront(h,fr,'to-front',()=>{onEvent({type:'atFront',shuttle:h.unit.id,front:fr,tick:ticks});if(fr==='bulk')padLeg(pEx,cargo,'unload',h);else yardUnloadLeg(yEx.get(fr),cargo,h);});
        onEvent({type:'depart',shuttle:h.unit.id,front:fr,routeM:Math.round(p.length),tick:ticks});continue;}
      // 양하가 끝난(또는 배가 없는) 선석의 빈 셔틀은 차로를 비운다
      if(!h.cargo&&phaseOf(b)!=='UNLOAD_BATCH'){leaveLine(h);dispatchEmpty(h);}
    }
    // 북쪽 도로 대기 줄 맨 앞
    const st=lines.staging,head=headOf(st);
    if(head&&idle(head)){
      if(head.cargo&&head.dir==='load'){const b=jobs.get(head.cargo).berth,l=lines['lane'+b];if(l.members.length<l.stops.length){leaveLine(head);joinLine(head,l);}}
      else if(!head.cargo){const lane=[72,73].filter(b=>need(b)>0).sort((a,b)=>need(b)-need(a))[0],pk=nearestPickup(head);
        const pick=lane&&pk?(toggle++%2?'lane':'pickup'):lane?'lane':pk?'pickup':null;
        if(pick==='lane'){leaveLine(head);joinLine(head,lines['lane'+lane]);onEvent({type:'dispatch',shuttle:head.unit.id,lane,tick:ticks});}
        else if(pick==='pickup'){leaveLine(head);assignPickup(head,pk);}
        else if(st.members.some(m=>m!==head&&m.cargo)){ // 할 일 없는 빈 셔틀이 선적 셔틀을 막음 → 한 바퀴(빈 차만)
          leaveLine(head);loadedLoops.cruises++;const back={road:'ring',d:(st.stops[0].d-30+L)%L};shuttleLeg(head,back,'cruise',()=>joinLine(head,lines.staging));}}
    }
    advanceLines();
  }
  function update(dt=.05){ticks++;simTime+=dt*pace;steer();
    for(const ex of executors){if(!ex.motion.busy()&&ex.queue.length){ex.leg=ex.queue.shift();ex.leg.tasks=ex.leg.build();ex.motion.begin(ex.leg.jobId+':'+ticks,ex.leg.tasks);}ex.motion.step(dt);holdYaw(ex);
      const r=ex.motion.status(),k=!ex.motion.busy()?'idle':r?r:(ex.leg?.kind||'work');ex.time[k]=(ex.time[k]||0)+dt*pace;}}
  const timeOf=kind=>executors.filter(e=>e.kind===kind).map(e=>({id:e.unit.id,...Object.fromEntries(Object.entries(e.time).map(([k,v])=>[k,Math.round(v)]))}));
  // 선석에 새 배가 들어와 싣는 자리(headU)가 바뀌면 작업 차로 정차 자리를 다시 잡는다(차로가 비었을 때만)
  // 작업 차로의 빈 셔틀을 대기 줄로 보낸다(선석에 다른 배가 들어와 싣는 자리가 바뀔 때). 차로가 비면 true
  function clearLane(berth){const l=lines['lane'+berth];for(const m of [...l.members])if(!m.cargo&&idle(m)&&m.atStop!==null){leaveLine(m);joinLine(m,lines.staging);}return l.members.length===0;}
  function setLane(berth){const l=lines['lane'+berth];if(l.members.length)return false;l.stops=roads.stopsFor(berth,buffers.get(berth).headU).map(s=>({x:s.x,z:s.z,d:near(roadPath(l.road),s.x,s.z)}));return true;}
  // 저장에서 다시 열 때: 적치 줄에 놓인 선적 화물의 운송 기록(미리 가져온 수 세기)을 되살린다
  function restore(){const all=ledger.snapshot().sessions;for(const [berth,buf] of buffers)for(const slot of buf.allSlots())for(const id of slot.stack){const s=all.find(s=>s.cargo.some(c=>c.id===id)),j=s?.jobs.find(j=>j.cargoId===id&&j.phase==='CARRIED'&&j.direction==='load');if(j)jobs.set(id,{jobId:j.id,visitId:s.visitId,berth,side:slot.side,dir:'load',slot,cargoId:id,bulk:ledger.getCargo(id).type==='bulk'});}}
  const busyBerth=berth=>lines['lane'+berth].members.some(m=>m.cargo)||apronOf(berth).some(e=>e.holding||!idle(e))||[...jobs.values()].some(j=>j.berth===berth&&ledger.getCargo(j.cargoId).owner!=='ship'&&ledger.getCargo(j.cargoId).owner!=='yard');
  return {update,setLane,clearLane,restore,busyBerth,lines,fronts,frontState,bulkFront,pickups,executors,jobs,timeOf,tokenOf:k=>tokens.get(k)||null,loadedLoops,ticks:()=>ticks,simTime:()=>simTime,
    status:()=>({apron:Object.fromEntries([...aEx].map(([k,ex])=>[k,{holding:ex.holding,busy:ex.motion.busy(),reason:ex.motion.status()}])),lines:Object.fromEntries(Object.entries(lines).map(([k,l])=>[k,l.members.map(m=>m.unit.id+(m.cargo?(m.dir==='load'?'^':'*'):'')+'@'+m.atStop)])),
      fronts:frontState.map(f=>f.reservedBy?(f.reservedBy.unit?.id||'pk:'+f.reservedBy.cargoId?.slice(-12)):null),bulk:bulkFront.reservedBy?(bulkFront.reservedBy.unit?.id||'pk'):null,pickups:pickups.map(p=>p.cargoId.slice(-14)+'@'+p.front+(p.shuttle?'>'+p.shuttle.unit.id:'')),
      shuttles:sEx.map(s=>({id:s.unit.id,line:s.line?.name||null,cargo:s.cargo?s.dir:null,front:s.front,busy:s.motion.busy(),reason:s.motion.status()})),tokens:Object.fromEntries([...tokens].map(([k,t])=>[k,[t.holder,...t.queue]]))})};
}
