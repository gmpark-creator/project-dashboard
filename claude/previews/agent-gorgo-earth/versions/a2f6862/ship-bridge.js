import {hasShipPosition,stateText,destinationText} from './ship-status.js';

let active=null,opening=false,details=null;
const number=(value,suffix='')=>Number.isFinite(value)&&value>=0?value.toFixed(1)+suffix:'미수신';
const direction=value=>Number.isFinite(value)&&value>=0&&value<360?value.toFixed(1)+'°':'미수신';
const reported=s=>s.updatedAt?new Date(s.updatedAt).toLocaleString('ko-KR'):'시각 미수신';
const sourceText=a=>a.removed?'현재 선박 목록에서 제외됨':a.source==='snapshot'?'저장본':a.source==='cache'?'직전 수신 자료':a.stale?'갱신 실패 · 이전 자료':'AIS 수신 자료';
function summary(a){return [
 {label:'선박',value:a.ship.name},
 {label:'선단',value:a.ship.fleetLabel||a.ship.fleet||'기타 선박'},
 {label:'수신 상태',value:stateText(a.ship)},
 {label:'수신 속력',value:number(a.ship.speedKnots,'노트')},
 {label:'목적지',value:destinationText(a.ship)},
 {label:'위치 보고',value:reported(a.ship)},
 {label:'자료',value:sourceText(a)}
 ];}
function detailRows(a){const s=a.ship;return [...summary(a),
 {label:'MMSI',value:String(s.mmsi)}, {label:'IMO',value:s.imo||'미수신'},
 {label:'호출부호',value:s.callsign||'미수신'}, {label:'기국',value:s.flag||'미수신'},
 {label:'수신 위치',value:hasShipPosition(s)?s.lat.toFixed(5)+'°, '+s.lng.toFixed(5)+'°':'위치 미수신'},
 {label:'선수 방향',value:direction(s.headingDeg)}, {label:'침로',value:direction(s.courseDeg)}
 ];}
function paintDetails(){if(!details?.open||!active)return;const title=details.querySelector('h2'),content=details.querySelector('.bridge-dialog-content');content.replaceChildren();
 if(details.dataset.kind==='equipment'){title.textContent='브릿지 항해 장비';for(const [label,value]of[
  ['조타륜 · 중앙 조종대','선박의 방향을 살피는 브릿지 중앙 공간입니다.'],
  ['레이더 · 전자해도','전면 항해 콘솔과 오른쪽 해도 테이블을 둘러볼 수 있습니다.'],
  ['엔진 텔레그래프 · 통신기','조타륜 옆에는 엔진 레버, 왼쪽에는 통신 장비가 있습니다.'],
  ['항해 정보','장비 화면은 공간 연출입니다. 수신된 실제 값은 선박 정보에 표시됩니다.']
 ]){const h=document.createElement('h3'),p=document.createElement('p');h.textContent=label;p.textContent=value;content.append(h,p);}}
 else{title.textContent=active.ship.name+' · 선박 정보';const dl=document.createElement('dl');for(const {label,value}of detailRows(active)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}content.append(dl);}}
function showDetails(kind){if(!active)return;if(!details){details=document.createElement('dialog');details.className='bridge-dialog';details.setAttribute('aria-labelledby','bridge-dialog-title');details.innerHTML='<header><h2 id="bridge-dialog-title"></h2><button type="button" aria-label="닫기">닫기</button></header><div class="bridge-dialog-content"></div>';details.querySelector('button').onclick=()=>details.close();details.addEventListener('keydown',e=>e.stopPropagation());document.body.append(details);}details.dataset.kind=kind;details.showModal();paintDetails();}
export function refreshShipBridge(envelope,source){if(!active)return;const s=envelope?.ships?.find(s=>String(s.mmsi)===String(active.ship.mmsi));active.removed=!s;active.stale=!!envelope?.stale;active.source=source;
 active.ship=s?{...s,...(envelope.stale?{unavailable:true}:{})}:{...active.ship,unavailable:true};active.update(active.id,summary(active));paintDetails();}
export async function enterShipBridge(ship,{source='live',stale=false,beforeEnter,onExit,onRefresh}={}){
 if(opening||active||window.__gorgoInteriorOpen||!/^\d+$/.test(String(ship?.mmsi)))return false;opening=true;
 try{
  // Dynamic loading keeps the shared room-kit -> ship-model dependency acyclic.
  const {openInterior,isInteriorOpen,updateInteriorSummary}=await import('./interior.js');if(isInteriorOpen())return false;
  if(!document.querySelector('link[data-ship-bridge]')){const css=document.createElement('link');css.rel='stylesheet';css.href='ship-bridge.css';css.dataset.shipBridge='';document.head.append(css);}
  for(const d of document.querySelectorAll('dialog[open]'))d.close();beforeEnter?.();
  active={id:'ship-'+ship.mmsi,ship:{...ship,...(stale?{unavailable:true}:{})},source,stale,removed:false,update:updateInteriorSummary};
  const a=active;openInterior({id:a.id,name:ship.name+' · 브릿지',ship:a.ship,activity:'선박 브릿지',summary:summary(a),records:null,items:[
   {title:'선박 상세 정보',open:()=>showDetails('vessel')},
   {title:'항해 장비 둘러보기',open:()=>showDetails('equipment')},
   ...(onRefresh?[{title:'AIS 정보 새로고침',open:async()=>{if(active!==a||a.refreshing)return;a.refreshing=true;try{await onRefresh();}finally{a.refreshing=false;}}}]:[])
  ],onExit(){details?.close();active=null;onExit?.();}});return true;
 }catch(e){active=null;onExit?.();throw e;}finally{opening=false;}
}
