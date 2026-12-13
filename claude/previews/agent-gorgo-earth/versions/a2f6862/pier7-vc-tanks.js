// 7부두 VesselCore 선박 보기 — P4 탱크 모드(설계 internal/designs/2026-11-27-pier7-vesselcore-berth/plan.md §5-4, p4-handoff.md §5)
// 탱크마다 유리 껍데기·윤곽(추정 형상은 점선)·액체(pier7-vc-liquid.js)·이름표 `B3 · 65% · 105 m³ · 108 t`.
// 고른 구분만 진하게, 나머지는 아주 옅게. 모두 배 그룹(ship)의 자식이라 선석·접안 쪽을 바꿔도 같이 움직인다.
// 탱크 모드에 처음 들어갈 때 만들고, 탱크 모드를 나가거나 배를 바꾸면 모두 정리(dispose)한다.
import * as THREE from 'three';
import {meshGeometry,textSprite} from './pier7-vc-geo.js';
import {LIQUID,levelOf,createLiquid,rippleTexture} from './pier7-vc-liquid.js';

/** 탱크 모드 단추: cats = 강조할 구분(null = 전부) */
export const TANK_MODES=[
 {id:'ballast',label:'평형수',cats:['ballast']},{id:'fuel',label:'연료유',cats:['fuel']},{id:'diesel',label:'경유',cats:['diesel']},
 {id:'fw',label:'청수',cats:['fw']},{id:'tanks',label:'전체 탱크',cats:null},
];
export const CAT_KO={ballast:'평형수',fuel:'연료유(중유)',diesel:'경유',fw:'청수',lube:'윤활유',oilmisc:'기타 유류',misc:'기타',void:'빈 칸(void)'};
const CAT_ORDER=['ballast','fuel','diesel','fw','lube','oilmisc','misc','void'];
/** 보기용 채움 예시(plan §9 사진 기준: 평형수 65%·연료유 55%) — 고르고 안에서만, 저장 안 함 */
export const VIEW_EXAMPLE={ballast:.65,fuel:.55,diesel:.5,fw:.7,lube:.4,oilmisc:.4,misc:.4,void:0};
export const isTankMode=id=>TANK_MODES.some(m=>m.id===id);
export const inMode=(id,cat)=>{const m=TANK_MODES.find(x=>x.id===id);return !!m&&(!m.cats||m.cats.includes(cat));};
const clamp01=x=>Math.min(1,Math.max(0,Number(x)||0));
const LABEL_H=.019; // 이름표 글자판 높이(화면 비율 단위 — 800px 화면에서 약 17px)
const ACCENT='#ffc94d'; // 고른 탱크 윤곽
const num=v=>Number(v).toLocaleString('ko-KR',{maximumFractionDigits:Math.abs(v)>=100?0:1});
/** 이름표 글자: 채움 × 용량 = 부피, 부피 × 비중 = 무게 */
export function tankLabel(t,fill,density){
 const f=clamp01(fill);if(!(f>0))return `${t.ref} · 비어 있음`;
 const vol=f*t.capacity,w=vol*(Number(density)>0?Number(density):t.density??1);
 return `${t.ref} · ${Math.round(f*100)}% · ${num(vol)} m³ · ${num(w)} t`;
}
const catRank=c=>{const i=CAT_ORDER.indexOf(c);return i<0?99:i;};
export const sortCats=cats=>[...new Set(cats)].sort((a,b)=>catRank(a)-catRank(b));

/**
 * model: 접안 계약, ship: buildVcShip 결과. 탱크 메시가 있는 행만 그린다.
 * 돌려주는 것: { group, items, setT(t,modeId), setFills({ref:{fill,density}}), updatePlanes(), tick(now,reduce), totals(modeId), list(modeId), focus(modeId), state(), levels(), dispose() }
 */
