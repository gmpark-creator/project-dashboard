// 7부두 VesselCore 선박 보기 — P2 접안 배치·외관·시점, P3 화물창 모드, P4 탱크·액체 모드, P5 다듬기 (설계 internal/designs/2026-11-27-pier7-vesselcore-berth/plan.md §5)
// 자료: 서버 /api/vesselcore/berth-models · /api/vesselcore/berth-model?vessel=<IMO> (vesselcore.berth-model/1, 읽기만).
// 보기 동안 7부두 하역·운송·AIS 갱신은 부르지 않는다(입항 보기와 같은 방식) — 하역 장부를 쓰지 않는다.
// 탱크 채움은 VesselCore 적하 상태를 읽기만 하고, 보기용 막대는 고르고 안에서만 쓴다(저장 요청 없음).
//
// 좌표: 계약은 "X 우현+, Y 기선 위, Z 선수+"(고르고 SHIP_SPACE와 같은 이름). three.js는 오른손 좌표라 선수(+z)를 볼 때 +x가 좌현이다.
// 그래서 그릴 때 x = −X 로 뒤집고 삼각형 감김을 바꾼다 → 우현 탱크가 실제 우현에 선다(공통 모델은 좌우 대칭이라 이 차이가 드러나지 않았다).
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {QUAY_H,SCENARIO,headingToRotY} from './pier7-layout.js';
import {outboardOf} from './pier7-voyage.js';
import {arr,meshGeometry,boxMesh} from './pier7-vc-geo.js';
import {buildHolds,holdCardLines,COVER_LIFT} from './pier7-vc-holds.js';
import {buildTanks,TANK_MODES,isTankMode,inMode,VIEW_EXAMPLE,tankCardLines} from './pier7-vc-tanks.js';
import {addDraftMarks,addNightLights,buildMooring,hullHalfFn} from './pier7-vc-dress.js';
export {meshGeometry};

export const VC_SCHEMA='vesselcore.berth-model/1';
export const FENDER_GAP=1.2; // 안벽 면 ~ 선체 최대 반폭 사이(방현재)
const POD_FALLBACK=['#2c68ab','#b94a2c','#4b8657','#cfa23c','#868c92','#38455e'];
const MODE_SEC=.6; // 모드 전환(유리 선체·덮개 들기·탱크 나타나기) 시간
const GLASS={holds:.2,cut:.55,tanks:.14}; // 안쪽 보기 선체 불투명도(화물창 단면이면 남은 절반을 더 진하게, 탱크는 더 맑게)
const TOP_FADE=.8; // 탱크 모드에서 해치 덮개·갑판 컨테이너를 흐리게(불투명도 0.2)

// ---------- 계약 읽기 ----------
export function checkModel(m){
 if(m?.schema!==VC_SCHEMA)throw Error('VesselCore 접안 모델 형식이 아닙니다.');
 if(m.frame?.units!=='m'||m.frame?.x!=='starboard'||m.frame?.z!=='bow')throw Error('VesselCore 접안 모델 좌표가 다릅니다.');
 if(!(m.waterlineDefault>0)||!m.hull?.mesh)throw Error('VesselCore 접안 모델에 선체가 없습니다.');
 return m;
}

// ---------- 배 만들기(외관) ----------
function namePlate(text,width){
 const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');
 x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,1024,160);x.fillStyle='#f4f6f8';x.font="bold 104px 'Malgun Gothic','Noto Sans KR',Arial,sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText(text,512,84,1000);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(width,width*160/1024),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.FrontSide}));m.renderOrder=3;return m;
}
/** 선체 옆면 곡면을 따라 휘는 선명 띠(로컬 x 부호 side: +1 좌현 쪽, −1 우현 쪽) — 바깥에서 읽히게 u 방향을 정한다 */
function hullStrip(model,text,side,zc,w,yc){
 const plate=namePlate(text,w),tex=plate.material.map,h=w*160/1024,N=24,pos=[],uv=[],idx=[];plate.geometry.dispose();
 for(let i=0;i<=N;i++){const t=i/N,z=zc-w/2+w*t,x=side*(halfAt(model,z)+.08);for(const [k,y] of [[0,yc-h/2],[1,yc+h/2]]){pos.push(x,y,z);uv.push(side>0?1-t:t,k);}}
 for(let i=0;i<N;i++){const a=i*2,b=a+2;idx.push(a,b,a+1,a+1,b,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;return m;
}
/** 접안 모델 → 배 그룹(로컬: 선수 +z, 위 +y, 용골 y=0, LOA 중앙 z=0, 우현 = −x) */
export function buildVcShip(model){
 checkModel(model);
 const g=new THREE.Group();g.name='p7-vc-ship';
 const hull=new THREE.Mesh(meshGeometry(model.hull.mesh,model.hull.mesh.colors),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.12,side:THREE.DoubleSide}));
 hull.name='p7-vc-hull';hull.castShadow=true;hull.receiveShadow=true;g.add(hull);
 if(model.hull.deck){const d=new THREE.Mesh(meshGeometry(model.hull.deck),new THREE.MeshStandardMaterial({color:'#7d8794',roughness:.85,side:THREE.DoubleSide}));d.name='p7-vc-deck';g.add(d);}
 const B=new THREE.Box3().setFromObject(hull),loa=B.max.z-B.min.z,deckY=model.cargo?.mainDeckY??model.dims?.depth?.v??B.max.y;
 // 상부 구조(거주구·선교·마스트)
 const white=new THREE.MeshStandardMaterial({color:'#eef1f4',roughness:.5});
 const sup=new THREE.Group();sup.name='p7-vc-superstructure';for(const s of model.superstructure||[])sup.add(boxMesh(s.box,s.box[1]-s.box[0]<2?new THREE.MeshStandardMaterial({color:'#c9ced6',roughness:.5}):white));g.add(sup);
 // 해치 덮개
 const covers=new THREE.Group();covers.name='p7-vc-covers';const cm=new THREE.MeshStandardMaterial({color:'#46536a',roughness:.55,metalness:.35});
 for(const h of model.cargo?.hatchCovers||[])covers.add(boxMesh(h.box,cm));g.add(covers);
 // 갑판 컨테이너(최근 CSP 플랜) — 한 덩어리 Instanced
 const deckBoxes=(model.cargo?.plan?.containers||[]).filter(c=>c.zone==='deck');
 if(deckBoxes.length){
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.7,metalness:.15}),deckBoxes.length);im.name='p7-vc-deck-containers';
  const mtx=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),pods=[...new Set(deckBoxes.map(c=>c.pod||''))];
  deckBoxes.forEach((c,i)=>{mtx.compose(new THREE.Vector3(-(c.X0+c.X1)/2,(c.Y0+c.Y1)/2,(c.Z0+c.Z1)/2),q,new THREE.Vector3(Math.max(.1,c.X1-c.X0-.08),Math.max(.1,c.Y1-c.Y0-.06),Math.max(.1,c.Z1-c.Z0-.12)));im.setMatrixAt(i,mtx);
   im.setColorAt(i,col.set(c.color||POD_FALLBACK[pods.indexOf(c.pod||'')%POD_FALLBACK.length]));});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;g.add(im);
 }
 // 선명(선수 양현·선미)
 const name=String(model.vessel?.name||'').toUpperCase(),half=maxHalfBreadth(model);
 if(name){const w=Math.min(20,loa*.12),zc=.3*loa;
  for(const s of [1,-1]){const p=hullStrip(model,name,s,zc,w,deckY-1.6);p.name='p7-vc-name';g.add(p);}
  const p=namePlate(name,Math.min(w,half*1.4));p.position.set(0,deckY-2.2,B.min.z-.05);p.rotation.y=Math.PI;p.name='p7-vc-name';g.add(p);}
 g.userData.vc={vessel:model.vessel,loa,deckY,half,draft:model.waterlineDefault,bounds:{min:B.min.toArray(),max:B.max.toArray()}};
 // P5: 흘수 눈금·밤 조명(7부두 낮/밤을 따름)
 const hh=hullHalfFn(model);g.userData.hullHalf=hh;
 g.userData.marks=addDraftMarks(g,model,g.userData.vc,hh);
 const lights=addNightLights(g,model,g.userData.vc,{deck:g.getObjectByName('p7-vc-deck'),coverMat:cm,half:hh});
 g.userData.lights=lights;g.userData.setNight=lights.setNight;
 return g;
}
/** 선체 최대 반폭(계약 X 절댓값의 최대) */
export function maxHalfBreadth(model){const P=arr(model.hull.mesh.positions);let m=0;for(let i=0;i<P.length;i+=3)m=Math.max(m,Math.abs(P[i]));return m;}
/** 앞뒤 위치 z 근처(±2 m) 선체 반폭 — 선명판 자리 */
function halfAt(model,z){const P=arr(model.hull.mesh.positions);let m=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+2]-z)<2)m=Math.max(m,Math.abs(P[i]));return m||maxHalfBreadth(model);}

