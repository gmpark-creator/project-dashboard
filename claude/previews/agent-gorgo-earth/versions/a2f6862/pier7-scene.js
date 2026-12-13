// 북항 7부두 · 인터지스 3D 부두 모드 (설계: GPT/Codex internal/designs/2026-11-12-pier7 · 구현: Claude).
// 부산 지도의 「북항 7부두」 핀에 들어가면 열린다. 지도와 별개의 캔버스·렌더러를 쓰고, 열려 있는 동안 지도는 그리지 않는다(window.__gorgoInteriorOpen).
// 1unit = 1m. 선박은 모두 종링파잔 공통 모델(pier7-ship.js)이며 선명·IMO·MMSI만 개별 값이다.
// 평면: 11-14 지도·위성 정합 초판. 높이·장비 형상·적재 상태는 근사/연출이며 현재 작업 현황이 아니다.
import * as THREE from 'three';
import {buildCommonShip} from './pier7-ship.js';
import {SPEED_VALUES,loadMoveSpeeds,saveMoveSpeeds} from './pier7-speed.js';
import {QUAY_H,BERTHS,SCENARIO,VIEWS,PROVENANCE,headingToRotY,PLAN_VERSION,canWalk} from './pier7-layout.js';
import {buildPierGround} from './pier7-ground.js';
import {createPierNavigator} from './pier7-navigation.js';
import {createPierAisView,aisSessionText,aisReasonText} from './pier7-ais-view.js';
import {createPierAccess} from './pier7-access.js';
import {createPierHandling} from './pier7-handling.js';
import {createPierTransport} from './pier7-transport.js';
import {createPierBatch} from './pier7-batch.js';
import {createCrewUI} from './pier7-crew-ui.js';
import {createPierOps2} from './pier7-ops2.js';
import {createVoyageManager,disposeVoyageObject,outboardOf} from './pier7-voyage.js';
import {createVcView,buildVcShip,voyageTarget} from './pier7-vc.js';

const FONT="'Noto Sans KR','Malgun Gothic',sans-serif";
let active=null;

const CSS=`.p7-layer,.p7-layer *{box-sizing:border-box}.p7-layer{position:fixed;inset:0;z-index:70;font-family:${FONT};color:#fffaf0;background:#10202a;opacity:0;transition:opacity .45s;touch-action:none;user-select:none}
.p7-layer.on{opacity:1}.p7-layer canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}
.p7-bar{position:absolute;left:0;right:0;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 14px;pointer-events:none;background:linear-gradient(#0a1a24cc,#0a1a2400)}
.p7-bar>*{pointer-events:auto}.p7-bar strong{flex:1;min-width:120px;font-size:15px;text-shadow:0 1px 6px #000a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p7-btn{border:0;border-radius:999px;padding:9px 15px;min-height:40px;font:800 13px ${FONT};cursor:pointer;background:#fffaf0e6;color:#23404a;box-shadow:0 2px 10px #0005;white-space:nowrap}
.p7-btn:focus-visible{outline:3px solid #ffb35c;outline-offset:2px}.p7-btn.on{background:#23404a;color:#fffaf0}
.p7-views{display:flex;flex-wrap:wrap;gap:4px;padding:3px;border-radius:999px;background:#fffaf0aa}.p7-views .p7-btn{box-shadow:none;background:transparent;padding:8px 12px;min-height:36px}.p7-views .p7-btn.on{background:#23404a}
.p7-berth{position:absolute;left:14px;top:64px;z-index:2;padding:7px 12px;border-radius:12px;background:#0d2530cc;font:700 13px ${FONT};pointer-events:none;max-width:min(360px,calc(100vw - 28px))}
.p7-hint{position:absolute;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2;padding:7px 12px;border-radius:999px;background:#0d2530cc;font:700 12px ${FONT};pointer-events:none;transition:opacity .8s;max-width:calc(100vw - 28px)}.p7-hint.off{opacity:0}
.p7-panel{position:absolute;z-index:3;border-radius:14px;background:#0d2530f0;box-shadow:0 8px 30px #000a;padding:14px 16px;font-size:13px;line-height:1.6;overflow:auto}
.p7-panel[hidden]{display:none}.p7-panel h2{margin:0 0 6px;font-size:16px}.p7-panel dl{margin:8px 0;display:grid;grid-template-columns:auto 1fr;gap:3px 12px}.p7-panel dt{color:#9fc4cf;font-weight:700}.p7-panel dd{margin:0;word-break:break-word}
.p7-voyage-open > :not(canvas):not(.p7-voyage-preview){visibility:hidden}
.p7-vc-open > :not(canvas):not(.p7-vc){visibility:hidden}
.p7-vc{left:14px;bottom:18px;width:min(560px,calc(100% - 28px));max-height:calc(100% - 36px)}
.p7-vc label{display:inline-flex;gap:6px;align-items:center;margin:0 10px 6px 0}
.p7-vc select{font:inherit;padding:4px;border-radius:6px;max-width:260px}
.p7-vc-views{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.p7-vc-status{margin:4px 0 8px;line-height:1.45}.p7-vc-status.warn{color:#ffd27a}
.p7-vc-facts{font-size:12px;opacity:.86;line-height:1.5;margin:0 0 8px}
.p7-vc-modes{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 4px}.p7-vc-modes .p7-btn.on,.p7-vc-holdlist .p7-btn.on{background:#ffc94d;color:#10202c}
.p7-vc-holdbar{margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#ffffff12}.p7-vc-holdbar[hidden],.p7-vc-card[hidden]{display:none}
.p7-vc-holdlist{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}.p7-vc-holdsum{font-size:12px;opacity:.86;line-height:1.45}
.p7-vc-card{margin:0 0 8px;padding:8px 10px;border-radius:10px;border:1px solid #ffc94d99;background:#10202ccc}
.p7-vc-card h3{margin:0 0 4px;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:8px}.p7-vc-card h3 .p7-btn{min-height:30px;padding:4px 10px}.p7-vc-card dl{margin:0}
.p7-vc-modes .p7-btn{padding:7px 12px;min-height:34px}
.p7-vc-tankbar{margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#ffffff12}.p7-vc-tankbar[hidden]{display:none}.p7-vc-cond select{max-width:320px}
.p7-vc-tanknote{font-size:12px;line-height:1.45;opacity:.9;margin:0 0 6px}.p7-vc-tanknote.warn{color:#ffd27a;opacity:1}
.p7-vc-fills,.p7-vc-tankrows{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:2px 12px}
.p7-vc label.p7-vc-fill{display:grid;grid-template-columns:6.2em 1fr 3em;gap:6px;align-items:center;margin:0}.p7-vc-fill input{width:100%;accent-color:#ffc94d}.p7-vc-fill output{text-align:right;font-variant-numeric:tabular-nums}
.p7-vc-fillbtns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.p7-vc-fillbtns .p7-btn{min-height:32px;padding:5px 12px}
.p7-vc-voyage{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.p7-vc-voyage .p7-btn{min-height:32px;padding:5px 12px}.p7-vc-cardfill{margin-top:6px}
.p7-vc-tanklist summary{cursor:pointer;margin:2px 0}.p7-vc-tankrows{max-height:150px;overflow:auto;padding-right:4px}.p7-vc-tanksum{font-size:12px;opacity:.86;line-height:1.45;margin-top:6px}
.p7-voyage-preview{left:14px;bottom:18px;width:min(425px,calc(100% - 28px))}
.p7-voyage-preview label{display:inline-flex;gap:6px;align-items:center;margin-right:8px}
.p7-voyage-preview select{font:inherit;padding:4px;border-radius:6px}
.p7-voyage-preview progress{width:100%;height:8px;margin:6px 0 10px;accent-color:#80c4ce}
.p7-info{left:14px;top:108px;width:min(460px,calc(100vw - 28px));max-height:calc(100vh - 170px)}.p7-card{right:14px;top:64px;width:min(360px,calc(100vw - 28px));max-height:calc(100vh - 130px)}
.p7-card .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.p7-tag{display:inline-block;padding:2px 8px;border-radius:8px;background:#ffb35c33;color:#ffd9a6;font-weight:700;font-size:12px}
.p7-load{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:#10202a;font:800 18px ${FONT}}.p7-load[hidden]{display:none}
.p7-controls{position:absolute;left:14px;top:103px;z-index:2;display:flex;flex-wrap:wrap;gap:5px;max-width:calc(100% - 28px)}.p7-controls .p7-btn{padding:8px 12px;font-size:12px}.p7-controls .p7-btn:disabled{opacity:.5;cursor:default}.p7-info,.p7-card{top:154px;max-height:calc(100% - 175px)}
.p7-feed{position:absolute;left:14px;bottom:78px;z-index:2;max-width:calc(100% - 28px);padding:7px;border-radius:12px;background:#0d2530ed;font-size:11px}.p7-feed-text{max-width:550px;margin-bottom:6px}
.p7-speed{width:min(380px,100%);box-sizing:border-box;margin-bottom:6px;padding:8px 10px;border-radius:10px;background:#1b3a47;color:#fffaf0;font-size:11px}
.p7-speed[hidden]{display:none}
.p7-speed-row{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;align-items:center;margin:4px 0}
.p7-speed-row>span{grid-column:1/-1;font-weight:800}
.p7-speed .p7-btn{min-width:0;padding:6px 2px;min-height:30px;font-size:11px;text-align:center}.p7-feed .p7-btn{padding:7px 10px;min-height:32px;font-size:11px}.p7-feed .p7-btn:disabled,.p7-card .p7-btn:disabled{opacity:.45;cursor:default}.p7-ais-panel{right:14px;top:154px;width:min(420px,calc(100% - 28px));max-height:calc(100% - 330px)}.p7-ais-row{display:block;width:100%;margin:6px 0;padding:8px;text-align:left;background:#24444f;color:#fff;border:0;border-radius:6px;cursor:pointer}.p7-ais-row small{display:block;margin-top:4px}.p7-berth{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:700px){.p7-bar strong{display:none}.p7-views{order:3;width:100%;justify-content:center}.p7-berth{top:112px}.p7-controls{top:152px}.p7-info,.p7-card,.p7-ais-panel{top:246px;max-height:calc(100% - 420px)}.p7-card{right:14px;left:14px;width:auto}.p7-hint{border-radius:12px;font-size:11px}.p7-feed{bottom:80px}}`;