export function buildTanks(model,ship){
 const g=new THREE.Group();g.name='p7-vc-tanks';g.visible=false;ship.add(g);
 const ripple=rippleTexture();let T=0,modeId=null,waveAt=0;
 const items=(model.tanks?.available?model.tanks.items||[]:[]).filter(t=>t.mesh).map(t=>{
  const geo=meshGeometry(t.mesh);geo.computeBoundingBox();
  const L=LIQUID[t.category]||LIQUID.misc,rough=t.quality==='rough',tone=new THREE.Color(L.top).lerp(new THREE.Color('#ffffff'),.25);
  const shellMat=new THREE.MeshStandardMaterial({color:L.top,roughness:.4,metalness:0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const shell=new THREE.Mesh(geo,shellMat);shell.name='p7-vc-tank-shell';shell.renderOrder=3;
  // 추정 형상(rough)은 점선 테두리
  const edgeMat=rough?new THREE.LineDashedMaterial({color:tone,dashSize:.7,gapSize:.45,transparent:true,opacity:0,depthWrite:false}):new THREE.LineBasicMaterial({color:tone,transparent:true,opacity:0,depthWrite:false});
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),edgeMat);edges.name=rough?'p7-vc-tank-edges-dashed':'p7-vc-tank-edges';edges.renderOrder=4;if(rough)edges.computeLineDistances();
  const tg=new THREE.Group();tg.name='p7-vc-tank:'+t.ref;tg.add(shell,edges);g.add(tg);
  const c=t.center||[0,(geo.boundingBox.min.y+geo.boundingBox.max.y)/2,0];
  return {ref:t.ref,t,cat:t.category,rough,tone,geo,shell,shellMat,edges,edgeMat,group:tg,box:geo.boundingBox,center:c,fill:0,density:t.density??1,level:null,liquid:null,label:null,labelText:'',approx:false};
 });
 const byRef=new Map(items.map(i=>[i.ref,i]));let selected=null;
 function setLabel(it){
  const text=tankLabel(it.t,it.fill,it.density);
  if(text!==it.labelText){if(it.label){it.group.remove(it.label);it.label.material.map?.dispose();it.label.material.dispose();}
   // 화면에서 같은 크기(거리 무관)·늘 위에(유리 선체·액체에 가리지 않음) — 겹치는 것은 declutter가 숨긴다
   it.label=textSprite(text,{h:LABEL_H,fixed:true,fg:'#f4f8fb',bg:'rgba(13,37,48,.86)',border:(LIQUID[it.cat]||LIQUID.misc).top});it.label.material.depthTest=false;it.label.renderOrder=10;
   it.label.name='p7-vc-tank-label';it.label.visible=false;it.labelText=text;it.group.add(it.label);}
  // 채운 탱크는 액면 높이, 빈 탱크는 탱크 가운데
  const y=it.level!=null?Math.min(it.box.max.y,it.level):(it.box.min.y+it.box.max.y)/2;
  it.label.position.set(-it.center[0],y,it.center[2]);
 }
 function setFills(fills){
  for(const it of items){
   const s=fills?.[it.ref],f=clamp01(s?.fill),d=Number(s?.density)>0?Number(s.density):(it.t.density??1);
   if(Math.abs(f-it.fill)<1e-6&&d===it.density&&(f>0)===!!it.liquid&&it.label)continue;
   it.fill=f;it.density=d;
   if(f>0){
    let lv=levelOf(it.t.sounding,f);it.approx=lv==null;if(lv==null)lv=it.box.min.y+f*(it.box.max.y-it.box.min.y); // 측심표가 없으면 높이 비례(어림)
    if(!it.liquid){it.liquid=createLiquid(it.geo,it.cat,ripple);it.group.add(it.liquid.group);}
    it.liquid.setLevel(lv);it.liquid.updatePlane(ship);it.level=lv;
   }else{it.liquid?.dispose();it.liquid=null;it.level=null;it.approx=false;}
   setLabel(it);
  }
  apply();
 }
 function apply(){
  const e=T*T*(3-2*T);g.visible=T>.001;
  for(const it of items){const on=inMode(modeId,it.cat),filled=!!it.liquid,sel=it===selected;
   it.shellMat.opacity=((on?(filled?.1:.22):.035)+(sel?.14:0))*e;it.edgeMat.opacity=(sel?1:on?.85:.1)*e;it.edgeMat.color.set(sel?ACCENT:it.tone);
   it.liquid?.setOpacity(on?e:0);
   // 이름표 대상: 구분 모드면 그 구분 전부(빈 탱크 포함), 전체 탱크면 채운 탱크만. 실제로 보일지는 declutter가 정한다
   it.labelOn=on&&e>.5&&(modeId!=='tanks'||filled);
   if(it.label){if(!it.labelOn)it.label.visible=false;it.label.material.opacity=e;}
  }
  declutterAt=0;
 }
 /** 화면에서 겹치는 이름표 숨기기 — 채운 탱크·큰 탱크 먼저. cam: 그리는 카메라, W·H: 캔버스 CSS px, blocked(): 피할 사각형(패널 등, 캔버스 px [x0,y0,x1,y1]) */
 const pv=new THREE.Vector3();let declutterAt=0,placedRects=[];
 function declutter(cam,W,H,now=0,blocked=null){
  if(!g.visible||now-declutterAt<100&&declutterAt)return;declutterAt=now||1;
  const order=items.filter(i=>i.labelOn&&i.label).sort((a,b)=>(b===selected)-(a===selected)||(b.fill>0)-(a.fill>0)||b.t.capacity-a.t.capacity),k=cam.projectionMatrix.elements[5]*H/2,block=blocked?.()||[];placedRects=[];
  ship.updateMatrixWorld(true);
  for(const it of order){const s=it.label;s.getWorldPosition(pv).project(cam);
   const h=s.scale.y*k,w=s.scale.x*k,x=(pv.x+1)/2*W,y=(1-pv.y)/2*H,r=[x-w/2-3,y-h/2-2,x+w/2+3,y+h/2+2];
   const hit=q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1],ok=pv.z<1&&x>-w/2&&x<W+w/2&&y>0&&y<H&&!placedRects.some(hit)&&!block.some(hit);
   s.visible=ok;if(ok)placedRects.push(r);}
  for(const it of items)if(it.label&&!it.labelOn)it.label.visible=false;
 }
 function setT(t,id){T=clamp01(t);if(id)modeId=id;if(selected&&!inMode(modeId,selected.cat))selected=null;apply();}
 /** 세계 광선 → 지금 모드에 든 탱크 중 가장 가까운 껍데기의 ref */
 const rc=new THREE.Raycaster();
 function pick(ray){if(!g.visible)return null;ship.updateMatrixWorld(true);rc.ray.copy(ray);const hit=rc.intersectObjects(items.filter(i=>inMode(modeId,i.cat)).map(i=>i.shell),false)[0];return hit?items.find(i=>i.shell===hit.object)?.ref??null:null;}
 /** 고르기(지금 모드의 탱크만) → 항목 또는 null */
 function select(ref){const it=byRef.get(ref);selected=it&&inMode(modeId,it.cat)?it:null;apply();return selected;}
 /** 정보 카드용 값 */
 function info(ref){const it=byRef.get(ref);if(!it)return null;return {ref,t:it.t,fill:it.fill,density:it.density,level:it.level,approx:it.approx,rough:it.rough};}
 function updatePlanes(){for(const it of items)it.liquid?.updatePlane(ship);}
 /** 잔물결: 액체가 보일 때만 초당 약 25번, 움직임 줄이기면 멈춤 */
 function tick(now,reduce){
  if(reduce||!g.visible||now-waveAt<40||!items.some(i=>i.liquid?.group.visible))return false;
  waveAt=now;ripple.offset.set(now*.000011,now*-.000007);return true;
 }
 const shownIn=id=>items.filter(i=>inMode(id,i.cat));
 /** 구분별 합계(그 모드에 든 구분만): { cat, ko, n, filled, vol(m³), w(t), cap(m³) } */
 function totals(id){
  return sortCats(shownIn(id).map(i=>i.cat)).map(cat=>{const xs=items.filter(i=>i.cat===cat),vol=xs.reduce((s,i)=>s+i.fill*i.t.capacity,0);
   return {cat,ko:CAT_KO[cat]||cat,n:xs.length,filled:xs.filter(i=>i.fill>0).length,vol,w:xs.reduce((s,i)=>s+i.fill*i.t.capacity*i.density,0),cap:xs.reduce((s,i)=>s+i.t.capacity,0)};});
 }
 const list=id=>shownIn(id).map(i=>({ref:i.ref,name:i.t.nameKo||i.t.name||i.ref,cat:i.cat,fill:i.fill,capacity:i.t.capacity,rough:i.rough}));
 /** 모드에 든 탱크들의 가운데(계약 좌표 X,Y,Z)와 앞뒤 길이 — 카메라 목표 */
 function focus(id){
  const xs=shownIn(id);if(!xs.length)return null;let z0=Infinity,z1=-Infinity,X=0,Y=0;
  for(const i of xs){z0=Math.min(z0,i.box.min.z);z1=Math.max(z1,i.box.max.z);X+=i.center[0];Y+=i.center[1];}
  return {X:X/xs.length,Y:Y/xs.length,Z:(z0+z1)/2,len:z1-z0};
 }
 const v=new THREE.Vector3(),n=new THREE.Vector3();
 function state(){const on=items.filter(i=>inMode(modeId,i.cat));
  return {tanks:items.length,mode:modeId,t:T,visible:g.visible,shown:on.length,filled:items.filter(i=>i.fill>0).length,
   liquids:on.filter(i=>i.liquid?.group.visible).length,builtLiquids:items.filter(i=>i.liquid).length,labels:items.filter(i=>i.labelOn&&i.label).length,labelsShown:items.filter(i=>i.label?.visible).length,labelRects:placedRects.map(r=>r.map(Math.round)),
   rough:on.filter(i=>i.rough).length,approx:items.filter(i=>i.approx).length};}
 /** 화면에 그린 액면·자르기 평면을 배 좌표로 다시 읽는다(시험용): surfaceY = 액면 기하 높이, planeY = 세계 자르기 평면을 배 좌표로 돌린 높이 */
 function levels(){
  ship.updateMatrixWorld(true);const out={};
  for(const it of items){if(!it.liquid)continue;const s=it.liquid.surfaceMesh(),L=it.liquid;
   L.plane.coplanarPoint(v);const pp=ship.worldToLocal(v.clone());n.copy(L.plane.normal).transformDirection(new THREE.Matrix4().copy(ship.matrixWorld).invert());
   let surfaceY=null,surfaceWorldY=null;if(s){const a=s.geometry.attributes.position;surfaceY=a.getY(0);s.updateMatrixWorld(true);surfaceWorldY=v.fromBufferAttribute(a,0).applyMatrix4(s.matrixWorld).y;}
   out[it.ref]={fill:it.fill,level:it.level,cut:L.cut,surfaceY,surfaceWorldY,planeY:pp.y,planeNormalY:n.y,area:L.area,loops:L.loops,clip:L.bodyMesh.material.clippingPlanes?.length||0,label:it.labelText,approx:it.approx};}
  return out;
 }
 function dispose(){
  for(const it of items){it.liquid?.dispose();it.liquid=null;}
  g.traverse(o=>{o.geometry?.dispose?.();const m=o.material;if(m){m.map?.dispose?.();m.dispose?.();}});
  ripple.dispose();ship.remove(g);
 }
 return {group:g,items,byRef,setT,setFills,updatePlanes,tick,declutter,totals,list,focus,state,levels,dispose,pick,select,info,get selected(){return selected?.ref||null;},get t(){return T;},get mode(){return modeId;}};
}

