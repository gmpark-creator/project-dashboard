// N6 입출항 연출(설계 README 14장): 예인선 2척 + 도선 보트 + 도선 사다리. 수역은 입출항을 한 번에 하나만 쓴다.
//  - 경로는 선석 목표 자세(tx,tz,yaw)에서 거꾸로 만든다. 72번(서쪽 안벽, 선수 북쪽): 남쪽에서 x=tx-45.6 차로로 올라와 옆으로 붙인다.
//    73번(남쪽 안벽, 선수 동쪽): 남쪽 바다에서 올라와 반경 100m 호로 선수를 동쪽으로 돌리고 북쪽으로 밀어 붙인다.
//  - 출항은 예인선이 안벽에서 수역 가운데로 떼어 낸 뒤 제자리에서 돌려(72: 서쪽 x-130, 73: 남쪽 z150) 남쪽 바다로 나간다. 안벽에 붙은 채 회두하면 선체가 안벽을 친다.
//  - 선체 자세 yaw: 선수 방향 벡터 = (sin yaw, cos yaw). 72 접안 yaw π(북), 73 접안 yaw π/2(동), 남쪽으로 나갈 때 yaw 0.
// 이 모듈은 경로(buildRoute·poseAt)와 연출 관리자(createVoyageManager)를 한 곳에 둔다. 경로 검사는 tools/pier7-voyage-qa.cjs.
import * as THREE from 'three';
import {createPilotActor} from './pier7-pilot.js';
export const HULL=Object.freeze({loa:156.3,beam:27.3});
export const VOYAGE=Object.freeze({approachSpeed:1.6,tugLength:32,tugBeam:9,pilotLength:15,pilotBoardS:150,mooringS:180,gangwayS:90,unmoorS:120,tugMaxSpeed:8,pilotMaxSpeed:9});
export const PHASE_TEXT=Object.freeze({wait:'입항 대기',pilot:'도선사 승선',approach:'예인선과 입항 항로 진행',turn:'선수를 돌리는 중',sway:'예인선이 안벽에 붙이는 중',moor:'계류줄 고정',gangway:'갱웨이 설치 · 도선사 하선',
  waitOut:'출항 대기',unmoor:'계류줄 풀기 · 도선사 승선',leave:'예인선이 안벽에서 떼는 중',swing:'선수를 돌리는 중',sail:'출항 항로 · 도선사 하선'});
const key=(t,x,z,yaw,phase)=>({t,x,z,yaw,phase});
const L=(p,q,t)=>p+(q-p)*t;
// 키프레임 [{t,x,z,yaw,phase}] — phase는 그 키프레임에 닿기까지의 구간 이름
export function buildRoute(kind,berth,target){
  const {x:tx,z:tz,yaw}=target,k=[];
  if(berth===72){
    const lane=tx-45.6,far=tz+430;
    if(kind==='arrive'){let t=0;k.push(key(0,lane,far,yaw,'pilot'));t+=VOYAGE.pilotBoardS;k.push(key(t,lane,far-40,yaw,'pilot'));t+=240;k.push(key(t,lane,tz,yaw,'approach'));t+=180;k.push(key(t,tx,tz,yaw,'sway'));t+=VOYAGE.mooringS;k.push(key(t,tx,tz,yaw,'moor'));t+=VOYAGE.gangwayS;k.push(key(t,tx,tz,yaw,'gangway'));}
    else{let t=0;k.push(key(0,tx,tz,yaw,'unmoor'));t+=VOYAGE.unmoorS;k.push(key(t,tx,tz,yaw,'unmoor'));t+=300;k.push(key(t,tx-115.6,tz,yaw,'leave'));t+=240;k.push(key(t,tx-115.6,tz,0,'swing'));t+=255;k.push(key(t,tx-115.6,tz+460,0,'sail'));}
  }else{
    const lane=tz+55.6,R=100,ax=tx-25,cx=ax,cz=lane+R,sx=cx-R,sz=cz,far=sz+190;
    if(kind==='arrive'){let t=0;k.push(key(0,sx,far,Math.PI,'pilot'));t+=VOYAGE.pilotBoardS;k.push(key(t,sx,far-30,Math.PI,'pilot'));t+=90;k.push(key(t,sx,sz,Math.PI,'approach'));
      const n=12,arc=Math.PI*R/2/1.5/n;for(let i=1;i<=n;i++){const a=i/n*Math.PI/2;t+=arc;k.push(key(t,cx-R*Math.cos(a),cz-R*Math.sin(a),Math.PI-a,'turn'));}
      t+=20;k.push(key(t,tx,lane,yaw,'approach'));t+=180;k.push(key(t,tx,tz,yaw,'sway'));t+=VOYAGE.mooringS;k.push(key(t,tx,tz,yaw,'moor'));t+=VOYAGE.gangwayS;k.push(key(t,tx,tz,yaw,'gangway'));}
    else{let t=0;k.push(key(0,tx,tz,yaw,'unmoor'));t+=VOYAGE.unmoorS;k.push(key(t,tx,tz,yaw,'unmoor'));t+=340;k.push(key(t,tx,tz+135.6,yaw,'leave'));t+=150;k.push(key(t,tx,tz+135.6,0,'swing'));t+=120;k.push(key(t,tx,tz+345.6,0,'sail'));}
  }
  return k;
}
export const routeDuration=route=>route.at(-1).t;
export function poseAt(route,t){const T=routeDuration(route);if(t<=0)return {...route[0]};if(t>=T)return {...route.at(-1)};
  let i=1;while(route[i].t<t)i++;const a=route[i-1],b=route[i],u=(t-a.t)/(b.t-a.t||1);return {x:L(a.x,b.x,u),z:L(a.z,b.z,u),yaw:L(a.yaw,b.yaw,u),phase:b.phase};}
