// 7부두 VesselCore 선박 보기 — P3 화물창 모드(설계 internal/designs/2026-11-27-pier7-vesselcore-berth/plan.md §5-4)
// 창마다 투명 껍데기·윤곽, 창내 칸 격자(row × tier), 베이 번호표(코밍 위, 40′은 위 줄에 짝 표시), 창 이름, 창내 컨테이너(플랜),
// 해치 덮개 윤곽(들기·흐리기는 pier7-vc.js applyTop). 모두 배 그룹(ship)의 자식이라 선석·접안 쪽을 바꿔도 같이 움직인다. 화물창 단추를 처음 누를 때 만든다.
import * as THREE from 'three';
import {meshGeometry,box3,boxEdges,textSprite} from './pier7-vc-geo.js';

export const COVER_LIFT=6; // 덮개를 들어 올리는 높이(m)
const POD_FALLBACK=['#2c68ab','#b94a2c','#4b8657','#cfa23c','#868c92','#38455e'];
const ACCENT='#ffc94d';
/** 베이 번호 표시: "003" → "03", "02" → "02" */
export const bayText=b=>/^\d+$/.test(String(b))?String(Number(b)).padStart(2,'0'):String(b);
/** 줄 번호를 베이 플랜 순서로: 짝수(좌현) 큰 것부터 → 00 → 홀수(우현) */
const rowOrder=rows=>{const n=r=>Number(r);return [...rows].sort((a,b)=>{const ea=n(a)%2===0&&n(a)>0,eb=n(b)%2===0&&n(b)>0;if(ea!==eb)return ea?-1:1;if(ea)return n(b)-n(a);return n(a)-n(b);});};
const uniq=a=>[...new Set(a)];

/**
 * model: 접안 계약, ship: buildVcShip 결과(userData.vc 포함).
 * 돌려주는 것: { group, holds:[{id,box,top,info}], counts, setT(t), select(id), pick(rayWorld), setClip(planes) }
 */