// ── 소품: 재질·헬퍼 ──────────────────────────────────────────
const matCache=new Map();
const M=(c,o={})=>{const k=c+JSON.stringify(o);if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.85,...o}));return matCache.get(k);};
const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function box(p,w,h,d,x,y,z,m,shadow=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof m==='string'?M(m):m);mesh.position.set(x,y,z);mesh.castShadow=shadow;mesh.receiveShadow=true;p.add(mesh);return mesh;}
function cyl(p,r0,r1,h,x,y,z,m,seg=14){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,seg),typeof m==='string'?M(m):m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);return mesh;}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function lightTower(root,x,z,lamps,pts){
  cyl(root,.35,.55,30,x,QUAY_H+15,z,'#7b8387',10);
  const head=M('#e8eef0',{emissive:'#fff2cf',emissiveIntensity:0});lamps.push(head);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(root,1.6,1.1,.4,x-1.8+i*1.8,QUAY_H+30.6+j*1.2,z,head,false);
  const pl=new THREE.PointLight('#fff1cf',0,140,1.4);pl.position.set(x,QUAY_H+29,z);root.add(pl);pts.push(pl);
}
function backdrop(root,lamps){
  const R=rng(5),city=[],cols=['#8e969b','#a7a59b','#7e8a90','#b2b0a6','#6f7c84'];
  const add=(x0,x1,z0,z1,n,hmax)=>{for(let i=0;i<n;i++)city.push([x0+R()*(x1-x0),z0+R()*(z1-z0),14+R()*30,10+R()*hmax,14+R()*30,cols[Math.floor(R()*cols.length)]]);};
  add(-1500,-700,-1200,900,340,60);add(-1500,1500,620,1400,380,70);add(800,1800,-1800,-750,520,90);add(-700,-380,-2000,-750,260,70);
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M('#fff',{roughness:.9}),city.length),m4=new THREE.Matrix4(),col=new THREE.Color();
  city.forEach((b,i)=>{m4.compose(new THREE.Vector3(b[0],QUAY_H+b[3]/2,b[1]),new THREE.Quaternion(),new THREE.Vector3(b[2],b[3],b[4]));im.setMatrixAt(i,m4);im.setColorAt(i,col.set(b[5]));});im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;im.frustumCulled=false;root.add(im);
  const hills=new THREE.Group();root.add(hills);const hm=M('#4e6b57',{roughness:1,flatShading:true});
  for(let i=0;i<34;i++){const a=i/34*Math.PI*2+R()*.1,r=2700+R()*500,h=260+R()*420;const cone=new THREE.Mesh(new THREE.ConeGeometry(700+R()*500,h,7),hm);cone.position.set(Math.cos(a)*r+100,h/2-20,Math.sin(a)*r-300);hills.add(cone);}
  return {hills,hm,im};
}

// ── 장면 구성 ────────────────────────────────────────────────
function skyTexture(top,mid,bottom){const t=tex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(.5,mid);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fillRect(0,0,w,h);});return t;}
async function loadJson(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.json();}

