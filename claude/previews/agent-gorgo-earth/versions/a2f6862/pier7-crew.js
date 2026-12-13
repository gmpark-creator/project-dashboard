// N7 현장 인원(설계 README 8장) — 이번 범위: 수신호수·검수사·줄잡이. (포맨·안전관리자·도선사 인물은 다음)
//  - 수신호수(크레인마다 1): 그 크레인이 일하는 해치 옆 **본선의 바다 쪽 갑판**에 선다. 크레인은 짐을 안벽 쪽으로 옮기므로 바다 쪽 갑판은 매달린 화물 아래가 되지 않는다.
//    크레인 상태에 맞춰 수신호: 대기=차렷, 훅 내림=아래로, 결합·해제=정지, 훅 올림=위로, 선회=수평, 사람(고르고)이 인양 반경 안=비상 정지.
//  - 검수사(크레인마다 1): 그 크레인이 내려놓는 적치 줄 자리 사이 6m 통로에 선다(화물과 3m, 설계 8-2). 매달린 화물·장비가 9m 안에 오면 다른 통로로 비킨다(사람이 비켜서 서로 기다리다 멈추지 않는다).
//  - 줄잡이(배당 2, 입출항 때): 계류·풀기·갱웨이 구간(14장)에 안벽 가장자리 계류 위치에서 줄을 당긴다.
// 사람은 장비를 기다리게 하지 않는다. 장비 쪽 사람 회피(고르고)는 pier7-batch-motion의 기존 규칙을 따른다.
import * as THREE from 'three';
import {makePerson} from './people.js';
import {relayFrame} from './pier7-relay.js';
import {routeCrew} from './pier7-crew-routing.js';
import {HULL,outboardOf} from './pier7-voyage.js';

export const CREW=Object.freeze({height:1.75,speed:1.6,quayY:3,deckLocalY:13.8,quayEdgeV:1.5,hookClear:9,vehicleClear:3,emergencyRadius:10,decideEvery:20});
export const LOOKS=Object.freeze({
  signal:{suit:'#2d3a46',sleeve:'#2d3a46',pants:'#2b3640',tie:null,vest:'#ff7a1a',hat:{type:'hardhat',color:'#ffd21f'}},
  inspector:{suit:'#33414d',sleeve:'#33414d',pants:'#2b3640',tie:null,vest:'#9bd23c',hat:{type:'hardhat',color:'#f5f5f2'},roleProp:'tablet'},
  foreman:{suit:'#253b54',sleeve:'#253b54',pants:'#273342',vest:'#ff7a1a',hat:{type:'hardhat',color:'#3083de'},roleProp:'radio',npc:true,goggles:false},
  safety:{suit:'#314b3b',sleeve:'#314b3b',pants:'#293c32',vest:'#42ae65',hat:{type:'hardhat',color:'#ffffff'},npc:true,goggles:false},
  mooring:{suit:'#2d3a46',sleeve:'#2d3a46',pants:'#2b3640',tie:null,vest:'#ff7a1a',hat:{type:'hardhat',color:'#f2f2ee'}}});
export const ROLE_TEXT=Object.freeze({signal:'수신호수',inspector:'검수사',mooring:'줄잡이',foreman:'포맨',safety:'안전관리자'});
export const SIGNAL_TEXT=Object.freeze({idle:'차렷(대기)',down:'아래로(훅 내리기)',up:'위로(들어 올리기)',slew:'수평 이동(선회)',stop:'정지(결합·해제)',emergency:'비상 정지(사람이 작업 반경에 들어옴)'});