// 선체 네 모서리(장면 좌표). 선수 방향 H=(sin,cos), 우현 방향 S=(cos,-sin)
export function hullCorners(p,margin=0){const H=[Math.sin(p.yaw),Math.cos(p.yaw)],S=[Math.cos(p.yaw),-Math.sin(p.yaw)],l=HULL.loa/2+margin,w=HULL.beam/2+margin;
  return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[p.x+H[0]*a*l+S[0]*b*w,p.z+H[1]*a*l+S[1]*b*w]);}
// 접안 안벽 바깥 방향(안벽에서 물 쪽): 72 서쪽, 73 남쪽
export const outboardOf=berth=>berth===72?[-1,0]:[0,1];

export function disposeVoyageObject(object){
  if(!object)return;
  object.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.map?.dispose();m.emissiveMap?.dispose();m.dispose();}});
  object.removeFromParent();
}

function mat(color,extra={}){return new THREE.MeshStandardMaterial({color,roughness:.7,...extra});}
function box(parent,name,size,pos,material){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
export function buildTug(){const g=new THREE.Group();g.name='p7-tug';const red=mat('#b3261e'),black=mat('#1c1f22'),white=mat('#f1f1ec'),rubber=mat('#101214',{roughness:1});
  box(g,'tug-hull',[VOYAGE.tugBeam,3.2,VOYAGE.tugLength],[0,1.4,0],red);box(g,'tug-keel',[VOYAGE.tugBeam-1,1.6,VOYAGE.tugLength-2],[0,-.8,0],black);
  box(g,'tug-house',[5.4,3.2,7.5],[0,4.4,3.5],white);box(g,'tug-bridge',[4.6,1.8,4],[0,6.6,3.8],white);box(g,'tug-funnel',[2,3.4,2],[0,6.6,-3],black);
  for(const sx of[-1,1])for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.6,10),rubber);f.name='tug-fender';f.rotation.z=Math.PI/2;f.position.set(sx*(VOYAGE.tugBeam/2+.4),1.6,-12+i*8);g.add(f);}
  const bowFender=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,VOYAGE.tugBeam-1,12),rubber);bowFender.name='tug-fender';bowFender.rotation.z=Math.PI/2;bowFender.position.set(0,1.8,VOYAGE.tugLength/2+.5);g.add(bowFender);
  g.userData.tow=new THREE.Vector3(0,3.2,VOYAGE.tugLength/2-2);return g;}
export function buildPilotBoat(){const g=new THREE.Group();g.name='p7-pilot-boat';const orange=mat('#e8710a'),white=mat('#f4f4f0'),dark=mat('#222a30');
  box(g,'pilot-hull',[4.6,1.8,VOYAGE.pilotLength],[0,.6,0],orange);box(g,'pilot-cabin',[3.4,1.9,5],[0,2.4,1],white);box(g,'pilot-roof',[3.6,.25,5.4],[0,3.5,1],dark);
  const c=document.createElement('canvas');c.width=128;c.height=32;const ctx=c.getContext('2d');ctx.fillStyle='#e8710a';ctx.fillRect(0,0,128,32);ctx.fillStyle='#fff';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('PILOT',64,25);
  const tex=new THREE.CanvasTexture(c);for(const sx of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({map:tex}));p.name='pilot-sign';p.position.set(sx*2.32,.9,-1.5);p.rotation.y=sx*Math.PI/2;g.add(p);}return g;}
