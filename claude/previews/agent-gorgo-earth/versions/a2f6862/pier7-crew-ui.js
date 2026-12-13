const STATE={idle:'대기',down:'훅 내림 신호',up:'인양 신호',slew:'선회 신호',stop:'정지 신호',emergency:'위험 경고',recording:'검수 중',waiting:'대기',mooring:'계류 작업',unmooring:'계류 해제',supervising:'작업 지휘',patrolling:'안전 순찰',warning:'작업 반경 경고',watchingHatch:'폰툰 덮개 인양 감시'};
const ROLE={signal:'수신호수',inspector:'검수사',mooring:'줄잡이',foreman:'포맨',safety:'안전관리자',pilot:'도선사'};
const DAMAGE={OK:'정상',dent:'찌그러짐',hole:'구멍',door:'문 손상',marking:'표기 불량'};
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
export function createCrewUI({host,getCrew,getLedger,getAnnouncements,onOpen=()=>{},onFocus=()=>{}}){
  const style=node('style');style.textContent=`.p7-personnel{position:absolute;z-index:5;right:14px;top:108px;width:min(650px,calc(100% - 28px));max-height:calc(100% - 235px);overflow:auto;overscroll-behavior:contain;background:#102d3bf5;border:1px solid #719297;border-radius:14px;padding:16px;touch-action:pan-y;user-select:text}.p7-personnel[hidden]{display:none}.p7-personnel h2{margin:0 0 12px}.p7-personnel .p7-person-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.p7-personnel table{border-collapse:collapse;width:100%;font-size:12px}.p7-personnel th,.p7-personnel td{padding:8px 5px;text-align:left;border-bottom:1px solid #44616d}.p7-personnel th{position:sticky;top:0;background:#173b4d}.p7-personnel .p7-person-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px}.p7-personnel .p7-person-list button{text-align:left;white-space:normal;min-height:62px}.p7-personnel .p7-tally-scroll{overflow:auto}.p7-personnel .damaged{color:#ffafa2}.p7-crew-notice{position:absolute;left:14px;bottom:155px;max-width:calc(100% - 28px);background:#142c3ee8;padding:8px 12px;border-radius:8px;pointer-events:none;font-size:12px}.p7-crew-notice:empty{display:none}@media(max-width:700px){.p7-personnel{top:245px;max-height:calc(100% - 410px)}.p7-personnel h2{font-size:20px;margin-bottom:8px}.p7-personnel p{font-size:12px;margin:8px 0}.p7-crew-notice{bottom:205px;font-size:11px}}`;
  const panel=node('section',undefined,'p7-personnel');panel.hidden=true;panel.setAttribute('aria-label','현장 인원과 검수 기록');
  const title=node('h2','현장 인원'),tabs=node('div',undefined,'p7-person-tabs'),body=node('div');
  const workers=node('button','현장 인원','p7-btn'),tally=node('button','검수 기록','p7-btn'),close=node('button','닫기','p7-btn');for(const b of[workers,tally,close])b.type='button';tabs.append(workers,tally,close);panel.append(title,tabs,body);
  const button=node('button','현장 인원 · 검수','p7-btn');button.type='button';button.setAttribute('aria-expanded','false');host.querySelector('.p7-feed').append(button);
  const notice=node('div',undefined,'p7-crew-notice');notice.setAttribute('role','status');host.append(style,panel,notice);
  let tab='workers',selected=null,lastMessage='',messageUntil=0,closed=false;
  function hide(){panel.hidden=true;button.setAttribute('aria-expanded','false');}
  function show(which='workers'){onOpen();tab=which;selected=null;panel.hidden=false;button.setAttribute('aria-expanded','true');render();close.focus();}
  function showPerson(person){show();selected=person.role+':'+person.key;render();}
  button.onclick=()=>panel.hidden?show():hide();close.onclick=()=>{hide();button.focus();};workers.onclick=()=>{tab='workers';selected=null;render();};tally.onclick=()=>{tab='tally';selected=null;render();};
  function render(){
    const top=panel.scrollTop;panel.style.maxHeight='';const box=panel.getBoundingClientRect(),feed=host.querySelector('.p7-feed').getBoundingClientRect();if(box.left<feed.right&&box.right>feed.left)panel.style.maxHeight=Math.max(100,feed.top-box.top-12)+'px';body.replaceChildren();title.textContent=tab==='tally'?'검수 기록':'현장 인원';workers.setAttribute('aria-pressed',String(tab==='workers'));tally.setAttribute('aria-pressed',String(tab==='tally'));
    if(tab==='workers'){
      const list=getCrew(),person=list.find(w=>w.role+':'+w.key===selected);
      if(selected){if(!person)body.append(node('p','이 작업자는 현재 현장에 없습니다.'));else{body.append(node('h3',ROLE[person.role]||person.role),node('p',(person.berth?person.berth+'번 선석':'부두 전체')+' · '+(STATE[person.state]||person.text)),node('p','담당: '+({signal:'크레인 '+person.key,inspector:'화물 번호·손상 검수',foreman:'본선 하역 단계 지휘',safety:'작업 구역 순찰과 위험 경고',mooring:'선수·선미 계류줄',pilot:'입출항 도선'}[person.role]||'')));const focus=node('button','가까이 보기','p7-btn');focus.type='button';focus.onclick=()=>{hide();onFocus(person);};body.append(focus);}}
      const grid=node('div',undefined,'p7-person-list');for(const w of list){const b=node('button',(ROLE[w.role]||w.role)+' · '+(w.berth?w.berth+'번':'부두')+'\n'+(STATE[w.state]||w.text),'p7-btn');b.type='button';b.dataset.worker=w.role+':'+w.key;b.onclick=()=>{selected=b.dataset.worker;render();};grid.append(b);}body.append(grid);if(!list.length)body.append(node('p','접안·입출항 작업이 시작되면 담당자가 나타납니다.'));
    }else{
      const ledger=getLedger(),log=ledger?.tally?.log||[],totals=ledger?.tally?.totals||{inspected:0,damaged:0};
      body.append(node('p','누적 검수 '+totals.inspected+'건 · 손상 '+totals.damaged+'건 · 최근 '+log.length+'건 (최대 300건)'));
      for(const s of ledger?.sessions||[])if(s.phase!=='RETIRED'){const inspected=s.cargo.filter(c=>c.type==='container'&&c.inspected);body.append(node('p',s.fleet+' · '+(s.cycleIndex+1)+'회차: 검수 '+inspected.length+' / 손상 '+inspected.filter(c=>c.damage).length));}
      const wrap=node('div',undefined,'p7-tally-scroll'),table=node('table'),head=node('thead'),tr=node('tr');for(const t of['모의 시각','담당 크레인','컨테이너 번호','결과'])tr.append(node('th',t));head.append(tr);table.append(head);const rows=node('tbody');
      for(const row of [...log].reverse()){const tr=node('tr');tr.classList.toggle('damaged',row.result!=='OK');for(const text of[(row.tick/20).toFixed(1)+'초',row.by.startsWith('checker:')?row.by.split(':')[1]+'번 · 이전 기록':row.by,row.number,DAMAGE[row.result]||row.result])tr.append(node('td',text));rows.append(tr);}table.append(rows);wrap.append(table);body.append(wrap);if(!log.length)body.append(node('p','아직 검수 기록이 없습니다. 하역 중 검수한 내용이 여기에 표시됩니다.'));
    }panel.scrollTop=top;
  }
  function refresh(){if(closed)return;if(!panel.hidden)render();const latest=getAnnouncements().at(-1);if(latest&&latest.text!==lastMessage){lastMessage=latest.text;messageUntil=Date.now()+7000;notice.textContent=latest.text;}if(Date.now()>messageUntil)notice.textContent='';}
  const timer=setInterval(refresh,1000);const resize=()=>{if(!panel.hidden)render();};window.addEventListener('resize',resize);
  return {showPerson,show,hide,isOpen:()=>!panel.hidden,refresh,dispose(){closed=true;clearInterval(timer);window.removeEventListener('resize',resize);button.remove();panel.remove();notice.remove();style.remove();}};
}
