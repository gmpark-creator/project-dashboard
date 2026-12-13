// AGENT-GORGO-49 SNC LOGIX 패치 센터 화면: MATT PARK(패치 총괄)에게 「○○ 고쳐줘」 → 계획서 → 박사 승인 → 구현 → 검사 → GPT 검수 → 박사 「배포」.
// 서버 /api/patches(server/patch-center.mjs)와 2초마다 진행 로그를 주고받는다. 승인·배포·되돌리기는 반드시 이 화면의 단추로만.
const $=id=>document.getElementById(id);
const RUNNING=['planning','implementing','testing','reviewing','requested'];
let ui=null,state={status:null,open:null,logSize:0,timer:0,busy:false,assign:null};
const EFFORT={low:'낮음 (low)',medium:'보통 (medium)',high:'높음 (high)',xhigh:'매우 높음 (xhigh)',max:'최대 (max)'};
const STAGES=[['plan','① 설계','계획서 작성 · 읽기 전용'],['implement','② 구현','개발 폴더에서 코드 수정'],['review','③ 검수','독립 확인 · 읽기 전용']];
const PNAME={claudecode:'Claude',chatgpt:'ChatGPT',geminiweb:'Gemini'};
const SHORT={claudecode:'Claude',chatgpt:'GPT',geminiweb:'Gemini'};
const modelName=(opts,a)=>a.model?((opts?.[a.provider]?.models||[]).find(m=>m.id===a.model)?.name||a.model):'기본';
const chip=(opts,a)=>SHORT[a.provider]+(a.model?' '+modelName(opts,a):'')+(a.effort?'·'+a.effort:'');
const chipLine=(opts,as)=>as?`설계 ${chip(opts,as.plan)} → 구현 ${chip(opts,as.implement)} → ${as.skipReview?'검수 생략':'검수 '+chip(opts,as.review)}`:'';
async function api(route,body,method){const r=await fetch(route,{cache:'no-store',...(body===undefined&&!method?{}:{method:method||'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})})});let d=null;try{d=await r.json();}catch{}if(!r.ok)throw Object.assign(new Error(d?.error||'요청을 완료하지 못했습니다.'),{status:r.status});return d;}
const el=(t,p={},k=[])=>{const e=document.createElement(t);Object.assign(e,p);for(const x of k)e.append(x);return e;};
const when=t=>t?String(t).slice(5,16).replace('T',' ').replace('-','/'):'';
const PILL={plan_ready:'#c98a1b',ready:'#2f8f6f',deployed:'#2f8f6f',blocked:'#b5473a',failed:'#b5473a',interrupted:'#8a7a5a',cancelled:'#8a8f94'};

function build(){
 ui=el('aside',{id:'patch-center',className:'concierge patch-center'});ui.innerHTML=`
 <header class="cg-head"><span class="cg-avatar" style="background:#2f5d8a">M</span><div class="cg-who"><b>MATT PARK · 패치 총괄</b><small id="pc-state">SNC LOGIX 패치 센터</small></div><button type="button" class="pc-assign-btn" id="pc-assign-open">⚙ 작업 배정</button><button type="button" class="cg-close" id="pc-close" aria-label="패치 센터 닫기">×</button></header>
 <div class="pc-body">
  <div class="pc-ws" id="pc-ws"></div>
  <p class="pc-hint">고르고를 고치고 싶은 점을 적으면 MATT PARK이 <b>계획서</b>를 먼저 보여드립니다. 승인하면 개발 폴더에서 고치고, 검사·GPT 검수를 거친 뒤 <b>「배포」를 누르실 때만</b> 모든 PC 업데이트 대상이 됩니다.</p>
  <textarea id="pc-req" rows="4" maxlength="6000" placeholder="예) 세계 지도에서 런던 이름표를 파란색으로 바꿔줘"></textarea>
  <div class="pc-chips" id="pc-chips"><span id="pc-chips-opts"></span> <span id="pc-chips-text"></span> <button type="button" class="pc-link" id="pc-chips-edit">변경</button></div>
  <div class="pc-row"><button type="button" id="pc-send" class="pc-btn main">패치 요청 보내기</button><span id="pc-msg" class="pc-msg"></span></div>
  <h3 class="pc-h">패치 목록</h3><div id="pc-list" class="pc-list"></div>
  <div id="pc-detail" class="pc-detail" hidden></div>
 </div>`;
 document.body.append(ui);
 $('pc-close').onclick=closePatchCenter;$('pc-send').onclick=send;$('pc-assign-open').onclick=()=>openAssign();$('pc-chips-edit').onclick=()=>openAssign();
}
const msg=(t,bad)=>{const m=$('pc-msg');m.textContent=t||'';m.dataset.bad=bad?'1':'';};
async function send(){const t=$('pc-req').value.trim();if(t.length<4){msg('무엇을 고칠지 4글자 이상 적어주세요.',1);return;}
 $('pc-send').disabled=true;try{const p=await api('/api/patches',{request:t});$('pc-req').value='';msg('접수했습니다 — 계획서를 만드는 중입니다.');await refresh();openDetail(p.id);}catch(e){msg(e.message,1);}finally{$('pc-send').disabled=false;}}
function workspaceBox(w){const box=$('pc-ws');box.innerHTML='';
 if(!w.ready){box.append(el('div',{className:'pc-warn',textContent:w.problem||'개발 폴더가 없습니다.'}),el('button',{type:'button',className:'pc-btn',textContent:'개발 도구 준비(개발 폴더 만들기)',onclick:async e=>{e.target.disabled=true;msg('개발 폴더를 만드는 중입니다(몇 분 걸릴 수 있어요)…');try{await api('/api/patches/prepare',{});msg('개발 폴더가 준비됐습니다.');await refresh();}catch(err){msg(err.message,1);e.target.disabled=false;}}}));return;}
 box.append(el('div',{className:'pc-ok',textContent:'개발 폴더 준비됨 · '+w.branch+' '+w.head+(w.behind?' · 원격보다 '+w.behind+'개 뒤':'')+(w.dirty?' · ⚠ 정리 안 된 변경 있음':'')}));}
function card(p){const c=el('button',{type:'button',className:'pc-card'});c.append(el('b',{textContent:(p.kind==='rollback'?'↩ ':'')+p.title}),el('span',{className:'pc-pill',textContent:p.label,style:'background:'+(PILL[p.status]||'#2f5d8a')}),el('small',{textContent:when(p.created)+' · '+p.id}));if(p.assign)c.append(el('small',{className:'pc-card-chips',textContent:chipLine(state.assign?.options,p.assign)}));c.onclick=()=>openDetail(p.id);return c;}
export async function refresh(){if(!ui)return;try{const s=await api('/api/patches');state.status=s;state.defaults=s.assign;if(!state.optsAt||Date.now()-state.optsAt>20000){try{await loadAssign();}catch{}}workspaceBox(s.workspace);const l=$('pc-list');l.innerHTML='';if(!s.patches.length)l.append(el('p',{className:'pc-empty',textContent:'아직 요청한 패치가 없습니다.'}));for(const p of s.patches)l.append(card(p));
  state.defaults=s.assign;if(!state.optsAt||Date.now()-state.optsAt>20000){try{await loadAssign();}catch{}}const opts=state.assign?.options,df=state.defaults;$('pc-state').textContent=s.active?'작업 중 · 한 번에 한 패치':'대기 중 · 설계 '+(df?SHORT[df.plan.provider]+' '+modelName(opts,df.plan):'')+' / 구현 '+(df?SHORT[df.implement.provider]+' '+modelName(opts,df.implement):'')+' / 검수 '+(df?SHORT[df.review.provider]:'');
  const bad=df&&opts?['plan','implement','review'].filter(k=>!(k==='review'&&df.skipReview)).map(k=>{const a=df[k],o=opts[a.provider];return o&&!o.available?SHORT[a.provider]+'('+STAGES.find(x=>x[0]===k)[1].slice(2)+') '+o.reason:'';}).find(Boolean):'';{const bx=$('pc-chips-opts');bx.innerHTML='';for(let i=0;i<3;i++){const b=el('button',{type:'button',className:'pc-link'+(df&&df.slot===i?' on':''),textContent:'옵션'+(i+1),title:'이 옵션으로 바꾸기'});b.style.cssText='margin-right:4px;font-weight:'+(df&&df.slot===i?'700':'400');b.onclick=async()=>{try{await api('/api/patches/assign',{selectOnly:i});state.optsAt=0;await refresh();}catch(e){msg(e.message,1);}};bx.append(b);}}$('pc-chips-text').textContent=chipLine(opts,df)+(bad?' — ⚠ '+bad:'');$('pc-send').disabled=!s.workspace.ready||!!s.active||!!bad;$('pc-send').title=bad||'';
  if(state.open)await detail();}catch(e){msg(e.message,1);}}
async function openDetail(id){state.open=id;state.logSize=0;$('pc-detail').hidden=false;$('pc-detail').innerHTML='';await detail(true);}
async function detail(first){const id=state.open;if(!id)return;let p;try{p=await api('/api/patches/'+id+'?from='+(first?0:state.logSize));}catch(e){msg(e.message,1);return;}
 const d=$('pc-detail');let logEl=$('pc-log');
 if(first||!logEl||d.dataset.id!==id){d.dataset.id=id;d.innerHTML='';const head=el('div',{className:'pc-dhead'},[el('b',{textContent:p.title}),el('span',{className:'pc-pill',id:'pc-dpill'}),el('button',{type:'button',className:'cg-close',textContent:'×',onclick:()=>{state.open=null;d.hidden=true;}})]);
  d.append(head,el('p',{id:'pc-dnote',className:'pc-note'}),el('div',{id:'pc-dassign',className:'pc-dassign'}),el('div',{id:'pc-plan',className:'pc-plan'}),el('div',{id:'pc-actions',className:'pc-row'}),el('div',{id:'pc-review',className:'pc-review'}),el('h4',{className:'pc-h',textContent:'진행 로그'}),el('pre',{id:'pc-log',className:'pc-log'}));logEl=$('pc-log');}
 $('pc-dpill').textContent=p.label;$('pc-dpill').style.background=PILL[p.status]||'#2f5d8a';$('pc-dnote').textContent=p.note||('요청: '+p.request);
 $('pc-plan').textContent=p.plan?'계획서\n\n'+p.plan:'';$('pc-plan').hidden=!p.plan;
 $('pc-review').textContent=p.review?((p.assign?SHORT[p.assign.review.provider]:'AI')+' 검수 · '+p.verdict+'\n'+p.review):'';
 $('pc-dassign').replaceChildren(...assignBlock(p));$('pc-review').hidden=!p.review;
 if(p.log){const atEnd=logEl.scrollTop+logEl.clientHeight>=logEl.scrollHeight-30;logEl.textContent+=p.log;if(atEnd)logEl.scrollTop=logEl.scrollHeight;}state.logSize=p.logSize;
 const a=$('pc-actions');a.innerHTML='';const B=(t,fn,cls='')=>a.append(el('button',{type:'button',className:'pc-btn '+cls,textContent:t,onclick:async e=>{e.target.disabled=true;try{await fn();await refresh();}catch(err){msg(err.message,1);e.target.disabled=false;}}}));
 if(p.status==='plan_ready'){B('승인 — 구현 시작',async()=>{const ok=await confirmAssign(p);if(!ok)throw new Error('승인을 취소했습니다.');await api('/api/patches/'+p.id+'/approve',{});},'main');B('취소',()=>api('/api/patches/'+p.id+'/cancel',{}));}
 else if(RUNNING.includes(p.status))B('중단(취소)',()=>api('/api/patches/'+p.id+'/cancel',{}));
 else if(p.status==='ready'){B('배포 — 모든 PC 업데이트 대상',async()=>{if(!confirm('이 패치를 배포합니다.\n모든 PC의 「새 버전」 단추로 반영됩니다. 진행할까요?'))return;const r=await api('/api/patches/'+p.id+'/deploy',{});msg(r.note||'배포했습니다.');},'main');B('폐기',()=>api('/api/patches/'+p.id+'/cancel',{}));}
 else if(['blocked','failed','interrupted'].includes(p.status)){B('이어서 다시',()=>api('/api/patches/'+p.id+'/resume',{}),'main');B('배정 변경',async()=>{await confirmAssign(p,true);},'');B('취소',()=>api('/api/patches/'+p.id+'/cancel',{}));}
 else if(p.status==='deployed'&&p.kind!=='rollback')B('이 패치 되돌리기',async()=>{if(!confirm('이 패치를 되돌리는 새 패치를 만듭니다(검사·검수 후 다시 배포 단추로).'))return;await api('/api/patches/'+p.id+'/rollback',{});},'');
}

// ── G52 작업 배정 ──
function assignBlock(p){if(!p.assign)return [];const o=state.assign?.options,out=[el('b',{textContent:'배정'})];
 for(const [k,label] of STAGES.map(x=>[x[0],x[1]])){const a=p.assign[k],ran=p.ran?.[k];const line=label+' · '+(k==='review'&&p.assign.skipReview?'생략 (검수 하지 않음)':chip(o,a))+(ran?.endedAt?' ✓ 실행됨':ran?.startedAt?' … 실행 중':'');out.push(el('div',{className:'pc-dline',textContent:line}));}
 return out;}
// 한 단계 선택 줄(AI · 모델 · 생각 깊이). value={provider,model,effort}
function stageRow(opts,stage,label,sub,value,onChange){const row=el('div',{className:'pc-stage'});row.dataset.stage=stage;
 const ai=el('select',{className:'pc-ai','aria-label':label+' AI'}),md=el('select',{className:'pc-md','aria-label':label+' 모델'}),ef=el('select',{className:'pc-ef','aria-label':label+' 생각 깊이'}),note=el('small',{className:'pc-snote'});
 for(const id of ['claudecode','chatgpt','geminiweb']){const o=opts[id];if(!o)continue;const dis=stage==='implement'&&!o.implementable;const op=new Option((o.available?'● ':'○ ')+PNAME[id]+(dis?' (구현 불가)':!o.available?' (로그인 필요)':''),id);op.disabled=dis;op.title=dis?o.implementReason:o.available?'':o.reason;ai.append(op);}
 ai.value=value.provider;
 const fill=()=>{const o=opts[ai.value],list=o?.models||[];md.replaceChildren();if(ai.value==='chatgpt'||ai.value==='geminiweb')md.append(new Option('기본',''));for(const m of list){const op=new Option(m.name+(m.note?' — '+m.note:'')+(m.isDefault?' · 기본':''),m.id);op.disabled=m.available===false;md.append(op);}
  if(value.model&&!list.some(m=>m.id===value.model)&&value.provider===ai.value)md.append(new Option(value.model,value.model));md.value=[...md.options].some(x=>x.value===value.model)?value.model:(md.options[0]?.value||'');fillEf();};
 const fillEf=()=>{const m=(opts[ai.value]?.models||[]).find(x=>x.id===md.value),ok=m&&Array.isArray(m.efforts)&&m.efforts.length?m.efforts:null;ef.replaceChildren(new Option('기본',''));
  for(const k of ['low','medium','high','xhigh','max']){const op=new Option(EFFORT[k],k);if(ok&&!ok.includes(k)){op.disabled=true;op.title='이 모델은 지원하지 않음';}ef.append(op);}
  ef.value=[...ef.options].some(x=>x.value===value.effort&&!x.disabled)?value.effort:'';const fixed=m&&Array.isArray(m.efforts)&&!m.efforts.length;ef.disabled=!!fixed;if(fixed)ef.title='이 모델은 이름에 생각 깊이가 포함돼 있습니다';
  const hint=[];if(ai.value==='claudecode'&&md.value==='claude-opus-5-5'&&['xhigh','max'].includes(ef.value))hint.push('Opus·'+ef.value+'는 구독 한도를 빨리 씁니다.');if(stage==='implement')hint.push(ai.value==='geminiweb'?'Gemini는 개발 폴더 안의 파일만 고칩니다(명령 실행은 제한). 커밋·검사는 고르고가 대신 합니다.':ai.value==='chatgpt'?'GPT는 개발 폴더 안에서만 고칩니다(네트워크 끔).':'개발 폴더 안에서만 고칩니다.');if(ai.value==='geminiweb'&&(opts.geminiweb?.models||[]).some(m=>m.available===false))hint.push('4 계열·3.1 Pro 중 미제공 모델은 현재 Google 연결에서 열리지 않습니다. Gemini 웹과 제공 모델이 다를 수 있습니다. 계정 확인 후 모델 새로고침을 눌러주세요.');if(!opts[ai.value]?.available)hint.push(opts[ai.value]?.reason||'');note.textContent=hint.filter(Boolean).join(' ');};
 ai.onchange=()=>{value={provider:ai.value,model:'',effort:value.effort};fill();onChange?.();};md.onchange=()=>{value={...value,model:md.value};fillEf();onChange?.();};ef.onchange=()=>{value={...value,effort:ef.value};fillEf();onChange?.();};
 row.append(el('b',{textContent:label}),el('span',{className:'pc-sub',textContent:sub}),ai,md,ef,note);fill();
 row.get=()=>({provider:ai.value,model:md.value,effort:ef.value});return row;}
// 「검수 하지 않음」 체크: 켜면 검수 줄이 흐려지고(값은 보관), 검수 단계를 건너뛴다
function skipBox(row,initial,onChange){const cb=el('input',{type:'checkbox',className:'pc-skip',checked:!!initial}),lab=el('label',{className:'pc-skiplab',style:'display:block;margin:2px 0 6px;font-size:12px'},[cb,document.createTextNode(' 검수 하지 않음 (검사만 통과하면 바로 배포 대기)')]);
 const apply=()=>{row.style.opacity=cb.checked?'.45':'';const ai=row.querySelector('.pc-ai'),md=row.querySelector('.pc-md'),ef=row.querySelector('.pc-ef');ai.disabled=md.disabled=cb.checked;if(cb.checked)ef.disabled=true;else{const f=md.onchange;md.onchange=null;ef.disabled=false;md.onchange=f;md.dispatchEvent(new Event('change'));}onChange?.();};cb.onchange=apply;
 const w=el('div',{},[lab,row]);w.get=()=>cb.checked;w.row=row;w.apply=apply;return w;}
function sameWarn(box,rows,allowBox){const upd=()=>{if(rows.skip?.get()){box.hidden=true;return false;}const imp=rows.implement.get(),rev=rows.review.get(),same=imp.provider===rev.provider;box.hidden=!same;box.querySelector('.pc-same-msg').textContent='검수 AI가 구현 AI와 같습니다 — 독립 검수가 아닙니다.';return same&&!allowBox.checked;};return upd;}
let dlg=null;
async function loadAssign(){const r=await api('/api/patches/assign');state.assign={options:r.options,defaults:r.defaults,preset:r.preset,slots:r.slots,selected:r.selected};state.optsAt=Date.now();return r;}
async function openAssign(tab){if(!ui)build();const r=await loadAssign().catch(e=>{msg(e.message,1);return null;});if(!r)return;
 if(!dlg){dlg=el('dialog',{id:'pc-assign',className:'pc-assign'});document.body.append(dlg);dlg.addEventListener('keydown',e=>e.stopPropagation());}
 let active=Number.isInteger(tab)?tab:r.selected,using=r.selected;const slots=r.slots.map(x=>JSON.parse(JSON.stringify(x)));
 const draw=()=>{const cur=slots[active];dlg.innerHTML='';const wrap=el('div',{className:'pc-assign-in'});wrap.append(el('h3',{textContent:'MATT PARK · 작업 배정'}),el('p',{className:'pc-asub',textContent:'옵션 1·2·3에 설계·구현·검수 배정을 따로 저장해 두고, 「사용 중」으로 고른 옵션이 새 패치 요청에 적용됩니다. 이 PC에 저장됩니다.'}));
  const tabs=el('div',{className:'pc-row pc-tabs'});for(let i=0;i<3;i++){const t=el('button',{type:'button',className:'pc-btn pc-tab'+(i===active?' on':''),style:i===active?'outline:2px solid #2f5d8a;font-weight:700':'',textContent:'옵션 '+(i+1)+(i===using?' ✓ 사용 중':'')});t.onclick=()=>{slots[active]=readCur();active=i;draw();};tabs.append(t);}wrap.append(tabs);const relabel=()=>{[...tabs.children].forEach((b,i)=>{b.textContent='옵션 '+(i+1)+(i===using?' ✓ 사용 중':'');});};
  const rows={};for(const [k,label,sub] of STAGES){rows[k]=stageRow(r.options,k,label,sub,cur[k],()=>chk());if(k==='review'){rows.skip=skipBox(rows[k],cur.skipReview,()=>chk());wrap.append(rows.skip);}else wrap.append(rows[k]);}
  const readCur=()=>({plan:rows.plan.get(),implement:rows.implement.get(),review:rows.review.get(),allowSameReviewer:allow.checked,skipReview:rows.skip.get()});
  const warn=el('div',{className:'pc-same',hidden:true},[el('span',{className:'pc-same-msg'}),el('label',{},[el('input',{type:'checkbox',id:'pc-allow-same',checked:!!cur.allowSameReviewer}),document.createTextNode(' 그래도 같은 AI로 검수')])]);wrap.append(warn);
  const allow=warn.querySelector('input'),same=sameWarn(warn,rows,allow);const m2=el('p',{className:'pc-amsg',id:'pc-amsg'});
  const save=el('button',{type:'button',className:'pc-btn main',textContent:'옵션 '+(active+1)+' 저장'}),use=el('button',{type:'button',className:'pc-btn',textContent:'저장하고 사용'}),preset=el('button',{type:'button',className:'pc-btn',textContent:'박사 기본값'}),close=el('button',{type:'button',className:'pc-btn',textContent:'닫기'});
  const chk=()=>{const blocked=same();save.disabled=use.disabled=blocked;m2.textContent=blocked?'같은 AI로 검수하려면 체크해주세요.':'';};allow.onchange=chk;rows.skip.apply();
  const go=select=>async()=>{save.disabled=use.disabled=true;const saved=active;try{const v=readCur();const out=await api('/api/patches/assign',{...v,slot:saved,select});slots[saved]=v;if(select)using=saved;await refresh();relabel();const done='옵션 '+(saved+1)+(select?'을 저장하고 사용 중으로 지정했습니다.':'을 저장했습니다.')+' 새 패치 요청부터 적용됩니다.';msg(done);m2.textContent=done;chk();}catch(e){m2.textContent=e.message;chk();}};
  save.onclick=go(false);use.onclick=go(true);
  preset.onclick=()=>{slots[active]=JSON.parse(JSON.stringify(r.preset));draw();};close.onclick=()=>dlg.close();
  // Gemini만: 설계·구현·검수를 모두 Gemini로(같은 AI 검수 허용). 모델은 Flash High가 있으면 그것, 없으면 기본.
  const gm=r.options.geminiweb,gOk=gm&&gm.available&&gm.implementable,gList=(gm?.models||[]).filter(m=>m.available!==false),gModel=gList.some(m=>m.id===cur.plan?.model)?cur.plan.model:(gList.find(m=>m.isDefault)?.id||gList.find(m=>m.id==='gemini-3.8-flash-high')?.id||gList[0]?.id||'');
  const gemini=el('button',{type:'button',className:'pc-btn',id:'pc-gemini-only',textContent:'Gemini만',title:gOk?'설계·구현·검수를 모두 Gemini로 채웁니다(저장은 따로 눌러주세요)':(gm?.reason||'Gemini를 쓸 수 없습니다'),disabled:!gOk});
  gemini.onclick=()=>{const g={provider:'geminiweb',model:gModel,effort:''};slots[active]={plan:{...g},implement:{...g},review:{...g},allowSameReviewer:true,skipReview:false};draw();dlg.querySelector('#pc-amsg').textContent='Gemini만으로 채웠습니다 — 검수도 Gemini라 독립 검수는 아닙니다. 「저장하고 사용」을 눌러주세요.';};
  const refreshModels=el('button',{type:'button',className:'pc-btn',id:'pc-refresh-models',textContent:'Gemini 모델 새로고침'});refreshModels.onclick=async()=>{slots[active]=readCur();refreshModels.disabled=true;m2.textContent='Google에서 모델 목록을 확인 중입니다…';try{await api('/api/models/refresh',{});const latest=await loadAssign();r.options=latest.options;draw();dlg.querySelector('#pc-amsg').textContent='모델 목록을 새로고쳤습니다. 현재 연결에서 제공되는 모델만 선택할 수 있습니다.';}catch(e){m2.textContent=e.message;refreshModels.disabled=false;}};
  wrap.append(m2,el('div',{className:'pc-row'},[save,use,gemini,refreshModels,preset,close]));dlg.append(wrap);chk();};
 draw();if(!dlg.open)dlg.showModal();}
// 승인(또는 막힘 뒤 이어서) 직전 확인: 구현·검수 배정을 마지막으로 바꿀 수 있다. 한 번 눌러 진행.
async function confirmAssign(p,onlySave){const r=await loadAssign();const as=p.assign||r.defaults;
 return new Promise(resolve=>{const d=el('dialog',{id:'pc-confirm',className:'pc-assign'});document.body.append(d);d.addEventListener('keydown',e=>e.stopPropagation());
  const wrap=el('div',{className:'pc-assign-in'});wrap.append(el('h3',{textContent:onlySave?'배정 변경':'구현을 시작합니다'}),el('p',{className:'pc-asub',textContent:'설계는 이미 끝났습니다('+chip(r.options,as.plan)+'). 구현·검수를 맡을 AI를 확인하세요.'}));
  const rows={implement:stageRow(r.options,'implement','② 구현','개발 폴더에서 코드 수정',as.implement,()=>chk()),review:stageRow(r.options,'review','③ 검수','독립 확인 · 읽기 전용',as.review,()=>chk())};rows.skip=skipBox(rows.review,as.skipReview,()=>chk());wrap.append(rows.implement,rows.skip);
  const warn=el('div',{className:'pc-same',hidden:true},[el('span',{className:'pc-same-msg'}),el('label',{},[el('input',{type:'checkbox',checked:!!as.allowSameReviewer}),document.createTextNode(' 그래도 같은 AI로 검수')])]);wrap.append(warn);
  const allow=warn.querySelector('input'),same=sameWarn(warn,rows,allow),m2=el('p',{className:'pc-amsg'});
  const go=el('button',{type:'button',className:'pc-btn main',textContent:onlySave?'저장':'이대로 구현 시작'}),no=el('button',{type:'button',className:'pc-btn',textContent:'취소'});
  const chk=()=>{go.disabled=same();m2.textContent=go.disabled?'같은 AI로 검수하려면 체크해주세요.':'';};allow.onchange=chk;rows.skip.apply();
  go.onclick=async()=>{go.disabled=true;try{await api('/api/patches/'+p.id+'/assign',{implement:rows.implement.get(),review:rows.review.get(),allowSameReviewer:allow.checked,skipReview:rows.skip.get()});d.close();d.remove();resolve(true);}catch(e){m2.textContent=e.message;go.disabled=false;}};
  no.onclick=()=>{d.close();d.remove();resolve(false);};wrap.append(m2,el('div',{className:'pc-row'},[go,no]));d.append(wrap);chk();d.showModal();});}
export async function openPatchCenter(){if(!ui)build();ui.classList.add('on');document.body.classList.add('concierge-on');msg('');await refresh();clearInterval(state.timer);state.timer=setInterval(()=>{if(ui?.classList.contains('on'))refresh();},2500);}
export function closePatchCenter(){if(!ui)return;ui.classList.remove('on');document.body.classList.remove('concierge-on');clearInterval(state.timer);}
window.__gorgoPatch={open:openPatchCenter,close:closePatchCenter,openAssign,isOpen:()=>!!ui?.classList.contains('on'),refresh};