const SIDE_KO={P:'좌현',S:'우현',C:'중앙',U:'—'},QUALITY_KO={good:'표 값과 잘 맞음',fair:'대체로 맞음',rough:'추정 형상(용량·무게중심 맞춤)'};
/** 탱크 정보 카드 줄(한국어) — info: buildTanks().info(ref) */
export function tankCardLines(x){
 const t=x.t,n=v=>Number(v).toLocaleString('ko-KR',{maximumFractionDigits:2}),L=[];
 L.push(['구분',`${CAT_KO[t.category]||t.categoryKo||t.category} · ${SIDE_KO[t.side]||'—'}`]);
 if(t.frames)L.push(['늑골',t.frames]);
 L.push(['용량',`${n(t.capacity)} m³ · 만재 약 ${n(t.capacity*x.density)} t (비중 ${Number(x.density).toLocaleString('ko-KR',{maximumFractionDigits:3})}${t.densityFrom?' · '+t.densityFrom:''})`]);
 L.push(['채움',x.fill>0?`${Math.round(x.fill*100)}% · ${n(x.fill*t.capacity)} m³ · ${n(x.fill*t.capacity*x.density)} t · 액면 기선 위 ${n(x.level)} m${x.approx?' (측심표 없음 — 높이 비례 어림)':''}`:'비어 있음']);
 if(t.table)L.push(['무게중심(표)',`LCG ${n(t.table.lcg)} · TCG ${n(t.table.tcg)} · VCG ${n(t.table.vcg)} m`]);
 L.push(['3D 모양',`${t.shapeKo||t.shape||'—'} · ${QUALITY_KO[t.quality]||t.quality||''}${Number.isFinite(t.dV)?` · 부피 차 ${n(t.dV)}%`:''}`]);
 L.push(['측심표',t.sounding?`있음 (${t.sounding.y.length}행 · 전체 ${n(t.sounding.V)} m³)`:'없음']);
 return L;
}
