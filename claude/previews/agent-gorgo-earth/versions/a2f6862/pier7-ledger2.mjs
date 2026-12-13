// N3 작업 장부 v2 (스키마 2). 장비·화면 없이 논리만 다룬다. 장비 연결은 N4, 해치 크레인 작업은 N5가 이 장부의 약속을 따른다.
// 화물의 소유 위치는 항상 하나이고, 인계는 소유자·개정번호를 확인한 순서대로 한 번씩만 일어난다.
//  양하 인계 순서: ship → crane → apron → apronRs → shuttle → yardRs → yard
//  선적 인계 순서: 위의 반대
//  관문: ① 창내 화물은 그 해치가 열려야 움직인다 ② 해치는 그 위 갑판·벌크 화물이 본선에서 모두 떠나야 열린다(해치별)
//        ③ 양하가 모두 야드에 닿기 전에 선적하지 않는다 ④ 창내 화물이 있는 해치의 갑판 선적은 해치가 닫힌 뒤
//        ⑤ 안벽 내려놓는 자리에서 검수가 끝나야 다음 장비가 집는다 ⑥ 회차 완료는 모든 해치가 닫힌 뒤
import {SHIP_SPACE} from './data/pier7-ship-space.js';
export const LEDGER_VERSION=2;
export const OWNERS=['ship','crane','apron','apronRs','shuttle','yardRs','yard'];
export const CHAINS={unload:[...OWNERS],load:[...OWNERS].reverse()};
export const HATCH_IDS=SHIP_SPACE.hatchZones.map(z=>z.id);
export const HATCH_STATES=['closed','opening','open','closing'];
export const COVER_TYPES=['pontoon','hydraulic'];
export const DAMAGE_KINDS=['dent','hole','door','marking'];
export const TRANSIT=['crane','apron','apronRs','shuttle','yardRs'];
const LAST=OWNERS.length-1;
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(ok,message)=>{if(!ok)throw Error(message);};
const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
const mix=n=>{n=Math.imul(n^n>>>16,2246822507);n=Math.imul(n^n>>>13,3266489909);return (n^n>>>16)>>>0;};
// 입항마다 폰툰/유압식을 50% 무작위로 정한다. 같은 방문·입항 번호면 항상 같다.
export const pickCoverType=(visitId,arrivalIndex=0)=>mix(hash(visitId+':cover:'+arrivalIndex))%2?'hydraulic':'pontoon';
export const pontoonPanelIds=hatchId=>Array.from({length:hatchId==='H01'?2:3},(_,i)=>`P-${hatchId}-${i+1}`);
// ISO 6346 확인숫자. 시뮬레이션 번호이며 실제 등록 코드와의 중복을 확인하지 않았다.
const LETTER=(()=>{const map={};let v=10;for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){if(v%11===0)v++;map[c]=v++;}return map;})(); // 11의 배수는 건너뛴다
export function isoCheckDigit(code){let sum=0;for(let i=0;i<10;i++){const ch=code[i],value=/\d/.test(ch)?Number(ch):LETTER[ch];sum+=value*2**i;}return (sum%11)%10;}
const containerNumber=(owner,serial)=>{const body=owner+String(serial).padStart(6,'0');return body+isoCheckDigit(body);};
const OWNER_CODE={PANDA:['GPAU','GPBU'],KYOWA:['GKAU','GKBU'],MATSON:['GMAU','GMBU']};
const ZONE_OF_BULK='H07';
const finite=n=>Number.isFinite(n)&&Math.abs(n)<100000;

