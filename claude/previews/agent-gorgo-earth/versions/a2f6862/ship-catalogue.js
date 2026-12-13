import {hasShipPosition,shipState,stateText,destinationText} from './ship-status.js';
if(!document.querySelector('link[data-ship-catalogue]')){const css=document.createElement('link');css.rel='stylesheet';css.href='ship-catalogue.css';css.dataset.shipCatalogue='';document.head.append(css);}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
export function renderShipCatalogue(dialog,{data,source='live',inside=hasShipPosition,onSelect,onBoard,stateOf=shipState}){
 dialog.id='ships-dialog';dialog.className='ships-dlg';dialog.setAttribute('aria-labelledby','ships-title');dialog.replaceChildren();
 const body=el('div','ships-in'),header=el('header'),title=el('h3',null,'선박 · AIS Ship Tracker'),close=el('button',null,'닫기');title.id='ships-title';close.id='ships-close';close.type='button';close.onclick=()=>dialog.close();header.append(title,close);
 const list=data?.ships||[],located=list.filter(hasShipPosition).length,sub=el('p','sub');sub.id='ships-sub';sub.textContent=[source==='snapshot'?'저장본':source==='cache'?'직전 수신 자료':'AIS 수신 자료',data?.fetchedAt?new Date(data.fetchedAt).toLocaleString('ko-KR'):'',data?.stale?'갱신 실패 · 이전 자료':data?.partial?'일부 선단 갱신 실패':'',`전체 ${list.length}척 · 위치 ${located}척 · 미수신 ${list.length-located}척`].filter(Boolean).join(' · ');
 const ul=el('ul','ships-list');ul.id='ships-list';const groups=new Map();for(const s of list){const key=s.fleetLabel||s.fleet||'기타 선박';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s);}
 for(const [label,arr]of groups){const head=el('li','fleet',label+' · '+arr.length+'척');ul.append(head);for(const s of arr){
  const row=el('li','row');row.dataset.mmsi=s.mmsi;const who=el('div','ship-who'),name=el('b',null,s.name),meta=el('small','ship-identity',['MMSI '+s.mmsi,s.imo?'IMO '+s.imo:'',s.callsign,s.flag].filter(Boolean).join(' · '));
  const status=el('small','ship-status',stateText(s,stateOf(s))),destination=el('small','ship-destination',destinationText(s));who.append(name,meta,status,destination);
  const actions=el('div','ship-row-actions');if(onBoard){const board=el('button','ship-board','브릿지 입장');board.type='button';board.setAttribute('aria-label',s.name+' · 브릿지 입장');board.onclick=()=>{dialog.close();onBoard(s);};actions.append(board);}
  const go=el('button','ship-locate',!hasShipPosition(s)?'위치 미수신':inside(s)?'지도에서 보기':'세계 지도에서 보기');go.type='button';go.disabled=!hasShipPosition(s);go.onclick=()=>{dialog.close();onSelect(s);};actions.append(go);row.append(who,actions);ul.append(row);
 }}
 body.append(header,sub,ul);dialog.append(body);
}
