// 왼쪽 장소 목록: 부산 / 대한민국 / 국가 3묶음(클릭하면 펼침·다시 클릭하면 접힘). 번호는 부산(센텀 사무실=1) → 대한민국 → 국가 순으로 이어진다.
// 지도 위 핀은 번호만 보이고(원래 동작 유지), 이름은 이 목록에서 본다. 다른 지도의 장소를 누르면 그 지도로 이동해 해당 장소를 연다.
const MAP_URL={busan:'./?map=busan',korea:'./',world:'./?map=world'};
import {attachHover} from './hover-card.js';
const MAP_NAME={busan:'부산 상세 지도',korea:'대한민국 지도',world:'세계 지도'};
export async function initPlaceList({previewFor}={}){
 const [registry,groups,details]=await Promise.all([fetch('data/place-numbers.json').then(r=>r.json()),fetch('data/place-groups.json').then(r=>r.json()),fetch('data/place-details.json').then(r=>r.json()).catch(()=>({places:{}}))]);
 // 박사 지시 2: 번호·이름·어떤 장소인지·안에서 하는 업무를 마우스를 올리면 크게 보여 준다(핀·목록 공통)
 const cardOf=id=>{const g=groups.find(x=>x.places.some(p=>p.id===id)),p=g?.places.find(x=>x.id===id);if(!p)return null;const d=details.places?.[id]||{};return {kind:'place',badge:p.number,title:p.name,sub:(g.label==='국가'?'세계 지도':MAP_NAME[g.map]||g.label)+' · '+p.number+'번 장소',desc:d.desc||'',works:d.works||[],accent:g.key==='busan'?'#2f6f58':g.key==='korea'?'#c0663f':'#3d6fa8',preview:previewFor?.(id)};};
 const labels=document.getElementById('labels'),known=new WeakMap();
 const here=(window.GorgoHandoff&&window.GorgoHandoff.map)||'korea';
 if(!document.querySelector('link[href="place-list.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='place-list.css';document.head.append(css);}
 document.getElementById('place-nav')?.remove();document.getElementById('places-open')?.remove();document.getElementById('places-dialog')?.remove();
 const nav=document.createElement('nav');nav.id='place-nav';nav.setAttribute('aria-label','장소 목록');document.body.append(nav);
 const pins=()=>{const m=new Map();for(const el of labels.querySelectorAll('.map-label.pin[data-place]'))m.set(el.dataset.place,el);return m;};
 const open=new Set();try{for(const k of JSON.parse(sessionStorage.getItem('gorgo.placeNav')||'[]'))open.add(k);}catch{}
 const save=()=>{try{sessionStorage.setItem('gorgo.placeNav',JSON.stringify([...open]));}catch{}};
 function go(group,place){
  const el=pins().get(place.id);
  if(el&&!place.via){el.click();return;}
  const target=place.via||group.map;if(target===here&&el){el.click();return;}
  const base=MAP_URL[target],url=place.via?base:base+(base.includes('?')?'&':'?')+'place='+encodeURIComponent(place.id);
  const canvas=document.querySelector('#scene canvas');
  if(window.GorgoHandoff&&canvas)window.GorgoHandoff.leave(canvas,target,url);else location.href=url;
 }
 function paint(){nav.replaceChildren();
  for(const g of groups){const sec=document.createElement('section');sec.className='pn-group'+(open.has(g.key)?' open':'');
   const head=document.createElement('button');head.type='button';head.className='pn-head';head.setAttribute('aria-expanded',String(open.has(g.key)));
   const first=g.places[0].number,last=g.places[g.places.length-1].number;
   head.innerHTML='<span class="pn-arrow" aria-hidden="true">▸</span><b></b><small></small>';head.querySelector('b').textContent=g.label;head.querySelector('small').textContent=first+'–'+last+'번';
   head.onclick=()=>{if(open.has(g.key))open.delete(g.key);else open.add(g.key);save();paint();};
   const list=document.createElement('div');list.className='pn-list';list.hidden=!open.has(g.key);
   for(const p of g.places){const b=document.createElement('button');b.type='button';b.className='pn-item';b.dataset.place=p.id;if(pins().has(p.id))b.classList.add('here');
    const n=document.createElement('b'),t=document.createElement('span');n.textContent=p.number;t.textContent=p.name;b.append(n,t);b.onclick=()=>go(g,p);attachHover(b,()=>cardOf(p.id));list.append(b);}
   sec.append(head,list);nav.append(sec);}
  const home=document.createElement('button');home.type='button';home.className='pn-home';home.textContent='전체 보기';home.onclick=()=>{const g=window.__gorgoEarth;if(g?.homeView)g.homeView();else if(g?.home)g.home();else g?.travelTo?.('home');};nav.append(home);
 }
 function sync(){for(const el of labels.querySelectorAll('.map-label.pin[data-place]')){if(known.has(el))continue;const id=el.dataset.place,number=registry[id];if(number==null)continue;
   const p=groups.flatMap(g=>g.places).find(x=>x.id===id),name=p?p.name:el.textContent.trim();known.set(el,{id,number});
   el.textContent=String(number);el.removeAttribute('title');attachHover(el,()=>cardOf(id));el.setAttribute('aria-label',number+' · '+name);el.classList.add('number-pin');el.tabIndex=-1;}
  nav.querySelectorAll('.pn-item').forEach(b=>b.classList.toggle('here',pins().has(b.dataset.place)));}
 paint();new MutationObserver(sync).observe(labels,{childList:true});sync();
 // 다른 지도에서 넘어온 경우(?place=ID): 해당 핀을 한 번 열어 준다
 const want=new URLSearchParams(location.search).get('place');
 if(want){let tries=0;const t=setInterval(()=>{const el=pins().get(want);if(el){clearInterval(t);const u=new URL(location.href);u.searchParams.delete('place');history.replaceState(null,'',u);setTimeout(()=>el.click(),700);}else if(++tries>40)clearInterval(t);},250);}
}