// ---------- 접안 자세 ----------
/**
 * 72·73 안벽 면은 원점(72·73 안벽 교점)을 지나고 바다 쪽 방향은 outboardOf(berth).
 * 선체 중심선 = 안벽 면 + (방현재 + 최대 반폭), 앞뒤 중앙 = 지금 그 선석 배(SCENARIO)의 중앙.
 * side: 'starboard'(우현이 안벽 쪽) | 'port'. 돌려주는 것: { x, z, rotY, draft, offset, outboard, quaySign }
 */
export function berthPose(berth,side,{half,draft}){
 const sc=SCENARIO.ships.find(s=>s.berth===berth);if(!sc)throw Error('선석을 확인해주세요.');
 const [ox,oz]=outboardOf(berth),dot=sc.at.x*ox+sc.at.z*oz,ax=sc.at.x-ox*dot,az=sc.at.z-oz*dot,offset=FENDER_GAP+half;
 let rotY=headingToRotY(sc.headingDeg);
 const stbdIsQuay=r=>(-Math.cos(r))*(-ox)+Math.sin(r)*(-oz)>0; // 로컬 우현(−x)을 돌린 방향 · 안벽 쪽(−outboard)
 if(stbdIsQuay(rotY)!==(side!=='port'))rotY+=Math.PI;
 return {x:ax+ox*offset,z:az+oz*offset,rotY,draft,offset,outboard:[ox,oz],quaySign:side!=='port'?1:-1,berth,side:side!=='port'?'starboard':'port'};
}

/** 입항·출항 보기 목표: 그 선석 시나리오 배와 같은 방향(접안 쪽도 같게)으로, 이 배 반폭만큼 안벽에서 띄운 자리 */
export function voyageTarget(berth,{half,draft=0}){
 const sc=SCENARIO.ships.find(s=>s.berth===berth);if(!sc)throw Error('선석을 확인해주세요.');
 const yaw=headingToRotY(sc.headingDeg),[ox,oz]=outboardOf(berth),stbd=(-Math.cos(yaw))*(-ox)+Math.sin(yaw)*(-oz)>0,p=berthPose(berth,stbd?'starboard':'port',{half,draft});
 return {x:p.x,z:p.z,yaw:p.rotY,side:p.side};
}

// ---------- 보기 화면 ----------
const MODES=[{id:'exterior',label:'외관'},{id:'holds',label:'화물창'},...TANK_MODES.map(m=>({id:m.id,label:m.label}))];
const shortHold=(info)=>{const m=/no\.?\s*(\d+)/i.exec(info.nameEn||info.name||'');return m?`No.${m[1]}`:info.id;};
const smooth=x=>x*x*(3-2*x);
const clamp01=x=>Math.min(1,Math.max(0,Number(x)||0));
const fmtNum=v=>Number(v).toLocaleString('ko-KR',{maximumFractionDigits:Math.abs(v)>=100?0:1});
const fmtWhen=s=>{const d=new Date(s);if(!Number.isFinite(d.getTime()))return '';const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;};
function setTransparent(m,on){if(m&&m.transparent!==on){m.transparent=on;m.needsUpdate=true;}}
/**
 * ctx: { root, scene, renderer, camera(본 카메라 — 비율만), sky, water(7부두 물 Mesh), canvas, panel(요소), hide():객체 배열, onOpen(), onClose() }
 */