// operations: 'r2'(기본, 박사 4차 지시 하역: 선석당 크레인 2·배 앞 리치스태커 2·적치 줄) | 'v1'(예전 한 번에 하나, 검사용). 주소 ?ops=v1 도 같다.
export async function enterPier7({onExit,reviewSingle=false,operations=null}={}){
  const useV1=(operations||new URLSearchParams(location.search).get('ops'))==='v1';
  if(active)return false;
  if(!document.getElementById('p7-style')){const s=document.createElement('style');s.id='p7-style';s.textContent=CSS+'.p7-batch-mode .p7-ais-panel{max-height:calc(100% - 430px)}@media(max-width:700px){.p7-batch-mode .p7-ais-panel{max-height:max(80px,calc(100% - 520px))}}';document.head.append(s);}
  const el=document.createElement('div');el.className='p7-layer';el.setAttribute('role','dialog');el.setAttribute('aria-label','북항 7부두 3D');
  el.innerHTML=`<canvas tabindex="0" aria-label="북항 7부두 3D 장면. 방향키 또는 WASD로 이동, 드래그로 시점 회전"></canvas>
<div class="p7-bar"><button type="button" class="p7-btn" data-act="back">← 부산 지도로</button><strong>북항 7부두 · 인터지스 (3D)</strong><div class="p7-views" role="group" aria-label="시점"></div><button type="button" class="p7-btn" data-act="time" aria-pressed="false">🌙 밤으로</button><button type="button" class="p7-btn" data-act="info" aria-pressed="false">ℹ 안내</button></div>
<div class="p7-berth" aria-live="polite"></div>
<div class="p7-controls" role="group" aria-label="고르고와 카메라"><button class="p7-btn" type="button" data-mode="fps" aria-pressed="true">1 · FPS</button><button class="p7-btn" type="button" data-mode="follow" aria-pressed="false">2 · 추적</button><button class="p7-btn" type="button" data-mode="overview" aria-pressed="false">3 · 전지적</button><button class="p7-btn" type="button" data-act="lock" aria-pressed="false">마우스 고정</button><button class="p7-btn" type="button" data-act="reset">정문 복귀</button></div>
<div class="p7-panel p7-info" hidden></div><div class="p7-panel p7-card" hidden></div>
<div class="p7-panel p7-ais-panel" hidden></div><div class="p7-feed"><div class="p7-feed-text" role="status">현재 AIS를 확인하고 있습니다.</div><button class="p7-btn" type="button" data-source="current" aria-pressed="true">현재 AIS</button><button class="p7-btn" type="button" data-source="photo" aria-pressed="false">사진 재현</button><button class="p7-btn" type="button" data-act="ais-refresh">새로고침</button><button class="p7-btn" type="button" data-act="ais-list">AIS 목록</button><button class="p7-btn" type="button" data-act="preview-arrive">입항 보기</button><button class="p7-btn" type="button" data-act="preview-depart">출항 보기</button><button class="p7-btn" type="button" data-act="vc-open">VesselCore 선박</button></div>
<section class="p7-panel p7-voyage-preview" aria-labelledby="p7-voyage-title" hidden><h2 id="p7-voyage-title"></h2><div class="p7-voyage-phase" role="status"></div><progress aria-label="연출 진행률" max="1"></progress><div><label>선석 <select><option value="72">72번</option><option value="73">73번</option></select></label><button class="p7-btn" type="button" data-act="preview-replay">다시 보기</button> <button class="p7-btn" type="button" data-act="preview-back">부두로 돌아가기</button></div></section>
<section class="p7-panel p7-vc" aria-labelledby="p7-vc-title" hidden><h2 id="p7-vc-title">VesselCore 선박 보기</h2><div class="p7-vc-status" role="status"></div><div><label>배 <select data-vc="vessel" aria-label="VesselCore 배"></select></label><label>선석 <select data-vc="berth"><option value="73">73번</option><option value="72">72번</option></select></label><label>접안 <select data-vc="side"><option value="starboard">우현 접안</option><option value="port">좌현 접안</option></select></label></div><div class="p7-vc-views" role="group" aria-label="보는 자리"></div><div class="p7-vc-facts"></div><button class="p7-btn" type="button" data-vc="back">부두로 돌아가기</button></section>
<div class="p7-hint">WASD 이동 · Shift 달리기 · 1/2/3 시점 · FPS 클릭: 마우스 고정 / Esc 해제 · 전지적: 드래그 회전, 우클릭 드래그 이동, 휠 확대</div>
<div class="p7-load">북항 7부두를 불러오는 중…</div>`;
  document.body.append(el);window.__gorgoInteriorOpen=true;
  const canvas=el.querySelector('canvas'),$=s=>el.querySelector(s),loadEl=$('.p7-load');
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){el.remove();window.__gorgoInteriorOpen=false;console.error(e);onExit?.();return false;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.3,9000);
  const root=new THREE.Group();scene.add(root);const lamps=[],points=[],aabbs=[];
  let spec=null,snapshot=null;
  try{[spec,snapshot]=await Promise.all([loadJson('data/pier7-zlfz-common-model.json'),loadJson('data/ais-snapshot.json').catch(()=>null)]);}
  catch(e){console.error(e);renderer.dispose();el.remove();window.__gorgoInteriorOpen=false;onExit?.();return false;}

  // 하늘 · 안개 · 빛
  const skyDay=skyTexture('#4f8ec9','#a9d0e6','#e6edef'),skyNight=skyTexture('#050b17','#0d1c33','#1d2f45');
  const sky=new THREE.Mesh(new THREE.SphereGeometry(5200,24,16),new THREE.MeshBasicMaterial({map:skyDay,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky);
  scene.fog=new THREE.Fog('#cfe3ec',500,4200);
  const hemi=new THREE.HemisphereLight('#dcecff','#8b8c84',1.1),sun=new THREE.DirectionalLight('#fff0d8',2.6);sun.position.set(-260,330,160);sun.target.position.set(150,0,-120);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-240,right:240,top:240,bottom:-240,near:10,far:900});sun.shadow.bias=-.0004;scene.add(hemi,sun,sun.target);

  // 물
  const wn=tex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.strokeStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},.07)`;g.lineWidth=1+Math.random()*2;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y+4,x+30,y);g.stroke();}});
  wn.wrapS=wn.wrapT=THREE.RepeatWrapping;wn.repeat.set(220,220);
  const waterMat=new THREE.MeshStandardMaterial({color:'#3b8796',roughness:.55,metalness:0,map:wn,bumpMap:wn,bumpScale:1.2,emissive:'#0e3a47',emissiveIntensity:.5});
  const water=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),waterMat);water.rotation.x=-Math.PI/2;water.position.y=0;water.receiveShadow=true;scene.add(water);
  // 부두 바깥 육지(북·동)
  const ground=buildPierGround(root,lamps,aabbs),yardCount=ground.yardContainers;
  const bd=backdrop(root,lamps);
  for(const [x,z] of [[18,-55],[10,-180],[18,-275],[72,-200],[218,-165],[320,-68],[218,-242],[105,-310]])lightTower(root,x,z,lamps,points);
  for(const [x,z] of [[18,-55],[10,-180],[18,-275],[72,-200],[218,-165],[320,-68],[218,-242],[105,-310]])aabbs.push({x0:x-.55,x1:x+.55,z0:z-.55,z1:z+.55});

  // 선박 (공통 모델 · 개별 신원)
  const photoRoot=new THREE.Group();photoRoot.name='p7-photo-vessels';root.add(photoRoot);photoRoot.visible=false;
  const photoShips=[];let ships=[];
  const snapOf=m=>snapshot?.ships?.find(s=>String(s.mmsi)===String(m))||null;
  for(const sc of SCENARIO.ships){
    const g=buildCommonShip(spec,{name:sc.name,imo:sc.imo,mmsi:sc.mmsi,portOfRegistry:sc.portOfRegistry,fleet:sc.fleet},{seed:sc.seed,load:sc.load});
    const holder=new THREE.Group();holder.position.set(sc.at.x,0,sc.at.z);holder.rotation.y=headingToRotY(sc.headingDeg);holder.add(g);holder.userData.pierShip=sc.mmsi;photoRoot.add(holder);
    photoShips.push({sc,holder,model:g,snap:snapOf(sc.mmsi)});
    // 계류삭: 안벽 쪽 볼라드 → 안벽 볼라드
    const west=sc.berth<=72;holder.updateMatrixWorld(true);const line=new THREE.LineBasicMaterial({color:'#c9b68a'});
    for(const b of g.userData.bollards){const w=b.clone();g.localToWorld(w);const d=west?Math.abs(w.x):Math.abs(w.z);if(d>16)continue;
      const q=west?new THREE.Vector3(2.2,QUAY_H+.7,w.z+(w.z<sc.at.z?-3.2:3.2)):new THREE.Vector3(w.x+(w.x<sc.at.x?-3.2:3.2),QUAY_H+.7,-2.2);
      const mid=w.clone().lerp(q,.5);mid.y-=.5;const curve=new THREE.QuadraticBezierCurve3(w,mid,q);const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(10));photoRoot.add(new THREE.Line(geo,line));}
  }

  // ── 시간대 ──
  let access=null,handling=null,transport=null;
  const ais=createPierAisView({root,spec,photoRoot,photoShips,el,getSavedVisits:()=>handling?.admittedVisits?.()||[],onSelect:entry=>{showCard(entry);nearShip(entry);},onChange:()=>{
    ships=ais.ships();for(const entry of ships)entry.model.userData.setNight(night);
    access?.sync();handling?.sync();handlingView.disabled=!handling?.snapshot().enabled;
    if(selected&&!$('.p7-card').hidden){const entry=ships.find(v=>v.sc.mmsi===selected.sc.mmsi);if(entry)showCard(entry);else $('.p7-card').hidden=true;}
  }});
  let night=false;
  function setTime(n){night=!!n;sky.material.map=night?skyNight:skyDay;sky.material.needsUpdate=true;scene.fog.color.set(night?'#08111d':'#cfe3ec');scene.fog.near=night?150:500;scene.fog.far=night?2600:4200;
    hemi.color.set(night?'#5d7fb4':'#dcecff');hemi.groundColor.set(night?'#33404f':'#8b8c84');hemi.intensity=night?1.05:1.1;sun.color.set(night?'#8fabdc':'#fff0d8');sun.intensity=night?.75:2.6;
    waterMat.color.set(night?'#1b4656':'#3b8796');waterMat.emissive.set(night?'#06202c':'#0e3a47');waterMat.emissiveIntensity=night?.7:.5;bd.hm.color.set(night?'#1b2a2a':'#4e6b57');renderer.toneMappingExposure=night?1.35:1;
    for(const m of lamps){if('emissiveIntensity' in m)m.emissiveIntensity=night?(m.emissiveMap?.7:1.2):0;}
    for(const p of points)p.intensity=night?180:0;for(const s of ships)s.model.userData.setNight(night);vcView.setNight(night);preview?.holder.children[0]?.userData.setNight?.(night);
    const tb=$('[data-act=time]');tb.textContent=night?'☀ 낮으로':'🌙 밤으로';tb.setAttribute('aria-pressed',String(night));}

  // ── 카메라 · 이동 ──
  const keys=new Set(),ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-QUAY_H),hit=new THREE.Vector3();
  const occluders=root.children.filter(o=>o.name.startsWith('p7-')&&!/land|inland|marking|quays|photo|current-vessels/.test(o.name));
  const nav=createPierNavigator({root,camera,canWalk,obstacles:aabbs,occluders,groundY:QUAY_H});
  access=createPierAccess({root,getShips:()=>ais.source()==='current'?ais.ships():[],bollards:ground.bollards,groundCanStand:nav.canStandGround,groundY:QUAY_H,
    pin:entry=>ais.occupancy(entry,true),unpin:entry=>ais.occupancy(entry,false),notice:text=>ais.notice(text)});
  nav.setSurfaceProvider(access);
  access.sync();
  const handlingStatus=document.createElement('div');handlingStatus.className='p7-handling-status';handlingStatus.textContent='AIS 접안 본선 대기';$('.p7-feed').append(handlingStatus);
  const transportStatus=document.createElement('div');transportStatus.className='p7-transport-status';$('.p7-feed').append(transportStatus);
  let operationsPaused=false,savedNavigation=null,restoreDeadline=performance.now()+5000;
  if(reviewSingle){handling=createPierHandling({root,getShips:()=>ais.ships(),getSource:ais.source,obstacles:aabbs,getAvatar:()=>nav.state.footPosition,onStatus:text=>{handlingStatus.textContent=text;}});transport=createPierTransport({root,ground,obstacles:aabbs,getAvatar:()=>nav.state.footPosition,onStatus:text=>{transportStatus.textContent=text;}});handling.setTransport(transport);}
  else{el.classList.add('p7-batch-mode');handling=await (useV1?createPierBatch:createPierOps2)({root,ground,obstacles:aabbs,getShips:()=>ais.ships(),getSource:ais.source,getAvatar:()=>nav.state.footPosition,getVoyage:()=>ais.voyageState().current,getNavigation:()=>({...nav.snapshot(),userPaused:operationsPaused}),onStatus:text=>{handlingStatus.textContent=text;},onTransportStatus:text=>{transportStatus.textContent=text;}});savedNavigation=handling.savedNavigation;operationsPaused=!!savedNavigation?.navigation?.userPaused;transport={layer:handling.layer,yard:{layer:handling.yardLayer},update(){},dispose(){},snapshot:handling.transportSnapshot};
    const pause=document.createElement('button');pause.className='p7-btn';pause.textContent=operationsPaused?'하역 재개':'하역 정지';pause.onclick=()=>{operationsPaused=!operationsPaused;handling.setPaused(operationsPaused);pause.textContent=operationsPaused?'하역 재개':'하역 정지';handling.checkpoint().catch(e=>ais.notice(e.message));};$('.p7-feed').append(pause);
  }
  // 속도 설정: 작업 배속(하역) · 추적 시점 이동 · FPS 시점 이동. 각 1~8배.
  const moveSpeeds=loadMoveSpeeds();nav.setMoveScale('follow',moveSpeeds.follow);nav.setMoveScale('fps',moveSpeeds.fps);
  const speedPanel=document.createElement('div');speedPanel.className='p7-speed';speedPanel.hidden=true;speedPanel.setAttribute('role','group');speedPanel.setAttribute('aria-label','속도 설정');$('.p7-feed').prepend(speedPanel);
  const speedRows=[];
  const speedValue={work:()=>handling.snapshot?.().speed||1,follow:()=>nav.moveScale().follow,fps:()=>nav.moveScale().fps};
  const applySpeed={work:v=>handling.setSpeed(v),follow:v=>{nav.setMoveScale('follow',v);saveMoveSpeeds({follow:v,fps:nav.moveScale().fps});},fps:v=>{nav.setMoveScale('fps',v);saveMoveSpeeds({follow:nav.moveScale().follow,fps:v});}};
  function refreshSpeedPanel(){for(const row of speedRows)for(const b of row.querySelectorAll('button')){const on=Number(b.dataset.value)===speedValue[row.dataset.kind]();b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));}
    speedToggle.textContent='속도 '+(el.classList.contains('p7-batch-mode')?'하역 '+speedValue.work()+'× · ':'')+'이동 '+speedValue.follow()+'×/'+speedValue.fps()+'×';}
  const speedToggle=document.createElement('button');speedToggle.type='button';speedToggle.className='p7-btn';speedToggle.setAttribute('aria-expanded','false');speedToggle.dataset.act='speed-settings';
  speedToggle.onclick=()=>{speedPanel.hidden=!speedPanel.hidden;speedToggle.setAttribute('aria-expanded',String(!speedPanel.hidden));};$('.p7-feed').append(speedToggle);
  for(const [kind,label] of [['work','하역 작업'],['follow','고르고 이동(추적)'],['fps','FPS 이동']]){if(kind==='work'&&!el.classList.contains('p7-batch-mode'))continue;
    const row=document.createElement('div');row.className='p7-speed-row';row.dataset.kind=kind;const name=document.createElement('span');name.textContent=label;row.append(name);
    for(const value of SPEED_VALUES){const b=document.createElement('button');b.type='button';b.className='p7-btn';b.dataset.value=value;b.textContent=value+'×';b.setAttribute('aria-label',label+' '+value+'배속');
      b.onclick=()=>{applySpeed[kind](value);refreshSpeedPanel();canvas.focus();};row.append(b);}
    speedPanel.append(row);speedRows.push(row);}
  refreshSpeedPanel();
  occluders.push(root.getObjectByName('p7-handling'),transport.layer,transport.yard.layer);
  const handlingView=document.createElement('button');handlingView.type='button';handlingView.className='p7-btn';handlingView.textContent='하역 보기';handlingView.disabled=true;$('.p7-feed').append(handlingView);
  handlingView.onclick=()=>{const status=handling.snapshot(),job=status.jobs.find(j=>j.id===status.active)||status.jobs[0];if(!job)return;
    const target=new THREE.Vector3(...job.source).lerp(new THREE.Vector3(...job.destination),.5);target.y=15;
    const west=Math.abs(job.source[0]-job.destination[0])>Math.abs(job.source[2]-job.destination[2]),position=target.clone().add(west?new THREE.Vector3(88,65,60):new THREE.Vector3(-60,65,-88)),delta=target.clone().sub(position),distance=delta.length();
    unlock();keys.clear();nav.setPreset('handling',{pos:position.toArray(),yaw:Math.atan2(-delta.x,-delta.z),pitch:Math.asin(delta.y/distance),distance});refreshControls();canvas.focus();};
  const st=nav.view,applyCam=()=>nav.applyCamera(),blocked=(x,z)=>!nav.canStand(x,z);
  let lastUnlock=-Infinity,drag=null;
  const crewUI=createCrewUI({host:el,getCrew:()=>[...(handling.crewSnapshot?.()||[]),...(ais.source()==='current'&&ais.pilotState?.()?[ais.pilotState()]:[])],getLedger:()=>handling.inspect?.(),getAnnouncements:()=>handling.crewAnnouncements?.()||[],onOpen:()=>{unlock();clearInput();},onFocus:w=>{const position=new THREE.Vector3(w.x+7,w.y+4,w.z+7),target=new THREE.Vector3(w.x,w.y+1,w.z),d=target.clone().sub(position),distance=d.length();nav.setPreset('near',{pos:position.toArray(),yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y/distance),distance});refreshControls();}});
  const unlock=()=>{if(document.pointerLockElement===canvas)document.exitPointerLock?.();};
  const previewPanel=$('.p7-voyage-preview'),previewBerth=previewPanel.querySelector('select'),previewCamera=new THREE.PerspectiveCamera(51,1,.3,9000);
  let preview=null;
  function stopPreview(){
    if(!preview)return;
    preview.manager.dispose();disposeVoyageObject(preview.group);preview=null;
    previewPanel.hidden=true;el.classList.remove('p7-voyage-open');
  }
  // vc: VesselCore 선박 보기에서 부른 경우 { model(접안 계약), back(돌아갈 때 다시 열 값) } — 그 배 모델로, 그 배 크기에 맞춘 자리로 입출항
  function playPreview(kind,berth,vc=null){
    vcView.close();stopPreview();unlock();clearInput();crewUI.hide();
    $('.p7-card').hidden=true;$('.p7-info').hidden=true;$('.p7-ais-panel').hidden=true;
    const sc=SCENARIO.ships.find(s=>s.berth===berth);
    const group=new THREE.Group(),holder=new THREE.Group();root.add(group);group.add(holder);
    let model,hull=null,target={...sc.at,yaw:headingToRotY(sc.headingDeg)};
    if(vc){model=buildVcShip(vc.model);model.name='p7-vc-voyage-ship';const v=model.userData.vc;model.position.y=-v.draft; // 공통 모델과 같은 틀: 용골 y=0, 수면 = 흘수
      hull={loa:v.loa,beam:2*v.half,deckY:v.deckY,draft:v.draft};const t=voyageTarget(berth,{half:v.half,draft:v.draft});target={x:t.x,z:t.z,yaw:t.yaw,side:t.side};}
    else model=buildCommonShip(spec,sc,{seed:sc.seed,load:sc.load,fleet:sc.fleet});
    holder.add(model);model.userData.setNight?.(night);
    const manager=createVoyageManager({root:group});
    const voyage=manager.start({sc,holder,model,hull},kind,berth,target);
    preview={group,holder,manager,voyage,vc};
    previewBerth.value=String(berth);previewPanel.querySelector('h2').textContent=(vc?`${vc.model.vessel?.name||'VesselCore 배'} · `:'')+(kind==='arrive'?'입항':'출항')+' 시뮬레이션';
    previewPanel.hidden=false;el.classList.add('p7-voyage-open');$('[data-act=preview-back]').focus();
  }
  const startPreview=kind=>playPreview(kind,ships.find(s=>[72,73].includes(s.sc.berth))?.sc.berth||73);
  $('[data-act=preview-arrive]').onclick=()=>startPreview('arrive');
  $('[data-act=preview-depart]').onclick=()=>startPreview('depart');
  const vcAgain=berth=>preview?.vc&&{...preview.vc,back:{...preview.vc.back,berth}};
  $('[data-act=preview-replay]').onclick=()=>playPreview(preview.voyage.kind,+previewBerth.value,vcAgain(+previewBerth.value));
  previewBerth.onchange=()=>playPreview(preview.voyage.kind,+previewBerth.value,vcAgain(+previewBerth.value));
  // VesselCore 배로 본 입출항이면 돌아가기 → 같은 배·선석·접안 쪽으로 VesselCore 선박 보기를 다시 연다
  $('[data-act=preview-back]').onclick=()=>{const back=preview?.vc?.back;stopPreview();if(back)vcView.open(back);else canvas.focus();};
  // VesselCore 선박 보기(P2): 그 선석의 배·하역 장비·현장 인원을 숨기고 VesselCore 배를 접안. 보기 동안 하역 갱신 없음(장부 안 씀)
  const vcView=createVcView({root,scene,renderer,camera,sky,water,canvas,panel:$('.p7-vc'),
    // 장면 배 자동 맞춤: 그 선석에 지금 보이는 배(AIS 접안 또는 장면 배)의 IMO
    atBerth:berth=>{const s=ships.find(x=>x.kind!=='marker'&&x.sc?.berth===berth);if(!s)return null;return {imo:String(s.snap?.imo||s.sc.imo||'')||null,name:s.snap?.name||s.sc.name||'',mmsi:s.sc.mmsi,source:s.session?'ais':'scene'};},
    isNight:()=>night,preview:(kind,berth,vc)=>playPreview(kind,berth,vc),
    hide:berth=>{const at=ships.filter(s=>s.sc?.berth===berth),ids=new Set(at.map(s=>String(s.holder?.userData?.pierShip??s.sc?.mmsi)));return [photoRoot,handling.layer,handling.yardLayer,transport.layer,...root.children.filter(o=>/^(p7-crew|p7-gorgo|p7-batch-cargo)/.test(o.name)||(o.name.startsWith('p7-access:')&&ids.has(o.name.slice(10)))),...at.map(s=>s.holder)];},
    onOpen:()=>{stopPreview();unlock();clearInput();crewUI.hide();$('.p7-card').hidden=true;$('.p7-info').hidden=true;$('.p7-ais-panel').hidden=true;el.classList.add('p7-vc-open');$('[data-vc=back]').focus();},
    onClose:()=>{el.classList.remove('p7-vc-open');clearInput();canvas.focus();}});
  $('[data-act=vc-open]').onclick=()=>{vcView.open();};
  function renderPreview(dt){
    const {manager,voyage,holder}=preview;
    manager.update(dt*48);
    const phase=previewPanel.querySelector('.p7-voyage-phase'),label=voyage.state==='done'?(voyage.kind==='arrive'?'입항 완료':'출항 완료'):voyage.label();
    if(phase.textContent!==label)phase.textContent=label;
    previewPanel.querySelector('progress').value=voyage.t/voyage.duration;
    const {x,z}=holder.position,[ox,oz]=outboardOf(voyage.berth);
    previewCamera.aspect=camera.aspect;previewCamera.updateProjectionMatrix();
    previewCamera.position.set(x+ox*180+oz*95,115,z+oz*180-ox*95);
    previewCamera.lookAt(x,16,z);sky.position.copy(previewCamera.position);
    const hidden=[...new Set([photoRoot,handling.layer,handling.yardLayer,transport.layer,...root.children.filter(o=>/^(p7-current-vessels|p7-access:|p7-crew|p7-gorgo)/.test(o.name))])].filter(o=>o?.visible);
    for(const o of hidden)o.visible=false;
    try{renderer.render(scene,previewCamera);}finally{for(const o of hidden)o.visible=true;}
  }
  function refreshControls(){
    el.querySelectorAll('[data-mode]').forEach(b=>{const on=b.dataset.mode===st.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
    el.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===st.preset));
    const lock=$('[data-act=lock]');lock.disabled=st.mode!=='fps';lock.setAttribute('aria-pressed',String(document.pointerLockElement===canvas));
    lock.textContent=document.pointerLockElement===canvas?'마우스 해제':'마우스 고정';
  }
  function setMode(mode){unlock();keys.clear();nav.setMode(mode);refreshControls();berthHud();}
  function setView(k){const v=VIEWS[k];if(!v)return;unlock();keys.clear();nav.setPreset(k,v);refreshControls();berthHud();}
  const viewsEl=$('.p7-views');for(const [k,v]of Object.entries(VIEWS)){const b=document.createElement('button');b.type='button';b.className='p7-btn';b.dataset.view=k;b.textContent=v.label;b.onclick=()=>{setView(k);canvas.focus();};viewsEl.append(b);}
  const hudEl=$('.p7-berth');
  function berthHud(){
    const [x,,z]=nav.state.footPosition,mode={fps:'FPS',follow:'추적',overview:'전지적'}[st.mode];
    const b=x<30?BERTHS.find(b=>b.edge==='west'&&z>=b.a&&z<=b.b):z>-30?BERTHS.find(b=>b.edge==='south'&&x>=b.a&&x<=b.b):null;
    const place=b?b.no+'번 선석':z<-295?'정문 부근':'터미널 야드';
    const text=mode+' · 고르고 183cm · '+place;if(hudEl.textContent!==text)hudEl.textContent=text;
  }
  function clearInput(){keys.clear();drag=null;nav.stop();}
  function lockPointer(){if(st.mode!=='fps')return;if(document.pointerLockElement===canvas){unlock();return;}
    if(!canvas.requestPointerLock){$('.p7-hint').textContent='이 환경에서는 드래그로 둘러볼 수 있습니다.';return;}
    try{Promise.resolve(canvas.requestPointerLock()).catch(()=>{$('.p7-hint').textContent='마우스 고정을 다시 누르거나 드래그로 둘러보세요.';$('.p7-hint').classList.remove('off');});}catch{clearInput();}
  }
  const KEYMAP={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ShiftLeft:'shift',ShiftRight:'shift'};
  const onKey=e=>{
    if(!active||el.style.display==='none'||document.querySelector('dialog[open]'))return;
    if(vcView.active){if(e.code==='Escape'&&e.type==='keydown'){e.preventDefault();e.stopPropagation();if(!vcView.escape())vcView.close();}return;}
    if(preview){if(e.code==='Escape'&&e.type==='keydown'){e.preventDefault();e.stopPropagation();stopPreview();canvas.focus();}return;}
    if(e.code==='Escape'&&e.type==='keydown'){
      e.preventDefault();e.stopPropagation();clearInput();
      if(document.pointerLockElement===canvas||performance.now()-lastUnlock<300){unlock();return;}
      if(crewUI.isOpen()){crewUI.hide();return;}
      if(!$('.p7-card').hidden||!$('.p7-info').hidden||!$('.p7-ais-panel').hidden){$('.p7-card').hidden=true;$('.p7-info').hidden=true;$('.p7-ais-panel').hidden=true;}else exit();return;
    }
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.type==='keydown'&&['Digit1','Digit2','Digit3'].includes(e.code)){e.preventDefault();e.stopPropagation();setMode({Digit1:'fps',Digit2:'follow',Digit3:'overview'}[e.code]);return;}
    const a=KEYMAP[e.code];if(!a)return;e.preventDefault();e.stopPropagation();if(e.type==='keydown')keys.add(a);else keys.delete(a);
  };
  const onLock=()=>{if(document.pointerLockElement!==canvas){lastUnlock=performance.now();clearInput();}refreshControls();};
  const onVisibility=()=>{if(document.hidden){unlock();clearInput();handling.setPaused(true);handling.checkpoint?.().catch(e=>ais.notice(e.message));}else handling.setPaused(operationsPaused);};
  const onMouse=e=>{if(document.pointerLockElement===canvas&&st.mode==='fps'){nav.look(e.movementX,e.movementY);refreshControls();}};
  addEventListener('keydown',onKey,true);addEventListener('keyup',onKey,true);addEventListener('blur',clearInput);
  document.addEventListener('pointerlockchange',onLock);document.addEventListener('visibilitychange',onVisibility);document.addEventListener('mousemove',onMouse);
  el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);canvas.focus();});
  $('[data-act=lock]').onclick=lockPointer;
  $('[data-act=reset]').onclick=()=>{unlock();clearInput();nav.reset();refreshControls();canvas.focus();};
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{if(vcView.active||document.pointerLockElement===canvas)return;canvas.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),moved:0,pan:e.button!==0||e.shiftKey};canvas.focus();});
  canvas.addEventListener('pointermove',e=>{if(vcView.active||!drag||document.pointerLockElement===canvas)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);
    if(drag.moved>5){if(st.mode==='overview'&&drag.pan)nav.pan(dx,dy,canvas.clientHeight);else nav.look(dx,dy);refreshControls();}
  });
  canvas.addEventListener('pointerup',e=>{const d=drag;drag=null;if(vcView.active)return;
    if(document.pointerLockElement===canvas){click(canvas.clientWidth/2,canvas.clientHeight/2);return;}
    if(!d||d.moved>5||d.pan||performance.now()-d.t>500)return;
    if(st.mode==='fps'){lockPointer();return;}click(e.clientX,e.clientY);
  });
  canvas.addEventListener('pointercancel',clearInput);
  canvas.addEventListener('wheel',e=>{if(vcView.active)return;e.preventDefault();nav.zoom(e.deltaY*(e.deltaMode===1?16:1));$('.p7-hint').classList.add('off');},{passive:false});
  function pickShip(cx,cy){const r=canvas.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera);
    const hits=ray.intersectObjects(ships.map(s=>s.holder),true);for(const h of hits){let o=h.object;while(o&&!o.userData.pierShip)o=o.parent;if(o)return ships.find(s=>s.holder===o);}return null;}
  function click(cx,cy){const rect=canvas.getBoundingClientRect();ndc.set((cx-rect.left)/rect.width*2-1,-((cy-rect.top)/rect.height)*2+1);ray.setFromCamera(ndc,camera);const worker=handling.pickCrew?.(ray);if(worker){crewUI.showPerson(worker);return;}const s=pickShip(cx,cy);if(s){unlock();clearInput();showCard(s);return;}
    $('.p7-card').hidden=true;if(st.mode!=='follow')return;
    const r=canvas.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera);
    if(ray.ray.intersectPlane(groundPlane,hit)&&!blocked(hit.x,hit.z))nav.walkTo(hit.x,hit.z);
  }

  // ── 안내 · 선박 카드 ──
  const infoEl=$('.p7-info');
  infoEl.innerHTML=`<h2>${SCENARIO.label}</h2><p>${SCENARIO.note}</p><dl><dt>선박 외형</dt><dd>종링파잔 공통 모델 1종(전장 ${spec.dimensions.lengthOverallM}m · 형폭 ${spec.dimensions.breadthMouldedM}m · 4개 화물창 · 해치 구역 8). 선명·IMO·MMSI는 각 선박의 실제 값입니다.</dd>
