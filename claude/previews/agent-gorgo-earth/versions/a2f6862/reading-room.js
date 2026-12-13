// 해운대도서관 열람실 + 독서 모드 (박사 지시 2026-11-11)
// 도서관 로비의 「열람실로 이동」 → 열람실 내부(3D 방)로 화면 전환 → 독서 화면(움직임·고정·확대·독서 집중)(구: 영화관: 고르고가 좌석에 앉아 스크린으로 읽기).
// 책 내용은 data/reading-books.json 한 곳. books[].pages[].text 만 바꾸면 두 모드 모두에 반영된다.
import * as THREE from 'three';
import {THEMES} from './rooms.js';
import './rooms-places.js';
import {openInterior,closeInterior} from './interior.js';
import {makePerson} from './people.js';
import {listLibrary,fetchText,paginate,indexOfOffset,savePos,loadPos,lastEpisodeId,rememberEpisode,uploadFiles,isDone,markDone,FONT_SCALES,getFontStep,setFontStep} from './reading-source.js';

const FONT="'Noto Sans KR','Malgun Gothic',sans-serif",SERIF="'Noto Serif KR','Batang',serif";
export const READING_ID='haeundae-reading';
// 열람실 방 테마: 도서관 로비와 같은 따뜻한 서가 톤 + 이름만 열람실.
if(THEMES['haeundae-library']&&!THEMES[READING_ID]){const base=THEMES['haeundae-library'];THEMES[READING_ID]={...base,view:'campus',build(r){base.build(r);}};}

// ── 책 데이터·쪽 나누기·올리기는 reading-source.js ──
const pageText=(book,i)=>String(book.pages[i]?.text??'');

// 모드 공통 상태: 한 번에 하나의 독서 화면만 연다.
let active=null;
function close(){if(!active)return;const a=active;active=null;a.destroy();a.onClosed?.();window.__gorgoReading=null;}

const CSS=`.rd-layer{position:fixed;inset:0;z-index:70;font-family:${FONT};color:#fffaf0}
.rd-bar{position:absolute;left:0;right:0;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 16px;pointer-events:none}
.rd-bar>*{pointer-events:auto}.rd-bar strong{flex:1;min-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
.rd-btn{border:0;border-radius:999px;padding:10px 16px;min-height:42px;font:800 14px ${FONT};cursor:pointer;background:#fffaf0e6;color:#2f4c45;box-shadow:0 2px 10px #0004}
.rd-btn:disabled{opacity:.4;cursor:default}.rd-btn:focus-visible{outline:3px solid #e8784e;outline-offset:2px}
.rd-nav{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;justify-content:center;gap:14px;padding:14px 16px calc(14px + env(safe-area-inset-bottom))}
.rd-count{min-width:84px;text-align:center;font-weight:800;font-size:15px;text-shadow:0 1px 6px #000a}
.rd-basic{background:#2b3a34 radial-gradient(ellipse at 50% 35%,#3f5a4f 0,#24332d 70%)}
.rd-book{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(1180px,calc(100vw - 24px));height:min(76vh,780px);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr);background:#fbf4e2;border-radius:8px;box-shadow:0 22px 60px #0008,0 0 0 8px #7a5532,0 0 0 11px #5a3a1f;overflow:hidden}
.rd-book[data-span="1"]{grid-template-columns:1fr;width:min(560px,calc(100vw - 24px))}
.rd-page{position:relative;display:flex;flex-direction:column;min-height:0;padding:44px 48px 22px;color:#2a2620;min-width:0}
.rd-left{background:linear-gradient(90deg,#fbf4e2 0,#fbf4e2 92%,#e4d6b3 100%);box-shadow:inset -22px 0 26px -20px #8a7648}
.rd-right{background:linear-gradient(270deg,#fbf4e2 0,#fbf4e2 92%,#e4d6b3 100%);box-shadow:inset 22px 0 26px -20px #8a7648}
.rd-book[data-span="1"] .rd-left{box-shadow:none;background:#fbf4e2}
.rd-book[hidden],.rd-page[hidden]{display:none}.rd-page .rd-text{flex:1;min-height:0;overflow:auto;font:400 calc(19px*var(--rd-fs,1))/1.95 ${SERIF};white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere}
.rd-page .rd-folio{padding-top:10px;text-align:center;font:600 13px ${FONT};color:#8c7f63;min-height:20px}
.rd-cinema{background:#f3dfb4}.rd-cinema.rd-focus{background:#2b3a34 radial-gradient(ellipse at 50% 35%,#3f5a4f 0,#24332d 70%)}
.rd-hint{position:absolute;left:16px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:2;padding:7px 12px;border-radius:999px;background:#2f4c45cc;color:#fffaf0;font:700 12px ${FONT};pointer-events:none;transition:opacity .6s}.rd-hint.off{opacity:0}
.rd-eps{max-width:190px;border:0;border-radius:999px;padding:9px 12px;min-height:42px;font:800 13px ${FONT};background:#fffaf0e6;color:#2f4c45;box-shadow:0 2px 10px #0004;cursor:pointer}.rd-eps:focus-visible{outline:3px solid #e8784e;outline-offset:2px}
.rd-up{font-size:13px;padding:9px 14px}.rd-sm{font-size:13px;padding:8px 12px;min-height:38px}.rd-fs{display:flex;gap:4px}.rd-fs .rd-btn{padding:8px 11px}.rd-intro{position:absolute;left:16px;top:70px;z-index:4;width:min(440px,calc(100vw - 32px));max-height:60vh;overflow:auto;padding:16px 18px;border-radius:14px;background:#2f4c45f5;color:#fffaf0;box-shadow:0 8px 28px #0007;font:500 14px/1.7 ${FONT}}.rd-intro[hidden]{display:none}.rd-intro h3{margin:0 0 4px;font:800 18px ${FONT}}.rd-intro .meta{margin:0 0 8px;color:#f1d9a0;font-weight:700;font-size:13px}.rd-intro p{margin:0 0 8px}.rd-toast{position:absolute;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3;max-width:min(560px,calc(100vw - 32px));padding:10px 16px;border-radius:14px;background:#2f4c45f2;color:#fffaf0;font:700 13px/1.5 ${FONT};box-shadow:0 6px 20px #0006;text-align:center}.rd-toast[hidden]{display:none}
.rd-modes{display:flex;gap:4px;padding:3px;border-radius:999px;background:#fffaf0cc;box-shadow:0 2px 10px #0004;flex:none}
.rd-modes button{border:0;border-radius:999px;padding:8px 14px;min-height:36px;font:800 13px ${FONT};cursor:pointer;background:transparent;color:#2f4c45;white-space:nowrap}
.rd-modes button.on{background:#2f4c45;color:#fffaf0}.rd-modes button:focus-visible{outline:3px solid #e8784e;outline-offset:2px}
@media(max-width:700px){.rd-eps{max-width:44vw}.rd-bar strong{display:none}.rd-bar{gap:6px;padding:10px 12px}.rd-btn{min-height:38px;padding:8px 12px}.rd-up{order:5}.rd-modes{order:2;margin-left:auto}.rd-modes button{padding:7px 10px;font-size:12px}}
@media(max-width:760px){.rd-book{top:200px;bottom:84px;height:auto;transform:translateX(-50%)}.rd-page{padding:30px 26px 16px}.rd-page .rd-text{font-size:calc(17px*var(--rd-fs,1))}}`;
let styled=false;
function layer(cls,title,hint){
  if(!styled){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);styled=true;}
  const el=document.createElement('div');el.className='rd-layer '+cls;el.setAttribute('role','dialog');el.setAttribute('aria-label',title);
  el.innerHTML='<div class="rd-bar"><button type="button" class="rd-btn" data-act="back">← 도서관으로</button><strong></strong></div><div class="rd-nav"><button type="button" class="rd-btn" data-act="prev" aria-label="이전 쪽">◀ 이전</button><span class="rd-count" aria-live="polite"></span><button type="button" class="rd-btn" data-act="next" aria-label="다음 쪽">다음 ▶</button></div>';
  el.querySelector('strong').textContent=title+(hint?' · '+hint:'');document.body.append(el);return el;
}

