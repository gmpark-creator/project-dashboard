// 독서 화면의 책 공급·쪽 나누기·올리기 (박사 지시 2026-11-11: 소설을 1화씩 올린다 · 어떤 문서 형식이든 올릴 수 있어야 한다).
// - 올린 문서 한 개 = 한 화(episode). 설치 앱 서버의 도서관 API(/api/library/books)에 저장되고 3대 PC 자료 동기화를 따른다.
// - 서버가 문서 형식별로 글만 뽑아 준다(TXT·MD·DOCX·EPUB·HWP·HWPX·DOC·RTF·HTML·ODT·PDF 등, 그 밖의 글 파일도 시도).
// - 긴 글은 이 화면의 실제 책 쪽 크기를 재어 한 쪽씩 자동으로 나눈다(paginate). 샘플(예시 1번 독서)은 미리 나눈 10쪽 그대로.
const collator=new Intl.Collator('ko',{numeric:true,sensitivity:'base'});
export const naturalCompare=(a,b)=>collator.compare(a,b);
const SAMPLE_URL='data/reading-books.json';

const textCache=new Map();
async function api(url,options){let res,data;try{res=await fetch(url,{cache:'no-store',...options});}catch{throw Error('NO_SERVER');}
  try{data=await res.json();}catch{throw Error('NO_SERVER');}if(!res.ok)throw Error(data?.error||('HTTP '+res.status));return data;}

// 작품 목차: 연재 작품(data/reading-works/index.json) → 내가 올린 문서 → 예시 순서.
// 화(episode) 하나 = {id,title,format,source,work(작품 id),...}. 작품 하나 = {id,title,author,status,intro,eps[]}.
const WORKS_DIR='data/reading-works/';
export async function listLibrary(){
  const works=[];
  try{const r=await fetch(WORKS_DIR+'index.json',{cache:'no-store'});if(r.ok){const j=await r.json();
    for(const w of j.works||[]){const eps=(w.episodes||[]).map(e=>({id:'work:'+w.id+':'+e.file,title:e.title,format:'연재',source:'work',work:w.id,n:e.n,extra:!!e.extra,url:WORKS_DIR+w.id+'/'+e.file}));
      if(eps.length)works.push({id:w.id,title:w.title,author:w.author||'',status:w.status||'',intro:w.intro||'',missing:w.missing||[],eps});}}}catch{}
  const up=[];
  try{const j=await api('/api/library/books');for(const b of j.books||[])up.push({id:b.id,title:b.title,format:b.format,source:'server',work:'uploads',addedAt:b.addedAt});}catch{}
  up.sort((a,b)=>naturalCompare(a.title,b.title)||String(a.addedAt).localeCompare(String(b.addedAt)));
  if(up.length)works.push({id:'uploads',title:'내가 올린 문서',author:'',status:'',intro:'직접 올린 문서입니다. 파일 이름의 숫자 순서(1화, 2화 … 10화)대로 정렬됩니다.',missing:[],eps:up});
  try{const r=await fetch(SAMPLE_URL,{cache:'no-store'});if(r.ok){const j=await r.json();const sm=[];
    for(const b of j.books||[])if(b&&Array.isArray(b.pages)&&b.pages.length)sm.push({id:'sample:'+b.id,title:b.title,format:'예시',source:'sample',work:'sample',fixed:b.pages.map((p,i)=>({n:p.n??i+1,text:String(p.text??'')}))});
    if(sm.length)works.push({id:'sample',title:'예시',author:'',status:'',intro:'독서 화면을 확인하기 위한 예시 글입니다.',missing:[],eps:sm});}}catch{}
  return {works,eps:works.flatMap(w=>w.eps)};
}
export const listEpisodes=async()=>(await listLibrary()).eps;

