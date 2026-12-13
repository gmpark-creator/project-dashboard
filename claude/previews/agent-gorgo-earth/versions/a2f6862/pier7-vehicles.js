import * as THREE from 'three';
import {footprint,footprintBox} from './pier7-traffic.js';
export function createTerminalVehicle(parent,{id,type='shuttle',x=0,z=0,yaw=0,groundY=3,maxHeadHeight=13,reachM=null}){
  const root=new THREE.Group();root.name='p7-'+type+':'+id;root.userData.transportUnit=id;parent.add(root);
  const materials=new Map(),wheels=[],mat=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:.15}));return materials.get(c);};
  const box=(p,s,pos,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),mat(c));m.position.set(...pos);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  const anchor=new THREE.Group();anchor.name='cargo-attachment:'+id;root.add(anchor);const tool=new THREE.Group();tool.name='cargo-tool:'+id;anchor.add(tool);if(type==='reach-stacker')tool.rotation.y=Math.PI/2;
  const bulk=type==='bulk-handler',shuttle=type==='shuttle',length=shuttle?18.5:bulk?3.6:11,width=shuttle?3.2:bulk?2.8:4.4;let reach=reachM??(shuttle?0:bulk?6:9.8),headArgs=[9,[2.438,2.591,12.192],40];
  const block={x0:0,x1:0,z0:0,z1:0,transportUnit:id};let roll=0,carried=null,headHeight=shuttle?1.55:8;
  function wheel(xx,zz,r){const pivot=new THREE.Group();pivot.position.set(xx,r,zz);root.add(pivot);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.5,14),mat('#252d33'));m.rotation.z=Math.PI/2;pivot.add(m);wheels.push(pivot);box(pivot,[.52,r*.9,r*.9],[0,0,0],'#98a4a6');}
  if(shuttle){
    box(root,[3.1,.55,18.3],[0,1.05,0],'#334750');box(root,[3.2,.25,13.2],[0,1.425,-.4],'#b6b5a9');
    box(root,[3,2.8,2.8],[0,2.55,7.8],'#d7b644');box(root,[2.65,1.1,.12],[0,3.15,9.23],'#2d525d');box(root,[2.45,1.2,.1],[0,3.1,6.35],'#2d525d');
    for(const s of[-1,1]){box(root,[.12,1.15,1.8],[s*1.54,3.1,7.9],'#2d525d');for(const zz of[-6,-3.8,5.2,7.6])wheel(s*1.55,zz,.65);box(root,[.35,.25,.12],[s*1.05,1.7,9.25],'#fff4ca');}
    anchor.position.set(0,1.55,0);
  }else{
    box(root,[width-0.2,1.2,length],[0,1.4,0],bulk?'#c88c36':'#c24b35');
    box(root,[width-.4,1.5,bulk?1.9:3.4],[0,2.45,-length*.28],'#3d4c52');
    box(root,[bulk?1.65:2.3,2,bulk?1.6:2.4],[0,3.25,bulk?-.25:1.8],'#dbe0d7');
    box(root,[bulk?1.45:2.1,1.25,.08],[0,3.55,bulk?.58:3.03],'#2a505d');
    for(const s of[-1,1])for(const zz of[-length*.32,length*.32])wheel(s*width/2,zz,bulk?.58:.95);
    if(bulk){for(const s of[-1,1])box(root,[.18,7,.2],[s*.9,4.1,1.6],'#414a4e');box(tool,[2.5,.25,.25],[0,0,-1],'#393f42');for(const s of[-1,1])box(tool,[.25,.16,3.2],[s,0,0],'#393f42');}
    else{box(tool,[2.65,.35,12.1],[0,-.2,0],'#d9b13d');for(const sx of[-1,1])for(const sz of[-5.8,5.8])box(tool,[.2,.2,.2],[sx,-.45,sz],'#3e4549');}
  }
  const boom=shuttle?null:box(root,[bulk?.3:1,1,bulk?.3:1],[0,3,3],'#4b555b');
  function setHeadCargoCentre(worldY,size,lengthFt=40){if(shuttle)return;headArgs=[worldY,[...size],lengthFt];headHeight=bulk?worldY-groundY-size[1]/2+.08:worldY-groundY+size[1]/2+.25;
    if(headHeight<0||headHeight>maxHeadHeight)throw Error('Yard equipment head height outside animation envelope');anchor.position.set(0,headHeight,reach);if(!bulk)tool.scale.z=lengthFt===20?.5:1;
    const a=new THREE.Vector3(0,2.7,bulk?1.7:0),b=anchor.position.clone(),d=b.clone().sub(a);boom.position.copy(a).add(b).multiplyScalar(.5);boom.scale.y=d.length();boom.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  }
  function pose(px,pz,angle,distance=0){root.position.set(px,groundY,pz);root.rotation.y=angle;roll=(roll+distance/(bulk?.58:shuttle?.65:.95))%(Math.PI*2);for(const m of wheels)m.rotation.x=roll;
    Object.assign(block,footprintBox(footprint(px,pz,angle,length,width)));}
  function attach(object,cargoId){if(carried)throw Error('Vehicle already carries cargo');anchor.attach(object);carried=cargoId;}
  function clear(){carried=null;}
  pose(x,z,yaw);if(!shuttle)setHeadCargoCentre(9,[2.438,2.591,12.192]);
  return {id,type,root,anchor,block,length,width,get reach(){return reach;},pose,setHeadCargoCentre,setReach(value){if(!Number.isFinite(value)||value<.5||value>10.1)throw Error('Invalid handler reach');reach=value;setHeadCargoCentre(...headArgs);},attach,clear,
    get carried(){return carried;},snapshot:()=>({id,type,x:root.position.x,z:root.position.z,yaw:root.rotation.y,wheelRoll:roll,carriedId:carried,headHeight,reach,headArgs,length,width,attachment:anchor.getWorldPosition(new THREE.Vector3()).toArray()}),
    dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of materials.values())m.dispose();}};
}