export function buildHolds(model,ship){
 const cargo=model.cargo||{},v=ship.userData.vc,deckY=v.deckY;
 const g=new THREE.Group();g.name='p7-vc-holds';g.visible=false;ship.add(g);
 const covers=ship.getObjectByName('p7-vc-covers'),deckBoxes=ship.getObjectByName('p7-vc-deck-containers');
 const coverBoxes=(cargo.hatchCovers||[]).map(h=>h.box);
 // 코밍 윗면: 그 앞뒤 위치를 덮는 해치 덮개의 아랫면, 없으면 주갑판 + 1.5 m
 const coamAt=z=>{const c=coverBoxes.find(b=>z>=b[4]-.3&&z<=b[5]+.3);return c?c[2]:deckY+1.5;};
 const holdCells=(cargo.cells||[]).filter(c=>c.zone==='hold');
 const planHold=(cargo.plan?.containers||[]).filter(c=>c.zone==='hold');
 const bayKind=new Map((cargo.bays||[]).map(b=>[b.bay,b.kind]));
 const holds=(cargo.holds||[]).map(h=>{
  // VesselCore와 같은 규칙: 칸 중심이 창 앞뒤 범위 ±0.5 m 안
  const cells=holdCells.filter(c=>{const z=(c.Z0+c.Z1)/2;return z>=h.Z0-.5&&z<=h.Z1+.5;});
  const box=h.shell||h.cellsBox||[-v.half*.8,v.half*.8,1,deckY,h.Z0,h.Z1],zc=(h.Z0+h.Z1)/2,top=Math.max(box[3],coamAt(zc));
  const hg=new THREE.Group();hg.name='p7-vc-hold:'+h.id;g.add(hg);
  // 껍데기(유리) + 윤곽
  const shellMat=new THREE.MeshStandardMaterial({color:'#a9cbe0',roughness:.35,metalness:0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const shellGeo=h.mesh?meshGeometry(h.mesh):new THREE.BoxGeometry(box[1]-box[0]+.3,box[3]-box[2]+.3,box[5]-box[4]+.3);
  const shell=new THREE.Mesh(shellGeo,shellMat);shell.name='p7-vc-hold-shell';shell.renderOrder=2;
  if(!h.mesh)shell.position.set(-(box[0]+box[1])/2,(box[2]+box[3])/2,(box[4]+box[5])/2);
  const edgeGeo=h.mesh?new THREE.EdgesGeometry(shellGeo,28):(()=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(boxEdges([box]),3));return e;})();
  const edgeMat=new THREE.LineBasicMaterial({color:'#d6ebf7',transparent:true,opacity:0,depthWrite:false});
  const edges=new THREE.LineSegments(edgeGeo,edgeMat);edges.name='p7-vc-hold-edges';edges.renderOrder=3;
  if(!h.mesh)edges.position.set(0,0,0);
  hg.add(shell,edges);
  // 칸 격자(row × tier) — 창 하나에 선 묶음 하나. 같은 자리 20′ 두 칸과 겹치는 40′ 칸은 선이 겹쳐 지저분하므로 그리지 않는다(칸 수 계산에는 들어감)
  const c20=cells.filter(c=>c.kind==='cell20');
  const gridCells=cells.filter(c=>c.kind!=='cell40'||!c20.some(d=>d.row===c.row&&d.tier===c.tier&&(d.Z0+d.Z1)/2>c.Z0&&(d.Z0+d.Z1)/2<c.Z1));
  const gridMat=new THREE.LineBasicMaterial({color:'#eef4f8',transparent:true,opacity:0,depthWrite:false});
  let grid=null;
  if(gridCells.length){const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(boxEdges(gridCells.map(c=>[c.X0,c.X1,c.Y0,c.Y1,c.Z0,c.Z1]),.05),3));grid=new THREE.LineSegments(ge,gridMat);grid.name='p7-vc-hold-grid';grid.renderOrder=4;grid.userData.boxes=gridCells.length;hg.add(grid);}
  // 창 이름(들어 올린 덮개 위)
  const title=textSprite(h.nameKo||h.name||h.id,{h:1.7,fg:'#f4f8fb',bg:'rgba(13,37,48,.88)',border:'#9fc4cf'});title.name='p7-vc-hold-title';title.position.set(0,top+COVER_LIFT+3.2,zc);hg.add(title);
  const rows=rowOrder(uniq(cells.map(c=>c.row))),tiers=uniq(cells.map(c=>c.tier)).sort((a,b)=>Number(a)-Number(b));
  const stack=cells.map(c=>c.stackLimitT).filter(Number.isFinite);
  const inHold=planHold.filter(c=>{const z=(c.Z0+c.Z1)/2;return z>=h.Z0-.5&&z<=h.Z1+.5;}).length;
  const dimBox=h.shell||h.cellsBox,r1=x=>Math.round(x*10)/10;
  const info={id:h.id,name:h.nameKo||h.name||h.id,nameEn:h.name||null,source:h.source,frames:h.frames||null,capacity:Number.isFinite(h.capacity)?h.capacity:null,
   bays:(h.bays||[]).map(b=>({bay:b,text:bayText(b),kind:bayKind.get(b)||null})),rows,tiers,cells:cells.length,contractCells:h.cells??0,containers:cargo.plan?inHold:null,voyage:cargo.plan?.voyage||null,
   stackMaxT:stack.length?Math.max(...stack):null,
   dims:dimBox?{L:r1(dimBox[5]-dimBox[4]),B:r1(dimBox[1]-dimBox[0]),D:r1(dimBox[3]-dimBox[2]),from:h.shell?'shell':'cells'}:null};
  return {id:h.id,box,top,zc,cells:cells.length,gridBoxes:gridCells.length,info,group:hg,shellMat,edgeMat,gridMat,title,pick:box3([box[0],box[1],box[2],top,box[4],box[5]]),sel:false};
 });
 // 베이 번호표: 20′는 코밍 위 아래 줄, 40′는 위 줄(두 20′ 사이에 짝으로)
 const bayLabels=new THREE.Group();bayLabels.name='p7-vc-bay-labels';g.add(bayLabels);
 for(const b of cargo.bays||[]){const is40=b.kind==='40';
  const s=textSprite(is40?`${bayText(b.bay)} · 40′`:bayText(b.bay),is40?{h:1.05,fg:'#ffffff',bg:'rgba(35,64,74,.92)'}:{h:1.15});
  s.name='p7-vc-bay:'+b.bay;s.position.set(0,coamAt(b.z)+(is40?2.7:1.2),b.z);bayLabels.add(s);}
 // 창내 컨테이너(최근 CSP 플랜)
 let holdBoxes=null;
 if(planHold.length){
  holdBoxes=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.7,metalness:.15,transparent:true,opacity:0}),planHold.length);holdBoxes.name='p7-vc-hold-containers';
  const mtx=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),pods=uniq(planHold.map(c=>c.pod||''));
  planHold.forEach((c,i)=>{mtx.compose(new THREE.Vector3(-(c.X0+c.X1)/2,(c.Y0+c.Y1)/2,(c.Z0+c.Z1)/2),q,new THREE.Vector3(Math.max(.1,c.X1-c.X0-.08),Math.max(.1,c.Y1-c.Y0-.06),Math.max(.1,c.Z1-c.Z0-.12)));holdBoxes.setMatrixAt(i,mtx);
   holdBoxes.setColorAt(i,col.set(c.color||POD_FALLBACK[pods.indexOf(c.pod||'')%POD_FALLBACK.length]));});
  holdBoxes.instanceMatrix.needsUpdate=true;if(holdBoxes.instanceColor)holdBoxes.instanceColor.needsUpdate=true;g.add(holdBoxes);
 }
 // 덮개 윤곽(덮개 그룹 안 — 같이 들린다)
 let coverLines=null;const coverSolids=covers?covers.children.filter(o=>o.isMesh):[],coverMat=coverSolids[0]?.material||null;
 if(covers&&coverBoxes.length){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(boxEdges(coverBoxes),3));
  coverLines=new THREE.LineSegments(e,new THREE.LineBasicMaterial({color:'#e6eef4',transparent:true,opacity:0,depthWrite:false}));coverLines.name='p7-vc-cover-outline';coverLines.visible=false;covers.add(coverLines);}
 const setTransparent=(m,on)=>{if(m&&m.transparent!==on){m.transparent=on;m.needsUpdate=true;}};
 let t=0,selected=null;
 function setT(x){
  t=Math.min(1,Math.max(0,x));const e=t*t*(3-2*t),any=!!selected;
  g.visible=t>.001;
  for(const h of holds){
   h.shellMat.opacity=(h.sel?.26:.09)*e;h.shellMat.color.set(h.sel?ACCENT:'#a9cbe0');
   h.edgeMat.opacity=(h.sel?1:.55)*e;h.edgeMat.color.set(h.sel?ACCENT:'#d6ebf7');
   h.gridMat.opacity=(any?(h.sel?.95:.28):.62)*e;
   h.title.material.opacity=e;h.title.visible=!h.sel; // 고른 창 이름은 카드에 — 위에서 내려다볼 때 가리지 않게
  }
  for(const s of bayLabels.children)s.material.opacity=e;
  if(holdBoxes){holdBoxes.material.opacity=e;setTransparent(holdBoxes.material,e<.999);holdBoxes.material.depthWrite=e>=.999;}
  // 덮개 들기·흐리기와 갑판 컨테이너는 pier7-vc.js applyTop이 맡는다(탱크 모드도 같은 덮개를 흐리게 함). 여기서는 윤곽만.
  if(coverLines){coverLines.visible=e>.001;coverLines.material.opacity=e;}
 }
 function select(id){selected=holds.find(h=>h.id===id)||null;for(const h of holds)h.sel=h===selected;setT(t);return selected?.info||null;}
 const inv=new THREE.Matrix4(),hit=new THREE.Vector3();
 /** 세계 좌표 광선 → 맞은 창 id(가장 가까운 것) */
 function pick(ray){ship.updateMatrixWorld(true);inv.copy(ship.matrixWorld).invert();const r=ray.clone().applyMatrix4(inv);let best=null,bd=Infinity;
  for(const h of holds){if(r.intersectBox(h.pick,hit)){const d=hit.distanceTo(r.origin);if(d<bd){bd=d;best=h;}}}return best?.id||null;}
 function setClip(planes){for(const h of holds)h.shellMat.clippingPlanes=planes;}
 const counts={holds:holds.length,cells:holds.reduce((s,h)=>s+h.cells,0),contractCells:(cargo.holds||[]).reduce((s,h)=>s+(h.cells||0),0),perHold:holds.map(h=>({id:h.id,cells:h.cells,contract:h.info.contractCells,grid:h.gridBoxes})),gridBoxes:holds.reduce((s,h)=>s+h.gridBoxes,0),
  bayLabels:bayLabels.children.length,bays:(cargo.bays||[]).length,containers:planHold.length,coverOutlines:coverBoxes.length};
 return {group:g,holds,counts,setT,select,pick,setClip,get t(){return t;},get selected(){return selected?.id||null;},
  coverState:()=>({lift:covers?covers.position.y:0,solidVisible:coverSolids.every(o=>o.visible),opacity:coverMat?.opacity??1,transparent:!!coverMat?.transparent,outline:!!coverLines?.visible,deckContainers:deckBoxes?{visible:deckBoxes.visible,opacity:deckBoxes.material.opacity,transparent:deckBoxes.material.transparent}:null})};
}

