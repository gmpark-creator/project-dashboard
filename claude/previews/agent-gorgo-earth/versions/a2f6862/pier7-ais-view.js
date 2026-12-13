import * as THREE from 'three';
import {buildCommonShip} from './pier7-ship.js';
import {coverTypeFor} from './pier7-cover-choice.js';
import {createDemoTraffic,DEMO_STORAGE_KEY} from './pier7-demo-traffic.js';
import {createVoyageManager,disposeVoyageObject as disposeObject} from './pier7-voyage.js';
export const VOYAGE_STORAGE_KEY='gorgo.pier7.voyage'; // 'off'이면 입출항 연출 없이 바로 나타나고 사라진다(검사·빠른 확인용)
const seedOf=value=>[...value].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export const aisReasonText=reason=>({'position-unavailable':'위치 정보 미수신','not-fresh-live':'최신 수신 여부 미확인','outside-area':'7부두 주변 해역 밖','heading-unavailable':'선수방향 정보 미수신','speed-unavailable':'속력 정보 미수신',moving:'이동 속력이 접안 기준 초과','common-model-does-not-fit':'공통 선박 길이에 비해 선석이 짧음','excessive-visual-correction':'수신 위치와 표시 정렬의 차이가 큼','ambiguous-berth':'선석 후보가 둘 이상','not-aligned-to-berth':'위치 또는 방향이 접안 기준 미충족','history-required':'서로 다른 최신 보고를 추가 확인 중','moored-inferred':'최신 보고와 안정화 기준 충족','berth-occupied':'다른 선박이 선석을 점유 중','source-missing':'해당 선단의 최신 수신 대기'}[reason]||'추가 확인 중');
export function aisSessionText(s){
  if(s.voyageLabel)return (s.berthId?s.berthId+'번 · ':'')+s.voyageLabel+' · 입출항 연출(시뮬레이션)';
  if(s.simulated)return (s.berthId?s.berthId+'번 · ':'')+'자동 시뮬레이션 · 실제 AIS 접안 아님';
  const state={outside:'주변 해역 밖',nearby:'주변 선박',berthCandidate:'접안 후보 · 자동 정렬 보류',stabilizing:'접안 추정 안정화 중',mooredInferred:'AIS 접안 추정',departurePending:'이탈 확인 중',occupiedHold:'승선 복귀를 위해 표시 유지'}[s.berthState]||'확인 중';
  const obs={current:'최신 보고',lastKnown:'최신성 미확인',missing:'위치 미수신',removed:'선단 목록 제외'}[s.observationState]||'확인 중';
  return (s.berthId?s.berthId+'번 · ':'')+state+' · '+obs+(s.reason==='berth-occupied'?' · 선석 점유 중':'');
}
export function createPierAisView({root,spec,photoRoot,photoShips,el,onChange,onSelect,getSavedVisits}){
  const aisRoot=new THREE.Group();aisRoot.name='p7-current-vessels';root.add(aisRoot);
  const entries=new Map(),owner=crypto.randomUUID();let source='current',timer=0,demoTimer=0,serverSessions=[],demoOn=true,controller=null,pending=null,disposed=false,payload=null,boarded=null,error=null,requesting=false;
  try{demoOn=localStorage.getItem(DEMO_STORAGE_KEY)!=='off';}catch{}
  let voyageOn=true,primed=false,holdWait=false,tickCount=0,liveNow=false;try{voyageOn=localStorage.getItem(VOYAGE_STORAGE_KEY)!=='off';}catch{}
  const voyages=createVoyageManager({root:aisRoot,onChange:()=>{if(!disposed)paint();}});
  const demo=createDemoTraffic({savedVisits:getSavedVisits}),feed=el.querySelector('.p7-feed-text'),panel=el.querySelector('.p7-ais-panel');
  // 입출항 중인 배는 목록에서 뺀다: 갱웨이·하역·승선은 접안한 배만 본다(도착하면 들어오고 출항을 시작하면 나간다)
  const activeShips=()=>source==='photo'?photoShips:[...entries.values()].filter(e=>!e.voyage);
  const simulating=()=>[...entries.values()].some(e=>e.session?.simulated),demoNow=()=>{const rows=[...entries.values()].filter(e=>e.session?.simulated).sort((x,y)=>x.session.berthId-y.session.berthId).map(e=>e.session.berthId+'번 '+e.sc.fleet);return rows.length?' · '+rows.join(' / '):'';};
  function paint(){
    photoRoot.visible=source==='photo';aisRoot.visible=source==='current';
    el.querySelectorAll('[data-source]').forEach(b=>{const on=b.dataset.source===source;b.disabled=!!boarded||requesting;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
    el.querySelector('[data-act=ais-refresh]').disabled=source==='photo';
    const label=source==='photo'?'2026-11-10 사진 재현 · 현재 AIS 접안과 별도':error?'AIS 갱신 실패 · 이전 표시의 최신성 미확인':payload?.warning||simulating()?`자동 시뮬레이션 · 72·73번 임의 접안 · 실제 AIS 접안 선박 없음${demoNow()}`:`현재 AIS · ${entries.size}척 표시 · 접안은 자동 추정${payload?.partial?' · 일부 선단 갱신 실패':''}`;
    feed.textContent=label;feed.title=label;
    panel.replaceChildren();const h=document.createElement('h2');h.textContent='현재 AIS · 7부두 주변';panel.append(h);
    const dt=document.createElement('button');dt.type='button';dt.className='p7-ais-row';dt.dataset.act='demo-toggle';dt.setAttribute('aria-pressed',String(demoOn));const db=document.createElement('b'),dm=document.createElement('small');db.textContent='자동 접안 시뮬레이션 '+(demoOn?'켜짐':'꺼짐');dm.textContent='실제 AIS 접안 선박이 없을 때만 72·73번에 PANDA·KYOWA가 임의로 접안합니다.';dt.append(db,dm);dt.onclick=()=>setDemo(!demoOn);panel.append(dt);
    if(!entries.size){const p=document.createElement('p');p.textContent='접안 조건을 만족하거나 주변 위치가 수신된 교와·PANDA 선박이 없습니다.';panel.append(p);}
    for(const entry of entries.values()){
      const button=document.createElement('button');button.type='button';button.className='p7-ais-row';const name=document.createElement('b'),text=document.createElement('small');
      name.textContent=entry.sc.name;text.textContent=aisSessionText(entry.session);button.append(name,text);button.onclick=()=>{if(source!=='current')setSource('current');onSelect(entry);};panel.append(button);
    }
    onChange();
  }
  function reconcile(sessions){
    const alive=new Set();
    for(const session of sessions){
      const p=session.visualPose||session.reportedPose;if(!p)continue;
      if(!session.visualPose&&!(p.x>-250&&p.x<650&&p.z>-550&&p.z<250))continue;
      const id=session.mmsi;let entry=entries.get(id),kind=session.visualPose?'ship':'marker';
      if(entry?.voyage?.kind==='depart')continue; // 출항 연출이 끝나 사라진 뒤에 다시 입항한다
      if(session.simulated&&entry&&entry.session.berthId!==session.berthId)continue;
      alive.add(id);
      if(entry&&(boarded?.mmsi===id||entry.operationHold||entry.transportHold)){const sameVisit=session.visitId===entry.session.visitId;entry.session={...session,visitId:entry.session.visitId,visualPose:entry.session.visualPose,canBoard:sameVisit&&session.canBoard,operationsAllowed:sameVisit&&session.operationsAllowed,berthState:sameVisit&&session.berthState==='mooredInferred'?session.berthState:'occupiedHold'};continue;}
      if(entry&&(entry.kind!==kind||entry.session.visitId!==session.visitId||entry.sc.fleet!==session.identity.fleet||entry.sc.name!==session.identity.name||entry.sc.imo!==session.identity.imo)){disposeObject(entry.holder);entries.delete(id);entry=null;}
      if(!entry){const sc={...session.identity,berth:session.berthId,at:{x:p.x,z:p.z},seed:seedOf(session.visitId||id),load:'half',template:false,evidence:session.simulated?'자동 시뮬레이션 · 실제 AIS 접안 아님':'AIS 기반 자동 추정 · 실제 접안 확정 정보 아님'};
        const holder=new THREE.Group();holder.userData.pierShip=id;aisRoot.add(holder);let model;
        if(kind==='ship')model=buildCommonShip(spec,sc,{seed:sc.seed,load:'half',fleet:sc.fleet,coverType:coverTypeFor(session.visitId||id)}); // 하역 장부와 같은 덮개 방식
        else{model=new THREE.Group();model.name='ais-candidate-marker';const marker=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.5,12),new THREE.MeshStandardMaterial({color:'#e4ae46'}));marker.position.y=2.5;model.add(marker);
          model.userData={model:'AIS candidate marker',dims:{loa:156.3,beam:27.3,depth:13.8,draft:10.1,mast:41.3},hatchZones:[],containers:0,mastAboveWater:0,setNight(){}};}
        holder.add(model);entry={sc,holder,model,kind,session,snap:null};entries.set(id,entry);
        // 장면을 연 뒤에 새로 접안하는 자동 선박만 입항 연출(이미 접안한 상태로 열면 연출 없음, 설계 14장)
        if(kind==='ship'&&primed&&voyageOn&&session.simulated){entry.voyage=voyages.start(entry,'arrive',session.berthId,{x:p.x,z:p.z,yaw:session.visualPose.yaw});entry.voyage.onDone=()=>{entry.voyage=null;apply();paint();};}
      }
      entry.session=entry.voyage?{...session,operationsAllowed:false,canBoard:false,voyageLabel:entry.voyage.label()}:session;entry.sc.berth=session.berthId;entry.sc.name=session.identity.name;entry.sc.imo=session.identity.imo;
      if(!entry.voyage){entry.holder.position.set(p.x,0,p.z);entry.holder.rotation.y=session.visualPose?.yaw||0;}
      entry.snap=payload?.reports?.find(r=>String(r.mmsi)===id)||null;
    }
    for(const [id,entry]of entries)if(!alive.has(id)){
      if(boarded?.mmsi===id||entry.operationHold||entry.transportHold){holdWait=true;entry.session={...entry.session,berthState:'occupiedHold',observationState:'lastKnown',canBoard:false,operationsAllowed:false};continue;}
      // 실제 AIS 접안 선박이 있으면 자동 선박은 연출 없이 즉시 퇴장(설계 14장)
      if(liveNow&&entry.session?.simulated){if(entry.voyage){voyages.cancel(entry);entry.voyage=null;}disposeObject(entry.holder);entries.delete(id);continue;}
      if(entry.voyage?.kind==='depart')continue;
      if(entry.voyage){voyages.cancel(entry);entry.voyage=null;} // 입항 도중 사라지면 연출을 멈추고 치운다
      else if(entry.kind==='ship'&&voyageOn&&primed&&entry.session?.visualPose){const vp=entry.session.visualPose;entry.session={...entry.session,operationsAllowed:false,canBoard:false};
        entry.voyage=voyages.start(entry,'depart',entry.session.berthId,{x:vp.x,z:vp.z,yaw:vp.yaw});entry.voyage.onDone=()=>{entries.delete(id);disposeObject(entry.holder);if(!disposed)paint();};paint();continue;}
      disposeObject(entry.holder);entries.delete(id);
    }
    primed=true;
  }
  // 실제 AIS 접안 선박이 있으면 그것만 쓴다(자동 시뮬레이션 즉시 퇴장). 없을 때만 임의 접안 조합을 만든다.
  function apply(){
    const live=serverSessions.some(x=>x.visualPose&&!x.simulated);liveNow=live;const on=demoOn&&source==='current'&&!!payload;
    reconcile(on?[...serverSessions,...demo.tick({live})]:(demo.reset(),serverSessions));
  }
  function setDemo(value){demoOn=!!value;try{localStorage.setItem(DEMO_STORAGE_KEY,demoOn?'on':'off');}catch{}apply();paint();return demoOn;}
  async function occupancy(entry,occupied){
    const s=entry.session;
    requesting=true;
    try{
      if(s&&!s.simulated){const response=await fetch('/api/pier7/occupancy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mmsi:s.mmsi,visitId:s.visitId,owner,occupied})});
        if(!response.ok)throw Error('승선 상태를 확인하지 못했습니다. AIS를 새로고침해주세요.');}
      if(occupied)boarded={mmsi:s?.mmsi||entry.sc.mmsi,visitId:s?.visitId||'photo',entry};else boarded=null;return true;
    }finally{requesting=false;if(!disposed)paint();}
  }
  async function refresh(){if(disposed||pending)return pending;
    pending=(async()=>{
      controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),15000);
      try{
        if(boarded)await occupancy(boarded.entry,true);
        const response=await fetch('/api/pier7/ais',{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('AIS unavailable');
        const next=await response.json();if(!Array.isArray(next.sessions)||next.sessions.length>128)throw Error('Invalid AIS response');
        if(disposed)return;payload=next;error=next.source==='unavailable'||next.stale?'unavailable':null;serverSessions=next.sessions;apply();
        if(boarded?.entry.session&&!boarded.entry.session.simulated){const {refreshShipBridge}=await import('./ship-bridge.js');refreshShipBridge({ships:next.reports,stale:next.stale||next.source==='unavailable'},'live');}
      }catch(e){if(disposed)return;error=String(e);for(const entry of entries.values()){if(entry.session.simulated)continue;entry.session.observationState='lastKnown';entry.session.canBoard=false;entry.session.operationsAllowed=false;}}
      finally{clearTimeout(timeout);controller=null;if(!disposed)paint();pending=null;}
    })();return pending;
  }
  function setSource(value){if(boarded||requesting||!['current','photo'].includes(value))return false;source=value;panel.hidden=true;paint();if(source==='current')refresh();return true;}
  el.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>setSource(b.dataset.source));
  el.querySelector('[data-act=ais-refresh]').onclick=refresh;
  el.querySelector('[data-act=ais-list]').onclick=()=>{panel.hidden=!panel.hidden;el.querySelector('.p7-card').hidden=true;el.querySelector('.p7-info').hidden=true;};
  return {ships:activeShips,source:()=>source,setSource,setDemo,demoState:()=>({on:demoOn,...demo.state()}),refresh,occupancy,release:async(entry)=>{try{await occupancy(entry,false);}finally{boarded=null;await refresh();}},
    notice:text=>{feed.textContent=text;},start(){paint();refresh();timer=setInterval(()=>{if(source==='current'||boarded?.entry.session)refresh();},30000);demoTimer=setInterval(()=>{if(!disposed&&source==='current'&&payload){const before=simulating();apply();if(before!==simulating())paint();}},5000);},
    // 입출항 연출 진행(초 단위 시간 × 작업 배속). 장면 루프가 매 프레임 부른다.
    update(dt,speed=1){if(disposed)return;voyages.update(dt*speed);if(holdWait&&++tickCount%20===0){holdWait=false;apply();paint();}}, // 하역이 배를 놓아 주면(은퇴) 바로 출항 연출을 시작한다
    pilotState:()=>voyages.pilotState(),
    voyageState:()=>({on:voyageOn,busy:voyages.busy(),queued:voyages.queued(),current:voyages.current()?{kind:voyages.current().kind,berth:voyages.current().berth,phase:voyages.current().phase,t:voyages.current().t,duration:voyages.current().duration,target:voyages.current().target}:null}),
    setVoyage(value){voyageOn=!!value;try{localStorage.setItem(VOYAGE_STORAGE_KEY,voyageOn?'on':'off');}catch{}return voyageOn;},
    dispose(){disposed=true;voyages.dispose();clearInterval(timer);clearInterval(demoTimer);controller?.abort();if(boarded)occupancy(boarded.entry,false).catch(()=>{});},
    status:()=>({source,error,checkedAt:payload?.checkedAt||null,sessions:[...entries.values()].map(e=>JSON.parse(JSON.stringify(e.session)))})};
}
