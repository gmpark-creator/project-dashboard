// N3 야드 v2: 4열 묶음(통로 사이) · 열마다 단수 제한 · 배경 컨테이너 장부. 장비 연결은 N4.
// 한 묶음은 40ft 가로 열 4줄이고 윗줄 2개는 위쪽 통로에서, 아랫줄 2개는 아래쪽 통로에서 리치스태커가 집는다.
// 통로 폭은 리치스태커 몸 길이(11m)와 회전을 고려해 14m로 둔다(8m 통로는 장비가 옆 열을 침범해 쓸 수 없다). 도달 범위 10.1m 안에서 통로에 가까운 두 줄만 집는다.
// 통로에 가까운 줄이 5단, 안쪽 줄이 4단(리치스태커가 앞줄 위로 닿는 범위의 표현값).
// 열은 도로 v3(r2, 순환 도로 서쪽 x40.5·남쪽 z-42.5)에 맞춰 첫 열을 x52에 둔다(N4 배치 x34 때는 x48). 열 수 15는 그대로(동쪽 끝 여유).
// 배경 컨테이너(BG:열:단)는 열마다 아래 몇 단을 채우는 장부 재고이다. 번호가 열 id+단으로 정해져 저장은 단수만 한다.
// 운영 화물은 배경 위에 쌓일 수 있고 같은 종류(20/40ft)여야 한다. 실제 장치 용량이 아니라 시뮬레이션 설정값이다.
const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
export const YARD2={rowPitch:2.55,rowsPerGroup:4,aisle:14,reachOffset:7.5,firstBase:-56,lastAisleLimit:-184,x0:52,colPitch:12.85,colCount:15,eastLimit:238.4,stripHalf:5.6,maxTiers:[5,4,4,5],tierHeight:2.591,floorY:3,bgColors:['#2c68ab','#4b8657','#b94a2c','#cfa23c','#868c92','#38455e','#a6392b','#e6e2d6']};
export const BACKGROUND_BRAND='GORGO'; // 실제 선사 상표가 아닌 시뮬레이션 일반 화물
export const bgCargo=(columnId,tier)=>{const h=hash('BG:'+columnId+':'+tier);return {id:'BG:'+columnId+':'+tier,type:'container',lengthFt:40,brand:BACKGROUND_BRAND,color:YARD2.bgColors[h%YARD2.bgColors.length],size:[2.438,2.591,12.192]};};
// x0: 첫 열 x. 기본은 도로 v3용 52. N4-2/N4-3 검사(차로 x34·동쪽 세로 통로 x240.2)는 48로 만든다.
export function createYard2({saved=null,obstacles=[],bgFraction=.15,seed=1,x0=YARD2.x0}={}){
  const P=YARD2,columns=[],byId=new Map();
  const pitch=P.rowsPerGroup*P.rowPitch+P.aisle;
  for(let g=0;;g++){
    const base=P.firstBase-g*pitch,lowerAisle=base-(P.rowsPerGroup-1)*P.rowPitch-P.reachOffset,upperAisle=base+P.reachOffset;
    if(lowerAisle-P.stripHalf<P.lastAisleLimit)break;
    for(let row=0;row<P.rowsPerGroup;row++)for(let i=0;i<P.colCount;i++){
      const x=x0+i*P.colPitch,z=base-row*P.rowPitch,box={x0:x-6.1,x1:x+6.1,z0:z-1.22,z1:z+1.22},upper=row<P.rowsPerGroup/2,az=upper?upperAisle:lowerAisle;
      if(obstacles.some(b=>overlap(box,b)))continue;
      if(obstacles.some(b=>overlap({x0:x-6.4,x1:P.eastLimit,z0:az-P.stripHalf,z1:az+P.stripHalf},b)))continue; // 통로(동쪽 입구에서 열 앞까지)가 열려 있어야 한다
      const col={id:`Y2-${g}-${row}-${i}`,x,z,group:g,row,maxTiers:P.maxTiers[row],approach:{z:az,yaw:upper?Math.PI:0},kind:null,bg:0,slots:[]};columns.push(col);byId.set(col.id,col);
    }
  }
  const assignments=new Map(),reservations=new Map();
  const capacityUnits=()=>columns.reduce((n,c)=>n+c.maxTiers,0);
  // 열의 약 10%는 배경 없이 비워 둔다(20ft 화물처럼 40ft 열에 섞을 수 없는 재고가 들어갈 자리)
  function fillBackground(fraction){for(const c of columns){if(fraction<=0||hash(seed+':empty:'+c.id)%10===0)continue;const n=Math.min(c.maxTiers-1,Math.round(c.maxTiers*fraction*(.6+.8*(hash(seed+':'+c.id)%1000)/1000)));if(n>0){c.bg=n;c.kind=40;}}}
  function restore(data){
    if(data.version!==2||!Array.isArray(data.columns))throw Error('Unknown yard layout');
    for(const d of data.columns){const col=byId.get(d.id);if(!col)throw Error('Saved yard column is no longer accessible');
      if(!(Number.isInteger(d.bg)&&d.bg>=0&&d.bg<=col.maxTiers)||d.slots.length+d.bg>col.maxTiers)throw Error('Invalid yard tier');
      col.bg=d.bg;col.kind=d.kind;col.slots=d.slots.map(s=>({...s}));
      for(const s of col.slots){if(assignments.has(s.cargoId))throw Error('Duplicate yard assignment');assignments.set(s.cargoId,{columnId:col.id,...s});}}
    for(const r of data.reservations||[])reservations.set(r.visitId,r.cargoIds);
  }
  if(saved)restore(saved);else fillBackground(bgFraction);
  const freeTiers=col=>col.maxTiers-col.bg-col.slots.length;
  // prefer:'east' = 동쪽(야드 통로 입구) 가까운 열부터. 기본은 기존 순서(묶음·줄·서쪽부터) 그대로
  function reserve(visitId,cargo,{excludeColumns=[],prefer=null}={}){
    const batchId=visitId+':'+(cargo[0]?.pool||'stock'),added=[],modified=[],order=prefer==='east'?[...columns].sort((a,b)=>b.x-a.x||a.z-b.z):columns;
    try{
      for(const c of cargo){if(c.type==='bulk'||assignments.has(c.id))continue;
        let col=order.find(x=>!excludeColumns.includes(x.id)&&x.kind===c.lengthFt&&freeTiers(x)>0&&x.slots.every(s=>s.batchId===batchId));
        if(!col){col=order.find(x=>!excludeColumns.includes(x.id)&&x.kind===null&&x.slots.length===0);if(col){modified.push(col);col.kind=c.lengthFt;}}
        if(!col)throw Error('No accessible yard capacity');
        const slot={cargoId:c.id,visitId,batchId,tier:col.bg+col.slots.length,occupied:false};col.slots.push(slot);assignments.set(c.id,{columnId:col.id,...slot});added.push(c.id);}
      reservations.set(visitId,[...(reservations.get(visitId)||[]),...added]);return added.length;
    }catch(e){for(const id of added){const a=assignments.get(id),col=byId.get(a.columnId);col.slots=col.slots.filter(s=>s.cargoId!==id);assignments.delete(id);}for(const c of modified)if(!c.slots.length&&!c.bg)c.kind=null;throw e;}
  }
  const slotOf=id=>{const a=assignments.get(id);if(!a)throw Error('Cargo has no yard reservation');const c=byId.get(a.columnId);return {a,c,slot:c.slots.find(s=>s.cargoId===id)};};
  function get(id){
    const {c,slot}=slotOf(id),above=c.slots.some(s=>s.tier>slot.tier&&s.occupied);
    return {id:c.id+':'+slot.tier,columnId:c.id,cargoId:id,occupied:slot.occupied,position:[c.x,P.floorY+(slot.tier+.5)*P.tierHeight,c.z],yaw:Math.PI/2,
      approach:{x:c.x,z:c.approach.z,yaw:c.approach.yaw,reach:Math.abs(c.approach.z-c.z)},supports:slot.tier>c.bg?c.slots[slot.tier-c.bg-1].cargoId:null,top:!above};
  }
  function deposit(id){const p=get(id),{c,slot}=slotOf(id);if(slot.occupied)throw Error('Destination already occupied');if(p.supports&&!get(p.supports).occupied)throw Error('Yard support is absent');slot.occupied=true;assignments.get(id).occupied=true;}
  function pickup(id){const p=get(id),{slot}=slotOf(id);if(!p.occupied||!p.top)throw Error('Yard source is not an accessible top cargo');slot.occupied=false;assignments.get(id).occupied=false;}
  function releaseEmpty(visitId){
    for(const col of columns){while(col.slots.length&&!col.slots.at(-1).occupied&&col.slots.at(-1).visitId===visitId){const s=col.slots.pop();assignments.delete(s.cargoId);}if(!col.slots.length&&!col.bg)col.kind=null;}
    const remaining=(reservations.get(visitId)||[]).filter(id=>assignments.has(id));if(remaining.length)reservations.set(visitId,remaining);else reservations.delete(visitId);
  }
  // 떠난 배의 재고를 모두 치운다(트럭이 가져간 것으로 본다). 장부에서 그 배를 지울 때 함께 부른다.
  function forgetVisit(visitId){for(const col of columns){col.slots=col.slots.filter(s=>{if(s.visitId===visitId){assignments.delete(s.cargoId);return false;}return true;});if(!col.slots.length&&!col.bg)col.kind=null;}reservations.delete(visitId);}
  // 배경 컨테이너 출입(트럭이 가져가거나 가져옴): 운영 화물이 얹히지 않은 열의 맨 위 배경만 움직인다.
  function churnBackground(removeCount,addCount){
    let removed=0,added=0;const order=[...columns].sort((a,b)=>hash(seed+':churn:'+a.id)-hash(seed+':churn:'+b.id));
    for(const c of order){if(removed>=removeCount)break;if(c.bg>0&&!c.slots.length){c.bg--;removed++;if(!c.bg)c.kind=null;}}
    for(const c of order.reverse()){if(added>=addCount)break;if(c.kind===40&&c.bg>0&&!c.slots.length&&c.bg<c.maxTiers){c.bg++;added++;}}
    return {removed,added};
  }
  // 예약 없이 남은 자리 세기: 이 길이·묶음의 화물이 주어진 열들에 몇 개 더 들어가는가(reserve와 같은 규칙)
  function capacityFor({lengthFt=40,visitId,pool='A',columnIds=null}={}){const batchId=visitId+':'+pool,allow=columnIds?new Set(columnIds):null;let n=0;
    for(const c of columns){if(allow&&!allow.has(c.id))continue;if(c.kind===lengthFt&&c.slots.every(s=>s.batchId===batchId))n+=freeTiers(c);else if(c.kind===null&&!c.slots.length)n+=c.maxTiers-c.bg;}return n;}
  const used=()=>columns.reduce((n,c)=>n+c.bg+c.slots.length,0);
  // 리치스태커가 이 열에 화물을 넣고 뺄 때 넘어야 하는 높이: 같은 통로 쪽·같은 x의 두 줄(앞줄·이 열) 중 가장 높은 더미 윗면
  // (화물을 들고 돌리거나 앞줄 위로 뻗을 때 닿을 수 있는 곳)
  function passTop(columnId){const c=byId.get(columnId);if(!c)throw Error('Unknown yard column');let top=P.floorY;
    for(const o of columns)if(o.group===c.group&&o.x===c.x&&o.approach.z===c.approach.z)top=Math.max(top,P.floorY+(o.bg+o.slots.filter(s=>s.occupied).length)*P.tierHeight);return top;}
  return {reserve,capacityFor,passTop,get,deposit,pickup,releaseEmpty,forgetVisit,churnBackground,has:id=>assignments.has(id),
    capacity:capacityUnits(),columnCount:columns.length,backgroundCount:()=>columns.reduce((n,c)=>n+c.bg,0),usedUnits:used,freeUnits:()=>capacityUnits()-used(),
    columns:()=>columns.map(c=>({id:c.id,x:c.x,z:c.z,maxTiers:c.maxTiers,bg:c.bg,kind:c.kind,approach:{...c.approach}})),
    background:()=>columns.flatMap(c=>Array.from({length:c.bg},(_,t)=>({...bgCargo(c.id,t),position:[c.x,P.floorY+(t+.5)*P.tierHeight,c.z],yaw:Math.PI/2}))),
    snapshot:()=>({version:2,columns:columns.filter(c=>c.slots.length||c.bg).map(c=>({id:c.id,kind:c.kind,bg:c.bg,slots:c.slots.map(s=>({...s}))})),reservations:[...reservations].map(([visitId,cargoIds])=>({visitId,cargoIds:[...cargoIds]}))})};
}