// 마크다운 → 읽기 좋은 글. 본문 글자는 그대로 두고 표시 기호만 걷는다(머리글 #, 굵게 **, 인용 >, 목록 -, 구분선 ---, 표 |, 삽화 참고 주석 <!-- -->).
export function mdToText(md){
  const src=String(md).replace(/^﻿/,'').replace(/\r\n?/g,'\n').replace(/<!--[\s\S]*?-->/g,'');
  const out=[];
  for(let line of src.split('\n')){
    line=line.replace(/\s+$/,'');
    if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)){out.push('','* * *','');continue;}
    if(line.includes('|')&&/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line))continue;
    if(/^\s*\|.*\|\s*$/.test(line))line=line.trim().slice(1,-1).split('|').map(c=>c.trim()).join('  ·  ');
    const h=/^\s{0,3}#{1,6}\s+(.*)$/.exec(line);if(h){out.push('',h[1].trim(),'');continue;}
    line=line.replace(/^\s*(?:>\s?)+/,'').replace(/^(\s*)[-*+]\s+/,'$1• ');
    out.push(line);
  }
  return out.join('\n').replace(/\*\*(.+?)\*\*/g,'$1').replace(/__(.+?)__/g,'$1').replace(/(?<![\w*])\*(?![\s*])([^*\n]+?)\*(?![\w*])/g,'$1').replace(/`([^`\n]+)`/g,'$1').replace(/\n{3,}/g,'\n\n').trim();
}

// 한 화의 글 가져오기 → {text} | {message}
export async function fetchText(ep){
  if(ep.source==='sample')return {text:ep.fixed.map(p=>p.text).join('\n\n')};
  if(textCache.has(ep.id))return textCache.get(ep.id);
  let out;
  if(ep.source==='work'){
    try{const res=await fetch(ep.url,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const text=mdToText(await res.text());
      out=text?{text}:{message:'이 회차의 글이 비어 있어요.'};}
    catch(e){out={message:'이 회차를 불러오지 못했어요. ('+e.message+')'};}
    if(out.text)textCache.set(ep.id,out);return out;
  }
  try{const j=await api('/api/library/books/'+encodeURIComponent(ep.id)+'/read');
    out=j.kind==='text'&&j.text?{text:j.text}:{message:'이 문서에서는 글자를 뽑지 못했어요(스캔한 그림 PDF일 수 있어요). 글이 들어 있는 TXT·DOCX·HWP 등으로 다시 올려주세요. 원본은 자료함에 보존되어 있어요.'};}
  catch(e){out={message:e.message==='NO_SERVER'?'설치된 고르고 앱에서만 올린 문서를 읽을 수 있어요.':e.message};}
  if(out.text)textCache.set(ep.id,out);return out;
}

// 쪽 나누기: metrics = {w,h,font,line,family} (한 쪽 글 영역의 실제 크기). 반환 [{n,text,start}]
export function paginate(text,m){
  const t=String(text).replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();if(!t)return [{n:1,text:'',start:0}];
  const meas=document.createElement('div');meas.setAttribute('aria-hidden','true');
  meas.style.cssText='position:fixed;left:-99999px;top:0;overflow:hidden;visibility:hidden;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;box-sizing:border-box;width:'+m.w+'px;height:'+m.h+'px;font:400 '+m.font+'px/'+m.line+' '+m.family;
  document.body.append(meas);
  const fits=s=>{meas.textContent=s;return meas.scrollHeight<=meas.clientHeight+1;};
  const pages=[];let pos=0;
  try{
    while(pos<t.length){
      while(pos<t.length&&/[\n \t]/.test(t[pos]))pos++;if(pos>=t.length)break;
      const rest=t.slice(pos,pos+3000);let cut;
      if(fits(rest)&&pos+3000>=t.length)cut=rest.length;
      else{let lo=1,hi=Math.min(rest.length,3000);while(lo<hi){const mid=(lo+hi+1)>>1;if(fits(rest.slice(0,mid)))lo=mid;else hi=mid-1;}cut=lo;
        if(pos+cut<t.length){const min=Math.floor(cut*.6);let nl=-1,sent=-1,ws=-1;
          for(let i=cut;i>=min;i--){const c=rest[i-1],nx=rest[i];if(nl<0&&c==='\n'){nl=i;break;}
            if(sent<0&&/[.!?。…”’"')\]]/.test(c)&&(nx===' '||nx==='\n'))sent=i;if(ws<0&&/\s/.test(c))ws=i;}
          cut=nl>0?nl:sent>0?sent:ws>0?ws:cut;}}
      const piece=rest.slice(0,cut).trimEnd();pages.push({n:pages.length+1,text:piece,start:pos});pos+=Math.max(1,cut);
    }
  }finally{meas.remove();}
  return pages.length?pages:[{n:1,text:'',start:0}];
}
export const indexOfOffset=(pages,offset)=>{let k=0;for(let i=0;i<pages.length;i++){if((pages[i].start??0)<=offset)k=i;else break;}return k;};

// 읽던 자리 기억(글자 위치로 저장 → 화면 크기가 바뀌어 쪽이 달라져도 같은 자리)
const posKey=id=>'gorgo-reading-pos:'+id;
export function savePos(ep,pages,i){try{localStorage.setItem(posKey(ep.id),String(pages[i]?.start??0));}catch{}}
export function loadPos(ep){try{const n=Number(localStorage.getItem(posKey(ep.id)));return Number.isFinite(n)&&n>=0?n:0;}catch{return 0;}}
const EP_KEY='gorgo-reading-ep';
export const lastEpisodeId=()=>{try{return localStorage.getItem(EP_KEY)||'';}catch{return '';}};
export const rememberEpisode=id=>{try{localStorage.setItem(EP_KEY,id);}catch{}};

// 문서 올리기(여러 개 한꺼번에). 반환 {added:[{id,title}], errors:[문구]}
export async function uploadFiles(files){
  const added=[],errors=[];
  for(const file of files){
    if(file.size>32*1024*1024){errors.push(file.name+': 32MB를 넘어요.');continue;}
    try{const r=await api('/api/library/books',{method:'POST',headers:{'X-Gorgo-Meta':encodeURIComponent(JSON.stringify({originalName:file.name,mime:file.type||'application/octet-stream'}))},body:file});added.push({id:r.id,title:r.title});}
    catch(e){errors.push(file.name+': '+(e.message==='NO_SERVER'?'설치된 고르고 앱에서만 올릴 수 있어요.':e.message));}
  }
  return {added,errors};
}

// 읽은 회차 표시(○ 안 읽음 / ✓ 읽음) · 글자 크기 배율
const DONE_KEY='gorgo-reading-done',FS_KEY='gorgo-reading-fs';
const doneSet=()=>{try{const a=JSON.parse(localStorage.getItem(DONE_KEY)||'[]');return new Set(Array.isArray(a)?a:[]);}catch{return new Set();}};
export const isDone=id=>doneSet().has(id);
export const markDone=id=>{try{const s=doneSet();if(s.has(id))return false;s.add(id);localStorage.setItem(DONE_KEY,JSON.stringify([...s]));return true;}catch{return false;}};
export const FONT_SCALES=[.85,1,1.15,1.3,1.5];
export const getFontStep=()=>{try{const raw=localStorage.getItem(FS_KEY),n=raw===null||raw===''?NaN:Number(raw);return Number.isInteger(n)&&n>=0&&n<FONT_SCALES.length?n:1;}catch{return 1;}};
export const setFontStep=n=>{try{localStorage.setItem(FS_KEY,String(n));}catch{}};