/** 정보 카드 줄(한국어) */
export function holdCardLines(info){
 const n=x=>Number(x).toLocaleString('ko-KR',{maximumFractionDigits:1});
 const L=[];
 if(info.bays.length)L.push(['베이',info.bays.map(b=>b.kind==='40'?`${b.text}(40′)`:b.text).join(' · ')]);
 else L.push(['베이','CSP 칸 자료 없음 — 탱크 대장 화물창 윤곽만']);
 if(info.cells)L.push(['줄 · 단',`줄 ${info.rows.length}개 (${info.rows.join(' ')}) · 단 ${info.tiers.length}개 (${info.tiers[0]}~${info.tiers[info.tiers.length-1]})`],['칸',`${n(info.cells)}칸`]);
 if(info.dims)L.push(['치수',`길이 ${n(info.dims.L)} · 너비 ${n(info.dims.B)} · 깊이 ${n(info.dims.D)} m (${info.dims.from==='shell'?'탱크 대장 화물창':'CSP 칸 범위'})`]);
 if(info.frames)L.push(['늑골',info.frames]);
 if(info.capacity!=null)L.push(['용적',`${n(info.capacity)} m³`]);
 L.push(['창내 컨테이너',info.containers==null?'플랜 없음':`${n(info.containers)}개${info.voyage?` (항차 ${info.voyage})`:''}`]);
 L.push(['적재 한도',info.stackMaxT!=null?`칸별 최대 ${n(info.stackMaxT)} t`:'자료 없음(CSP 정의에 적재 한도 없음)']);
 return L;
}