export function createVcView(ctx){
 const cam=new THREE.PerspectiveCamera(48,1,.3,9000);
 let controls=null,active=false,holder=null,ship=null,model=null,pose=null,hidden=[],view='quay',list=null,berth=73,side='starboard',loading=0;
 // 모드: insideT(외관이 아닌 모든 모드에서 1 — 유리 선체·수면 투명) · holdsT(화물창) · tanksT(탱크, 강조할 구분은 tankMode)
 let mode='exterior',insideT=0,holdsT=0,tanksT=0,tankMode='tanks',holdsCtl=null,tanksCtl=null,cut=false,fly=null,parts=null,localClip0=false,offX=0;
 // 탱크 채움: fillSrc = 적하 상태 id | 'view'(보기용 — 고르고 안에서만, 저장 안 함), viewFills = { ref: {fill, density?} }
 let fillSrc='view',viewFills={},tankUIKey='';
 // P5: 계류줄 그룹, 장면 배 자동 맞춤 결과, 고른 탱크
 let moor=null,matched=null,selTank=null;
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const $=s=>ctx.panel.querySelector(s);
 const status=(t,warn=false)=>{const e=$('.p7-vc-status');e.textContent=t;e.classList.toggle('warn',!!warn);};
 function shipToWorld(X,Y,Z){return ship.localToWorld(new THREE.Vector3(-X,Y,Z));}
 function worldToShip(p){const l=ship.worldToLocal(p.clone());return [-l.x,l.y,l.z];}
 const PRESETS={
  quay:{label:'안벽 눈높이',f:v=>({eye:withY(shipToWorld(pose.quaySign*(v.half+FENDER_GAP+26),0,.28*v.loa),QUAY_H+1.7),target:shipToWorld(pose.quaySign*v.half*.4,v.deckY*.85,-.05*v.loa)})},
  crane:{label:'크레인 운전실',f:v=>({eye:withY(shipToWorld(pose.quaySign*(v.half+FENDER_GAP+4),0,.12*v.loa),QUAY_H+38),target:shipToWorld(0,v.deckY,-.02*v.loa)})},
  bridge:{label:'선교',f:v=>{const s=(model.superstructure||[]).filter(b=>b.box[1]-b.box[0]>4).sort((a,b)=>b.box[3]-a.box[3])[0];
   if(!s)return {eye:shipToWorld(pose.quaySign*v.half,v.deckY+14,-.45*v.loa),target:shipToWorld(0,v.deckY,.3*v.loa)};
   return {eye:shipToWorld(pose.quaySign*Math.min(v.half+1.5,Math.max(Math.abs(s.box[0]),Math.abs(s.box[1]))),s.box[3]+1.7,(s.box[4]+s.box[5])/2),target:shipToWorld(0,v.deckY,.35*v.loa)};}},
  sea:{label:'바다 쪽',f:v=>({eye:withY(shipToWorld(-pose.quaySign*(v.half+150),0,-.15*v.loa),22),target:shipToWorld(0,v.deckY*.6,0)})},
  top:{label:'위',f:v=>({eye:withY(shipToWorld(pose.quaySign*30,0,0),240),target:shipToWorld(0,v.deckY*.5,0)})},
  // 단면(안벽 쪽 걷기) 전용: 안벽 위 높은 곳에서 걷어낸 쪽으로 내려다봄 — 안벽 덩어리에 가리지 않게 높이를 둔다(단추 없음)
  cut:{label:'단면',hidden:true,f:v=>({eye:withY(shipToWorld(pose.quaySign*(v.half+FENDER_GAP+20),0,.06*v.loa),QUAY_H+24),target:shipToWorld(0,v.deckY*.4,-.02*v.loa)})},
  // 탱크 전용: 안벽 쪽 비스듬히 위(약 37°)에서 고른 구분 탱크들이 한 화면에 들게 — 거리는 탱크 앞뒤 범위와 패널에 가리지 않은 화면 폭에 맞춘다(단추 없음).
  // 수면은 투명해지지만 안벽 바로 아래 이중저는 안벽 덩어리에 가린다(실제 부두에서처럼). 그때는 '위'·'바다 쪽' 시점을 쓴다
  tank:{label:'탱크',hidden:true,f:v=>{const fc=tanksCtl?.focus(tankMode)||{X:0,Y:v.draft*.5,Z:0,len:.6*v.loa};
   const A=.12,R=Math.max(34,fitDist(Math.min(fc.len,v.loa)*Math.sqrt(1-A*A))+12),along=fc.Z>.15*v.loa?-1:1,t=[fc.X*.4,Math.min(fc.Y,v.draft*.65),fc.Z];
   const eye=shipToWorld(t[0]+pose.quaySign*.78*R,t[1]+.6*R,Math.max(-.6*v.loa,Math.min(.6*v.loa,t[2]+along*A*R)));if(eye.y<QUAY_H+12)eye.y=QUAY_H+12;
   return {eye,target:shipToWorld(...t)};}},
 };
 function withY(p,y){p.y=y;return p;}
 /** 길이 len(m)이 패널에 가리지 않은 화면 폭에 들어오는 거리(가까운 쪽 원근 여유 10%) */
 function fitDist(len){const W=ctx.canvas.clientWidth||1280,H=ctx.canvas.clientHeight||800,vis=Math.max(.4*W,W-2*viewShift());
  return (len/2)/(Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*(W/H)*(vis/W))*1.1;}
 // ---- 패널 요소(모드 단추·화물창 줄·탱크 줄·정보 카드)는 여기서 만든다 ----
 const el=(tag,cls,attrs={})=>{const e=document.createElement(tag);if(cls)e.className=cls;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 const modesEl=el('div','p7-vc-modes',{role:'group','aria-label':'보기 모드'});
 const holdbar=el('div','p7-vc-holdbar');holdbar.hidden=true;
 const holdList=el('div','p7-vc-holdlist',{role:'group','aria-label':'화물창 고르기'});
 const cutLabel=el('label','p7-vc-cut');const cutBox=document.createElement('input');cutBox.type='checkbox';cutBox.dataset.vc='cut';cutLabel.append(cutBox,' 안벽 쪽 걷기(단면)');
 const holdSum=el('div','p7-vc-holdsum');holdbar.append(holdList,cutLabel,holdSum);
 // 탱크 줄: 적하 상태 고르기 · 안내 · 구분별 보기용 막대 · 예시/비우기 · 탱크별 막대 · 합계
 const tankbar=el('div','p7-vc-tankbar',{role:'group','aria-label':'탱크 채움'});tankbar.hidden=true;
 const condLabel=el('label','p7-vc-cond');const condSel=document.createElement('select');condSel.dataset.vc='condition';condSel.setAttribute('aria-label','적하 상태');condLabel.append('적하 상태 ',condSel);
 const tankNote=el('div','p7-vc-tanknote',{role:'note'});
 const fillsEl=el('div','p7-vc-fills',{role:'group','aria-label':'구분별 보기용 채움'});
 const fillBtns=el('div','p7-vc-fillbtns');const exBtn=el('button','p7-btn',{type:'button','data-vc':'fill-example'});exBtn.textContent='예시로 채우기';
 const emptyBtn=el('button','p7-btn',{type:'button','data-vc':'fill-empty'});emptyBtn.textContent='모두 비우기';fillBtns.append(exBtn,emptyBtn);
 const tankDetails=el('details','p7-vc-tanklist');const tankSummary=document.createElement('summary');tankSummary.textContent='탱크별 채움';const tankRows=el('div','p7-vc-tankrows',{role:'group','aria-label':'탱크별 보기용 채움'});tankDetails.append(tankSummary,tankRows);
 const tankSum=el('div','p7-vc-tanksum');
 tankbar.append(condLabel,tankNote,fillsEl,fillBtns,tankDetails,tankSum);
 const card=el('section','p7-vc-card',{'aria-label':'화물창 정보'});card.hidden=true;
 // 입항·출항 보기(이 배 모델로) — 끝나고 "돌아가기"를 누르면 이 보기로 돌아온다
 const voyBar=el('div','p7-vc-voyage',{role:'group','aria-label':'입출항 보기'});
 const arriveBtn=el('button','p7-btn',{type:'button','data-vc':'arrive'});arriveBtn.textContent='이 배로 입항 보기';
 const departBtn=el('button','p7-btn',{type:'button','data-vc':'depart'});departBtn.textContent='이 배로 출항 보기';voyBar.append(arriveBtn,departBtn);
 $('.p7-vc-views').before(modesEl);$('.p7-vc-views').after(voyBar);voyBar.after(holdbar);holdbar.after(tankbar);tankbar.after(card);
 const hasHolds=()=>!!model?.cargo?.holds?.length;
 const tankItems=()=>model?.tanks?.available?(model.tanks.items||[]).filter(t=>t.mesh):[];
 const hasTanks=id=>tankItems().some(t=>inMode(id,t.category));
 function updateModeUI(){
  modesEl.querySelectorAll('[data-vc-mode]').forEach(b=>{const id=b.dataset.vcMode,on=id===mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
   if(id==='holds'){b.disabled=!!ship&&!hasHolds();b.title=b.disabled?'이 배는 화물창 자료가 없습니다(탱크 대장 화물창 행·CSP 칸 모두 없음)':'';}
   else if(isTankMode(id)){b.disabled=!!ship&&!hasTanks(id);b.title=b.disabled?`이 배는 ${b.textContent} 탱크 자료가 없습니다(VesselCore Ship Technical 탱크 대장)`:'';}});
  holdbar.hidden=mode!=='holds'||!holdsCtl;
  if(mode==='holds'&&holdsCtl){
   if(holdList.childElementCount!==holdsCtl.holds.length)holdList.replaceChildren(...holdsCtl.holds.map(h=>{const b=document.createElement('button');b.type='button';b.className='p7-btn';b.dataset.vcHold=h.id;b.textContent=shortHold(h.info);b.title=h.info.name;b.onclick=()=>selectHold(holdsCtl?.selected===h.id?null:h.id);return b;}));
   holdList.querySelectorAll('[data-vc-hold]').forEach(b=>{const on=b.dataset.vcHold===holdsCtl.selected;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
   const c=holdsCtl.counts;holdSum.textContent=`화물창 ${c.holds}개 · 칸 ${c.cells.toLocaleString('ko-KR')} · 베이 ${c.bays} · 창내 컨테이너 ${model.cargo.plan?c.containers.toLocaleString('ko-KR')+'개':'플랜 없음'} · 창을 누르면 그 창 위로 갑니다`;
  }
  tankbar.hidden=!isTankMode(mode)||!tanksCtl;
  if(!tankbar.hidden)updateTankUI();
 }
 // ---- 탱크 채움(적하 상태 읽기 · 보기용 막대) ----
 const conds=()=>Array.isArray(model?.conditions)?model.conditions:[];
 function fillsNow(){
  if(fillSrc!=='view'){const c=conds().find(x=>x.id===fillSrc);if(c)return c.tanks||{};}
  return viewFills;
 }
 /** 적하 상태에서 보기용으로 넘어갈 때는 그 상태를 복사해 시작한다(다른 탱크 값이 그대로 남게) */
 function toView(){
  if(fillSrc==='view')return;const c=conds().find(x=>x.id===fillSrc);viewFills={};
  for(const [r,s] of Object.entries(c?.tanks||{}))viewFills[r]={fill:clamp01(s?.fill),...(Number(s?.density)>0?{density:Number(s.density)}:{})};
  fillSrc='view';
 }
 function applyFills(){if(!tanksCtl)return;tanksCtl.setFills(fillsNow());tanksCtl.setT(tanksT,tankMode);updateTankUI();}
 function setFillSource(id){if(id==='view')toView();else if(conds().some(c=>c.id===id))fillSrc=id;else return false;applyFills();return true;}
 /** 보기용 채움: key = 구분(cat:<구분>) 또는 탱크 ref */
 function setViewFill(key,f){
  if(!tanksCtl)return false;toView();const v=clamp01(f);
  const refs=key.startsWith('cat:')?tanksCtl.items.filter(i=>i.cat===key.slice(4)).map(i=>i.ref):tanksCtl.byRef.has(key)?[key]:[];
  if(!refs.length)return false;for(const r of refs)viewFills[r]={...viewFills[r],fill:v};applyFills();return true;
 }
 function fillExample(){if(!tanksCtl)return;toView();viewFills={};for(const i of tanksCtl.items){const f=VIEW_EXAMPLE[i.cat]??.5;if(f>0)viewFills[i.ref]={fill:f};}applyFills();}
 function fillEmpty(){if(!tanksCtl)return;toView();viewFills={};applyFills();}
 const range=(label,key,value)=>{const l=el('label','p7-vc-fill'),s=el('span'),r=document.createElement('input'),o=document.createElement('output');
  s.textContent=label;r.type='range';r.min='0';r.max='100';r.step='1';r.value=String(Math.round(value*100));r.dataset.vcFill=key;r.setAttribute('aria-label',`${label} 보기용 채움 %`);o.textContent=`${Math.round(value*100)}%`;
  r.oninput=()=>setViewFill(key,Number(r.value)/100);l.append(s,r,o);return l;};
 function updateTankUI(){
  if(!tanksCtl||!model)return;
  const key=`${model.generator?.inputsSha256||model.vessel?.name}|${tankMode}|${tanksCtl.items.length}`,cs=conds();
  const totals=tanksCtl.totals(tankMode),rows=tanksCtl.list(tankMode);
  if(key!==tankUIKey){tankUIKey=key;
   condSel.replaceChildren(...cs.map(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=`${c.name||c.id}${c.savedAt?' · '+fmtWhen(c.savedAt):''}`;return o;}),Object.assign(document.createElement('option'),{value:'view',textContent:'보기용 채움(저장 안 함)'}));
   fillsEl.replaceChildren(...totals.map(t=>range(t.ko,'cat:'+t.cat,t.cap>0?t.vol/t.cap:0)));
   tankRows.replaceChildren(...rows.map(r=>{const l=range(r.ref,r.ref,r.fill);l.title=r.name+(r.rough?' — 추정 형상(용량·무게중심 맞춤)':'');return l;}));
  }
  condSel.value=fillSrc;
  // 막대 값(끌고 있는 막대는 건드리지 않음)
  const byCat=new Map(totals.map(t=>[t.cat,t]));
  for(const r of fillsEl.querySelectorAll('input[data-vc-fill]')){const t=byCat.get(r.dataset.vcFill.slice(4)),v=t&&t.cap>0?t.vol/t.cap:0;if(document.activeElement!==r)r.value=String(Math.round(v*100));r.nextElementSibling.textContent=`${Math.round(v*100)}%`;}
  for(const r of tankRows.querySelectorAll('input[data-vc-fill]')){const it=tanksCtl.byRef.get(r.dataset.vcFill),v=it?it.fill:0;if(document.activeElement!==r)r.value=String(Math.round(v*100));r.nextElementSibling.textContent=`${Math.round(v*100)}%`;}
  const st=tanksCtl.state(),c=cs.find(x=>x.id===fillSrc);
  const note=!cs.length?'저장된 적하 상태 없음 — VesselCore Ship Technical에서 적하 상태를 저장하면 여기에 나옵니다. 지금은 아래 보기용 막대로 채워 볼 수 있습니다(고르고 안에서만, 저장 안 함).'
   :c?`VesselCore 적하 상태 「${c.name||c.id}」${c.savedAt?' · '+fmtWhen(c.savedAt)+' 저장':''} — 읽기만 합니다. 막대를 움직이면 보기용 채움으로 바뀝니다(저장 안 함).`
   :'보기용 채움 — 고르고 안에서만 쓰고 저장하지 않습니다. VesselCore에 저장하려면 Ship Technical에서 적하 상태를 저장하세요.';
  tankNote.textContent=note+(st.rough?' · 점선 탱크 = 추정 형상(용량·무게중심 맞춤)':'')+(st.approx?' · 측심표 없는 탱크는 높이 비례로 어림':'');
  tankNote.classList.toggle('warn',!cs.length);
  tankSum.replaceChildren(...totals.map(t=>{const d=document.createElement('div');d.textContent=`${t.ko} ${t.filled}/${t.n} 탱크 · ${fmtNum(t.vol)} m³ · ${fmtNum(t.w)} t (용량 ${fmtNum(t.cap)} m³)`;return d;}));
  refreshTankCard();
 }
 function setView(name,{smooth=false}={}){
  if(!ship||!PRESETS[name])return false;view=name;
  const {eye,target}=PRESETS[name].f(ship.userData.vc);flyTo(eye,target,smooth?.8:0);
  ctx.panel.querySelectorAll('[data-vc-view]').forEach(b=>b.classList.toggle('on',b.dataset.vcView===name));
  return true;
 }
 function flyTo(eye,target,sec=.8){
  if(!controls)return;
  if(reduce||sec<=0){fly=null;cam.position.copy(eye);controls.target.copy(target);cam.lookAt(target);controls.update();return;}
  fly={t:0,sec,e0:cam.position.clone(),t0:controls.target.clone(),e1:eye.clone(),t1:target.clone()};
 }
 // ---- 유리 선체·단면·수면 투명 ----
 function glass(alpha){
  for(const o of [parts?.hull,parts?.deck]){if(!o)continue;const m=o.material,tr=alpha<.999;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true;}m.opacity=alpha;m.depthWrite=!tr;if(o===parts.hull)o.castShadow=!tr;}
  for(const mk of ship?.userData.marks||[])mk.material.opacity=alpha; // 흘수 눈금도 선체와 같이 흐려진다
 }
 /** 해치 덮개·갑판 컨테이너: 화물창 eH = 덮개 들고 흐려 숨김(윤곽은 화물창 쪽), 탱크 eT = 흐리게(속이 비치게) */
 function applyTop(eH,eT){
  if(!parts)return;const op=Math.min(1-eH,1-TOP_FADE*eT);
  if(parts.covers){parts.covers.position.y=COVER_LIFT*eH;const m=parts.coverMat;if(m){m.opacity=op;setTransparent(m,op<.999);m.depthWrite=op>=.999;}for(const o of parts.coverSolids)o.visible=eH<.999;}
  if(parts.deckBoxes){const m=parts.deckBoxes.material;m.opacity=op;setTransparent(m,op<.999);m.depthWrite=op>=.999;parts.deckBoxes.visible=eH<.999;}
 }
 const cutPlane=new THREE.Plane();
 function updateCutPlane(){ship.updateMatrixWorld(true);const n=new THREE.Vector3(pose.quaySign,0,0).transformDirection(ship.matrixWorld),p=new THREE.Vector3().setFromMatrixPosition(ship.matrixWorld);cutPlane.setFromNormalAndCoplanarPoint(n,p);}
 function setClip(on){
  const planes=on?[cutPlane]:null;if(on)updateCutPlane();
  for(const o of [parts?.hull,parts?.deck])if(o&&o.material.clippingPlanes!==planes)o.material.clippingPlanes=planes;
  holdsCtl?.setClip(planes);
 }
 const wPlanes=[0,1,2,3].map(()=>new THREE.Plane());let waterOn=false,water0=null,patch=null;
 /** 배 둘레 물을 걷어내고(자르기 평면 4개, 교집합) 반투명 물 + 어두운 바닥 상자로 바꾼다 — 수면 아래 화물창·탱크가 보이게 */
 function waterEnable(){
  if(waterOn||!holder||!ctx.water)return;waterOn=true;const wm=ctx.water.material;water0={planes:wm.clippingPlanes,inter:wm.clipIntersection};wm.clippingPlanes=wPlanes;wm.clipIntersection=true;
  const v=ship.userData.vc,b=v.bounds,m=3,xs=Math.max(Math.abs(b.min[0]),Math.abs(b.max[0]))+m,z0=b.min[2]-m,z1=b.max[2]+m,depth=v.draft+6;
  patch=new THREE.Group();patch.name='p7-vc-water';patch.userData.rect={xs,z0,z1};
  const surf=new THREE.Mesh(new THREE.PlaneGeometry(2*xs,z1-z0),new THREE.MeshStandardMaterial({color:wm.color,emissive:wm.emissive,emissiveIntensity:wm.emissiveIntensity,roughness:.3,transparent:true,opacity:.34,depthWrite:false}));
  surf.name='p7-vc-water-surface';surf.rotation.x=-Math.PI/2;surf.position.set(0,.01,(z0+z1)/2);surf.renderOrder=1;
  const basin=new THREE.Mesh(new THREE.BoxGeometry(2*xs,depth,z1-z0),new THREE.MeshStandardMaterial({color:'#123b45',roughness:1,side:THREE.BackSide}));basin.name='p7-vc-water-basin';basin.position.set(0,-depth/2-.02,(z0+z1)/2);
  patch.add(surf,basin);holder.add(patch);updateWater();
 }
 function updateWater(){
  if(!waterOn)return;const {xs,z0,z1}=patch.userData.rect;holder.updateMatrixWorld(true);
  [[1,0,0,-xs],[-1,0,0,-xs],[0,0,1,-z1],[0,0,-1,z0]].forEach(([a,b,c,d],i)=>wPlanes[i].set(new THREE.Vector3(a,b,c),d).applyMatrix4(holder.matrixWorld));
  const sm=patch.children[0].material,wm=ctx.water.material;sm.color.copy(wm.color);sm.emissive.copy(wm.emissive);sm.emissiveIntensity=wm.emissiveIntensity;
 }
 function waterDisable(){
  if(!waterOn)return;waterOn=false;const wm=ctx.water.material;wm.clippingPlanes=water0.planes;wm.clipIntersection=water0.inter;
  patch.parent?.remove(patch);patch.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.();});patch=null;
 }
 // ---- 모드 ----
 const goalsOf=m=>({inside:m!=='exterior'?1:0,holds:m==='holds'?1:0,tanks:isTankMode(m)?1:0});
 function applyMode(){
  const eI=smooth(insideT),eH=smooth(holdsT),eT=smooth(tanksT),inside=insideT>.001;
  holdsCtl?.setT(holdsT);
  tanksCtl?.setT(tanksT,tankMode);
  applyTop(eH,eT);
  const w=eH+eT,a=w>0?(eH*(cut?GLASS.cut:GLASS.holds)+eT*GLASS.tanks)/w:(cut?GLASS.cut:GLASS.holds);
  glass(1-(1-a)*eI);
  setClip(cut&&holdsT>.001&&inside); // 단면은 화물창 모드에서만(탱크 모드로 가면 화물창이 흐려지는 동안만 남는다)
  if(inside)waterEnable();else waterDisable();
  // 탱크 모드를 다 나가면(흐려짐 끝) 탱크·액체를 모두 정리한다 — 다시 들어오면 새로 만든다(채움 값은 그대로)
  if(tanksCtl&&tanksT<=0&&!isTankMode(mode))dropTanks();
 }
 function dropTanks(){if(!tanksCtl)return;selectTank(null,{fly:false});tanksCtl.dispose();tanksCtl=null;tankUIKey='';updateModeUI();}
 function setMode(id,{instant=false,camera=true}={}){
  if(!ship||!MODES.some(m=>m.id===id))return false;
  if(id==='holds'&&!hasHolds())return false;
  if(isTankMode(id)&&!hasTanks(id))return false;
  if(id==='holds')holdsCtl??=buildHolds(model,ship);else selectHold(null,{fly:false});
  if(id!==mode)selectTank(null,{fly:false});
  const was=mode,wasTankMode=tankMode;mode=id;
  if(isTankMode(id)){tankMode=id;if(!tanksCtl){tanksCtl=buildTanks(model,ship);tanksCtl.setFills(fillsNow());}}
  if(instant||reduce){const g=goalsOf(id);insideT=g.inside;holdsT=g.holds;tanksT=g.tanks;}
  applyMode();
  updateModeUI(); // 패널(화물창 줄·탱크 줄)을 먼저 바꿔야 시점이 패널에 가리는 폭을 맞게 잰다
  if(camera){
   if(id==='holds'&&was!=='holds')setView('crane',{smooth:!instant});
   else if(isTankMode(id)&&(!isTankMode(was)||wasTankMode!==id))setView('tank',{smooth:!instant});
  }
  return true;
 }
 function selectHold(id,{fly:go=true}={}){
  if(!holdsCtl)return null;const info=holdsCtl.select(id);updateModeUI();
  if(!info){card.hidden=true;card.replaceChildren();return null;}
  const h3=document.createElement('h3'),t=document.createElement('span'),x=document.createElement('button');t.textContent=info.name+(info.nameEn&&info.nameEn!==info.name?` · ${info.nameEn}`:'');
  x.type='button';x.className='p7-btn';x.textContent='닫기';x.setAttribute('aria-label','화물창 정보 닫기');x.onclick=()=>selectHold(null,{fly:false});h3.append(t,x);
  const dl=document.createElement('dl');for(const [k,v] of holdCardLines(info)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);}
  card.replaceChildren(h3,dl);card.hidden=false;card.dataset.kind='hold';card.setAttribute('aria-label','화물창 정보');
  if(go){const h=holdsCtl.holds.find(q=>q.id===id);
   const hb=Math.max(Math.abs(h.box[0]),Math.abs(h.box[1])); // 창 안벽 쪽 가장자리 위에서 바다 쪽 아래로 비스듬히
   flyTo(shipToWorld(pose.quaySign*hb*.9,h.top+Math.max(30,1.3*(h.box[5]-h.box[4])),h.zc),shipToWorld(-pose.quaySign*hb*.6,h.box[2]+.25*(h.box[3]-h.box[2]),h.zc));}
  return info;
 }
 /** 탱크 고르기(탱크 모드에서 누르기·API): 윤곽 강조 + 정보 카드(구분·늑골·용량·채움·무게중심·모양·측심표) + 보기용 채움 막대, 카메라가 그 탱크 위로 */
 function selectTank(ref,{fly:go=true}={}){
  const it=tanksCtl&&ref?tanksCtl.select(ref):null;if(tanksCtl&&!it)tanksCtl.select(null);
  selTank=it?it.ref:null;
  if(!it){if(card.dataset.kind==='tank'){card.hidden=true;card.replaceChildren();delete card.dataset.kind;}return null;}
  const h3=document.createElement('h3'),t=document.createElement('span'),x=document.createElement('button');t.textContent=`${it.ref} · ${it.t.nameKo||it.t.name||''}`;
  x.type='button';x.className='p7-btn';x.textContent='닫기';x.setAttribute('aria-label','탱크 정보 닫기');x.onclick=()=>selectTank(null,{fly:false});h3.append(t,x);
  const dl=document.createElement('dl'),fill=range('보기용 채움',it.ref,it.fill);fill.classList.add('p7-vc-cardfill');fill.querySelector('input').setAttribute('aria-label',`${it.ref} 보기용 채움 % (탱크 정보)`);
  card.replaceChildren(h3,dl,fill);card.hidden=false;card.dataset.kind='tank';card.setAttribute('aria-label','탱크 정보');refreshTankCard();
  if(go&&pose){const v=ship.userData.vc,c=it.center;flyTo(shipToWorld(c[0]+pose.quaySign*10,Math.max(v.deckY,c[1])+16,c[2]+(c[2]>0?-12:12)),shipToWorld(c[0],c[1],c[2]));}
  return tanksCtl.info(it.ref);
 }
 function refreshTankCard(){
  if(!selTank||card.dataset.kind!=='tank'||!tanksCtl)return;const info=tanksCtl.info(selTank);if(!info)return;
  const dl=card.querySelector('dl');dl.replaceChildren(...tankCardLines(info).flatMap(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;return [dt,dd];}));
  const r=card.querySelector('input[data-vc-fill]');if(r){if(document.activeElement!==r)r.value=String(Math.round(info.fill*100));r.nextElementSibling.textContent=`${Math.round(info.fill*100)}%`;}
 }
 function place(){
  if(!ship)return;
  const v=ship.userData.vc;pose=berthPose(berth,side,{half:v.half,draft:v.draft});
  holder.position.set(pose.x,0,pose.z);holder.rotation.y=pose.rotY;ship.position.y=-pose.draft;holder.updateMatrixWorld(true);
  restore();hidden=ctx.hide(berth).filter(o=>o?.visible);for(const o of hidden)o.visible=false;
  setView(view);if(cut&&insideT>.001)updateCutPlane();updateWater();tanksCtl?.updatePlanes();
  // 계류줄: 접안 쪽·선석이 바뀌면 다시 건다
  if(moor){ship.remove(moor);moor.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.();});}
  moor=buildMooring(model,v,pose,{quayH:QUAY_H,half:ship.userData.hullHalf});ship.add(moor);
  const m=model,a=m.alignment||{},d=m.dims||{};
  const fmt=x=>x==null?'—':Number(x).toLocaleString('ko-KR',{maximumFractionDigits:2});
  $('.p7-vc-facts').textContent=`${m.vessel.name}${m.vessel.imo?' · IMO '+m.vessel.imo:''} — LOA ${fmt(d.loa?.v)} · B ${fmt(d.breadth?.v)} · 흘수 ${fmt(pose.draft)} m(설계) · ${berth}번 선석 ${pose.side==='starboard'?'우현':'좌현'} 접안 · 선체: ${m.hull.source==='tank-geometry'?'용적도 치수':m.hull.source==='csp-schematic'?'CSP 도식 선형':'탱크 표 어림'}${a.residualM!=null?` · CSP–탱크 정렬 ${a.status} ${fmt(a.residualM)} m`:''}`;
 }
 function restore(){for(const o of hidden)o.visible=true;hidden=[];}
 function dropShip(){
  waterDisable();fly=null;card.hidden=true;card.replaceChildren();holdList.replaceChildren();holdsCtl=null;
  if(tanksCtl){tanksCtl.dispose();tanksCtl=null;}tankUIKey='';parts=null;moor=null;selTank=null;
  if(!holder)return;ctx.root.remove(holder);holder.traverse(o=>{o.geometry?.dispose?.();const mm=o.material;for(const x of Array.isArray(mm)?mm:mm?[mm]:[]){x.map?.dispose?.();x.normalMap?.dispose?.();x.dispose?.();}});holder=null;ship=null;model=null;
 }
 async function loadList(){
  status('VesselCore에서 배 목록을 받는 중…');
  const r=await fetch('/api/vesselcore/berth-models',{cache:'no-store'});const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(j.error||'VesselCore 배 목록을 받지 못했습니다.');
  list=j;const sel=$('[data-vc=vessel]');sel.replaceChildren(...j.vessels.map(v=>{const o=document.createElement('option');o.value=v.key;o.textContent=`${v.name}${v.cargo?' · 칸':''}${v.tanks?' · 탱크':''}${v.error?' (오류)':''}`;o.disabled=!!v.error;return o;}));
  if(!j.vessels.length)throw Error('VesselCore 작업공간에 배가 없습니다.');
  return j;
 }
 async function loadVessel(key){
  const my=++loading;status('접안 모델을 받는 중…(처음 한 번은 몇 초 걸립니다)');
  const r=await fetch('/api/vesselcore/berth-model?vessel='+encodeURIComponent(key),{cache:'no-store'});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(j.error||'접안 모델을 받지 못했습니다.');}
  const m=await r.json();if(my!==loading)return;show(m);
 }
 function show(m){
  checkModel(m);const keep=mode;dropShip();
  model=m;holder=new THREE.Group();holder.name='p7-vc-holder';ship=buildVcShip(m);holder.add(ship);ctx.root.add(holder);
  const covers=ship.getObjectByName('p7-vc-covers');
  parts={hull:ship.getObjectByName('p7-vc-hull'),deck:ship.getObjectByName('p7-vc-deck'),covers,coverSolids:covers?covers.children.filter(o=>o.isMesh):[],coverMat:covers?.children.find(o=>o.isMesh)?.material||null,deckBoxes:ship.getObjectByName('p7-vc-deck-containers')};
  mode='exterior';insideT=holdsT=tanksT=0;
  // 채움: 기본은 가장 최근 적하 상태(defaultConditionId), 없으면 보기용(비어 있음). 보기용 값은 배마다 새로 시작
  const cs=conds();fillSrc=cs.some(c=>c.id===m.defaultConditionId)?m.defaultConditionId:cs[0]?.id||'view';viewFills={};
  place();ship.userData.setNight?.(!!ctx.isNight?.());
  // 화물창·탱크 모드에서 배를 다시 받으면 그 모드를 유지(그 배에 자료가 있을 때)
  if(keep==='holds'&&hasHolds())setMode('holds',{instant:true,camera:false});
  else if(isTankMode(keep)&&hasTanks(keep))setMode(keep,{instant:true,camera:false});
  else updateModeUI();
  status(m.warnings?.length?`알림 ${m.warnings.length}건: ${m.warnings[0]}`:'안벽에서 보는 시점입니다. 끌어서 돌리기 · 휠로 확대 · 오른쪽 끌기로 옮기기',!!m.warnings?.length);
 }
 /**
  * opts: { vessel(key), berth, side } — 없으면 장면 배 자동 맞춤: 지금 선석(먼저)·다른 선석에 댄 배의 IMO가 VesselCore 목록에 있으면 그 배를 그 선석에 접안.
  * 없으면 목록의 첫 배. 흘수는 설계 흘수(지금 AIS 자료에는 흘수가 없다).
  */
 async function open(opts={}){
  if(active)return;active=true;matched=null;
  controls=new OrbitControls(cam,ctx.canvas);controls.enableDamping=true;controls.dampingFactor=.09;controls.screenSpacePanning=true;controls.maxDistance=1600;controls.minDistance=4;
  controls.addEventListener('start',()=>{fly=null;});
  localClip0=ctx.renderer.localClippingEnabled;ctx.renderer.localClippingEnabled=true;
  ctx.panel.hidden=false;ctx.onOpen?.();
  try{await loadList();const sel=$('[data-vc=vessel]'),usable=o=>!!o&&!o.disabled,opt=k=>[...sel.options].find(o=>o.value===String(k));
   if(opts.berth)berth=+opts.berth;if(opts.side)side=opts.side;
   let pick=opts.vessel!=null&&usable(opt(opts.vessel))?opt(opts.vessel):null;
   if(!pick)for(const b of [berth,berth===73?72:73]){const at=ctx.atBerth?.(b),o=at?.imo?opt(at.imo):null;if(usable(o)){pick=o;berth=b;matched={berth:b,imo:String(at.imo),name:at.name||'',source:at.source||'scene'};break;}}
   pick??=[...sel.options].find(o=>!o.disabled);
   $('[data-vc=berth]').value=String(berth);$('[data-vc=side]').value=side;
   if(pick){sel.value=pick.value;await loadVessel(pick.value);
    if(matched&&active&&model)status(`${matched.berth}번 선석의 ${matched.name||'배'}(IMO ${matched.imo})가 VesselCore에 있어 그 배 모델로 접안했습니다 — ${matched.source==='ais'?'AIS 접안 기준':'7부두 장면 배'}. 흘수는 설계 흘수입니다(AIS 자료에 흘수 없음).`);}}
  catch(e){if(active)status(e.message,true);}
 }
 function close(){
  if(!active)return;active=false;loading++;matched=null;restore();dropShip();mode='exterior';insideT=holdsT=tanksT=0;offX=0;cam.clearViewOffset();updateModeUI();controls?.dispose();controls=null;
  ctx.renderer.localClippingEnabled=localClip0;ctx.panel.hidden=true;ctx.onClose?.();
 }
 /** Esc: 고른 창·탱크가 있으면 그것만 닫고 true */
 function escape(){if(holdsCtl?.selected){selectHold(null,{fly:false});return true;}if(selTank){selectTank(null,{fly:false});return true;}return false;}
 const step=(cur,goal,dt)=>reduce?goal:goal>cur?Math.min(goal,cur+dt/MODE_SEC):Math.max(goal,cur-dt/MODE_SEC);
 function render(dt){
  if(!active)return;
  if(ship){const g=goalsOf(mode);
   if(insideT!==g.inside||holdsT!==g.holds||tanksT!==g.tanks){insideT=step(insideT,g.inside,dt);holdsT=step(holdsT,g.holds,dt);tanksT=step(tanksT,g.tanks,dt);applyMode();}
   else if(cut&&insideT>.001)updateCutPlane();
   updateWater();tanksCtl?.tick(performance.now(),reduce);}
  if(fly&&controls){fly.t+=dt;const k=Math.min(1,fly.t/fly.sec),e=k*k*(3-2*k);cam.position.lerpVectors(fly.e0,fly.e1,e);controls.target.lerpVectors(fly.t0,fly.t1,e);if(k>=1)fly=null;}
  // 패널이 화면 왼쪽 아래를 많이 가리면(화물창 줄·탱크 줄·카드) 보는 중심을 가리지 않은 쪽으로 옮긴다(투영 중심 이동 — 카메라 자리는 그대로)
  const goal=viewShift();offX=reduce?goal:offX+(goal-offX)*Math.min(1,dt*6);if(Math.abs(goal-offX)<.5)offX=goal;
  const W=ctx.canvas.clientWidth||1,H=ctx.canvas.clientHeight||1;cam.aspect=ctx.camera.aspect;
  if(offX)cam.setViewOffset(W,H,-offX,0,W,H);else if(cam.view)cam.clearViewOffset();
  cam.updateProjectionMatrix();controls?.update(dt);ctx.sky.position.copy(cam.position);
  if(tanksCtl){cam.updateMatrixWorld();tanksCtl.declutter(cam,W,H,performance.now(),()=>{if(ctx.panel.hidden)return [];const c=ctx.canvas.getBoundingClientRect(),p=ctx.panel.getBoundingClientRect();return [[p.left-c.left,p.top-c.top,p.right-c.left,p.bottom-c.top]];});}
  ctx.renderer.render(ctx.scene,cam);
 }
 function viewShift(){
  if(ctx.panel.hidden)return 0;const c=ctx.canvas.getBoundingClientRect(),p=ctx.panel.getBoundingClientRect();if(!c.width||!c.height)return 0;
  const covered=p.right-c.left;return p.height>c.height*.45&&covered<c.width*.6?Math.round(covered/2):0;
 }
 // 캔버스에서 창 누르기(끌기와 구별: 6px 안)
 const ray=new THREE.Raycaster();let down=null;
 function holdAt(clientX,clientY){
  if(!holdsCtl)return null;const r=ctx.canvas.getBoundingClientRect();cam.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2((clientX-r.left)/r.width*2-1,-((clientY-r.top)/r.height)*2+1),cam);return holdsCtl.pick(ray.ray);
 }
 ctx.canvas.addEventListener('pointerdown',e=>{down=active&&e.button===0?{x:e.clientX,y:e.clientY}:null;});
 function tankAt(clientX,clientY){
  if(!tanksCtl)return null;const r=ctx.canvas.getBoundingClientRect();cam.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2((clientX-r.left)/r.width*2-1,-((clientY-r.top)/r.height)*2+1),cam);return tanksCtl.pick(ray.ray);
 }
 ctx.canvas.addEventListener('pointerup',e=>{const d=down;down=null;if(!active||!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)return;
  if(mode==='holds'){const id=holdAt(e.clientX,e.clientY);if(id)selectHold(id);}
  else if(isTankMode(mode)){const ref=tankAt(e.clientX,e.clientY);if(ref)selectTank(ref);}});
 // 패널 단추
 modesEl.replaceChildren(...MODES.map(m=>{const b=document.createElement('button');b.type='button';b.className='p7-btn';b.dataset.vcMode=m.id;b.textContent=m.label;b.setAttribute('aria-pressed',String(m.id===mode));b.onclick=()=>setMode(m.id);return b;}));
 const setCut=on=>{cut=!!on;cutBox.checked=cut;applyMode();if(cut&&mode==='holds')setView('cut',{smooth:true});return cut;};
 cutBox.onchange=()=>setCut(cutBox.checked);
 condSel.onchange=()=>setFillSource(condSel.value);
 exBtn.onclick=()=>fillExample();emptyBtn.onclick=()=>fillEmpty();
 ctx.panel.querySelector('[data-vc=vessel]').onchange=e=>{matched=null;loadVessel(e.target.value).catch(err=>status(err.message,true));};
 /** 이 배 모델로 입항·출항 보기(장면 쪽 ctx.preview가 보기를 닫고 시뮬레이션을 연다. 돌아가기 → 같은 배·선석·접안 쪽으로 다시 연다) */
 function startVoyage(kind){if(!model||!ctx.preview)return false;ctx.preview(kind,berth,{model,back:{vessel:$('[data-vc=vessel]').value,berth,side}});return true;}
 arriveBtn.onclick=()=>startVoyage('arrive');departBtn.onclick=()=>startVoyage('depart');
 ctx.panel.querySelector('[data-vc=berth]').onchange=e=>{berth=+e.target.value;place();};
 ctx.panel.querySelector('[data-vc=side]').onchange=e=>{side=e.target.value;place();};
 const views=ctx.panel.querySelector('.p7-vc-views');views.replaceChildren(...Object.entries(PRESETS).filter(([,p])=>!p.hidden).map(([k,p])=>{const b=document.createElement('button');b.type='button';b.className='p7-btn';b.dataset.vcView=k;b.textContent=p.label;b.onclick=()=>setView(k);return b;}));
 ctx.panel.querySelector('[data-vc=back]').onclick=()=>close();
 updateModeUI();
 return {
  get active(){return active;},open,close,render,escape,
  /** 7부두 낮/밤이 바뀔 때 장면이 부른다 */
  setNight:on=>{ship?.userData.setNight?.(!!on);},
  // 시험·외부용
  api:{
   state:()=>({active,berth,side,view,loaded:!!ship,vessel:model?.vessel||null,pose:pose&&{...pose},hidden:hidden.length,camera:cam.position.toArray(),target:controls?.target.toArray()||null,
    cameraShip:ship?worldToShip(cam.position):null,flying:!!fly,viewShift:offX,mode,modeT:insideT,insideT,holdsT,tanksT,tankMode,cut,water:waterOn,glass:parts?.hull?.material.opacity??null,
    settled:!fly&&[insideT,holdsT,tanksT].every((t,i)=>t===Object.values(goalsOf(mode))[i]),
    holds:holdsCtl?{...holdsCtl.counts,selected:holdsCtl.selected,t:holdsCtl.t,visible:holdsCtl.group.visible,list:holdsCtl.holds.map(h=>({id:h.id,box:h.box,top:h.top,zc:h.zc}))}:null,
    tanks:tanksCtl?{...tanksCtl.state(),fillSource:fillSrc,conditions:conds().length,totals:tanksCtl.totals(tankMode)}:null,fillSource:fillSrc,
    matched,night:ship?.userData.lights?.state()||null,mooring:moor?.userData.ends.length||0,marks:ship?.userData.marks?.length||0,selectedTank:selTank,card:card.hidden?null:card.dataset.kind||null,
    triangles:ship?(()=>{let n=0;ship.traverse(o=>{if(o.isMesh){const c=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;n+=(o.isInstancedMesh?o.count:1)*c/3;}});return Math.round(n);})():0}),
   show:(m,opts={})=>{if(opts.berth)berth=opts.berth;if(opts.side)side=opts.side;$('[data-vc=berth]').value=String(berth);$('[data-vc=side]').value=side;show(m);return true;},
   setBerth:(b,s=side)=>{berth=b;side=s;$('[data-vc=berth]').value=String(b);$('[data-vc=side]').value=s;place();return pose&&{...pose};},
   setView,setMode,selectHold:id=>selectHold(id),
   setCut,
   setFillSource,setViewFill,fillExample,fillEmpty,
   tankLevels:()=>tanksCtl?.levels()||null,
   tankLabels:()=>tanksCtl?tanksCtl.items.filter(i=>i.labelOn&&i.label).map(i=>i.labelText):null,
   memory:()=>({...ctx.renderer.info.memory}),
   tankGroup:()=>tanksCtl?.group||null,
   selectTank:ref=>selectTank(ref),tankAt:(x,y)=>tankAt(x,y),startVoyage,
   /** 계류줄 양 끝(세계 좌표): ship = 배 계류구, quay = 안벽 볼라드 */
   mooring:()=>moor?moor.userData.ends.map(e=>({id:e.id,name:e.name,ship:ship.localToWorld(new THREE.Vector3(...e.ship)).toArray(),quay:ship.localToWorld(new THREE.Vector3(...e.quay)).toArray()})):null,
   /** 흘수 눈금 띠: 위치·범위와 선체 면에서 떨어진 거리(정점마다 |x| − 그 높이의 반폭)의 최대·최소 */
   marks:()=>(ship?.userData.marks||[]).map(m=>{const p=m.geometry.attributes.position,h=ship.userData.hullHalf;let gMax=-Infinity,gMin=Infinity,y1=0;for(let i=0;i<p.count;i++){const g=Math.abs(p.getX(i))-h(m.userData.z,p.getY(i));gMax=Math.max(gMax,g);gMin=Math.min(gMin,g);y1=Math.max(y1,p.getY(i));}
    return {side:m.userData.side,at:m.userData.at,z:m.userData.z,top:y1,gapMax:gMax,gapMin:gMin,signX:Math.sign(p.getX(0)),opacity:m.material.opacity};}),
   clipState:()=>({hullTransparent:!!parts?.hull?.material.transparent,hullDepthWrite:!!parts?.hull?.material.depthWrite,hullShadow:!!parts?.hull?.castShadow,hull:parts?.hull?.material.clippingPlanes?.length||0,deck:parts?.deck?.material.clippingPlanes?.length||0,normal:cutPlane.normal.toArray(),
    water:ctx.water?.material.clippingPlanes?.length||0,waterInter:!!ctx.water?.material.clipIntersection,localClipping:ctx.renderer.localClippingEnabled}),
   coverState:()=>holdsCtl?.coverState()||(parts?{lift:parts.covers?parts.covers.position.y:0,solidVisible:parts.coverSolids.every(o=>o.visible),opacity:parts.coverMat?.opacity??1,transparent:!!parts.coverMat?.transparent,outline:false,
    deckContainers:parts.deckBoxes?{visible:parts.deckBoxes.visible,opacity:parts.deckBoxes.material.opacity,transparent:parts.deckBoxes.material.transparent}:null}:null),
   /** 창 가운데의 화면 좌표(CSS px) — 시험에서 실제로 눌러 보기 */
   holdScreen:id=>{const h=holdsCtl?.holds.find(q=>q.id===id);if(!h)return null;const w=shipToWorld(0,(h.box[2]+h.top)/2,h.zc).project(cam),r=ctx.canvas.getBoundingClientRect();return [r.left+(w.x+1)/2*r.width,r.top+(1-w.y)/2*r.height];},
   holdAt:(x,y)=>holdAt(x,y),
   shipToWorld:(X,Y,Z)=>ship?shipToWorld(X,Y,Z).toArray():null,
   hullWorld:()=>{if(!ship)return null;const h=ship.getObjectByName('p7-vc-hull'),p=h.geometry.attributes.position,v=new THREE.Vector3(),out=new Float32Array(p.count*3);h.updateMatrixWorld(true);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(h.matrixWorld);out[i*3]=v.x;out[i*3+1]=v.y;out[i*3+2]=v.z;}return Array.from(out);},
   /** 탱크 가운데의 화면 좌표(CSS px)와 깊이(z < 1이면 카메라 앞) */
   tankScreen:ref=>{const t=model?.tanks?.items?.find(x=>x.ref===ref);if(!t||!ship)return null;cam.updateMatrixWorld();const w=shipToWorld(t.center[0],t.center[1],t.center[2]).project(cam),r=ctx.canvas.getBoundingClientRect();return [r.left+(w.x+1)/2*r.width,r.top+(1-w.y)/2*r.height,w.z];},
   tankCenter:ref=>{const t=model?.tanks?.items?.find(x=>x.ref===ref);return t?shipToWorld(t.center[0],t.center[1],t.center[2]).toArray():null;},
   model:()=>model,
  },
 };
}