export function buildLadder(){const g=new THREE.Group();g.name='p7-pilot-ladder';const rope=mat('#bda77a'),step=mat('#6b4f2a');for(const sx of[-.35,.35])box(g,'ladder-rope',[.06,8,.06],[sx,0,0],rope);for(let i=0;i<9;i++)box(g,'ladder-step',[.8,.05,.18],[0,-3.8+i*.95,0],step);return g;}

// ── 연출 관리자: 수역 잠금(한 번에 한 척), 선체·예인선·도선 보트 움직임 ──
export function createVoyageManager({root,onChange=()=>{}}){
  const group=new THREE.Group();group.name='p7-voyage-craft';root.add(group);
  const queue=[];let current=null;const pilotActor=createPilotActor(group);
  const tugs=[buildTug(),buildTug()],pilot=buildPilotBoat();for(const t of tugs)t.visible=false;pilot.visible=false;group.add(...tugs,pilot);
  const tows=tugs.map(()=>{const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:'#2b2b2b'}));l.name='tow-line';l.frustumCulled=false;l.visible=false;group.add(l);return l;});
  const tmp=new THREE.Vector3();
  function begin(v){current=v;v.state='run';v.t=0;v.entry.holder.visible=true;if(v.kind==='arrive')v.entry.holder.visible=true;
    const p=poseAt(v.route,0);place(v,p);for(const t of tugs)t.visible=true;pilot.visible=true;v.tugPos=null;v.pilotPos=null;
    v.ladder=buildLadder();v.entry.model.add(v.ladder);v.ladder.visible=false;onChange(v);}
  function place(v,p){v.entry.holder.position.set(p.x,0,p.z);v.entry.holder.rotation.y=p.yaw;}
  function finish(v){pilotActor.hide();current=null;v.state='done';for(const t of tugs)t.visible=false;pilot.visible=false;for(const l of tows)l.visible=false;disposeVoyageObject(v.ladder);v.ladder=null;v.onDone?.();onChange(v);if(queue.length&&!current)begin(queue.shift());}
  const smooth=(cur,want,dt,max)=>{const dx=want[0]-cur[0],dz=want[1]-cur[1],d=Math.hypot(dx,dz),step=Math.min(d,max*dt);return d<1e-6?cur:[cur[0]+dx/d*step,cur[1]+dz/d*step];};
  function craft(v,p,dt){
    // 배 크기: 공통 모델(HULL) 또는 VesselCore 보기에서 넘긴 entry.hull { loa, beam, deckY, draft }
    const hb=v.entry.hull||HULL,H=[Math.sin(p.yaw),Math.cos(p.yaw)],O=outboardOf(v.berth),half=hb.loa/2,side=hb.beam/2+VOYAGE.tugBeam/2+1.5,push=['sway','leave','swing','turn'].includes(p.phase);
    const want=[[p.x+H[0]*(half+24),p.z+H[1]*(half+24)],[p.x-H[0]*(half+16),p.z-H[1]*(half+16)]];
    if(push){want[0]=[p.x+O[0]*side+H[0]*45,p.z+O[1]*side+H[1]*45];want[1]=[p.x+O[0]*side-H[0]*45,p.z+O[1]*side-H[1]*45];}
    if(!v.tugPos)v.tugPos=want.map((w,i)=>[w[0]+(v.kind==='arrive'?-H[0]*260:O[0]*220),w[1]+(v.kind==='arrive'?-H[1]*260:O[1]*220)]);
    for(let i=0;i<2;i++){v.tugPos[i]=smooth(v.tugPos[i],want[i],dt,VOYAGE.tugMaxSpeed);const tug=tugs[i],q=v.tugPos[i];tug.position.set(q[0],0,q[1]);
      const face=push?Math.atan2(-O[0],-O[1]):Math.atan2(p.x-q[0],p.z-q[1]);tug.rotation.y=face;tug.updateMatrixWorld(true);
      // 예인줄: 예인선 선수에서 본선 선수·선미 계류구 쪽으로
      tmp.copy(tugs[i].userData.tow).applyMatrix4(tug.matrixWorld);const hawse=i===0?[p.x+H[0]*(half-8),p.z+H[1]*(half-8)]:[p.x-H[0]*(half-8),p.z-H[1]*(half-8)];
      const pos=tows[i].geometry.attributes.position;pos.setXYZ(0,tmp.x,3.2,tmp.z);pos.setXYZ(1,hawse[0],9,hawse[1]);pos.needsUpdate=true;tows[i].visible=(!push||p.phase==='turn')&&Math.hypot(tmp.x-hawse[0],tmp.z-hawse[1])<85;}
    // 도선 보트: 승선 구간(arrive: 처음 pilotBoardS초, depart: 계류 풀기~회두까지)에 본선 현측을 따라가고, 끝나면 멀어진다
    const boarding=v.kind==='arrive'?v.t<VOYAGE.pilotBoardS:v.t>=0,leaving=v.kind==='arrive'?v.t>=VOYAGE.pilotBoardS:true;
    let wantP;if(boarding){wantP=[p.x+O[0]*(hb.beam/2+2.5)-H[0]*30,p.z+O[1]*(hb.beam/2+2.5)-H[1]*30];}else{wantP=[p.x+O[0]*320,p.z+O[1]*320];}
    if(!v.pilotPos)v.pilotPos=v.kind==='arrive'?[wantP[0]+O[0]*160,wantP[1]+O[1]*160]:[p.x+O[0]*300,p.z+O[1]*300];
    v.pilotPos=smooth(v.pilotPos,wantP,dt,VOYAGE.pilotMaxSpeed);pilot.position.set(v.pilotPos[0],0,v.pilotPos[1]);pilot.rotation.y=boarding?Math.atan2(H[0],H[1]):Math.atan2(O[0],O[1]); // 승선 중엔 본선과 같은 방향, 떠날 땐 바깥으로
    pilot.visible=boarding||Math.hypot(v.pilotPos[0]-p.x,v.pilotPos[1]-p.z)<300;
    // 도선 사다리: 승선하는 동안만 현측에 내린다
    if(v.ladder){v.ladder.visible=boarding&&Math.hypot(v.pilotPos[0]-p.x,v.pilotPos[1]-p.z)<hb.beam+30;const Sx=[Math.cos(p.yaw),-Math.sin(p.yaw)],sgn=Math.sign(Sx[0]*O[0]+Sx[1]*O[1])||1;v.ladder.scale.y=.3;v.ladder.rotation.y=Math.PI/2;v.ladder.position.set(sgn*(hb.beam/2+.1),v.entry.hull?hb.deckY-1.2:12.6,-30);}
    pilotActor.update(v,p,v.pilotPos);const state=pilotActor.snapshot()?.state;if(v.ladder)v.ladder.visible=['boarding','ladder'].includes(state)||(v.kind==='depart'&&v.t>v.duration-30);
  }
  return {
    // entry: ais-view 항목({holder,model,sc}), kind 'arrive'|'depart', berth 72|73, target {x,z,yaw}
    start(entry,kind,berth,target){const route=buildRoute(kind,berth,target),v={entry,kind,berth,target,route,state:'wait',t:0,duration:routeDuration(route),label:()=>v.state==='wait'?PHASE_TEXT[kind==='arrive'?'wait':'waitOut']:PHASE_TEXT[v.phase]||''};
      v.phase=route[0].phase;if(kind==='arrive'){entry.holder.visible=false;place(v,route[0]);}
      if(!current&&!queue.length)begin(v);else queue.push(v);onChange(v);return v;},
    update(dt){const v=current;if(!v)return;v.t=Math.min(v.duration,v.t+dt);const p=poseAt(v.route,v.t);v.phase=p.phase;place(v,p);craft(v,p,Math.max(dt,1/60));if(v.t>=v.duration)finish(v);},
    pilotState:()=>pilotActor.snapshot(),
    busy:()=>!!current||queue.length>0,current:()=>current,queued:()=>queue.length,
    cancel(entry){const i=queue.findIndex(v=>v.entry===entry);if(i>=0){queue[i].onDone=null;queue.splice(i,1);}if(current?.entry===entry){current.onDone=null;finish(current);}}, // 취소는 끝났을 때의 후속 동작(onDone)을 부르지 않는다
    dispose(){disposeVoyageObject(current?.ladder);current=null;queue.length=0;disposeVoyageObject(group);}
  };
}
