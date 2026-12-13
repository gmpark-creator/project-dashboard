import * as THREE from 'three';
import {YARD_CELLS,YARD_SOURCE} from './data/pier7-yard-space.js';
import {footprint,footprintBox,polygonsOverlap,rectPolygon} from './pier7-traffic.js';
const H=3,rows=[-115.25,-78.35],remove=(list,b)=>{const i=list.indexOf(b);if(i>=0)list.splice(i,1);};
const dispose=o=>{o.traverse(m=>{m.geometry?.dispose();for(const x of Array.isArray(m.material)?m.material:m.material?[m.material]:[])x.dispose();});o.removeFromParent();};
export function createWorkingYard({root,ground,obstacles}){
  const layer=new THREE.Group();layer.name='p7-operating-yard';layer.visible=false;root.add(layer);let enabled=false,built=false;
  const boxes=[],slots=[],supports=[],assigned=new Map(),counts={container:0,bulk:0};
  const rtg=ground.transferUnits?.[1],oldRtg=rtg?{x:rtg.object.position.x,z:rtg.object.position.z,boxes:rtg.colliders.map(b=>({...b}))}:null;
  const workZones=[{x0:250,x1:315,z0:-80,z1:-25},{x0:290,x1:340,z0:-150,z1:-75},{x0:16,x1:43,z0:-179,z1:-44},{x0:44,x1:179,z0:-45,z1:-16},{x0:195,x1:291,z0:-170,z1:-40}];
  const occupied=(p,size,yaw=0)=>footprintBox(footprint(p[0],p[2],yaw,size[2],size[0]));
  function build(){if(built)return;built=true;const cargo=[],matrix=new THREE.Matrix4(),color=new THREE.Color();
    const fixed=obstacles.filter(b=>!ground.containerBoxes.includes(b)&&!ground.bulkBoxes.includes(b));
    for(const c of YARD_CELLS){if(c.block==='A'&&rows.some(z=>Math.abs(c.z-z)<.01)&&c.x>227)continue;
      const poly=footprint(c.x,c.z,c.yaw,12.192,2.438),b=footprintBox(poly);if(workZones.some(r=>polygonsOverlap(poly,rectPolygon(r),.5))||fixed.some(r=>!r.transportUnit&&polygonsOverlap(poly,rectPolygon(r),.4)))continue;
      const tier=1+Number(c.id.slice(1))%3;boxes.push(b);for(let t=0;t<tier;t++)cargo.push({x:c.x,z:c.z,y:H+(t+.5)*2.591,yaw:c.yaw,color:['#245b9a','#b35a40','#61738a'][Number(c.id.slice(1))%3]});
    }
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,2.54,12.07),new THREE.MeshStandardMaterial({roughness:.8}),cargo.length);mesh.name='working-yard-containers';
    cargo.forEach((c,i)=>{matrix.compose(new THREE.Vector3(c.x,c.y,c.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),c.yaw),new THREE.Vector3(1,1,1));mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c.color));});mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;layer.add(mesh);layer.userData.backgroundContainers=cargo.length;layer.userData.backgroundColumns=boxes.length;
  }
  function setEnabled(value){if(enabled===value)return;enabled=value;if(value)build();layer.visible=value;ground.photoYard.visible=!value;ground.photoBulk.visible=!value;
    for(const b of [...ground.containerBoxes,...ground.bulkBoxes]){if(value)remove(obstacles,b);else if(!obstacles.includes(b))obstacles.push(b);}
    for(const b of boxes){if(value&&!obstacles.includes(b))obstacles.push(b);else if(!value)remove(obstacles,b);}
    if(rtg){const dx=value?247.7-oldRtg.x:0,dz=value?-240-oldRtg.z:0;rtg.object.position.set(oldRtg.x+dx,H,oldRtg.z+dz);rtg.colliders.forEach((b,i)=>Object.assign(b,{x0:oldRtg.boxes[i].x0+dx,x1:oldRtg.boxes[i].x1+dx,z0:oldRtg.boxes[i].z0+dz,z1:oldRtg.boxes[i].z1+dz}));}
  }
  function reservePair(pair,incoming,outgoing){const bulk=incoming.isBulk,kind=bulk?'bulk':'container',used=[...assigned.values()].filter(r=>r.kind===kind).map(r=>r.index),index=[0,1].find(i=>!used.includes(i));if(index===undefined)throw Error('No free I6 yard workstation');
    const z=bulk?-90-index*40:rows[index],source=[bulk?314:233.875,H+incoming.size[1]/2,z],destination=[bulk?324:211,H+(bulk?.5:1.5)*outgoing.size[1],z];
    const sourceSlot={id:pair.id+':yard-out',position:source,size:[...incoming.size],yaw:bulk?0:Math.PI/2,supports:null,occupiedBy:incoming.id,reservedBy:pair.id,top:true};
    const destSlot={id:pair.id+':yard-in',position:destination,size:[...outgoing.size],yaw:bulk?0:Math.PI/2,supports:bulk?null:pair.id+':support',occupiedBy:null,reservedBy:pair.id,top:true};
    const localSupports=[];if(!bulk){const lower=incoming.object.clone(true);lower.name='yard-support:'+pair.id;lower.userData={yardSupportId:destSlot.supports};lower.traverse(o=>{if(o.userData.cargoId)o.userData.cargoId=destSlot.supports;if(o.isMesh){o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();}});lower.position.set(destination[0],H+outgoing.size[1]/2,z);lower.rotation.set(0,Math.PI/2,0);layer.add(lower);supports.push(lower);localSupports.push(lower);}
    const srcBox=occupied(source,incoming.size,sourceSlot.yaw),dstBox=occupied(destination,outgoing.size,destSlot.yaw);boxes.push(srcBox,dstBox);if(enabled)obstacles.push(srcBox,dstBox);
    slots.push(sourceSlot,destSlot);const r={kind,index,source:sourceSlot,destination:destSlot,boxes:[srcBox,dstBox],supports:localSupports};assigned.set(pair.id,r);return r;
  }
  function pickup(slot,cargoId){if(slot.occupiedBy!==cargoId||!slot.top)throw Error('Yard source is not an accessible top cargo');slot.occupiedBy=null;}
  function deposit(slot,cargoId){if(slot.occupiedBy||!slot.top)throw Error('Yard destination is occupied');if(slot.supports&&!supports.some(o=>o.userData.yardSupportId===slot.supports))throw Error('Missing yard support');slot.occupiedBy=cargoId;}
  function release(id){const r=assigned.get(id);if(!r)return;for(const b of r.boxes){remove(obstacles,b);remove(boxes,b);}for(const m of r.supports){remove(supports,m);dispose(m);}for(const slot of[r.source,r.destination])remove(slots,slot);assigned.delete(id);}
  return {layer,setEnabled,reservePair,pickup,deposit,release,
    snapshot:()=>({source:YARD_SOURCE,enabled,backgroundContainers:layer.userData.backgroundContainers||0,backgroundColumns:layer.userData.backgroundColumns||0,slots:slots.map(s=>({...s,position:[...s.position]})),workstations:assigned.size}),
    dispose(){setEnabled(false);for(const id of [...assigned.keys()])release(id);dispose(layer);}};
}