function worker(role){const g=makePerson(LOOKS[role]);if(role==='safety'){for(const size of [[.075,.025,.012],[.025,.075,.012]]){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial({color:'#16854a'}));m.position.set(0,.60,.16);g.add(m);}}const box=new THREE.Box3().setFromObject(g),h=box.max.y-box.min.y;g.scale.multiplyScalar(CREW.height/h);g.name='p7-crew:'+role;g.userData.role=role;return g;}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function createCrew({root,getEntries,cranes,buffers,craneProc,getVoyage=()=>null,getAvatar=()=>null,getVehicleBoxes=()=>[],getObstacles=()=>[],canStand=()=>true,getPhases=()=>[],isWorking=()=>true}){
  const group=new THREE.Group();group.name='p7-crew';root.add(group);
  const list=[];const add=(role,key,extra={})=>{const g=worker(role);g.visible=false;group.add(g);const w={role,key,obj:g,x:0,z:0,y:CREW.quayY,yaw:0,target:null,placed:false,state:'idle',phase:Math.random()*6.28,since:0,...extra};list.push(w);return w;};
  for(const key of cranes.keys()){add('signal',key);add('inspector',key);}
  for(const b of [72,73])for(let i=0;i<2;i++)add('mooring',b+':'+i,{berth:b,index:i});
  for(const b of [72,73])add('foreman',b+':foreman',{berth:b});add('safety','site',{berth:72});
  let clock=0,ticks=0;const announcements=[];const announce=(w,text)=>{announcements.push({role:w.role,key:w.key,text,tick:ticks});if(announcements.length>30)announcements.shift();};
  const crane2=key=>cranes.get(key),berthOf=key=>+key.split(':')[0],sideOf=key=>key.split(':')[1];
  const entryOf=berth=>[...getEntries()].find(([id,e])=>e.sc.berth===berth&&e.operationHold&&isWorking(id))?.[1];
  function setPose(w,x,z,y){w.x=x;w.z=z;w.y=y;w.obj.position.set(x,y,z);}
  // ── 수신호수: 본선 바다 쪽 갑판, 크레인이 가장 가까운 해치 옆 ──
  function signalSpot(key){const berth=berthOf(key),entry=entryOf(berth),crane=crane2(key);if(!entry||!crane)return null;
    const model=entry.model,zones=model.userData.hatchZones||[];if(!zones.length)return null;model.updateMatrixWorld(true);
    const local=model.worldToLocal(new THREE.Vector3(crane.root.position.x,0,crane.root.position.z)),zone=zones.reduce((a,b)=>Math.abs(b.zc-local.z)<Math.abs(a.zc-local.z)?b:a);
    const yaw=entry.holder.rotation.y,sx=[Math.cos(yaw),-Math.sin(yaw)],O=outboardOf(berth),sgn=Math.sign(sx[0]*O[0]+sx[1]*O[1])||1;
    const p=model.localToWorld(new THREE.Vector3(sgn*Math.min(zone.widthM/2+2,HULL.beam/2-1.6),CREW.deckLocalY,zone.zc));return {x:p.x,z:p.z,y:p.y,zone:zone.id};}
  // ── 검수사: 이 크레인 쪽 적치 줄 통로 중 지금 일하는 자리에 가까운 곳 ──
  function passages(berth,side){const buf=buffers.get(berth);if(!buf)return [];const f=relayFrame(berth),slots=buf.slots.filter(s=>s.side===side).sort((a,b)=>a.u-b.u),v=slots[0]?.v??buf.slots[0]?.v,out=[];
    for(let i=0;i<slots.length-1;i++){const u=(slots[i].u+slots[i+1].u)/2;out.push({u,v,world:f.toWorld(u,v)});}return out;}
  function hooks(){const out=[];for(const c of cranes.values())if(c.state.carriedId){const p=c.hook.getWorldPosition(new THREE.Vector3());out.push([p.x,p.z]);}return out;}
  function danger(x,z,boxes,hk){for(const [hx,hz] of hk)if(Math.hypot(hx-x,hz-z)<CREW.hookClear)return 'hook';for(const b of boxes)if(x>b.x0-CREW.vehicleClear&&x<b.x1+CREW.vehicleClear&&z>b.z0-CREW.vehicleClear&&z<b.z1+CREW.vehicleClear)return 'equipment';return null;}
  // 통로에서 통로로 옮길 때는 적치 줄 사이를 가로지르지 않고 줄 앞(바다 쪽 v-3)·뒤(육지 쪽 v+3.6) 통행로 중 비어 있는 쪽으로 돌아간다
  function lanePath(w,s,boxes){const berth=berthOf(w.key),f=relayFrame(berth),slots=buffers.get(berth).slots,v=slots[0].v,u0=f.uOf(w.x,w.z),v0=f.vOf(w.x,w.z),u1=f.uOf(s.x,s.z);
    const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;for(const q of boxes)if(x>q.x0-1.5&&x<q.x1+1.5&&z>q.z0-1.5&&z<q.z1+1.5)return false;}return true;};
    for(const vL of [v-3.0,v+3.6]){const pts=[f.toWorld(u0,vL),f.toWorld(u1,vL),[s.x,s.z]],start=[w.x,w.z];let ok=true,prev=start;for(const p of pts){if(!clear(prev,p)){ok=false;break;}prev=p;}
      if(ok)return pts.map(p=>({x:p[0],z:p[1],y:CREW.quayY}));}
    return null;}
  function inspectorSpot(w,boxes,hk){const berth=berthOf(w.key),side=sideOf(w.key),list2=passages(berth,side);if(!list2.length||!entryOf(berth))return null;
    const job=[...craneProc.jobs.values()].find(j=>j.slot&&j.slot.berth===berth&&j.slot.side===side),ref=job?.slot||buffers.get(berth).slots.find(s=>s.side===side&&s.stack.length)||null,f=relayFrame(berth);
    const safe=list2.filter(p=>!danger(p.world[0],p.world[1],boxes,hk));const pool=safe.length?safe:[];if(!pool.length)return w.placed?{x:w.x,z:w.z,y:w.y,keep:true}:null;
    const here=pool.find(p=>Math.hypot(p.world[0]-w.x,p.world[1]-w.z)<.5);
    if(here&&(!ref||Math.abs(here.u-ref.u)<=20))return {x:here.world[0],z:here.world[1],y:CREW.quayY};
    pool.sort((a,b)=>Math.abs(a.u-(ref?ref.u:a.u))-Math.abs(b.u-(ref?ref.u:b.u)));const p=pool[0];return {x:p.world[0],z:p.world[1],y:CREW.quayY};}
  // ── 줄잡이: 입항 계류·갱웨이(arrive) 또는 계류 풀기(depart) 구간에 선체 앞뒤 계류 위치에 선다 ──
  function mooringSpot(w){const v=getVoyage();if(!v||v.berth!==w.berth||!v.target)return null;const on=(v.kind==='arrive'&&['moor','gangway'].includes(v.phase))||(v.kind==='depart'&&v.phase==='unmoor');if(!on)return null;
    const f=relayFrame(w.berth),centre=f.uOf(v.target.x,v.target.z),u=centre+(w.index?1:-1)*(HULL.loa/2-18),p=f.toWorld(u,CREW.quayEdgeV);return {x:p[0],z:p[1],y:CREW.quayY,u};}
  let landBoxes=[],vehicleBoxes=[],hookPositions=[];
  function landClear(x,z){
    if(!canStand(x,z)||hookPositions.some(([hx,hz])=>Math.hypot(hx-x,hz-z)<3))return false;
    for(const b of vehicleBoxes)if(x>b.x0-.7&&x<b.x1+.7&&z>b.z0-.7&&z<b.z1+.7)return false;
    for(const b of landBoxes)if(x>b.x0-.7&&x<b.x1+.7&&z>b.z0-.7&&z<b.z1+.7)return false;
    return true;
  }
  function supervise(w){
    if(w.role==='foreman'?!entryOf(w.berth):![72,73].some(b=>entryOf(b))){w.target=null;w.path=null;w.placed=false;return;}
    const phases=getPhases(),own=phases.find(p=>entriesFor(p,w.berth));
    if(w.role==='foreman'&&own){const phase=own.phase+':'+own.cycleIndex;if(w.lastPhase!==phase){w.lastPhase=phase;announce(w,w.berth+'번 포맨 · '+({UNLOAD_BATCH:'양하 작업',CLEAR_TRANSFER:'야드 이송 확인',LOAD_BATCH:'선적 작업',CYCLE_COMPLETE:'회차 완료'}[own.phase]||own.phase));}}
    const av=getAvatar(),a=av&&(av.isVector3?av:{x:av[0],y:av[1],z:av[2]});
    const warning=w.role==='safety'&&a&&a.y<9&&hooks().some(([x,z])=>Math.hypot(x-a.x,z-a.z)<CREW.emergencyRadius);
    const panelLift=[...craneProc.executors.values()].some(ex=>ex.leg?.kind==='crane-panel');
    w.state=warning?'warning':w.role==='foreman'?'supervising':panelLift?'watchingHatch':'patrolling';
    if(warning&&!w.warned)announce(w,'안전관리자 · 매달린 화물 반경 밖으로 이동해 주세요.');w.warned=!!warning;
    if(w.target&&(w.path?.length||Math.hypot(w.x-w.target.x,w.z-w.target.z)>.2))return;
    if(clock<(w.nextPatrol||0))return;w.nextPatrol=clock+20;
    const clear=(x,z)=>landClear(x,z)&&list.every(o=>o===w||!o.obj.visible||Math.abs(o.y-CREW.quayY)>1||Math.hypot(o.x-x,o.z-z)>=1.2);
    const berths=w.role==='safety'?[72,73]:[w.berth],spots=[];
    for(const berth of berths)if(entryOf(berth))for(const side of ['low','high'])for(const p of passages(berth,side))if(clear(...p.world))spots.push({x:p.world[0],z:p.world[1],y:CREW.quayY,berth});
    if(!spots.length){if(!entryOf(w.berth)){w.target=null;w.placed=false;}return;}
    const order=spots.map((p,i)=>({p,i,score:w.placed?Math.hypot(p.x-w.x,p.z-w.z):i})).filter(q=>!w.placed||q.score>5).sort((a,b)=>a.score-b.score);
    for(const {p}of order.slice(0,3)){const path=w.placed?routeCrew(w,p,clear):[p];if(path){w.target=p;w.path=path;w.berth=p.berth;return;}}
    w.nextPatrol=clock+60;
  }
  function entriesFor(p,berth){return entriesVisit(p.visitId)?.sc.berth===berth;}
  function entriesVisit(id){return getEntries().get(id);}
  function faceTowards(w,x,z){const d=Math.atan2(x-w.x,z-w.z);w.yaw=d;}
  // ── 수신호 ──
  function signalOf(key){const ex=craneProc.executors.get(key),c=crane2(key);if(!ex||!c)return 'idle';
    const av=getAvatar();if(av){const a=av.isVector3?av:new THREE.Vector3(...av),h=c.hook.getWorldPosition(new THREE.Vector3());if(Math.hypot(a.x-h.x,a.z-h.z)<CREW.emergencyRadius&&c.state.carriedId&&a.y<9)return 'emergency';}
    const sn=ex.motion.snapshot();if(!sn)return 'idle';const t=sn.tasks[sn.index];if(!t)return 'idle';
    if(t.type==='gate'||t.type==='action')return 'stop';if(t.type==='craneTravel')return 'slew';
    if(t.type==='hook'){if(t.polar)return 'slew';const hy=c.hook.getWorldPosition(new THREE.Vector3()).y;return t.point[1]<hy-.05?'down':'up';}return 'idle';}
  function applySignal(w,state,dt){const arms=w.obj.userData.arms||[],legs=w.obj.userData.legs||[],t=clock+w.phase,L=arms[0],R=arms[1];if(!L||!R)return;
    const set=(a,x,z)=>{a.rotation.x=x;a.rotation.z=z;};
    if(state==='idle'){set(L,0,0);set(R,0,0);}else if(state==='down'){set(L,0,0);set(R,0,-1.0);}else if(state==='up'){set(L,0,0);set(R,0,-2.7);}
    else if(state==='slew'){set(L,0,0);set(R,0,-1.57+Math.sin(t*3)*.25);}else if(state==='stop'){set(L,-1.5,.2);set(R,-1.5,-.2);}
    else if(state==='emergency'){set(L,0,2.7+Math.sin(t*10)*.3);set(R,0,-2.7-Math.sin(t*10)*.3);}
    void legs;}
  function walkAnim(w,moving){const legs=w.obj.userData.legs||[];if(!moving){for(const l of legs)l.rotation.x=0;return;}const s=Math.sin(clock*8)*.5;legs.forEach((l,i)=>{l.rotation.x=(i%2?s:-s);});}
  function step(w,dt){let moving=false;
    if(!w.target){w.obj.visible=false;return;}
    if(!w.placed||w.snap){setPose(w,w.target.x,w.target.z,w.target.y);w.placed=true;w.snap=false;w.obj.visible=true;}
    else{let left=CREW.speed*dt;for(let guard=0;guard<4&&left>1e-6;guard++){const goal=w.path&&w.path.length?w.path[0]:w.target,dx=goal.x-w.x,dz=goal.z-w.z,d=Math.hypot(dx,dz);if(d<=.02){if(w.path&&w.path.length){w.path.shift();continue;}break;}const st=Math.min(d,left);if(['foreman','safety'].includes(w.role)&&(!landClear(w.x+dx/d*st,w.z+dz/d*st)||list.some(o=>o!==w&&o.obj.visible&&Math.abs(o.y-w.y)<1&&Math.hypot(o.x-w.x-dx/d*st,o.z-w.z-dz/d*st)<1))){w.path=null;w.target={x:w.x,z:w.z,y:w.y};w.nextPatrol=clock;break;}setPose(w,w.x+dx/d*st,w.z+dz/d*st,w.y+(goal.y-w.y)*Math.min(1,st/(d||1)));w.yaw=Math.atan2(dx,dz);moving=true;left-=st;}w.obj.visible=true;}
    w.moving=moving;walkAnim(w,moving);w.obj.rotation.y=w.yaw;}
  return {
    update(dt){clock+=dt;ticks++;vehicleBoxes=getVehicleBoxes();hookPositions=hooks();const decide=ticks%CREW.decideEvery===1,boxes=decide?getVehicleBoxes():null,hk=decide?hookPositions:null;
      if(decide)landBoxes=[...getObstacles(),...[...buffers.values()].flatMap(buf=>buf.allSlots().map(s=>buf.box(s)))];
      for(const w of list){
        if(['foreman','safety'].includes(w.role)){if(decide)supervise(w);step(w,dt);continue;}
        if(w.role==='signal'){if(decide){const spot=signalSpot(w.key);if(spot){if(!w.target||w.target.zone!==spot.zone||Math.hypot(w.target.x-spot.x,w.target.z-spot.z)>.5){if(w.target&&w.target.zone!==spot.zone){/* 해치를 옮기면 걸어서 따라간다 */}w.target=spot;}}else{w.target=null;w.placed=false;}}
          if(w.target){const c=crane2(w.key),h=c.hook.getWorldPosition(new THREE.Vector3());if(w.state!=='x')faceTowards(w,h.x,h.z);const c2=crane2(w.key),carried=c2.state.carriedId||null;if(carried!==w.lastCarried){w.lastCarried=carried;w.stopUntil=clock+3;} // 화물을 잡거나 놓는 순간 3초는 「정지」
            w.state=signalOf(w.key);if(clock<(w.stopUntil||0)&&w.state!=='emergency')w.state='stop';applySignal(w,w.state,dt);}}
        else if(w.role==='inspector'){if(decide){const s=inspectorSpot(w,boxes,hk);if(s&&!s.keep){if(!w.target||Math.hypot(w.target.x-s.x,w.target.z-s.z)>.5){const path=w.placed?lanePath(w,s,boxes):[s];if(path){w.target=s;w.path=path;}}}else if(!s){w.target=null;w.placed=false;w.path=null;}}
          if(w.target){const ex=craneProc.executors.get(w.key),c=crane2(w.key),h=c.hook.getWorldPosition(new THREE.Vector3());faceTowards(w,h.x,h.z);w.state=ex&&(ex.motion.busy()||ex.queue.length)?'recording':'waiting';}}
        else if(w.role==='mooring'){if(decide){const s=mooringSpot(w);if(s){if(!w.target){w.target={...s};w.snap=false;}else w.target=s;}else{w.target=null;w.placed=false;}}
          if(w.target){const v=getVoyage();w.state=v?.kind==='depart'?'unmooring':'mooring';const arms=w.obj.userData.arms;if(arms?.[0]){const t=Math.sin((clock+w.phase)*3)*.6;arms[0].rotation.x=-1+t;arms[1].rotation.x=-1-t;}
            const O=outboardOf(w.berth);w.yaw=Math.atan2(O[0],O[1]);}}
        step(w,dt);}
    },
    snapshot:()=>{const boxes=getVehicleBoxes();const gap=(x,z,b)=>Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1));
      return list.filter(w=>w.obj.visible).map(w=>{let slotGap=null;if(w.role==='inspector'){slotGap=1e9;const buf=buffers.get(berthOf(w.key));for(const s of buf?buf.allSlots():[]){const b=buf.box(s);slotGap=Math.min(slotGap,gap(w.x,w.z,b));}}
        return {role:w.role,key:w.key,berth:w.berth||berthOf(w.key),x:+w.x.toFixed(2),z:+w.z.toFixed(2),y:+w.y.toFixed(2),state:w.state,moving:!!w.moving,equipGap:+Math.min(1e9,...boxes.map(b=>gap(w.x,w.z,b))).toFixed(2),slotGap:slotGap===null?null:+slotGap.toFixed(2),text:ROLE_TEXT[w.role]+' · '+(w.role==='signal'?SIGNAL_TEXT[w.state]||'':w.state)};});},
    announcements:()=>announcements.map(a=>({...a})),
    pick(ray){const hits=ray.intersectObjects(list.filter(w=>w.obj.visible).map(w=>w.obj),true);for(const hit of hits){const w=list.find(w=>{let o=hit.object;while(o){if(o===w.obj)return true;o=o.parent;}return false;});if(w)return this.snapshot().find(s=>s.role===w.role&&s.key===w.key);}return null;},
    positions:()=>list.filter(w=>w.obj.visible).map(w=>[w.x,w.y,w.z]),
    workers:list,group,
    dispose(){group.traverse(o=>{o.geometry?.dispose?.();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.map?.dispose?.();m.dispose?.();}});group.removeFromParent();}
  };
}
