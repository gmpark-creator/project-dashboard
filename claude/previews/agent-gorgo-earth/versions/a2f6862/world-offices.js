// Local hosts are always present. Their catalogue works without an AI login.
import {openInterior,closeInterior,isInteriorOpen} from './interior.js';
import './rooms-world.js';

const cataloguePromise=fetch('data/world-offices.json').then(async r=>{if(!r.ok)throw Error('해외 장소 안내를 불러오지 못했습니다.');return r.json();});
// Attach a handler immediately; a failed load is reported when the user enters.
cataloguePromise.catch(()=>{});
let dialogue=null,active=null,returnFocus=null;
const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
function closeDialogue(){if(dialogue?.open)dialogue.close();}
function buildDialogue(){
 if(dialogue)return;
 const css=el('link');css.rel='stylesheet';css.href='world-offices.css';document.head.append(css);
 dialogue=el('dialog','world-office-dialog');dialogue.id='world-office-dialog';dialogue.setAttribute('aria-labelledby','wo-name');document.body.append(dialogue);
 dialogue.addEventListener('click',e=>{if(e.target===dialogue){const r=dialogue.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialogue();}});
 dialogue.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;});
}
function showDialogue(kind='welcome'){
 if(!active||!isInteriorOpen())return;buildDialogue();const {office,place}=active,npc=office.npc;
 if(!dialogue.open)returnFocus=document.activeElement;
 dialogue.replaceChildren();dialogue.style.setProperty('--office-accent',npc.color);
 const header=el('header','wo-header'),avatar=el('span','wo-avatar',npc.name.split(' ').map(x=>x[0]).slice(0,2).join('')),who=el('div','wo-who'),name=el('h2',null,npc.name);name.id='wo-name';
 who.append(el('small',null,office.locality),name,el('p',null,npc.localName+' · '+npc.title));
 const close=el('button','wo-close','×');close.type='button';close.setAttribute('aria-label','대화 닫기');close.onclick=closeDialogue;header.append(avatar,who,close);
 const greeting=el('p','wo-greeting',npc.greeting),context=el('p','wo-context',[place.company,place.role,office.room].filter(Boolean).join(' · '));
 const tabs=el('div','wo-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','장소 안내');
 const definitions=[['welcome','장소 안내'],['documents','문서 종류'],['tasks','작업 종류']];
 const content=el('section','wo-content');content.id='wo-content';content.setAttribute('role','tabpanel');content.tabIndex=0;content.setAttribute('aria-labelledby','wo-tab-'+kind);
 for(const [id,label]of definitions){const b=el('button',null,label+(id==='welcome'?'':' · '+office[id].length));b.type='button';b.id='wo-tab-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls',content.id);b.setAttribute('aria-selected',String(id===kind));b.tabIndex=id===kind?0:-1;b.onclick=()=>{showDialogue(id);document.getElementById('wo-tab-'+id).focus();};
  b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=definitions.findIndex(([x])=>x===id),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;showDialogue(definitions[next][0]);document.getElementById('wo-tab-'+definitions[next][0]).focus();};tabs.append(b);}
 if(kind==='welcome'){
  content.append(el('span','wo-kicker',office.country+' / '+office.city),el('h3',null,office.room),el('p','wo-description',office.description));
  const choices=el('div','wo-choices');for(const [id,label,help]of [['documents','어떤 문서를 다루나요?','장소별 문서 종류와 설명'],['tasks','어떤 작업을 할 수 있나요?','장소별 작업 종류와 진행 순서']]){const b=el('button','wo-choice');b.type='button';b.append(el('b',null,label),el('small',null,help),el('span',null,'→'));b.onclick=()=>{showDialogue(id);document.getElementById('wo-tab-'+id).focus();};choices.append(b);}content.append(choices);
 }else{
  const label=kind==='documents'?'문서':'작업',items=office[kind];content.append(el('h3',null,label+' 종류'),el('p','wo-description',office.city+'에서 다룰 '+label+' 종류를 모아 보여드립니다.'));
  if(!items.length){const empty=el('div','wo-empty');empty.append(el('span','wo-empty-icon',kind==='documents'?'▤':'☷'),el('h4',null,'아직 등록된 '+label+' 종류가 없습니다'),el('p',null,'추가할 '+label+' 종류가 정해지면 이곳에서 이름과 설명'+(kind==='tasks'?', 진행 순서':'')+'를 확인할 수 있습니다.'));content.append(empty);}
  else{const list=el('div','wo-list');for(const item of items){const card=el('details','wo-entry'),summary=el('summary',null,item.title);card.append(summary);if(item.summary)card.append(el('p',null,item.summary));if(item.details?.length){const details=el(kind==='tasks'?'ol':'ul');for(const text of item.details)details.append(el('li',null,text));card.append(details);}list.append(card);}content.append(list);}
 }
 const footer=el('footer','wo-footer'),back=el('button',null,'사무실로 돌아가기');back.type='button';back.onclick=closeDialogue;footer.append(el('small',null,'안내 · '+npc.name),back);dialogue.append(header,context,greeting,tabs,content,footer);
 if(!dialogue.open)dialogue.showModal();
}
export async function enterWorldOffice(place,{onExit=()=>{},onError=()=>{}}={}){
 try{
  const data=await cataloguePromise,office=data.offices[place.id];if(!office)throw Error('이 장소의 실내 안내가 준비되지 않았습니다.');if(isInteriorOpen())return false;
  buildDialogue();active={place,office};const host={slot:1,provider:'local-host',...office.npc};
  openInterior({id:office.theme,name:office.city+' · '+(place.company||office.room),activity:office.room,items:[{title:'문서 종류 안내',open:()=>showDialogue('documents')},{title:'작업 종류 안내',open:()=>showDialogue('tasks')}],npcs:{initial:[host],checked:true},onConcierge:()=>showDialogue(),onExit:()=>{closeDialogue();active=null;onExit();}});return true;
 }catch(error){onError(error.message);return false;}
}
export function leaveWorldOffice(){closeDialogue();closeInterior();}