// 하나의 독서 화면 · 네 가지 보기: 움직임(전체 장면, 살짝 흔들림) / 고정(전체 장면 정지) / 확대(독서판을 크게) / 독서 집중(좌우 두 쪽 책 펼침)
const VIEWS=['move','fixed','zoom1','zoom2','focus'],VIEW_KEY='gorgo-reading-view';
const VIEW_LABEL={move:'움직임',fixed:'고정',zoom1:'확대1',zoom2:'확대2',focus:'독서 집중'};
const getView=()=>{try{let v=localStorage.getItem(VIEW_KEY);if(v==='zoom')v='zoom1';return VIEWS.includes(v)?v:'move';}catch{return 'move';}};

// ── 스크린 보기: 오후 햇살이 드는 서재 — 맨 앞자리 왕좌 같은 의자에 혼자 앉은 고르고가 앞벽의 큰 독서판으로 읽는다 ──
function wrapLines(ctx,text,maxW){const out=[];for(const para of text.split('\n')){if(!para.trim()){out.push('');continue;}let line='';for(const word of para.split(/(\s+)/)){const t=line+word;if(ctx.measureText(t).width>maxW&&line.trim()){out.push(line.trimEnd());line=word.trimStart();}else line=t;}out.push(line.trimEnd());}return out;}
function paintBoard(canvas,book,i){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f8efd8');g.addColorStop(1,'#efe1c0');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#c9ac78';ctx.lineWidth=5;ctx.strokeRect(34,34,W-68,H-68);
  ctx.fillStyle='#8a6a3f';ctx.font=`700 34px ${FONT}`;ctx.textBaseline='alphabetic';ctx.fillText(book.title,96,108);
  ctx.textAlign='right';ctx.fillText((i+1)+' / '+book.pages.length,W-96,108);ctx.textAlign='left';
  const text=pageText(book,i),maxW=W-2*130,top=170,bottom=H-110;let size=60,lines;
  for(;size>=26;size-=2){ctx.font=`500 ${size}px ${SERIF}`;lines=wrapLines(ctx,text,maxW);if(lines.length*size*1.7<=bottom-top)break;}
  ctx.fillStyle='#2e2a22';ctx.font=`500 ${size}px ${SERIF}`;lines.forEach((l,k)=>ctx.fillText(l,130,top+size*1.3+k*size*1.7));
}
async function openReader({onClosed}={}){
  if(active)return;const lib=await listLibrary();let eps=lib.eps,works=lib.works;if(!eps.length)return;
  let fontStep=getFontStep(),epIdx=Math.max(0,eps.findIndex(e=>e.id===lastEpisodeId())),book={id:'',title:eps[epIdx].title,pages:[{n:1,text:''}],text:'',ep:null},total=1,rpT=0,repageFn=null;
  const el=layer('rd-cinema',book.title,'');const mount=document.createElement('div');mount.style.cssText='position:absolute;inset:0';el.prepend(mount);
  const state={i:0,view:getView(),u:0}; // u = 움직임 보기에서 마우스 휠로 정하는 확대 정도(0=전체 장면, 1=확대 보기와 같음, 최대 1.4)
  el.querySelector('.rd-bar strong').after(Object.assign(document.createElement('div'),{className:'rd-modes',innerHTML:VIEWS.map(v=>'<button type="button" role="radio" data-view="'+v+'" aria-checked="false">'+VIEW_LABEL[v]+'</button>').join('')}));el.querySelector('.rd-modes').setAttribute('role','radiogroup');el.querySelector('.rd-modes').setAttribute('aria-label','독서 화면');
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}catch{el.remove();return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor('#f3dfb4');mount.append(renderer.domElement);
  const scene=new THREE.Scene();scene.fog=new THREE.Fog('#f1dcae',20,46);const camera=new THREE.PerspectiveCamera(48,1,.1,70);
  const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}),B=(w,h,d,x,y,z,c,p=scene,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c,o):c);m.position.set(x,y,z);p.add(m);return m;};
  const GOLD='#d2a53c',WOOD='#7a4f2a',DARK='#5a3a1f',RED='#8c2f3a';
  const RW=18,FRONT=-9,BACK=9,H=7.4;
  // 바닥(마룻판) · 벽 · 천장 · 러그
  const fc=document.createElement('canvas');fc.width=512;fc.height=512;{const c=fc.getContext('2d');c.fillStyle='#b98a52';c.fillRect(0,0,512,512);for(let k=0;k<16;k++){c.fillStyle=k%2?'#c29559':'#ae7f48';c.fillRect(k*32,0,30,512);for(let j=0;j<4;j++){c.fillStyle='#00000012';c.fillRect(k*32,(j*131+k*47)%512,30,2);}}}
  const ft=new THREE.CanvasTexture(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(5,6);ft.colorSpace=THREE.SRGBColorSpace;
  B(RW,.2,BACK-FRONT,0,-.1,(BACK+FRONT)/2,new THREE.MeshStandardMaterial({map:ft,roughness:.55}));
  B(RW,.2,BACK-FRONT,0,H+.1,(BACK+FRONT)/2,'#e8d6ae');
  B(.3,H,BACK-FRONT,-RW/2,H/2,(BACK+FRONT)/2,'#ecdcb6');B(.3,H,BACK-FRONT,RW/2,H/2,(BACK+FRONT)/2,'#ecdcb6');B(RW,H,.3,0,H/2,FRONT-.15,'#e6d3a8');B(RW,H,.3,0,H/2,BACK+.15,'#e6d3a8');
  B(RW,.55,.12,0,.28,FRONT+.02,WOOD);for(const s of[-1,1])B(.12,.55,BACK-FRONT,s*(RW/2-.02),.28,(BACK+FRONT)/2,WOOD);
  B(7,.04,5.4,0,.02,1.4,M('#9c3b45',{roughness:.95}));B(6.4,.045,4.8,0,.03,1.4,M('#c7a45a',{roughness:.95}));B(6,.05,4.4,0,.035,1.4,M('#8c2f3a',{roughness:.95}));
  // 큰 창(양쪽 벽) + 햇살: 따뜻한 해 + 창빛 판 + 비스듬한 빛줄기
  scene.add(new THREE.AmbientLight('#ffe9c4',.95));scene.add(new THREE.HemisphereLight('#fff1d0','#b88a55',.55));
  const sun=new THREE.DirectionalLight('#ffd89a',2.6);sun.position.set(-12,9,-4);sun.target.position.set(0,0,0);scene.add(sun,sun.target);
  const sun2=new THREE.DirectionalLight('#ffe3b0',1.0);sun2.position.set(10,7,3);scene.add(sun2);
  for(const side of[-1,1])for(const z of[-5.2,-0.6,4]){const wx=side*(RW/2-.12);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(2.2,4.4),new THREE.MeshBasicMaterial({color:'#fff3cf',toneMapped:false}));glass.position.set(wx,3.7,z);glass.rotation.y=-side*Math.PI/2;scene.add(glass);
    B(.14,.14,2.5,wx,5.95,z,WOOD);B(.14,.14,2.5,wx,1.45,z,WOOD);B(.14,4.5,.12,wx,3.7,z-1.15,WOOD);B(.14,4.5,.12,wx,3.7,z+1.15,WOOD);B(.14,4.4,.08,wx,3.7,z,DARK);B(.3,.2,2.7,wx-side*.08,1.35,z,'#8a5b32');
    const beam=new THREE.Mesh(new THREE.PlaneGeometry(2.4,13),new THREE.MeshBasicMaterial({color:'#ffe0a0',transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));beam.position.set(wx-side*4.2,3.0,z+.6);beam.rotation.order='YXZ';beam.rotation.set(0,-side*Math.PI/2,side*.9);scene.add(beam);}
  // 서가(앞벽 양옆·뒷벽·안쪽 벽): 색색의 책등
  const COLORS=['#8c3b3b','#3f6a52','#42587d','#b9863c','#6c4a7a','#a2563c','#2f5f66','#c3a25a'];
  function shelf(x,z,ry,w=3,h=5.2){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);B(w,h,.2,0,h/2,-.15,DARK,g);let seed=Math.abs(Math.floor(x*13+z*7))+3;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
    const rows=5;for(let r=0;r<rows;r++){const y=.45+r*(h-.7)/rows;B(w-.1,.07,.52,0,y-.05,0,WOOD,g);let cx=-w/2+.2;while(cx<w/2-.25){const bw=.08+rnd()*.12,bh=.5+rnd()*.35;B(bw,bh,.34,cx+bw/2,y+bh/2,.04,COLORS[Math.floor(rnd()*COLORS.length)],g);cx+=bw+.012;}}return g;}
  for(const s of[-1,1]){shelf(s*6.0,FRONT+.5,0);}shelf(-8.55,6.4,Math.PI/2);shelf(8.55,6.4,-Math.PI/2);shelf(-5.8,BACK-.35,Math.PI);shelf(5.8,BACK-.35,Math.PI);
  // 앞벽 가운데 큰 독서판(글이 나오는 곳): 나무 액자 + 위쪽 램프
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const SW=7.6,SH=SW*9/16,SY=3.5,SZ=FRONT+.1;
  const boardMesh=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));boardMesh.position.set(0,SY,SZ+.14);const boardGrp=new THREE.Group();scene.add(boardGrp);boardGrp.add(boardMesh); // 확대2에서는 독서판 묶음이 앞으로 나온다
  B(SW+.7,SH+.7,.16,0,SY,SZ,WOOD,boardGrp);B(SW+.4,.12,.22,0,SY+SH/2+.2,SZ+.04,GOLD,boardGrp);B(SW+.4,.12,.22,0,SY-SH/2-.2,SZ+.04,GOLD,boardGrp);for(const s of[-1,1])B(.12,SH+.5,.22,s*(SW/2+.2),SY,SZ+.04,GOLD,boardGrp);
  B(SW+1.6,.14,.5,0,SY+SH/2+.62,SZ+.2,DARK,boardGrp);for(const s of[-1,1]){B(.5,.18,.3,s*1.8,SY+SH/2+.45,SZ+.45,GOLD,boardGrp);const pl=new THREE.PointLight('#ffd9a0',5,7,2);pl.position.set(s*1.8,SY+SH/2+.2,SZ+.8);boardGrp.add(pl);}
  // 왕좌 같은 의자: 높은 등받이·금 장식·붉은 방석·팔걸이·발받침. 고르고는 맨 앞자리에 혼자 앉는다.
  const throne=new THREE.Group(),TZ=0.3;throne.position.set(0,0,TZ);scene.add(throne);
  B(1.5,.16,1.3,0,.36,0,WOOD,throne);B(1.3,.22,1.1,0,.55,0,RED,throne);B(1.5,.1,1.4,0,.08,0,DARK,throne);for(const x of[-.66,.66])for(const z of[-.58,.58])B(.14,.36,.14,x,.18,z,DARK,throne);
  B(1.5,.78,.2,0,.9,.66,RED,throne);B(1.64,.12,.28,0,1.35,.66,GOLD,throne);for(const x of[-.78,.78]){B(.16,1.2,.26,x,1.0,.66,WOOD,throne);const f=new THREE.Mesh(new THREE.SphereGeometry(.14,14,10),M(GOLD,{metalness:.5,roughness:.35}));f.position.set(x,1.72,.66);throne.add(f);}
  for(const x of[-.8,.8]){B(.2,.14,1.15,x,.95,.05,WOOD,throne);B(.22,.34,.14,x,.76,.55,WOOD,throne);const cap=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),M(GOLD,{metalness:.5,roughness:.35}));cap.position.set(x,.98,-.5);throne.add(cap);}
  B(1.1,.16,.6,0,.08,-1.1,RED,throne);
  const gorgo=makePerson({});gorgo.rotation.y=Math.PI;gorgo.position.set(0,.66-.19*2.2,TZ-.02);const ud=gorgo.userData;ud.legs.forEach(l=>{l.rotation.x=-Math.PI/2;});ud.arms.forEach(a=>{a.rotation.x=-.9;});scene.add(gorgo);
  // 먼지 알갱이(햇살 속)
  const N=70,dp=new Float32Array(N*3);for(let k=0;k<N;k++){dp[k*3]=(Math.random()-.5)*14;dp[k*3+1]=.6+Math.random()*5;dp[k*3+2]=-7+Math.random()*12;}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#fff0c4',size:.06,transparent:true,opacity:.7,depthWrite:false}));scene.add(dust);
  // 독서 집중용 책 펼침면(같은 화면 위에 겹쳐 보이고, 이때는 3D 그리기를 멈춘다)
  el.insertAdjacentHTML('beforeend','<article class="rd-book" id="rd-book" hidden><section class="rd-page rd-left" aria-label="왼쪽 쪽"><div class="rd-text" tabindex="0"></div><div class="rd-folio"></div></section><section class="rd-page rd-right" aria-label="오른쪽 쪽"><div class="rd-text" tabindex="0"></div><div class="rd-folio"></div></section></article>');
  const bookEl=el.querySelector('#rd-book'),bpages=[...bookEl.querySelectorAll('.rd-page')];
  const spanNow=()=>innerWidth>=760?2:1,align=i=>i-(i%spanNow());
  const paintBook=()=>{const span=spanNow();state.i=align(state.i);bookEl.dataset.span=span;
    bpages.forEach((pg,k)=>{const idx=state.i+k,show=k<span&&idx<total;pg.hidden=k>=span;pg.classList.toggle('blank',!show);pg.querySelector('.rd-text').textContent=show?pageText(book,idx):'';pg.querySelector('.rd-text').scrollTop=0;pg.querySelector('.rd-folio').textContent=show?(book.pages[idx].n??idx+1):'';});};
  // 카메라: 모드별 목표 — 움직임(전체 장면+살짝 흔들림) / 고정(전체 장면 정지) / 확대(독서판을 크게, 정지) / 독서 집중(책 펼침)
  const WIDE={pos:new THREE.Vector3(0,3.9,TZ+4.5),look:new THREE.Vector3(0,SY-2.55,SZ)},ZOOM={pos:new THREE.Vector3(0,3.55,TZ+3.4),look:new THREE.Vector3(0,SY-.25,SZ)};
  const fovAt=(zoomed)=>{if(zoomed){const dist=ZOOM.pos.distanceTo(boardMesh.position),hf=2*Math.atan(SW*.5/.72/dist);return THREE.MathUtils.clamp(2*Math.atan(Math.tan(hf/2)/camera.aspect)*180/Math.PI,22,80);}return camera.aspect<1?72:55;};
  const uOf=v=>v==='move'||v==='fixed'?state.u:(v==='zoom1'||v==='focus'?1:0);
  // 확대2: 고르고·왕좌가 보이는 구도 그대로, 독서판이 앞(의자 쪽)으로 나와 커진다
  const Z2={pos:new THREE.Vector3(0,3.75,TZ+4.4),look:new THREE.Vector3(0,SY-1.7,SZ+5.2)},BOARD_FWD=3.5;
  const tmpP=new THREE.Vector3(),tmpL=new THREE.Vector3();
  const camFor=v=>{if(v==='zoom2')return {pos:Z2.pos,look:Z2.look,fov:camera.aspect<1?74:52};const u=uOf(v),k=Math.min(1,u);tmpP.copy(WIDE.pos).lerp(ZOOM.pos,k);tmpL.copy(WIDE.look).lerp(ZOOM.look,k);return {pos:tmpP,look:tmpL,fov:(fovAt(false)+(fovAt(true)-fovAt(false))*k)/(u>1?1+(u-1)*1.5:1)};};
  const fovOf=v=>camFor(v).fov;
  const cur={pos:camFor(state.view).pos.clone(),look:camFor(state.view).look.clone(),fov:55};let px=0,py=0;
  const onMove=e=>{px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;};addEventListener('pointermove',onMove);
  const resize=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;cur.fov=fovOf(state.view);camera.fov=cur.fov;camera.updateProjectionMatrix();if(state.view==='focus')paintBook();clearTimeout(rpT);rpT=setTimeout(()=>repageFn&&repageFn(),250);};resize();addEventListener('resize',resize);
  const paintNav=()=>{const focus=state.view==='focus',span=spanNow();
    el.querySelector('.rd-count').textContent=focus?(span===2&&Math.min(total,state.i+span)>state.i+1?(state.i+1)+'–'+Math.min(total,state.i+span):(state.i+1))+' / '+total:(state.i+1)+' / '+total;
    const atEnd=focus?state.i+span>=total:state.i>=total-1,hasNext=sibling(epIdx,1)>=0,hasPrev=sibling(epIdx,-1)>=0,pv=el.querySelector('[data-act=prev]'),nx=el.querySelector('[data-act=next]');if(atEnd&&book.ep&&(book.text||book.ep.source==='sample')&&markDone(book.ep.id)){fillSel();if(!intro.hidden)paintIntro();}pv.disabled=state.i<=0&&!hasPrev;nx.disabled=atEnd&&!hasNext;pv.textContent=state.i<=0&&hasPrev?'◀ 이전 화':'◀ 이전';nx.textContent=atEnd&&hasNext?'다음 화 ▶':'다음 ▶';};
  const paint=()=>{paintBoard(canvas,book,Math.min(state.i,total-1));tex.needsUpdate=true;if(state.view==='focus')paintBook();paintNav();if(window.__gorgoReading)window.__gorgoReading.page=state.i;};
  const setMode=v=>{if(!VIEWS.includes(v))return;state.view=v;try{localStorage.setItem(VIEW_KEY,v);}catch{}
    el.classList.toggle('rd-focus',v==='focus');hint.hidden=!(v==='move'||v==='fixed')||state.u>0;bookEl.hidden=v!=='focus';mount.style.visibility=v==='focus'?'hidden':'visible';
    for(const b of el.querySelectorAll('.rd-modes button')){const on=b.dataset.view===v;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));}
    if(v==='focus')state.i=align(state.i);else state.i=Math.min(state.i,total-1);paint();};
  const go=d=>{const focus=state.view==='focus',step=focus?spanNow():1,last=focus?align(total-1):total-1,n=state.i+d*step;
    if(n>last){const j=sibling(epIdx,1);if(j>=0)loadEp(j,'first');return;}if(n<0){const j=sibling(epIdx,-1);if(j>=0)loadEp(j,'last');return;}
    if(n===state.i)return;state.i=n;if(book.ep)savePos(book.ep,book.pages,n);paint();};
  for(const b of el.querySelectorAll('.rd-modes button'))b.onclick=()=>setMode(b.dataset.view);
  el.querySelector('[data-act=prev]').onclick=()=>go(-1);el.querySelector('[data-act=next]').onclick=()=>go(1);el.querySelector('[data-act=back]').onclick=()=>close();
  const key=e=>{if(e.target?.tagName==='SELECT'&&e.key!=='Escape')return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();e.stopPropagation();go(1);}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();e.stopPropagation();go(-1);}else if(/^[1-5]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.stopPropagation();setMode(VIEWS[+e.key-1]);}};
  addEventListener('keydown',key,true);
  // 움직임·고정 보기: 마우스 휠로 마음대로 확대·축소(위로 굴리면 확대, 두 보기가 같은 확대 정도를 공유). 확대·독서 집중 보기에서는 휠이 화면을 바꾸지 않는다.
  // ── 화(episode) 선택 · 문서 올리기 · 쪽 자동 나누기 ──
  const workSel=document.createElement('select');workSel.className='rd-eps rd-works';workSel.setAttribute('aria-label','작품 선택');
  const sel=document.createElement('select');sel.className='rd-eps';sel.setAttribute('aria-label','화 선택');
  const infoBtn=document.createElement('button');infoBtn.type='button';infoBtn.className='rd-btn rd-sm rd-info';infoBtn.textContent='ℹ 소개';infoBtn.setAttribute('aria-expanded','false');
  const fsBox=document.createElement('div');fsBox.className='rd-fs';fsBox.setAttribute('role','group');fsBox.setAttribute('aria-label','글자 크기');
  const fsDown=Object.assign(document.createElement('button'),{type:'button',className:'rd-btn rd-sm',textContent:'가−',title:'글자 작게'}),fsUp=Object.assign(document.createElement('button'),{type:'button',className:'rd-btn rd-sm',textContent:'가＋',title:'글자 크게'});
  fsDown.setAttribute('aria-label','글자 작게');fsUp.setAttribute('aria-label','글자 크게');fsBox.append(fsDown,fsUp);
  const intro=document.createElement('div');intro.className='rd-intro';intro.hidden=true;intro.setAttribute('role','region');intro.setAttribute('aria-label','작품 소개');el.append(intro);
  const upBtn=document.createElement('button');upBtn.type='button';upBtn.className='rd-btn rd-up';upBtn.textContent='＋ 문서 올리기';upBtn.title='소설 1화씩 올리기 (TXT·DOCX·HWP·PDF·EPUB 등 어떤 문서든)';
  const fi=document.createElement('input');fi.type='file';fi.multiple=true;fi.hidden=true;fi.setAttribute('aria-label','올릴 문서 선택');upBtn.onclick=()=>fi.click();
  el.querySelector('.rd-bar strong').after(workSel,sel,infoBtn,fsBox,upBtn,fi);
  const toast=document.createElement('div');toast.className='rd-toast';toast.hidden=true;toast.setAttribute('role','status');el.append(toast);let toastT=0;
  const say=(msg,ms=3500)=>{clearTimeout(toastT);toast.textContent=msg||'';toast.hidden=!msg;if(msg&&ms)toastT=setTimeout(()=>{toast.hidden=true;},ms);};
  const workOf=ep=>works.find(w=>w.id===ep?.work);
  const sibling=(i,d)=>{const j=i+d;return eps[j]&&eps[j].work===eps[i].work?j:-1;}; // 이전/다음 화는 같은 작품 안에서만
  const LAST_KEY='gorgo-reading-last-by-work';
  const lastOf=wid=>{try{return JSON.parse(localStorage.getItem(LAST_KEY)||'{}')[wid]||'';}catch{return '';}};
  const rememberLast=ep=>{try{const o=JSON.parse(localStorage.getItem(LAST_KEY)||'{}');o[ep.work]=ep.id;localStorage.setItem(LAST_KEY,JSON.stringify(o));}catch{}};
  const fillSel=()=>{const cur=eps[epIdx];
    workSel.replaceChildren(...works.map(w=>new Option(w.title+(w.status?' · '+w.status:''),w.id)));workSel.value=cur.work;workSel.hidden=works.length<2;
    sel.replaceChildren(...eps.map((e,i)=>[e,i]).filter(([e])=>e.work===cur.work).map(([e,i])=>new Option((isDone(e.id)?'✓ ':'○ ')+e.title,String(i))));sel.value=String(epIdx);sel.hidden=false;
    infoBtn.hidden=!workOf(cur)?.intro;};
  const paintIntro=()=>{const w=workOf(eps[epIdx]);if(!w){intro.replaceChildren();return;}const done=w.eps.filter(e=>isDone(e.id)).length;
    const h=document.createElement('h3');h.textContent=w.title;const m=document.createElement('p');m.className='meta';m.textContent=[w.author,w.status,w.eps.length+'편 중 '+done+'편 읽음'].filter(Boolean).join(' · ');
    const p=document.createElement('p');p.textContent=w.intro;intro.replaceChildren(h,m,p);
    if(w.missing?.length){const q=document.createElement('p');q.textContent=w.missing.join('·')+'편은 원고에 없어 목차에서 건너뜁니다.';intro.append(q);}};
  infoBtn.onclick=()=>{const on=intro.hidden;if(on)paintIntro();intro.hidden=!on;infoBtn.setAttribute('aria-expanded',String(on));};
  const applyFont=(step,re=true)=>{step=Math.min(FONT_SCALES.length-1,Math.max(0,step));fontStep=step;setFontStep(step);el.style.setProperty('--rd-fs',String(FONT_SCALES[step]));fsDown.disabled=step===0;fsUp.disabled=step===FONT_SCALES.length-1;if(re&&repageFn)repageFn();};
  fsDown.onclick=()=>applyFont(fontStep-1);fsUp.onclick=()=>applyFont(fontStep+1);
  workSel.onchange=()=>{const w=works.find(x=>x.id===workSel.value);if(!w)return;const last=w.eps.find(e=>e.id===lastOf(w.id))||w.eps[0];loadEp(eps.indexOf(last),'saved');};
  // 한 쪽 글 영역의 실제 크기(책 펼침을 보이지 않게 잠깐 펼쳐서 잰다)
  const metrics=()=>{const h0=bookEl.hidden,v0=bookEl.style.visibility,span=spanNow();bookEl.hidden=false;bookEl.style.visibility='hidden';bookEl.dataset.span=span;bpages.forEach((pg,k)=>{pg.hidden=k>=span;});
    const fol=bpages[0].querySelector('.rd-folio'),fol0=fol.textContent;if(!fol0)fol.textContent='0'; // 쪽 번호 칸이 비어 있으면 글 영역이 6px쯤 커 보여 쪽이 넘친다 → 번호가 있을 때의 크기로 잰다
    const t=bpages[0].querySelector('.rd-text'),cs=getComputedStyle(t),font=parseFloat(cs.fontSize)||19,lh=parseFloat(cs.lineHeight);const m={w:Math.max(120,t.clientWidth),h:Math.max(120,t.clientHeight),font,line:lh?+(lh/font).toFixed(3):1.95,family:cs.fontFamily};fol.textContent=fol0;
    bookEl.hidden=h0;bookEl.style.visibility=v0;return m;};
  const loadEp=async(idx,where='saved')=>{const ep=eps[idx];if(!ep)return;epIdx=idx;rememberEpisode(ep.id);rememberLast(ep);fillSel();say('불러오는 중…',0);
    let pages,text='';
    if(ep.source==='sample')pages=ep.fixed.map((p,i)=>({n:p.n,text:p.text,start:i}));
    else{const r=await fetchText(ep);if(r.message){pages=[{n:1,text:r.message,start:0}];}else{text=r.text;pages=paginate(text,metrics());}}
    book={id:ep.id,title:ep.title,pages,text,ep};total=pages.length;
    state.i=where==='first'?0:where==='last'?total-1:indexOfOffset(pages,loadPos(ep));if(state.view==='focus')state.i=align(state.i);
    fillSel();if(!intro.hidden)paintIntro();el.querySelector('.rd-bar strong').textContent=ep.title;el.setAttribute('aria-label',ep.title);say('');paint();};
  // 화면 크기·글꼴이 바뀌면 같은 글자 위치를 유지하며 쪽을 다시 나눈다
  const repage=()=>{if(!book.ep||book.ep.source==='sample'||!book.text)return;const off=book.pages[state.i]?.start??0;book.pages=paginate(book.text,metrics());total=book.pages.length;state.i=indexOfOffset(book.pages,off);if(state.view==='focus')state.i=align(state.i);paint();};
  const doUpload=async files=>{files=[...files];if(!files.length)return;say('올리는 중… ('+files.length+'개)',0);const r=await uploadFiles(files);
    if(r.added.length){const lb=await listLibrary();eps=lb.eps;works=lb.works;const first=eps.findIndex(e=>r.added.some(a=>a.id===e.id));epIdx=first>=0?first:Math.min(epIdx,eps.length-1);fillSel();await loadEp(epIdx,'first');}
    say((r.added.length?r.added.length+'개를 올렸어요. ':'')+r.errors.join(' '),r.errors.length?7000:3500);};
  fi.onchange=async()=>{const f=[...fi.files];fi.value='';await doUpload(f);};
  sel.onchange=()=>loadEp(+sel.value,'first');
  const hasFile=e=>e.dataTransfer?.types?.includes('Files');
  el.addEventListener('dragover',e=>{if(hasFile(e))e.preventDefault();});el.addEventListener('drop',e=>{if(hasFile(e)){e.preventDefault();doUpload(e.dataTransfer.files);}});
  repageFn=repage;
  const hint=document.createElement('div');hint.className='rd-hint';hint.textContent='🖱 휠로 확대·축소';el.append(hint);
  const wheel=e=>{if(state.view!=='move'&&state.view!=='fixed')return;e.preventDefault();state.u=Math.min(1.4,Math.max(0,state.u-e.deltaY*.0012*(e.deltaMode===1?16:1)));hint.classList.add('off');};
  el.addEventListener('wheel',wheel,{passive:false});
  document.fonts?.ready?.then(()=>{if(active&&active.el===el)repage();});applyFont(fontStep,false);fillSel();await loadEp(epIdx,'saved');setMode(state.view);
  let raf=0;const t0=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prev=performance.now();const loop=now=>{raf=requestAnimationFrame(loop);const dt=Math.min(.5,Math.max(0,(now-prev)/1000));prev=now;if(state.view==='focus')return;const t=(now-t0)/1000,sway=state.view==='move'&&!reduce,tg=camFor(state.view),k=reduce?1:1-Math.exp(-dt*7),tf=tg.fov;
    boardGrp.position.z+=((state.view==='zoom2'?BOARD_FWD:0)-boardGrp.position.z)*k;cur.pos.lerp(tg.pos,k);cur.look.lerp(tg.look,k);cur.fov+=(tf-cur.fov)*k;if(Math.abs(camera.fov-cur.fov)>.001){camera.fov=cur.fov;camera.updateProjectionMatrix();}
    if(sway){camera.position.set(cur.pos.x+px*.6,cur.pos.y-py*.2+Math.sin(t*.6)*.03,cur.pos.z);camera.lookAt(cur.look.x+px*.4,cur.look.y,cur.look.z);ud.body.rotation.x=Math.sin(t*1.1)*.012;sun.intensity=2.6+Math.sin(t*.5)*.08;
      const a=dg.attributes.position;for(let q=0;q<N;q++){a.array[q*3+1]+=Math.sin(t+q)*.0006+.0004;if(a.array[q*3+1]>6)a.array[q*3+1]=.6;}a.needsUpdate=true;}
    else{camera.position.copy(cur.pos);camera.lookAt(cur.look);ud.body.rotation.x=0;sun.intensity=2.6;}
    renderer.render(scene,camera);};
  raf=requestAnimationFrame(loop);
  active={el,destroy(){cancelAnimationFrame(raf);removeEventListener('keydown',key,true);el.removeEventListener('wheel',wheel);removeEventListener('pointermove',onMove);removeEventListener('resize',resize);scene.traverse(m=>{m.geometry?.dispose?.();const mt=m.material;for(const x of Array.isArray(mt)?mt:mt?[mt]:[]){x.map?.dispose?.();x.dispose?.();}});renderer.dispose();el.remove();},onClosed};
  window.__gorgoReading={get mode(){return state.view==='focus'?1:2;},view:()=>state.view,setView:setMode,fov:()=>camera.fov,zoomLevel:()=>state.u,boardZ:()=>boardGrp.position.z,get book(){return book.id;},get pages(){return total;},episodes:()=>eps.map(e=>e.title),metrics:()=>metrics(),repage:()=>repage(),epIndex:()=>epIdx,switchEp:(i,w)=>loadEp(i,w),pageTexts:()=>book.pages.map(p=>p.text),page:state.i,text:()=>state.view==='focus'?bpages.filter(p=>!p.hidden).map(p=>p.querySelector('.rd-text').textContent).join('\n'):pageText(book,state.i),spread:()=>bpages.filter(p=>!p.hidden&&!p.classList.contains('blank')).map(p=>p.querySelector('.rd-text').textContent),sitting:true,alone:true,fixed:()=>state.view!=='move',cam:()=>camera.position.toArray(),next:()=>el.querySelector('[data-act=next]').click(),prev:()=>el.querySelector('[data-act=prev]').click(),close,canvas};
}

// ── 도서관 로비의 「열람실로 이동」: 곧바로 독서 화면(스크린)으로 들어간다. 나가면 도서관 로비로 돌아온다. ──
export function enterReadingRoom({returnTo}={}){
  if(window.__gorgoInteriorOpen)closeInterior();
  const t0=performance.now(),wait=()=>{if(!window.__gorgoInteriorOpen){openReader({onClosed:()=>{if(returnTo)setTimeout(returnTo,60);}});return;}if(performance.now()-t0>3000)return;setTimeout(wait,40);};setTimeout(wait,320);
}
// 도서관 로비 키오스크에 넣을 「열람실로 이동」 항목
export const readingRoomItem=returnTo=>({title:'열람실로 이동',open:()=>enterReadingRoom({returnTo})});
window.__gorgoReadingRoom={enter:enterReadingRoom,open:()=>openReader()};
