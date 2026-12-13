// I5 bounded equipment demonstration. I7 will own full-batch scheduling/checkpoints.
import * as THREE from 'three';
import {createHarbourCrane,CRANE_LIMITS} from './pier7-crane.js';
import {QUAY_H} from './pier7-layout.js';
import {handlingObstacles} from './pier7-handling-collision.js';
const V=a=>new THREE.Vector3(...a),zero=new THREE.Matrix4().makeScale(0,0,0);
const overlap=(a,b,margin=0)=>a.x0<b.x1+margin&&a.x1>b.x0-margin&&a.z0<b.z1+margin&&a.z1>b.z0-margin;
const rect=(p,size,yaw)=>{const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),hx=(size[0]*c+size[2]*s)/2,hz=(size[2]*c+size[0]*s)/2;return {x0:p.x-hx,x1:p.x+hx,z0:p.z-hz,z1:p.z+hz};};
const disposeGeometry=o=>o.traverse(m=>{m.geometry?.dispose();for(const x of Array.isArray(m.material)?m.material:m.material?[m.material]:[])x.dispose();});
export function createPierHandling({root,getShips,getSource,obstacles,getAvatar=()=>null,onStatus=()=>{}}){
  const layer=new THREE.Group();layer.name='p7-handling';root.add(layer);
  const records=new Map(),rigs=[],pads=[],cargo=new Map(),jobs=[],history=[];
  const photoCranes=root.children.filter(o=>o.name==='p7-harbour-crane');
  const oldBoxes=photoCranes.map(o=>obstacles.find(b=>Math.abs((b.x0+b.x1)/2-o.position.x)<.01&&Math.abs((b.z0+b.z1)/2-o.position.z)<.01));
  let active=null,accumulator=0,enabled=false,disposed=false,tick=0,lastStatus='',paused=false,transport=null;
  function message(s){if(s!==lastStatus){lastStatus=s;onStatus(s);}}
  function setEnabled(value){if(enabled===value)return;enabled=value;layer.visible=value;photoCranes.forEach(o=>o.visible=!value);
    for(const b of oldBoxes)if(b){if(value){const i=obstacles.indexOf(b);if(i>=0)obstacles.splice(i,1);}else if(!obstacles.includes(b))obstacles.push(b);}
    for(const b of [...pads,...rigs.map(r=>r.block)]){const i=obstacles.indexOf(b);if(value&&i<0)obstacles.push(b);else if(!value&&i>=0)obstacles.splice(i,1);}
    transport?.setEnabled(value);
  }
  function visual(entry,item,newId){
    const model=entry.model,isBulk=!!item.min,centre=isBulk?item.min.map((v,i)=>(v+item.max[i])/2):item.centre,size=isBulk?item.min.map((v,i)=>item.max[i]-v):item.size;
    let source=null,index=-1,mesh;
    model.traverse(o=>{if(o.isInstancedMesh){const i=o.userData.cargoIds?.indexOf(item.id)??-1;if(i>=0){source=o;index=i;}}else if(o.userData.cargoId===item.id)source=o;});
    if(!source)throw Error('Manifest cargo has no rendered mesh: '+item.id);
    if(index>=0){const materials=source.material.map(m=>m.clone()),color=new THREE.Color();source.getColorAt(index,color);for(const m of materials)m.color.copy(color);
      mesh=new THREE.Mesh(source.geometry.clone(),materials);mesh.scale.set(...size.map((x,k)=>x-(k===2?.12:.04)));
    }else{mesh=new THREE.Group();const copy=source.clone(true);copy.userData.cargoId=newId;copy.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone();}});copy.position.sub(V(centre));mesh.add(copy);}
    const object=new THREE.Group();object.name='handled-cargo:'+newId;object.userData.handledCargoId=newId;object.add(mesh);layer.add(object);object.position.copy(model.localToWorld(V(centre)));object.quaternion.copy(model.getWorldQuaternion(new THREE.Quaternion()));
    mesh.castShadow=mesh.receiveShadow=true;const originalMatrix=new THREE.Matrix4();if(index>=0)source.getMatrixAt(index,originalMatrix);
    const rec={id:newId,item,size,centre,isBulk,object,source,index,originalMatrix,owner:newId===item.id?'ship:'+entry.sc.mmsi:'quay:outbound',revision:0,detached:false};
    if(newId===item.id)object.visible=false;
    else if(!isBulk){for(const m of mesh.material)m.color.offsetHSL(0,0,.06);}
    cargo.set(newId,rec);return rec;
  }
  function takeOriginal(c,entry){if(c.detached)return;if(c.index>=0){c.source.setMatrixAt(c.index,zero);c.source.instanceMatrix.needsUpdate=true;}else c.source.visible=false;c.detached=true;c.object.visible=true;entry.model.userData.cargoRevision=(entry.model.userData.cargoRevision||0)+1;}
  function owner(c,expected,next){if(c.owner!==expected)throw Error('Cargo ownership changed before handoff');c.owner=next;c.revision++;}
  function shipPoint(entry,item){return entry.model.localToWorld(V(item.min?item.min.map((x,i)=>(x+item.max[i])/2):item.centre));}
  function plan(entry,item,used){
    const west=entry.sc.berth===72,p=shipPoint(entry,item),mid=west?-entry.holder.position.z:entry.holder.position.x;
    const yaw=entry.model.getWorldQuaternion(new THREE.Quaternion()),angle=new THREE.Euler().setFromQuaternion(yaw,'YXZ').y;
    const size=item.min?item.min.map((x,i)=>item.max[i]-x):item.size;
    const desired=west?-p.z:p.x;
    for(const offset of[0,-16,16,-32,32,-48,48]){
      const along=THREE.MathUtils.clamp(desired+offset,45,155);if(Math.abs(along-mid)<20)continue;
      const base=V(west?[10,QUAY_H,-along]:[along,QUAY_H,-10]),baseBox=rect(base,[14,1,12],0);
      if(used.some(b=>overlap(baseBox,b,2)))continue;
      const fixed=obstacles.filter(b=>!oldBoxes.includes(b));if(fixed.some(b=>overlap(baseBox,b,1)))continue;
      for(const gap of[17,-17,24,-24]){
        const receive=V(west?[22,QUAY_H+.065+size[1]/2,-along]:[along,QUAY_H+.065+size[1]/2,-24]);
        const outbound=receive.clone();if(west)outbound.z-=gap;else outbound.x+=gap;
        const ra=rect(receive,size,angle),rb=rect(outbound,size,angle);
        if(Math.abs((west?-outbound.z:outbound.x)-mid)<12+Math.max(size[2],size[0])/2)continue;
        if([ra,rb].some(b=>fixed.some(o=>overlap(b,o,1))||used.some(o=>overlap(b,o,1))||overlap(b,baseBox,1)))continue;
        if([p,receive,outbound].some(q=>Math.hypot(q.x-base.x,q.z-base.z)>46))continue;
        return {base,baseBox,receive,outbound,p,size,angle,ra,rb};
      }
    }return null;
  }
  function prepare(entry){
    const manifest=entry.model.userData.manifest;if(!manifest)return;
    const used=[...rigs.map(r=>r.block),...pads];
    const dependents=new Set(manifest.cargo.map(c=>c.supportedBy).filter(Boolean));
    const candidates=manifest.cargo.filter(c=>!dependents.has(c.id)).sort((a,b)=>Math.abs(b.centre[0])-Math.abs(a.centre[0]));
    const selections=[];for(const type of['bulk','container']){
      const items=type==='container'?candidates:manifest.bulk;
      let chosen=null;for(const item of items){const p=plan(entry,item,used);if(p){chosen={item,plan:p};break;}}
      if(chosen){selections.push(chosen);used.push(chosen.plan.baseBox,chosen.plan.ra,chosen.plan.rb);}
    }
    if(!selections.length){records.set(entry.holder.uuid,{entry,reason:'가용 작업 공간 대기',jobs:[]});return;}
    const record={entry,reason:'단일 하역 시연',jobs:[],cargo:[],rigs:[],pads:[],marks:[]};records.set(entry.holder.uuid,record);
    for(const {item,plan:p}of selections){
      const id='HC'+entry.sc.berth+'-'+(item.min?'B':'A'),crane=createHarbourCrane(layer,{id,x:p.base.x,z:p.base.z,groundY:QUAY_H});
      crane.block=p.baseBox;rigs.push(crane);record.rigs.push(crane);if(enabled)obstacles.push(crane.block);
      const outgoing=visual(entry,item,item.id),incoming=visual(entry,item,entry.session.visitId+':I5-outbound:'+item.id);
      incoming.object.position.copy(p.outbound);incoming.object.rotation.set(0,p.angle,0);
      record.cargo.push(outgoing,incoming);
      const padMaterial=new THREE.MeshStandardMaterial({color:'#d8ac42',roughness:.9});
      for(const [point,b]of[[p.receive,p.ra],[p.outbound,p.rb]]){
        const m=new THREE.Mesh(new THREE.BoxGeometry(p.size[0]+1,.06,p.size[2]+1),padMaterial);m.name='handling-pad';m.position.set(point.x,QUAY_H+.035,point.z);m.rotation.y=p.angle;layer.add(m);record.marks.push(m);record.pads.push(b);pads.push(b);b.handlingPad=!!transport;b.cargoId=point===p.outbound?incoming.id:null;if(enabled)obstacles.push(b);
      }
      const attachment=item.min?'sling':'spreader',dropGap=attachment==='sling'?2.3:2;
      const pickup=p.p.clone(),drop=p.receive.clone(),loadFrom=p.outbound.clone(),loadTo=p.p.clone();
      const make=(direction,c,source,dest)=>{
        const job={id:entry.session.visitId+':'+direction+':'+item.id,visitId:entry.session.visitId,entry,crane,cargo:c,direction,source,dest,angle:p.angle,attachment,dropGap,phase:'QUEUED',time:0,transferSeq:0,complete:false,cruiseY:0};jobs.push(job);record.jobs.push(job);return job;
      };
      if(transport)drop.y=QUAY_H+1.55+outgoing.size[1]/2;
      const unload=make('unload',outgoing,pickup,drop),load=make('load',incoming,loadFrom,loadTo);
      if(transport){const pair=transport.register({entry,outgoing,incoming,point:p.receive,west:entry.sc.berth===72,padBoxes:[p.ra,p.rb],handoff:(c,expected,next)=>owner(c,expected,next),allowed});unload.transport=pair;load.transport=pair;}
      entry.model.userData.handledCargoMeshes??=[];entry.model.userData.handledCargoMeshes.push(outgoing.object,incoming.object);
    }
  }
  function allowed(e){return e.session?.operationsAllowed===true&&e.access?.ready&&e.session.berthState==='mooredInferred'&&e.session.observationState==='current';}
  function sync(){if(disposed)return;const current=getSource()==='current';const entries=getShips().filter(e=>e.kind!=='marker'&&e.holder.parent);
    setEnabled(current&&([...records.values()].some(r=>r.jobs.length)||entries.some(allowed)));
    if(!current){message('사진 재현 · 하역 일시정지');return;}
    for(const r of records.values())if(r.entry.operationHold&&active?.entry!==r.entry&&!allowed(r.entry))r.entry.operationHold=false;
    for(const [key,r]of records)if(!r.entry.holder.parent&&!r.entry.operationHold&&!r.entry.transportHold){
      transport?.retire(r.entry);
      for(const j of r.jobs){const i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);}
      for(const c of r.cargo||[]){disposeGeometry(c.object);c.object.removeFromParent();cargo.delete(c.id);}
      for(const unit of r.rigs||[]){unit.dispose();const i=rigs.indexOf(unit);if(i>=0)rigs.splice(i,1);const n=obstacles.indexOf(unit.block);if(n>=0)obstacles.splice(n,1);}
      for(const b of r.pads||[]){const i=pads.indexOf(b);if(i>=0)pads.splice(i,1);const n=obstacles.indexOf(b);if(n>=0)obstacles.splice(n,1);}
      for(const m of r.marks||[]){m.geometry.dispose();m.material.dispose();m.removeFromParent();}records.delete(key);
    }
    for(const entry of entries)if(allowed(entry)&&!records.get(entry.holder.uuid)?.jobs.length)prepare(entry);
    setEnabled(current&&[...records.values()].some(r=>r.jobs.length));
  }
  function holdPoint(job,centre){return centre.clone().add(new THREE.Vector3(0,job.cargo.size[1]/2+job.dropGap,0));}
  function routePoint(job,phase,t){const a=holdPoint(job,job.source),b=holdPoint(job,job.dest),c=job.crane;
    if(phase==='APPROACH')return polar(job.approach,V([a.x,job.cruiseY,a.z]),c,t);
    if(phase==='LOWER_PICK')return V([a.x,job.cruiseY,a.z]).lerp(a,t);
    if(phase==='LIFT')return a.lerp(V([a.x,job.cruiseY,a.z]),t);
    if(phase==='TRANSFER'){
      return polar(V([a.x,job.cruiseY,a.z]),V([b.x,job.cruiseY,b.z]),c,t);
    }
    if(phase==='LOWER_DROP')return V([b.x,job.cruiseY,b.z]).lerp(b,t);
    if(phase==='RETRACT')return b.lerp(V([b.x,job.cruiseY,b.z]),t);
    return null;
  }
  function polar(a,b,c,t){const ax=a.x-c.root.position.x,az=a.z-c.root.position.z,bx=b.x-c.root.position.x,bz=b.z-c.root.position.z;
    let da=Math.atan2(bz,bx)-Math.atan2(az,ax);da=Math.atan2(Math.sin(da),Math.cos(da));const ang=Math.atan2(az,ax)+da*t,r=THREE.MathUtils.lerp(Math.hypot(ax,az),Math.hypot(bx,bz),t);
    return V([c.root.position.x+Math.cos(ang)*r,THREE.MathUtils.lerp(a.y,b.y,t),c.root.position.z+Math.sin(ang)*r]);}
  function start(job){
    if(job.transport&&!transport.ready(job))return false;
    if(job.transport&&job.direction==='load'){const source=transport.craneSource(job);if(source)job.source.copy(source);}
    const shipTarget=shipPoint(job.entry,job.cargo.item);
    if(job.direction==='unload'){job.source.copy(shipTarget);job.cargo.object.position.copy(shipTarget);job.cargo.object.quaternion.copy(job.entry.model.getWorldQuaternion(new THREE.Quaternion()));}else job.dest.copy(shipTarget);
    const bounds=new THREE.Box3().setFromObject(job.entry.model),height=bounds.max.y+CRANE_LIMITS.clearance+job.cargo.size[1]+job.dropGap;
    if(height>CRANE_LIMITS.maxHookY){job.phase='BLOCKED';job.reason='상부 여유 높이 부족';job.entry.operationHold=false;return false;}
    job.cruiseY=Math.max(38,height);job.crane.setAttachment(job.attachment,job.cargo.item.lengthFt||40,job.cargo.size[1]);
    const a=holdPoint(job,job.source),b=holdPoint(job,job.dest);
    if(!job.crane.canReach(a)||!job.crane.canReach(b)){job.phase='BLOCKED';job.reason='작업 반경 밖';job.entry.operationHold=false;return false;}
    job.approach=job.crane.hook.position.clone();
    const excluded=[job.crane.root,job.crane.hook,job.cargo.object];if(job.transport)excluded.push(job.transport.truck.root);
    const collision=handlingObstacles(root,{exclude:excluded,cargoId:job.cargo.item.id,centre:job.crane.root.position.toArray()});
    job.preflight={samples:0,obstacles:collision.count,clear:false};let hit=null;
    pathCheck:for(const phase of['APPROACH','LOWER_PICK','LIFT','TRANSFER','LOWER_DROP','RETRACT'])for(let i=0;i<=96;i++){
      const p=routePoint(job,phase,i/96),r=rect(p,job.cargo.size,job.angle),top=p.y-job.dropGap;
      hit=['LIFT','TRANSFER','LOWER_DROP'].includes(phase)?collision.intersects(new THREE.Box3(V([r.x0,top-job.cargo.size[1],r.z0]),V([r.x1,top,r.z1]))):null;job.preflight.samples++;
      if(!hit){const points=job.crane.skeleton(p);for(let k=1;k<points.length;k++){hit=collision.intersectsBeam(points[k-1],points[k],k===3?.8:2.1);if(hit){job.preflight.collisionPart=k===3?'wire':'boom';break;}}}
      if(hit){job.preflight.collisionPhase=phase;break pathCheck;}
    }
    if(hit){job.phase='BLOCKED';job.reason='인양 경로 간섭: '+hit;job.entry.operationHold=false;return false;}
    job.preflight.clear=true;
    job.entry.operationHold=true;job.phase='APPROACH';job.time=0;active=job;return true;
  }
  const durations={APPROACH:6,LOWER_PICK:7,GRIP:1.2,LIFT:7,TRANSFER:12,LOWER_DROP:7,RELEASE:1.2,RETRACT:5};
  const phases=Object.keys(durations);
  function safetyBlocked(job,point){
    const avatar=getAvatar();if(!avatar)return false;const pos=avatar.isVector3?avatar:V(avatar);
    const loadBottom=point.y-job.dropGap-job.cargo.size[1],r=rect(point,job.cargo.size,job.angle);
    if(pos.x>r.x0-1.5&&pos.x<r.x1+1.5&&pos.z>r.z0-1.5&&pos.z<r.z1+1.5&&pos.y+1.83>loadBottom-1&&pos.y<point.y+1)return true;
    return false;
  }
  function step(){tick++;
    if(!active){const next=jobs.find(j=>j.phase==='QUEUED'&&allowed(j.entry)&&(!j.transport||transport.ready(j))&&(j.transport||!jobs.some(k=>k.entry===j.entry&&!k.complete&&k.direction==='unload')||j.direction==='unload'));
      if(next)start(next);else message(jobs.some(j=>!j.complete)?'하역 대기 · AIS/작업 공간 확인':jobs.length?'단일 하역 시연 완료':'AIS 접안 본선 대기');return;}
    const j=active,phase=j.phase,t=Math.min(1,(j.time+.05)/durations[phase]),point=routePoint(j,phase,t);
    if(point&&safetyBlocked(j,point)){j.reason='고르고 작업 구역 통과 대기';message(j.reason);return;}
    j.reason=null;j.time+=.05;if(point)j.crane.pose(point,j.angle);
    if(j.time+1e-7<durations[phase])return;
    if(phase==='GRIP'){
      if(j.direction==='unload')takeOriginal(j.cargo,j.entry);
      if(j.transport)transport.cranePickup(j);
      if(!(j.transport&&j.direction==='load'))owner(j.cargo,j.transport&&j.direction==='load'?'truck:'+j.transport.truck.id:j.direction==='unload'?'ship:'+j.entry.sc.mmsi:'quay:outbound','crane:'+j.crane.state.id);
      j.crane.grip(j.cargo.object,j.cargo.id);j.transferSeq++;
    }
    if(phase==='RELEASE'){
      const c=j.cargo,parent=j.direction==='load'?j.entry.model:j.transport?transport.targetParent(j):layer;j.crane.release(parent);c.object.position.copy(parent.worldToLocal(j.dest.clone()));
      c.object.quaternion.copy(parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),j.angle));
      if(j.transport&&j.direction==='unload')transport.craneRelease(j);
      else owner(c,'crane:'+j.crane.state.id,j.direction==='unload'?'quay:receive':'ship:'+j.entry.sc.mmsi);
      j.transferSeq++;
      for(const b of pads)if(b.cargoId===c.id)b.cargoId=null;
      if(j.direction==='unload'){const b=pads.find(b=>Math.abs((b.x0+b.x1)/2-j.dest.x)<.1&&Math.abs((b.z0+b.z1)/2-j.dest.z)<.1);if(b)b.cargoId=c.id;}
      j.entry.model.userData.cargoRevision=(j.entry.model.userData.cargoRevision||0)+1;
    }
    const next=phases[phases.indexOf(phase)+1];j.time=0;
    if(next)j.phase=next;else{j.phase='COMPLETE';j.complete=true;j.entry.operationHold=allowed(j.entry)&&jobs.some(k=>k.entry===j.entry&&k.phase==='QUEUED')&&!jobs.some(k=>k.entry===j.entry&&k.phase==='BLOCKED');history.push({id:j.id,cargoId:j.cargo.id,direction:j.direction,owner:j.cargo.owner,attachment:j.attachment,transferSeq:j.transferSeq,tick});if(history.length>50)history.shift();if(j.transport)transport.craneComplete(j);active=null;}
    const labels={APPROACH:'화물 위 접근',LOWER_PICK:'후크 하강',GRIP:'화물 결합',LIFT:'수직 인양',TRANSFER:'선회 운반',LOWER_DROP:'목적지 하강',RELEASE:'화물 내려놓기',RETRACT:'후크 회수'};
    message((j.direction==='unload'?'양하':'선적')+' · '+(j.attachment==='sling'?'벌크 슬링':'컨테이너 스프레더')+' · '+(j.complete?'완료':labels[j.phase]));
  }
  function update(dt){if(disposed||paused||!enabled||getSource()!=='current')return;accumulator+=Math.min(.25,dt);let count=0;while(accumulator>=.05&&count++<5){accumulator-=.05;step();}}
  function snapshot(){return {scope:'I5-single-handling',enabled,paused,tick,status:lastStatus,active:active?.id||null,
    rigs:rigs.map(r=>r.snapshot()),jobs:jobs.map(j=>({id:j.id,cargoId:j.cargo.id,direction:j.direction,phase:j.phase,reason:j.reason||null,attachment:j.attachment,lengthFt:j.cargo.item.lengthFt||null,source:j.source.toArray(),destination:j.dest.toArray(),cruiseY:j.cruiseY,preflight:j.preflight,transferSeq:j.transferSeq})),
    cargo:[...cargo.values()].map(c=>({id:c.id,owner:c.owner,revision:c.revision,visible:c.object.visible,position:c.object.getWorldPosition(new THREE.Vector3()).toArray()})),history:[...history]};}
  return {sync,update,snapshot,setTransport(value){transport=value;},setPaused(value){paused=!!value;accumulator=0;},
    dispose(){if(disposed)return;disposed=true;setEnabled(false);for(const c of cargo.values()){layer.attach(c.object);disposeGeometry(c.object);c.object.removeFromParent();}for(const r of rigs)r.dispose();disposeGeometry(layer);layer.removeFromParent();records.clear();cargo.clear();},
  };
}