<dt>선석</dt><dd>${BERTHS.map(b=>`${b.no}번 ${b.lengthM}m`).join(' · ')} (운영사 공개 자료). 71번의 지도상 직선 구간은 95.5m로 공식 길이와 차이가 있습니다.</dd><dt>배치 근거</dt><dd>${PROVENANCE.notes.join(' ')} <a href="data/pier7-site-plan.json" download="pier7-site-plan.json" style="color:#ffd9a6">평면도 자료</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:#ffd9a6">OSM 출처</a></dd><dt>연출</dt><dd>크레인·컨테이너 적재·조명은 연출이며 실시간 작업 상태가 아닙니다.</dd></dl>`;
  function aisText(s){const a=s.snap;if(!a||!Number.isFinite(a.lat))return 'AIS 위치 미수신';const when=a.updatedAt?new Date(a.updatedAt).toLocaleString('ko-KR'):'시각 미수신';return `저장본 ${a.lat.toFixed(4)}°, ${a.lng.toFixed(4)}° · ${when}`;}
  let selected=null;
  function showCard(s){selected=s;const c=$('.p7-card'),sc=s.sc,u=s.model.userData;
    c.innerHTML='<h2></h2><span class="p7-tag"></span><dl></dl><div class="row"><button type="button" class="p7-btn" data-act="board">승선 · 브릿지</button><button type="button" class="p7-btn" data-act="near">가까이 보기</button><button type="button" class="p7-btn" data-act="close">닫기</button></div>';
    c.querySelector('h2').textContent=sc.name;c.querySelector('.p7-tag').textContent=s.session?aisSessionText(s.session):'사진 재현 · '+(sc.template?'공통 모델의 원형 선박':'공통 모델 적용 선박');
    const fields=[['IMO',sc.imo||'미수신'],['MMSI',sc.mmsi],['선석',s.session?(s.session.berthId||'접안 미확정')+' · '+aisSessionText(s.session):sc.berth+'번 · '+sc.evidence],
      ['외형',s.kind==='marker'?'접안 후보 위치 표지 · 본선 자동 정렬 보류':u.model+' · '+u.dims.loa+'×'+u.dims.beam+'m · 마스트 '+u.dims.mast+'m(용골 기준)'],
      ['AIS',s.session?(s.session.reportedPose?`${s.session.reportedPose.lat.toFixed(5)}°, ${s.session.reportedPose.lng.toFixed(5)}° · ${s.session.reportedPose.updatedAt?new Date(s.session.reportedPose.updatedAt).toLocaleString('ko-KR'):'수신 시각 미확인'}`:'위치 미수신'):aisText(s)+' · 사진 배치 근거가 아닙니다.']];
    if(s.session){fields.push(['자동 판정',aisReasonText(s.session.reason)+' · AIS 추정이며 확정 접안/실제 하역 정보가 아닙니다.']);if(s.session.visualPose)fields.push(['표시 보정',s.session.visualPose.correctionM.toFixed(1)+'m · 수신 좌표는 별도로 유지합니다.']);
      const link=s.access;fields.push(['갱웨이',link?.ready?`${link.slope.toFixed(1)}° 경사 · 본선/부두 보행 연결 · 계류줄 ${link.ropes.length}개`:link?.reason||'현재 접안 조건 확인 중']);}
    for(const [name,value]of fields){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;c.querySelector('dl').append(dt,dd);}
    const boardButton=c.querySelector('[data-act=board]');boardButton.disabled=!!s.session;boardButton.textContent=s.session?'갱웨이로 걸어 승선':'사진 선박 브릿지 보기';
    if(s.session)boardButton.title='정문에서 부두로 걸어온 뒤 실제 갱웨이를 건너 브릿지까지 이동합니다.';
    c.hidden=false;$('.p7-ais-panel').hidden=true;
    c.querySelector('[data-act=close]').onclick=()=>{c.hidden=true;};boardButton.onclick=()=>board(s);c.querySelector('[data-act=near]').onclick=()=>nearShip(s);
  }
  function nearShip(s){const target=s.holder.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,6,0)),west=s.sc.berth===72;
    const position=west?new THREE.Vector3(8,QUAY_H+15,target.z-60):new THREE.Vector3(target.x-50,QUAY_H+15,-20),delta=target.clone().sub(position),distance=delta.length();
    const yaw=Math.atan2(-delta.x,-delta.z),pitch=Math.asin(THREE.MathUtils.clamp(delta.y/distance,-1,1));
    unlock();keys.clear();nav.setPreset('near',{pos:position.toArray(),yaw,pitch,distance});refreshControls();
  }
  async function board(s){if(!active)return;let reserved=false;
    if(s.session&&!s.session.canBoard&&!access.owned(s)){ais.notice('현재 접안/최신성 조건으로 승선을 보류합니다.');return;}
    if(s.session&&!access.owned(s)){ais.notice('정문에서 7부두까지 이동한 뒤 갱웨이로 걸어 승선하세요.');return;}
    const rec=s.snap?{...s.snap}:{mmsi:s.sc.mmsi,imo:s.sc.imo,name:s.sc.name,fleet:s.sc.fleet,fleetLabel:s.sc.fleet,lat:null,lng:null,speedKnots:null,courseDeg:null,headingDeg:null,status:null,destination:null,updatedAt:null,unavailable:true};
    try{handling.setPaused(true);await handling.checkpoint?.();if(s.session&&!access.owned(s)){await ais.occupancy(s,true);reserved=true;}const {enterShipBridge}=await import('./ship-bridge.js');
      window.__gorgoInteriorOpen=false; // 브릿지(공통 실내 화면)가 열릴 수 있게 잠시 해제
      const ok=await enterShipBridge(rec,{source:s.session&&!s.session.simulated?'live':'snapshot',stale:s.session&&!s.session.simulated?s.session.observationState!=='current':true,onRefresh:s.session&&!s.session.simulated?()=>ais.refresh():undefined,beforeEnter(){unlock();clearInput();cancelAnimationFrame(raf);document.activeElement?.blur();el.style.display='none';running=false;},
        onExit(){handling.setPaused(operationsPaused);if(access.owned(s))portalSuppressedMmsi=s.sc.mmsi;if(reserved&&!access.owned(s))ais.release(s).catch(()=>{});if(!active)return;el.style.display='';window.__gorgoInteriorOpen=true;running=true;prev=performance.now();loop(prev);canvas.focus();}});
      if(!ok){handling.setPaused(operationsPaused);if(reserved)await ais.release(s);window.__gorgoInteriorOpen=true;}
    }catch(e){handling.setPaused(operationsPaused);if(reserved)ais.release(s).catch(()=>{});ais.notice(e.message||'승선 상태 확인 실패');window.__gorgoInteriorOpen=true;el.style.display='';}}

  // ── 버튼 ──
  el.querySelector('[data-act=back]').onclick=()=>exit();
  el.querySelector('[data-act=time]').onclick=()=>setTime(!night);
  el.querySelector('[data-act=info]').onclick=e=>{infoEl.hidden=!infoEl.hidden;$('.p7-ais-panel').hidden=true;e.currentTarget.setAttribute('aria-pressed',String(!infoEl.hidden));};

  // ── 크기 · 루프 ──
  function resize(){const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  addEventListener('resize',resize);resize();
  let running=true,raf=0,prev=performance.now(),t0=prev,frames=0,hintTimer=0,enteringBridge=false,portalSuppressedMmsi=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function restoreNavigation(){const saved=savedNavigation.navigation;if(!saved?.avatar){savedNavigation=null;return;}const a=saved.avatar,frame=a.framePose,match=/^(?:ship|gangway):([^:]+):(.+)$/.exec(frame?.frameId||'');let point=a.footPosition,heading=a.heading;
    if(match){const entry=ships.find(s=>s.sc.mmsi===match[1]&&s.session?.visitId===match[2]&&s.session.canBoard);if(entry){point=entry.model.localToWorld(new THREE.Vector3(...frame.footPosition)).toArray();heading=frame.heading+entry.holder.rotation.y;}else if(performance.now()<restoreDeadline)return;else point=savedNavigation.lastSafeQuay||[135,3,-386];}
    if(nav.restorePose(point,heading,saved.camera)){savedNavigation=null;refreshControls();}else if(performance.now()>restoreDeadline){nav.restorePose(savedNavigation.lastSafeQuay||[135,3,-386],0,saved.camera);savedNavigation=null;}
  }
  function loop(now){if(!running||!active)return;raf=requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(now-prev)/1000));prev=now;frames++;
    if(vcView.active){if(!document.hidden)vcView.render(dt);return;}
    if(preview){if(!document.hidden)renderPreview(dt);return;}
    if(savedNavigation)restoreNavigation();
    if(!document.hidden){nav.update(dt,keys);handling.update(dt);transport.update(dt);ais.update?.(dt,handling.snapshot?.().speed||1);}applyCam();sky.position.copy(camera.position);
    if(!reduce){wn.offset.x+=dt*.004;wn.offset.y+=dt*.002;const t=(now-t0)/1000;for(const s of ships){if(s.kind==='marker'||s.session)continue;s.model.position.y=-s.model.userData.dims.draft+Math.sin(t*.6+s.sc.seed)*.04;}
}
    const portalEntry=access.portal(nav.state.footPosition);if(portalSuppressedMmsi&&(!portalEntry||portalEntry.sc.mmsi!==portalSuppressedMmsi))portalSuppressedMmsi=null;
    if(!enteringBridge&&!portalSuppressedMmsi&&portalEntry){enteringBridge=true;board(portalEntry).catch(e=>ais.notice(e.message)).finally(()=>{enteringBridge=false;});}
    berthHud();renderer.render(scene,camera);}

  async function exit(){if(!active)return;const a=active;active=null;running=false;cancelAnimationFrame(raf);clearTimeout(hintTimer);vcView.close();stopPreview();crewUI.dispose();unlock();clearInput();handling.setPaused(true);await handling.dispose();transport.dispose();access.dispose({release:false});ais.dispose();
    unlock();clearInput();removeEventListener('blur',clearInput);document.removeEventListener('pointerlockchange',onLock);document.removeEventListener('visibilitychange',onVisibility);document.removeEventListener('mousemove',onMouse);
    removeEventListener('keydown',onKey,true);removeEventListener('keyup',onKey,true);removeEventListener('resize',resize);
    scene.traverse(o=>{o.geometry?.dispose?.();const m=o.material;for(const x of Array.isArray(m)?m:m?[m]:[]){x.map?.dispose?.();x.emissiveMap?.dispose?.();x.dispose?.();}});
    skyDay.dispose();skyNight.dispose();wn.dispose();renderer.dispose();renderer.forceContextLoss?.();
    el.classList.remove('on');setTimeout(()=>el.remove(),300);window.__gorgoInteriorOpen=false;window.__gorgoPier7=null;a.onExit?.();}

  active={exit,onExit};
  setTime(false);setMode('fps');applyCam();
  window.__gorgoPier7={open:()=>!!active,view:()=>st.preset,setView,setMode,avatar:()=>nav.snapshot().avatar,cameraState:()=>nav.snapshot().camera,navigation:()=>({obstacles:aabbs.map(b=>({...b}))}),setTime,isNight:()=>night,exit,cam:()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:st.yaw,pitch:st.pitch}),
    ships:()=>ships.map(s=>({name:s.sc.name,imo:s.sc.imo,mmsi:s.sc.mmsi,berth:s.sc.berth,model:s.model.userData.model,dims:s.model.userData.dims,hatchZones:s.model.userData.hatchZones,containers:s.model.userData.containers,mastAboveWater:s.model.userData.mastAboveWater})),
    select:i=>{showCard(ships[i]);return true;},board:i=>board(ships[i]),cardOpen:()=>!$('.p7-card').hidden,
    pickAt:(cx,cy)=>!!pickShip(cx,cy),shipScreen:i=>{const p=new THREE.Vector3(0,16,0);ships[i].model.localToWorld(p);p.project(camera);const r=canvas.getBoundingClientRect();return {x:r.left+(p.x*.5+.5)*r.width,y:r.top+(-p.y*.5+.5)*r.height,visible:p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};},
    batchDiagnostics:()=>handling.diagnostics?.()||null,
    setSpeed:(kind,value)=>{if(!applySpeed[kind])return false;applySpeed[kind](value);refreshSpeedPanel();return true;},speeds:()=>({work:handling.snapshot?.().speed||1,follow:nav.moveScale().follow,fps:nav.moveScale().fps}),
    shipModel:i=>ships[i]?.model||null,
    vc:vcView.api,vcOpen:opts=>vcView.open(opts),vcClose:()=>vcView.close(),
    previewState:()=>preview?{kind:preview.voyage.kind,berth:preview.voyage.berth,state:preview.voyage.state,t:preview.voyage.t,duration:preview.voyage.duration,phase:preview.voyage.phase,vc:!!preview.vc,vessel:preview.vc?.model.vessel?.name||null,hull:preview.voyage.entry.hull||null,target:preview.voyage.target,model:preview.holder.children[0]?.name||null,holder:[preview.holder.position.x,preview.holder.position.z,preview.holder.rotation.y],title:previewPanel.querySelector('h2').textContent,panel:!previewPanel.hidden}:null,
    setTime:n=>{setTime(n);return night;},
    census:()=>{const c={};scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh||o.isLine||o.isPoints)||!o.visible)return;let v=true,t=o;while(t){if(!t.visible){v=false;break;}t=t.parent;}if(!v)return;let n=o,top='';while(n&&n.parent&&n.parent!==scene){n=n.parent;}top=(n&&n.name)||o.name||'?';let g=o;const trail=[];while(g&&g!==scene){if(g.name)trail.push(g.name);g=g.parent;}const k=(trail[trail.length-1]||top)+'>'+(trail[trail.length-2]||'');c[k]=(c[k]||0)+1;});return c;},
    key:(a,on)=>{if(on)keys.add(a);else keys.delete(a);},stats:()=>({frames,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs?.length||0,yardContainers:yardCount,aabbs:aabbs.length}),
    provenance:PROVENANCE,scenario:SCENARIO.id,aisStatus:ais.status,setSource:ais.setSource,setDemo:ais.setDemo,voyageState:ais.voyageState,setVoyage:ais.setVoyage,crewState:()=>[...(handling.crewSnapshot?.()||[]),...(ais.source()==='current'&&ais.pilotState?.()?[ais.pilotState()]:[])],showCrew:()=>crewUI.show(),showTally:()=>crewUI.show('tally'),demoState:ais.demoState,refreshAis:ais.refresh,dockingStatus:access.diagnostics,handlingStatus:handling.snapshot,transportStatus:transport.snapshot,operationsState:()=>handling.inspect?.()||null,advanceOperationsForReview:seconds=>{if(!Number.isFinite(seconds)||seconds<0||seconds>300)throw Error('Review interval outside bounds');for(let n=0;n<seconds*20;n++){handling.update(.05);transport.update(.05);ais.update?.(.05,handling.snapshot?.().speed||1);}},
    site:()=>{root.updateMatrixWorld(true);const bounds=name=>{const obj=root.getObjectByName(name);if(!obj)return null;const b=new THREE.Box3().setFromObject(obj);return {min:b.min.toArray(),max:b.max.toArray()};};
      const instance=root.getObjectByName('p7-yard-containers'),matrix=new THREE.Matrix4();instance.getMatrixAt(0,matrix);const probe=new THREE.Vector3().setFromMatrixPosition(matrix);
      const all=[];root.traverse(o=>{if(o.name.startsWith('p7-'))all.push(o.name);});return {version:PLAN_VERSION,names:all,containerProbe:[probe.x,probe.z],land:bounds('p7-land-polygon'),warehouse:bounds('p7-warehouse'),gate:bounds('p7-main-gate'),overpass:bounds('p7-overpass'),cranes:root.children.filter(o=>/p7-(quay-gantry|transfer-crane|harbour-crane)$/.test(o.name)).map(o=>({type:o.name,x:o.position.x,z:o.position.z}))};},
    groundHeightAt:(x,z)=>{root.updateMatrixWorld(true);const r=new THREE.Raycaster(new THREE.Vector3(x,60,z),new THREE.Vector3(0,-1,0));return r.intersectObjects(['p7-land','p7-inland','p7-east-basin-land'].map(n=>root.getObjectByName(n)),true)[0]?.point.y??null;},
    canWalk:(x,z)=>!blocked(x,z)};
  ais.start();
  hintTimer=setTimeout(()=>$('.p7-hint')?.classList.add('off'),14000);
  requestAnimationFrame(()=>{resize();el.classList.add('on');loadEl.hidden=true;prev=performance.now();loop(prev);canvas.focus();});
  return true;
}
window.__gorgoPier7Enter=enterPier7;