export function validateLedger(state){
  check(state?.schemaVersion===LEDGER_VERSION,'Unsupported operations schema');
  check(Number.isSafeInteger(state.simTick)&&state.simTick>=0,'Invalid simulation clock');
  check(Array.isArray(state.sessions)&&state.sessions.length<=16,'Invalid sessions');
  check(Number.isSafeInteger(state.serialCounter)&&state.serialCounter>=0,'Invalid serial counter');
  check(Array.isArray(state.tally?.log)&&state.tally.log.length<=300,'Invalid tally log');
  const ids=new Set(),numbers=new Set(),visits=new Set(),globalJobs=new Set();
  for(const s of state.sessions){
    check(typeof s.visitId==='string'&&s.visitId.length<240&&!visits.has(s.visitId),'Invalid or duplicate visit');visits.add(s.visitId);
    check(['PANDA','KYOWA'].includes(s.fleet)&&Number.isSafeInteger(s.cycleIndex)&&s.cycleIndex>=0&&Number.isSafeInteger(s.arrivalIndex)&&s.arrivalIndex>=0,'Invalid fleet/cycle');
    check(['UNLOAD_BATCH','CLEAR_TRANSFER','LOAD_BATCH','CYCLE_COMPLETE','RETIRED'].includes(s.phase),'Invalid batch phase');
    check(COVER_TYPES.includes(s.coverType),'Invalid cover type');
    check(Array.isArray(s.hatches)&&s.hatches.length===HATCH_IDS.length&&s.hatches.every((h,i)=>h.id===HATCH_IDS[i]),'Invalid hatch list');
    for(const h of s.hatches){
      check(HATCH_STATES.includes(h.state)&&Number.isSafeInteger(h.revision)&&h.revision>=0,'Invalid hatch state');
      if(s.coverType==='pontoon'){
        const expected=pontoonPanelIds(h.id);check(Array.isArray(h.panels)&&h.panels.map(p=>p.id).join()===expected.join(),'Invalid pontoon panels');
        for(const p of h.panels)check(['ship','crane','quay'].includes(p.owner)&&Number.isSafeInteger(p.revision)&&p.revision>=0,'Invalid panel owner');
        if(h.state==='closed')check(h.panels.every(p=>p.owner==='ship'),'Closed hatch has a displaced panel');
        if(h.state==='open')check(h.panels.every(p=>p.owner==='quay'),'Open hatch has a panel on the ship');
      }else check(Array.isArray(h.panels)&&h.panels.length===0,'Hydraulic hatch cannot own panels');
    }
    check(Array.isArray(s.cargo)&&s.cargo.length<=2000&&Array.isArray(s.jobs)&&s.jobs.length<=2000,'Inventory limit');
    const local=new Map();
    for(const c of s.cargo){
      check(typeof c.id==='string'&&c.id.length<300&&!ids.has(c.id),'Duplicate cargo ID');ids.add(c.id);local.set(c.id,c);
      check(OWNERS.includes(c.owner)&&typeof c.locationId==='string','Invalid cargo owner/location');
      check(Number.isSafeInteger(c.revision)&&c.revision>=0&&Array.isArray(c.size)&&c.size.length===3&&c.size.every(n=>Number.isFinite(n)&&n>0&&n<30),'Invalid cargo size/revision');
      check(c.type==='bulk'||[20,40].includes(c.lengthFt),'Invalid cargo type');
      check(['deck','hold','bulk'].includes(c.level)&&(c.type==='bulk')===(c.level==='bulk')&&HATCH_IDS.includes(c.zone),'Invalid cargo level/zone');
      check(c.type==='bulk'||(typeof c.number==='string'&&/^[A-Z]{4}\d{7}$/.test(c.number)&&!numbers.has(c.number)&&isoCheckDigit(c.number.slice(0,10))===Number(c.number[10])),'Invalid container number');if(c.number)numbers.add(c.number);
      check(c.damage===null||DAMAGE_KINDS.includes(c.damage),'Invalid damage mark');check(typeof c.inspected==='boolean','Invalid inspection flag');
      check(s.fleet!=='PANDA'||(c.type==='container'&&c.lengthFt===40&&c.brand==='PANDA EXPRESS LINE'&&/^#[0-9a-f]{6}$/i.test(c.color)),'Wrong PANDA cargo');
      check(s.fleet!=='KYOWA'||c.type==='bulk'||['KYOWA','MATSON'].includes(c.brand),'Wrong KYOWA cargo');
      check(c.level!=='hold'||c.type==='container','Bulk cannot be stowed in a hold');
    }
    const jobs=new Set();
    for(const j of s.jobs){
      check(typeof j.id==='string'&&!globalJobs.has(j.id)&&!jobs.has(j.id)&&local.has(j.cargoId),'Invalid job cargo reference');jobs.add(j.id);globalJobs.add(j.id);
      const owned=local.get(j.cargoId);check(CHAINS[j.direction]&&Number.isInteger(j.transferSeq)&&j.transferSeq>=0&&j.transferSeq<=LAST,'Invalid handoff sequence');
      check(['QUEUED','RESERVED','CARRIED','COMPLETE'].includes(j.phase),'Invalid job phase');
      check(owned.owner===CHAINS[j.direction][j.transferSeq]&&(j.phase==='COMPLETE'?j.transferSeq===LAST:j.phase==='QUEUED'||j.phase==='RESERVED'?j.transferSeq===0:j.transferSeq>0&&j.transferSeq<LAST),'Job/cargo owner mismatch');
    }
    const shipSlots=new Set();
    for(const c of s.cargo){
      check(Array.isArray(c.centre)&&c.centre.length===3&&c.centre.every(Number.isFinite),'Invalid cargo centre');
      if(c.owner==='ship'){check(!shipSlots.has(c.shipSlotId),'Duplicate occupied ship slot');shipSlots.add(c.shipSlotId);}
      if(c.supportedBy){const p=local.get(c.supportedBy);check(p&&p.level===c.level&&p.centre[1]<c.centre[1]&&p.lengthFt===c.lengthFt,'Invalid support topology');}
      if(s.fleet==='PANDA'){const n=parseInt(c.color.slice(1),16);check((n&255)>((n>>8)&255)&&(n&255)>(n>>16),'PANDA must remain blue');}
    }
    check(!s.jobs.some(j=>j.direction==='load'&&j.transferSeq>0)||s.jobs.filter(j=>j.direction==='unload').every(j=>j.phase==='COMPLETE'),'Loading before unload batch delivery');
    const inbound=new Set(s.jobs.filter(j=>j.direction==='unload').map(j=>j.cargoId));check(s.jobs.filter(j=>j.direction==='load').every(j=>!inbound.has(j.cargoId)),'Same-cycle inbound/outbound intersection');
    // 해치가 닫혀 있지 않으면 그 위 갑판·벌크 화물은 본선에 없다(해치별 관문)
    for(const h of s.hatches)if(h.state!=='closed')check(!s.cargo.some(c=>c.owner==='ship'&&c.zone===h.id&&c.level!=='hold'),'Hatch is not closed while deck cargo remains above it');
    check(s.phase!=='CYCLE_COMPLETE'||s.hatches.every(h=>h.state==='closed'),'Cycle complete with an open hatch');
  }
  check(Array.isArray(state.reservations)&&state.reservations.length<=4000,'Invalid reservations');
  const resources=new Set();
  for(const r of state.reservations){check(typeof r.resourceId==='string'&&!resources.has(r.resourceId),'Duplicate resource reservation');resources.add(r.resourceId);check(state.sessions.some(s=>s.jobs.some(j=>j.id===r.jobId&&j.phase!=='COMPLETE')),'Orphan reservation');}
  for(const s of state.sessions)for(const j of s.jobs)if(['RESERVED','CARRIED'].includes(j.phase))check(state.reservations.some(r=>r.jobId===j.id),'Active job lacks a resource bundle');
  for(const e of state.tally.log)check(typeof e.cargoId==='string'&&typeof e.number==='string'&&Number.isSafeInteger(e.tick),'Invalid tally entry');
  return state;
}

export function createLedger({saved=null}={}){
  const state=saved?copy(validateLedger(saved)):{schemaVersion:LEDGER_VERSION,simTick:0,sessions:[],reservations:[],roundRobin:0,serialCounter:0,tally:{log:[],totals:{inspected:0,damaged:0}}};
  const session=id=>{const s=state.sessions.find(s=>s.visitId===id);check(s,'Unknown visit');return s;};
  const jobMaps=new WeakMap();
  const job=id=>{for(const s of state.sessions){let m=jobMaps.get(s.jobs);if(!m){m=new Map(s.jobs.map(j=>[j.id,j]));jobMaps.set(s.jobs,m);}const j=m.get(id);if(j)return {s,j,c:staticOf(s).byId.get(j.cargoId)};}throw Error('Unknown job');};
  const hatchOf=(s,id)=>{const h=s.hatches.find(h=>h.id===id);check(h,'Unknown hatch');return h;};
  // 조회 캐시(저장되지 않음): 화물 목록은 방문 중 변하지 않고, 완료 집합은 작업이 끝나거나 새 회차가 준비될 때만 바뀐다.
  const statics=new WeakMap(),dynamics=new WeakMap();
  const staticOf=s=>{let c=statics.get(s);if(!c){c={byId:new Map(s.cargo.map(x=>[x.id,x])),holdZones:new Set(s.cargo.filter(x=>x.level==='hold').map(x=>x.zone))};statics.set(s,c);}return c;};
  const dirty=s=>dynamics.delete(s);
  // covered: 아직 본선 위에 있는(크레인이 들지 않은) 양하 화물이 받치고 있는 아래 화물. 위 화물이 들리면 아래 화물이 다음 작업으로 허용된다(N4-3 동시 작업).
  const dynamicOf=s=>{let d=dynamics.get(s);if(!d){const by=staticOf(s).byId;d={covered:new Set(s.jobs.filter(j=>j.direction==='unload'&&j.phase!=='COMPLETE'&&by.get(j.cargoId).owner==='ship').map(j=>by.get(j.cargoId).supportedBy)),done:new Set(s.jobs.filter(j=>j.phase==='COMPLETE').map(j=>j.cargoId)),
    holdLoadZones:new Set(s.jobs.filter(j=>j.direction==='load'&&j.phase!=='COMPLETE'&&by.get(j.cargoId).level==='hold').map(j=>by.get(j.cargoId).zone)),holdUnloadZones:new Set(s.jobs.filter(j=>j.direction==='unload'&&j.phase!=='COMPLETE'&&by.get(j.cargoId).level==='hold').map(j=>by.get(j.cargoId).zone))};dynamics.set(s,d);}return d;};
  const zoneHasHold=(s,zone)=>staticOf(s).holdZones.has(zone);
  const deckOnShip=(s,zone)=>s.cargo.some(c=>c.owner==='ship'&&c.zone===zone&&c.level!=='hold');
  const holdLoadPending=(s,zone)=>dynamicOf(s).holdLoadZones.has(zone);
  const holdUnloadPending=(s,zone)=>dynamicOf(s).holdUnloadZones.has(zone);
  const holdInFlight=(s,zone)=>{const by=staticOf(s).byId;return s.cargo.some(c=>c.zone===zone&&c.level==='hold'&&TRANSIT.includes(c.owner))||s.jobs.some(j=>['RESERVED','CARRIED'].includes(j.phase)&&by.get(j.cargoId).zone===zone&&by.get(j.cargoId).level==='hold');};

  function prepare(s){
    const unloading=s.cargo.filter(c=>c.owner==='ship'),yard=s.cargo.filter(c=>c.owner==='yard');
    check(unloading.length&&yard.length===unloading.length,'Closed cargo pool is not settled');check(s.hatches.every(h=>h.state==='closed'),'Hatches must be closed before a cycle starts');
    const random=()=>{s.prngState=(Math.imul(s.prngState,1664525)+1013904223)>>>0;return s.prngState/4294967296;};
    s.prngState=hash(s.visitId+':'+s.cycleIndex+':operations-v2');
    for(const c of s.cargo){c.inspected=false;c.damage=c.type==='container'&&hash(c.id+':'+s.cycleIndex+':damage')%1000<30?DAMAGE_KINDS[hash(c.id+':kind:'+s.cycleIndex)%DAMAGE_KINDS.length]:null;}
    function order(items,reverse){
      const byId=new Map(items.map(c=>[c.id,c])),edges=new Map(items.map(c=>[c.id,[]])),degree=new Map(items.map(c=>[c.id,0]));
      for(const c of items)if(byId.has(c.supportedBy)){const from=reverse?c.id:c.supportedBy,to=reverse?c.supportedBy:c.id;edges.get(from).push(to);degree.set(to,degree.get(to)+1);}
      const ready=items.filter(c=>degree.get(c.id)===0),ordered=[];
      while(ready.length){const index=Math.floor(random()*ready.length),next=ready.splice(index,1)[0];ordered.push(next);for(const id of edges.get(next.id)){degree.set(id,degree.get(id)-1);if(!degree.get(id))ready.push(byId.get(id));}}
      check(ordered.length===items.length,'Cyclic cargo supports');return ordered;
    }
    s.jobs=[];
    for(const [direction,items]of [['unload',order(unloading,true)],['load',order(yard,false)]])for(const c of items)
      s.jobs.push({visitId:s.visitId,id:s.visitId+':'+s.cycleIndex+':'+direction+':'+c.id,cargoId:c.id,direction,phase:'QUEUED',transferSeq:0,sourceSlot:c.slotId,destinationSlot:direction==='unload'?'yard:'+c.id:c.shipSlotId});
    s.phase='UNLOAD_BATCH';dirty(s);
    s.fingerprint=s.jobs.map(j=>{const c=s.cargo.find(c=>c.id===j.cargoId);return [j.direction,c.shipSlotId,c.level,c.brand,c.color,c.lengthFt,c.type].join('/');}).join('|');
    check(s.fingerprint!==s.previousFingerprint,'Repeated physical cycle fingerprint');
  }
  // coverType: 장면 배 모델의 덮개 방식과 맞추려고 지정할 수 있다(없으면 방문ID+입항 번호로 50% 무작위)
  function addVisit({visitId,mmsi,fleet,manifest,holdManifest=null,arrivalIndex=0,coverType:coverOverride=null}){
    if(state.sessions.some(s=>s.visitId===visitId))return session(visitId);
    check(['PANDA','KYOWA'].includes(fleet),'Unsupported fleet');check(state.sessions.length<16,'Visit inventory limit');
    const items=[...manifest.cargo.map(i=>({...i,level:'deck'})),...(holdManifest?.cargo||[]).map(i=>({...i,level:'hold'})),...manifest.bulk.map(i=>({...i,level:'bulk',zone:ZONE_OF_BULK}))];
    const base=state.serialCounter;state.serialCounter+=10000;
    const cargo=[];let index=0;
    for(const item of items){
      for(const pool of ['A','B']){
        const bulk=item.level==='bulk',id=visitId+':'+pool+':'+item.id,size=bulk?item.min.map((n,k)=>item.max[k]-n):item.size;
        const brand=pool==='B'&&fleet==='KYOWA'&&!bulk?(item.brand==='KYOWA'?'MATSON':'KYOWA'):item.brand||null;
        const color=pool==='B'&&!bulk?(fleet==='PANDA'?(item.color==='#19487f'?'#306fb1':'#19487f'):item.brand==='KYOWA'?'#345d91':'#b76143'):item.color||null;
        const ownerCode=bulk?null:(OWNER_CODE[fleet==='PANDA'?'PANDA':brand==='MATSON'?'MATSON':'KYOWA'])[pool==='A'?0:1];
        cargo.push({id,pool,sourceId:item.id,shipSlotId:item.id,slotId:pool==='A'?item.id:'yard:'+id,owner:pool==='A'?'ship':'yard',locationId:pool==='A'?mmsi:'yard:'+id,revision:0,
          type:bulk?'bulk':'container',bulkKind:bulk?item.type:null,lengthFt:item.lengthFt||null,brand,color,size:[...size],
          centre:bulk?item.min.map((n,k)=>(n+item.max[k])/2):[...item.centre],supportedBy:item.supportedBy?visitId+':'+pool+':'+item.supportedBy:null,
          level:item.level,zone:item.zone||item.id.match(/H0[1-8]/)?.[0]||ZONE_OF_BULK,number:bulk?null:containerNumber(ownerCode,(base+index*7+(pool==='B'?3:0))%1000000),damage:null,inspected:false});
      }
      if(item.level!=='bulk')index++;
    }
    check(coverOverride===null||COVER_TYPES.includes(coverOverride),'Invalid cover type');const coverType=coverOverride??pickCoverType(visitId,arrivalIndex);
    const hatches=HATCH_IDS.map(id=>({id,state:'closed',revision:0,panels:coverType==='pontoon'?pontoonPanelIds(id).map(p=>({id:p,owner:'ship',revision:0})):[]}));
    const s={visitId,mmsi,fleet,cycleIndex:0,arrivalIndex,coverType,phase:'UNLOAD_BATCH',prngState:0,previousFingerprint:null,fingerprint:null,hatches,cargo,jobs:[],history:[],tally:{inspected:0,damaged:0}};
    state.sessions.push(s);prepare(s);validateLedger({...state});return s;
  }
  // 해치 관문 판단
  function openAllowed(s,hatchId){
    const h=hatchOf(s,hatchId);if(h.state!=='closed')return {ok:false,reason:'already-'+h.state};
    if(!zoneHasHold(s,hatchId))return {ok:false,reason:'no-hold-cargo'};
    if(s.phase==='UNLOAD_BATCH'){if(deckOnShip(s,hatchId))return {ok:false,reason:'deck-cargo-remains'};if(!holdUnloadPending(s,hatchId))return {ok:false,reason:'no-hold-work'};return {ok:true};}
    if(s.phase==='LOAD_BATCH'){if(!holdLoadPending(s,hatchId))return {ok:false,reason:'no-hold-work'};return {ok:true};}
    return {ok:false,reason:'phase-'+s.phase};
  }
  function closeAllowed(s,hatchId){
    const h=hatchOf(s,hatchId);if(h.state!=='open')return {ok:false,reason:'not-open'};
    if(holdInFlight(s,hatchId))return {ok:false,reason:'hold-cargo-in-transit'};
    if(s.phase==='LOAD_BATCH'&&holdLoadPending(s,hatchId))return {ok:false,reason:'hold-load-pending'};
    return {ok:true};
  }
  function evaluatePhase(s){
    if(s.phase==='UNLOAD_BATCH'&&s.jobs.filter(j=>j.direction==='unload').every(j=>j.phase==='COMPLETE'))s.phase='CLEAR_TRANSFER';
    if(s.phase==='LOAD_BATCH'&&s.jobs.every(j=>j.phase==='COMPLETE')&&s.hatches.every(h=>h.state==='closed'))s.phase='CYCLE_COMPLETE';
  }
  // prefetch(선적 미리 가져오기 전용): 받칠 화물의 선적 작업이 이미 시작됐으면(예약·운송 중) 위 단 화물도 꺼내기를 허락한다.
  // 배에 올리는 순서는 크레인이 따로 지킨다(받칠 화물이 배에 있어야 집음, pier7-quay). 해치·창내 조건은 그대로.
  function readyJobs(s,{prefetch=false}={}){
    if(['CYCLE_COMPLETE','RETIRED','CLEAR_TRANSFER'].includes(s.phase))return [];
    const direction=s.phase==='LOAD_BATCH'?'load':'unload',{byId,holdZones}=staticOf(s),{covered,done,holdLoadZones}=dynamicOf(s),openHatch=new Map(s.hatches.map(h=>[h.id,h.state]));
    return s.jobs.filter(j=>{
      if(j.direction!==direction||j.phase!=='QUEUED')return false;const c=byId.get(j.cargoId);
      if(c.level==='hold'&&openHatch.get(c.zone)!=='open')return false;
      if(direction==='unload')return !covered.has(j.cargoId);
      if(c.level!=='hold'&&holdZones.has(c.zone)&&(openHatch.get(c.zone)!=='closed'||holdLoadZones.has(c.zone)))return false;
      return !c.supportedBy||done.has(c.supportedBy)||(prefetch&&started(s).has(c.supportedBy));
    });
  }
  function next(allowed=()=>true,eligible=()=>true){
    for(let n=0;n<state.sessions.length;n++){const index=(state.roundRobin+n)%state.sessions.length,s=state.sessions[index];if(!allowed(s))continue;
      const j=readyJobs(s).find(j=>eligible(j,s.cargo.find(c=>c.id===j.cargoId)));if(j){state.roundRobin=(index+1)%state.sessions.length;return copy(j);}}
    return null;
  }
  const started=s=>new Set(s.jobs.filter(j=>j.direction==='load'&&j.phase!=='QUEUED').map(j=>j.cargoId));
  function reserve(id,resourceIds,{prefetch=false}={}){
    const {s,j}=job(id);check(readyJobs(s,{prefetch}).includes(j),'Job is not ready');check(Array.isArray(resourceIds)&&resourceIds.length&&new Set(resourceIds).size===resourceIds.length,'Invalid reservation bundle');
    if(resourceIds.some(r=>state.reservations.some(x=>x.resourceId===r)))return false;
    for(const resourceId of resourceIds)state.reservations.push({resourceId,jobId:id});j.phase='RESERVED';return true;
  }
  function handoff(id,{expectedOwner,expectedRevision,transferSeq,owner,locationId}){
    const {s,j,c}=job(id),chain=CHAINS[j.direction];
    if(transferSeq===j.transferSeq&&c.owner===owner&&c.locationId===locationId)return false;
    check(['RESERVED','CARRIED'].includes(j.phase)&&transferSeq===j.transferSeq+1&&transferSeq<=LAST,'Out of order handoff');
    check(c.owner===expectedOwner&&c.revision===expectedRevision&&chain[transferSeq-1]===expectedOwner&&chain[transferSeq]===owner,'Cargo owner/revision conflict');
    check(typeof locationId==='string'&&locationId.length>0,'Missing destination');
    check(expectedOwner!=='apron'||c.inspected,'Cargo has not been inspected at the apron');
    if(c.level==='hold'&&j.direction==='load'&&owner==='ship')check(hatchOf(s,c.zone).state==='open','Hold hatch is not open');
    if(c.level!=='hold'&&j.direction==='load'&&owner==='ship'&&zoneHasHold(s,c.zone))check(hatchOf(s,c.zone).state==='closed'&&!holdLoadPending(s,c.zone),'Deck cargo needs a closed hatch and a loaded hold');
    c.owner=owner;c.locationId=locationId;c.revision++;j.transferSeq=transferSeq;j.phase=transferSeq===LAST?'COMPLETE':'CARRIED';
    if(expectedOwner==='ship')dirty(s);
    if(j.phase==='COMPLETE'){
      c.slotId=j.destinationSlot;state.reservations=state.reservations.filter(r=>r.jobId!==id);dirty(s);
      s.history.push({jobId:id,cargoId:c.id,direction:j.direction,tick:state.simTick});if(s.history.length>200)s.history.shift();evaluatePhase(s);
    }
    return true;
  }
  function inspect(visitId,cargoId,{by='checker'}={}){
    const s=session(visitId),c=s.cargo.find(c=>c.id===cargoId);check(c&&c.type==='container','Only containers are inspected');check(c.owner==='apron','Cargo is not at an apron landing slot');
    if(c.inspected)return {number:c.number,damage:c.damage,repeated:true};
    c.inspected=true;s.tally.inspected++;state.tally.totals.inspected++;if(c.damage){s.tally.damaged++;state.tally.totals.damaged++;}
    state.tally.log.push({tick:state.simTick,visitId,cargoId,number:c.number,result:c.damage||'OK',by});if(state.tally.log.length>300)state.tally.log.shift();
    return {number:c.number,damage:c.damage,repeated:false};
  }
  // 벌크는 검수 번호가 없다: 안벽 내려놓는 자리에서 확인만 한다
  function inspectBulk(visitId,cargoId){const s=session(visitId),c=s.cargo.find(c=>c.id===cargoId);check(c?.type==='bulk'&&c.owner==='apron','Bulk lot is not at an apron landing slot');c.inspected=true;}
  function clearTransfer(visitId){
    const s=session(visitId);check(s.phase==='CLEAR_TRANSFER'&&s.jobs.filter(j=>j.direction==='unload').every(j=>j.phase==='COMPLETE')&&!s.cargo.some(c=>TRANSIT.includes(c.owner)),'Unload batch is not settled');s.phase='LOAD_BATCH';evaluatePhase(s);
  }
  function nextCycle(visitId){
    const s=session(visitId);check(s.phase==='CYCLE_COMPLETE'&&!state.reservations.some(r=>s.jobs.some(j=>j.id===r.jobId)),'Cycle is not complete');
    s.previousFingerprint=s.fingerprint;s.cycleIndex++;prepare(s);
  }
  // 입항 번호가 바뀌면(떠났다 새로 입항) 덮개 방식을 다시 정한다. 해치는 모두 닫혀 있어야 한다.
  function newArrival(visitId){
    const s=session(visitId);check(s.phase==='RETIRED'&&s.hatches.every(h=>h.state==='closed'),'Arrival needs a retired visit with closed hatches');
    s.arrivalIndex++;s.coverType=pickCoverType(s.visitId,s.arrivalIndex);
    s.hatches=s.hatches.map(h=>({id:h.id,state:'closed',revision:h.revision+1,panels:s.coverType==='pontoon'?pontoonPanelIds(h.id).map(p=>({id:p,owner:'ship',revision:0})):[]}));
  }
  function recoveryHandoff(id,{expectedOwner,expectedRevision,owner,locationId}){
    const {j,c}=job(id),chain=CHAINS.load;
    check(j.direction==='load'&&j.phase==='CARRIED'&&j.transferSeq>0&&j.transferSeq<LAST,'Cannot return this cargo');
    check(c.owner===expectedOwner&&c.revision===expectedRevision&&chain[j.transferSeq-1]===owner,'Recovery owner conflict');
    c.owner=owner;c.locationId=locationId;c.revision++;j.transferSeq--;j.phase=j.transferSeq?'CARRIED':'QUEUED';c.inspected=false;
    if(!j.transferSeq){c.slotId=j.sourceSlot;j.attempt=(j.attempt||0)+1;state.reservations=state.reservations.filter(r=>r.jobId!==id);}
  }
  function cancel(id){const {j,c}=job(id);check(j.transferSeq===0&&c.owner===CHAINS[j.direction][0],'Cannot cancel attached cargo');j.phase='QUEUED';state.reservations=state.reservations.filter(r=>r.jobId!==id);}
  function retire(visitId){
    const s=session(visitId);check(!s.cargo.some(c=>TRANSIT.includes(c.owner))&&!state.reservations.some(r=>s.jobs.some(j=>j.id===r.jobId)),'Visit is not safely settled');
    check(s.hatches.every(h=>h.state==='closed'),'Hatches must be closed before the vessel leaves');if(s.phase!=='RETIRED'){s.retiredFrom=s.phase;s.phase='RETIRED';}
  }
  // 떠나서 은퇴한 배의 기록을 지운다(방문 수 한도 16을 비우기 위해). 안전하게 쉬는 상태(은퇴, 예약·이동 중 화물 없음)여야 한다.
  function removeVisit(visitId){const s=session(visitId);check(s.phase==='RETIRED','Only a retired visit can be removed');check(!s.cargo.some(c=>TRANSIT.includes(c.owner))&&!state.reservations.some(r=>s.jobs.some(j=>j.id===r.jobId)),'Visit still has cargo in transit');
    state.sessions=state.sessions.filter(x=>x!==s);if(state.roundRobin>=state.sessions.length)state.roundRobin=0;dynamics.delete(s);statics.delete(s);return s.cargo.map(c=>c.id);}
  function resume(visitId){const s=session(visitId);if(s.phase==='RETIRED'){check(['UNLOAD_BATCH','CLEAR_TRANSFER','LOAD_BATCH','CYCLE_COMPLETE'].includes(s.retiredFrom),'Missing resume phase');s.phase=s.retiredFrom;delete s.retiredFrom;}}
  // 해치 개폐: begin → (폰툰은 판 인계) → finish
  // 해치 상태 확인(장비 쪽이 열기·닫기를 시작해도 되는지, 그 해치의 남은 일)
  function hatchCheck(visitId,hatchId,action){const s=session(visitId);return action==='open'?openAllowed(s,hatchId):closeAllowed(s,hatchId);}
  function hatchWork(visitId,hatchId){const s=session(visitId);return {state:hatchOf(s,hatchId).state,coverType:s.coverType,hasHold:zoneHasHold(s,hatchId),deckOnShip:deckOnShip(s,hatchId),holdUnloadPending:holdUnloadPending(s,hatchId),holdLoadPending:holdLoadPending(s,hatchId),inFlight:holdInFlight(s,hatchId)};}
  function hatchBegin(visitId,hatchId,action){
    const s=session(visitId),h=hatchOf(s,hatchId);
    if(action==='open'){const r=openAllowed(s,hatchId);check(r.ok,'Hatch cannot open: '+r.reason);h.state='opening';}
    else if(action==='close'){const r=closeAllowed(s,hatchId);check(r.ok,'Hatch cannot close: '+r.reason);h.state='closing';}
    else throw Error('Unknown hatch action');
    h.revision++;return {state:h.state,coverType:s.coverType};
  }
  const PANEL_OPEN=['ship','crane','quay'];
  function panelHandoff(visitId,hatchId,panelId,{expectedOwner,expectedRevision,owner}){
    const s=session(visitId),h=hatchOf(s,hatchId);check(s.coverType==='pontoon','Only pontoon hatches have lifted panels');check(['opening','closing'].includes(h.state),'Hatch is not moving');
    const p=h.panels.find(p=>p.id===panelId);check(p,'Unknown panel');check(p.owner===expectedOwner&&p.revision===expectedRevision,'Panel owner/revision conflict');
    const chain=h.state==='opening'?PANEL_OPEN:[...PANEL_OPEN].reverse(),at=chain.indexOf(p.owner);check(at>=0&&chain[at+1]===owner,'Out of order panel handoff');
    p.owner=owner;p.revision++;return true;
  }
  function hatchFinish(visitId,hatchId){
    const s=session(visitId),h=hatchOf(s,hatchId);check(['opening','closing'].includes(h.state),'Hatch is not moving');
    if(s.coverType==='pontoon')check(h.panels.every(p=>p.owner===(h.state==='opening'?'quay':'ship')),'Panels are not in place');
    h.state=h.state==='opening'?'open':'closed';h.revision++;evaluatePhase(s);return h.state;
  }
  return {
    clock:()=>state.simTick,tick(){state.simTick++;},
    status:()=>state.sessions.map(s=>({visitId:s.visitId,phase:s.phase,cycleIndex:s.cycleIndex,coverType:s.coverType,complete:s.jobs.filter(j=>j.phase==='COMPLETE').length,total:s.jobs.length,
      unloadTotal:s.jobs.filter(j=>j.direction==='unload').length,unloadComplete:s.jobs.filter(j=>j.direction==='unload'&&j.phase==='COMPLETE').length,loadComplete:s.jobs.filter(j=>j.direction==='load'&&j.phase==='COMPLETE').length,
      hatches:s.hatches.map(h=>h.state),inspected:s.tally.inspected,damaged:s.tally.damaged})),
    jobInfo:id=>{const {s,j}=job(id);return {visitId:s.visitId,cargoId:j.cargoId,direction:j.direction,phase:j.phase,transferSeq:j.transferSeq};},
    visitInfo:id=>{const s=session(id);return {mmsi:s.mmsi,phase:s.phase,cycleIndex:s.cycleIndex,coverType:s.coverType,hatches:s.hatches.map(h=>({id:h.id,state:h.state}))};},
    getCargo:id=>{for(const s of state.sessions){const c=s.cargo.find(c=>c.id===id);if(c)return copy(c);}throw Error('Unknown cargo');},
    getHatch:(visitId,hatchId)=>copy(hatchOf(session(visitId),hatchId)),openAllowed:(visitId,hatchId)=>openAllowed(session(visitId),hatchId),closeAllowed:(visitId,hatchId)=>closeAllowed(session(visitId),hatchId),
    addVisit,next,reserve,handoff,recoveryHandoff,cancel,retire,removeVisit,resume,hatchCheck,hatchWork,newArrival,clearTransfer,nextCycle,inspect,inspectBulk,hatchBegin,panelHandoff,hatchFinish,
    readyJobs:(id,opts)=>copy(readyJobs(session(id),opts)),setScene:scene=>{state.scene=copy(scene);},snapshot:()=>copy(state),validate:()=>validateLedger(state)
  };
}

// 형식 1 → 2 이전. 장비가 들고 있던 화물은 원래 자리로 되돌리고(개정번호 증가), 진행 중이던 회차는 갑판만으로 이어 간다. 창내 화물은 새 방문부터.
export function migrateV1(old){
  check(old?.schemaVersion===1&&Array.isArray(old.sessions),'Not a schema 1 checkpoint');
  const state={schemaVersion:LEDGER_VERSION,simTick:old.simTick,sessions:[],reservations:[],roundRobin:old.roundRobin||0,serialCounter:0,tally:{log:[],totals:{inspected:0,damaged:0}},migratedFrom:1};
  const mapSeq={0:0,4:LAST};
  for(const o of old.sessions){
    const s=copy(o);const base=state.serialCounter;state.serialCounter+=10000;
    const coverType=pickCoverType(s.visitId,0);s.arrivalIndex=0;s.coverType=coverType;s.tally={inspected:0,damaged:0};
    s.hatches=HATCH_IDS.map(id=>({id,state:'closed',revision:0,panels:coverType==='pontoon'?pontoonPanelIds(id).map(p=>({id:p,owner:'ship',revision:0})):[]}));
    const byId=new Map(s.cargo.map(c=>[c.id,c]));let index=0;
    for(const j of s.jobs){
      const c=byId.get(j.cargoId);
      if(j.phase==='COMPLETE'){j.transferSeq=LAST;}
      else if(j.transferSeq>0){ // 들고 있던 화물: 양하는 본선 칸으로, 선적은 야드 칸으로 되돌린다
        const home=j.direction==='unload'?'ship':'yard';c.owner=home;c.locationId=home==='ship'?s.mmsi:'yard:'+c.id;c.revision++;c.slotId=j.sourceSlot;j.transferSeq=0;j.phase='QUEUED';j.migratedReturn=true;
      }else{j.transferSeq=mapSeq[j.transferSeq]??0;j.phase=j.phase==='RESERVED'?'QUEUED':j.phase;}
    }
    for(const c of s.cargo){
      c.level=c.type==='bulk'?'bulk':'deck';c.zone=c.type==='bulk'?ZONE_OF_BULK:(c.shipSlotId.match(/H0[1-8]/)?.[0]||c.sourceId?.match(/H0[1-8]/)?.[0]||ZONE_OF_BULK);
      c.damage=null;c.inspected=false;
      if(c.type==='bulk')c.number=null;else{const code=OWNER_CODE[s.fleet==='PANDA'?'PANDA':c.brand==='MATSON'?'MATSON':'KYOWA'][c.pool==='A'?0:1];c.number=containerNumber(code,(base+index*7+(c.pool==='B'?3:0))%1000000);index++;}
    }
    s.history.push({event:'migrated-from-schema-1',tick:old.simTick});
    state.sessions.push(s);
  }
  return validateLedger(state);
}
