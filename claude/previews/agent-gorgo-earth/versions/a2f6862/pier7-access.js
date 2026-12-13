// I4: real support meshes, gangway/ship frames, quay bollard reservations.
import * as THREE from 'three';
import {SHIP_SPACE as S} from './data/pier7-ship-space.js';
const radius=S.avatar.capsuleRadius,step=S.avatar.maxStep,EPS=1e-4;
const point=(x,y,z)=>new THREE.Vector3(x,y,z);
const inXZ=(b,x,z)=>x>=b.min.x-EPS&&x<=b.max.x+EPS&&z>=b.min.z-EPS&&z<=b.max.z+EPS;
const widthAt=z=>{const stations=S.hullHalfWidthStations;for(let i=1;i<stations.length;i++){const [a,x]=stations[i-1],[b,y]=stations[i];if(z>=a&&z<=b)return x+(y-x)*(z-a)/(b-a);}return 0;};
function bar(group,name,a,b,w,h,material){const f=b.clone().sub(a).normalize(),right=Math.hypot(f.x,f.z)<1e-6?point(1,0,0):point(f.z,0,-f.x).normalize(),up=f.clone().cross(right);
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,a.distanceTo(b)),material);mesh.name=name;mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,f));mesh.position.copy(a).lerp(b,.5);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
function dispose(group){group.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();});group.removeFromParent();}
export function createPierAccess({root,getShips,bollards,groundCanStand,groundY=3,pin,unpin,notice=()=>{}}){
  const records=new Map(),reservations=new Map(),ray=new THREE.Raycaster();let binding=null,pending=null,disposed=false;
  function build(entry){
    const model=entry.model,holder=entry.holder,group=new THREE.Group();group.name='p7-access:'+entry.sc.mmsi;root.add(group);
    const r={entry,group,ready:false,reason:'선박 연결점 확인 중',walk:[],colliders:[],ropes:[],shore:null,landing:null};
    if(![72,73].includes(entry.sc.berth)||!model.userData.anchors){r.reason='갱웨이를 설치할 수 있는 선석이 아닙니다.';group.removeFromParent();return r;}
    model.position.y=-model.userData.dims.draft;root.updateMatrixWorld(true);
    const west=entry.sc.berth===72,inward=west?point(1,0,0):point(0,0,-1),starboard=point(1,0,0).transformDirection(model.matrixWorld),sign=starboard.dot(inward)>0?1:-1,side=sign===1?'starboard':'port';
    const anchor=model.userData.anchors.gangway[side].getWorldPosition(new THREE.Vector3());r.sideSign=sign;
    const rampEnd=model.localToWorld(point(sign*(widthAt(0)-.2),S.dimensions.depth+.06,0));
    const shell=west?point(0,groundY,anchor.z):point(anchor.x,groundY,0);
    for(const inset of[1.8,1.25]){
      const shore=shell.clone().addScaledVector(inward,inset),distance=shore.clone().sub(rampEnd);const slope=Math.atan2(Math.abs(distance.y),Math.hypot(distance.x,distance.z))*180/Math.PI;
      if(slope<=28&&groundCanStand(shore.x,shore.z)){r.shore=shore;r.landing=anchor.clone();r.rampEnd=rampEnd.clone();r.slope=slope;r.inset=inset;break;}
    }
    if(!r.shore){r.reason='육상 발판의 장애물 또는 갱웨이 경사 확인이 필요합니다.';group.removeFromParent();return r;}
    const steel=new THREE.MeshStandardMaterial({color:'#b3c0bd',roughness:.65}),yellow=new THREE.MeshStandardMaterial({color:'#d7b34d',roughness:.7});
    const floor=bar(group,'gangway-floor',r.shore,r.rampEnd,1.4,.12,steel),up=point(0,1,0).applyQuaternion(floor.quaternion);floor.position.addScaledVector(up,-.06);
    const link=bar(group,'gangway-ship-link',r.rampEnd,r.landing,1.4,.12,steel);link.position.y-=.06;r.walk.push(floor,link);
    const normal=r.rampEnd.clone().sub(r.shore);normal.y=0;normal.normalize();const lateral=point(normal.z,0,-normal.x);
    for(const [name,p]of[['shore',r.shore],['ship',r.landing]]){const pad=bar(group,'gangway-'+name+'-pad',p.clone().addScaledVector(normal,-.2),p.clone().addScaledVector(normal,.2),1.4,.1,steel);pad.position.y-=.05;r.walk.push(pad);}
    for(const side of[-1,1]){const a=r.shore.clone().addScaledVector(lateral,side*.7),b=r.rampEnd.clone().addScaledVector(lateral,side*.7);
      bar(group,'gangway-handrail',a.clone().add(point(0,1.1,0)),b.clone().add(point(0,1.1,0)),.055,.055,yellow);
      bar(group,'gangway-midrail',a.clone().add(point(0,.55,0)),b.clone().add(point(0,.55,0)),.04,.04,steel);
      for(let i=0;i<=4;i++){const p=a.clone().lerp(b,i/4);bar(group,'gangway-post',p,p.clone().add(point(0,1.1,0)),.045,.045,steel);}
    }
    // Head, stern and spring lines run through the named fittings, not through cargo.
    const world=p=>model.localToWorld(new THREE.Vector3(...p)),anchors=model.userData.anchors;
    const localAnchor=kind=>anchors[kind][side].position.toArray();
    const edge=(z,y)=>[sign*(widthAt(z)-.2),y,z],outside=(z,y)=>[sign*(widthAt(z)+.6),y,z];
    const ropeMaterial=new THREE.MeshStandardMaterial({color:'#bda77a',roughness:1});
    for(const role of['fore','aft','foreSpring','aftSpring']){
      const fore=role.startsWith('fore'),spring=role.endsWith('Spring'),winch=localAnchor(fore?'foreWinch':'aftWinch'),deckFairlead=localAnchor(fore?'foreFairlead':'aftFairlead');
      const fairlead=spring?anchors.springFairlead[(fore?'fore':'aft')+(sign===1?'Starboard':'Port')].position.toArray():deckFairlead;
      const origin=[winch[0],winch[1]+(fore?1.37:.52),winch[2]-.38],nodes=[origin,deckFairlead];
      if(spring){nodes.push(edge(deckFairlead[2],deckFairlead[1]),outside(deckFairlead[2],deckFairlead[1]));const zs=fore?[61,54,48,42,40]:[-70,-66,-60,-54,-48,-44,-40];
        for(const z of zs){const y=fore?14.5:14.5+(17-14.5)*(-z-40)/(73-40);nodes.push(outside(z,y));}
        nodes.push(edge(fairlead[2],fairlead[1]),fairlead,edge(fairlead[2],fairlead[1]));
      }else nodes.push(edge(fairlead[2],fairlead[1]));
      const exitWorld=world(edge(fairlead[2],fairlead[1])),along=west?-exitWorld.z:exitWorld.x,centre=west?-holder.position.z:holder.position.x;
      const direction=Math.sign(along-centre)||1,target=along+(spring?-direction*20:direction*16);
      const candidates=bollards.filter(b=>b.edge===(west?'west':'south')&&b.along>=5&&b.along<=195&&!reservations.has(b.id)&&Math.abs(b.along-centre)>12).sort((a,b)=>Math.abs(a.along-target)-Math.abs(b.along-target));
      const bollard=candidates[0];if(!bollard){r.reason='계류 볼라드 예약을 확보하지 못했습니다.';break;}
      reservations.set(bollard.id,holder.uuid);const points=nodes.map(world),shore=new THREE.Vector3(...bollard.position);points.push(shore);
      const lineGroup=new THREE.Group();lineGroup.name='mooring:'+role;group.add(lineGroup);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];if(a.distanceTo(b)<.01)continue;let curve;
        if(i===points.length-1){const mid=a.clone().lerp(b,.5);mid.y-=Math.min(.35,a.distanceTo(b)*.025);curve=new THREE.QuadraticBezierCurve3(a,mid,b);}else curve=new THREE.LineCurve3(a,b);
        const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,i===points.length-1?16:1,.045,6,false),ropeMaterial);tube.castShadow=true;lineGroup.add(tube);
      }
      r.ropes.push({role,winchId:fore?'foreWinch':'aftWinch',leadFairleadId:fore?'foreFairlead':'aftFairlead',fairleadId:spring?(fore?'foreSpringFairlead':'aftSpringFairlead'):(fore?'foreFairlead':'aftFairlead'),bollardId:bollard.id,points:points.map(p=>p.toArray())});
    }
    if(r.ropes.length!==4){for(const [id,owner]of reservations)if(owner===holder.uuid)reservations.delete(id);dispose(group);r.reason=r.reason||'계류줄 연결을 완성하지 못했습니다.';return r;}
    const walkMeshes=[...model.userData.walkSurfaces,...r.walk],walkSet=new Set(walkMeshes);
    root.updateMatrixWorld(true);
    r.surfaces=walkMeshes.map((mesh,i)=>({mesh,box:new THREE.Box3().setFromObject(mesh),id:mesh.userData.surfaceId||entry.sc.mmsi+':gangway:'+i,gangway:r.walk.includes(mesh)}));
    const collect=o=>{if(!o.isMesh||walkSet.has(o)||o.name==='hull-underwater'||o.name==='hull-freeboard'||o.geometry.type==='PlaneGeometry'||o.geometry.type==='CircleGeometry')return;
      o.geometry.computeBoundingBox();
      if(o.isInstancedMesh){const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);r.colliders.push({box:o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(o.matrixWorld,m)),name:o.name,mesh:o,index:i});}}
      else r.colliders.push({box:new THREE.Box3().setFromObject(o),name:o.name,mesh:o});
    };
    model.traverse(collect);group.traverse(o=>{if(!o.parent?.name.startsWith('mooring:')&&o.geometry?.type!=='TubeGeometry')collect(o);});
    r.bounds=new THREE.Box3().setFromObject(model).union(new THREE.Box3().setFromObject(group));
    r.ready=true;r.reason='갱웨이 연결 · 부두↔본선 보행 가능';return r;
  }
  function sync(){
    const active=new Set();for(const entry of getShips()){
      if(entry.kind==='marker')continue;active.add(entry.holder.uuid);
      if(!records.has(entry.holder.uuid))records.set(entry.holder.uuid,build(entry));
      entry.access=records.get(entry.holder.uuid);
    }
    for(const [key,r]of records)if(!active.has(key)&&binding?.record!==r){dispose(r.group);records.delete(key);for(const [id,owner]of reservations)if(owner===key)reservations.delete(id);}
  }
  function hits(surface,x,z,max,min){if(!inXZ(surface.box,x,z)||surface.box.max.y<min||surface.box.min.y>max)return [];
    ray.set(point(x,max+.002,z),point(0,-1,0));ray.far=max-min+.01;
    return ray.intersectObject(surface.mesh,false).filter(h=>h.face.normal.clone().transformDirection(surface.mesh.matrixWorld).y>.88&&h.point.y>=min-EPS);
  }
  function supported(r,x,z,y){const all=[];for(const s of r.surfaces)for(const h of hits(s,x,z,y+step+.015,y-.5))all.push({surface:s,y:h.point.y});
    all.sort((a,b)=>b.y-a.y);return all[0]||null;}
  function bodyClear(r,x,z,y){
    const colliders=[...r.colliders];
    for(const mesh of r.entry.model.userData.handledCargoMeshes||[])if(mesh.visible){mesh.updateWorldMatrix(true,true);colliders.push({mesh,box:new THREE.Box3().setFromObject(mesh),name:mesh.name});}
    for(const item of colliders){let visible=true;for(let o=item.mesh;o;o=o.parent)if(!o.visible){visible=false;break;}if(!visible)continue;
      if(item.mesh?.isInstancedMesh&&item.mesh.userData.cargoIds){const m=new THREE.Matrix4();item.mesh.getMatrixAt(item.index,m);if(m.determinant()===0)continue;}
      const b=item.box;if(b.max.y<=y+step+.005||b.min.y>=y+S.avatar.bodyHeight-.01)continue;const dx=Math.max(b.min.x-x,0,x-b.max.x),dz=Math.max(b.min.z-z,0,z-b.max.z);if(dx*dx+dz*dz<radius*radius-EPS){r.lastCollision=item.name;r.lastCollisionBounds=[b.min.toArray(),b.max.toArray()];return false;}}
    for(let i=0;i<9;i++){const x0=x+(i?Math.cos(i*Math.PI/4)*radius:0),z0=z+(i?Math.sin(i*Math.PI/4)*radius:0);
      for(const s of r.surfaces){if(s.box.min.y>=y+S.avatar.bodyHeight||s.box.max.y<=y+step+.005)continue;
        if(hits(s,x0,z0,s.box.max.y+.01,s.box.min.y-.01).some(h=>h.point.y>y+step+.005&&h.point.y<y+S.avatar.bodyHeight+.12)){r.lastCollision='walk-surface:'+s.id;return false;}}
    }return true;
  }
  function pinRecord(r){if(pending||binding||disposed)return;pending=r;
    Promise.resolve(pin(r.entry)).then(()=>{if(disposed){unpin(r.entry).catch(()=>{});return;}r.pinned=true;r.pinAt=performance.now();notice('갱웨이 승선 준비 완료');}).catch(e=>notice(e.message)).finally(()=>{pending=null;});
  }
  function sample(x,z,y){
    for(const r of records.values()){
      if(!r.ready)continue;
      const own=binding?.record===r,allowed=!r.entry.session||r.entry.session.canBoard||own;
      if(!allowed)continue;const support=supported(r,x,z,y);if(!support||!bodyClear(r,x,z,support.y))continue;
      let complete=true;for(let i=0;i<8;i++){const xr=x+Math.cos(i*Math.PI/4)*radius,zr=z+Math.sin(i*Math.PI/4)*radius;
        if(!supported(r,xr,zr,support.y)&&!(Math.abs(support.y-groundY)<step&&groundCanStand(xr,zr))){complete=false;break;}}
      if(!complete)continue;if(!r.pinned){pinRecord(r);continue;}
      return {y:support.y,frameId:(support.surface.gangway?'gangway:':'ship:')+r.entry.sc.mmsi+':'+(r.entry.session?.visitId||'photo'),surfaceId:support.surface.id,record:r};
    }
    return null;
  }
  function groundSafe(x,z,y){if(Math.abs(y-groundY)>step+.02||!groundCanStand(x,z))return false;
    for(const r of records.values()){if(!r.ready)continue;const b=r.bounds;if(x<b.min.x-radius||x>b.max.x+radius||z<b.min.z-radius||z>b.max.z+radius)continue;if(!bodyClear(r,x,z,groundY))return false;}return true;}
  function commit(result,world,heading){
    const old=binding?.record;
    if(!result){binding=null;if(old){old.pinned=false;Promise.resolve(unpin(old.entry)).catch(e=>notice(e.message));}return;}
    binding={record:result.record,frameId:result.frameId,local:result.record.entry.model.worldToLocal(world.clone()),heading:heading-result.record.entry.holder.rotation.y};
  }
  function followFrame(world){if(binding){binding.record.entry.model.localToWorld(world.copy(binding.local));return binding.heading+binding.record.entry.holder.rotation.y;}return null;}
  function framePose(){return binding?{frameId:binding.frameId,footPosition:binding.local.toArray(),heading:binding.heading}:null;}
  function portal(world){if(!binding)return null;const r=binding.record,p=r.entry.model.userData.anchors.bridgePortal.getWorldPosition(new THREE.Vector3());return world.distanceTo(p)<1.3?r.entry:null;}
  function reset(){const old=binding?.record;binding=null;if(old){old.pinned=false;Promise.resolve(unpin(old.entry)).catch(()=>{});}}
  function idle(){for(const r of records.values())if(r.pinned&&binding?.record!==r&&performance.now()-r.pinAt>1500){r.pinned=false;Promise.resolve(unpin(r.entry)).catch(()=>{});}}
  return {sync,sample,groundSafe,commit,followFrame,framePose,portal,reset,idle,setHeading:heading=>{if(binding)binding.heading=heading-binding.record.entry.holder.rotation.y;},owned:entry=>binding?.record.entry===entry,
    occluders:()=>[...records.values()].filter(r=>r.ready).flatMap(r=>[r.entry.model,r.group]),
    approach:entry=>{const r=records.get(entry.holder.uuid);return r?.ready?{x:r.shore.x,z:r.shore.z}:null;},
    diagnostics:()=>[...records.values()].map(r=>({mmsi:r.entry.sc.mmsi,ready:r.ready,reason:r.reason,sideSign:r.sideSign,slope:r.slope,inset:r.inset,shore:r.shore?.toArray(),rampEnd:r.rampEnd?.toArray(),ship:r.landing?.toArray(),ropes:r.ropes,portal:r.entry.model.userData.anchors?.bridgePortal?.getWorldPosition(new THREE.Vector3()).toArray()||null,lastCollision:r.lastCollision||null,lastCollisionBounds:r.lastCollisionBounds||null})),
    dispose({release=true}={}){disposed=true;const held=binding?.record;binding=null;if(held){held.pinned=false;if(release)Promise.resolve(unpin(held.entry)).catch(()=>{});}
      for(const r of records.values()){dispose(r.group);if(release&&r.pinned)Promise.resolve(unpin(r.entry)).catch(()=>{});r.pinned=false;}records.clear();}};
}
