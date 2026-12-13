import * as THREE from 'three';
export function addCargoMeshes(body, manifest, {mat, stripeTexture, labelTexture}) {
  const groups=new Map();
  for(const item of manifest.cargo){if(!groups.has(item.brand))groups.set(item.brand,[]);groups.get(item.brand).push(item);}
  for(const [brand,list]of groups){
    // Brand markings are part of each container face, so no detached transparent
    // planes can appear in the scene's fog/shadow passes.
    const plain=new THREE.MeshStandardMaterial({roughness:.7,metalness:.1,map:stripeTexture()});
    const branded=plain.clone();branded.emissive.set('#ffffff');branded.emissiveIntensity=.65;
    branded.emissiveMap=labelTexture([brand],{w:1024,h:256,size:90});
    const boxes=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),[branded,branded,plain,plain,plain,plain],list.length);
    boxes.name='containers:'+brand;boxes.userData.cargoIds=list.map(it=>it.id);
    const matrix=new THREE.Matrix4(),col=new THREE.Color();
    list.forEach((it,i)=>{matrix.compose(new THREE.Vector3(...it.centre),new THREE.Quaternion(),new THREE.Vector3(...it.size.map((v,k)=>v-(k===2?.12:.04))));boxes.setMatrixAt(i,matrix);boxes.setColorAt(i,col.set(it.color));});
    boxes.instanceMatrix.needsUpdate=true;boxes.instanceColor.needsUpdate=true;boxes.castShadow=boxes.receiveShadow=true;boxes.frustumCulled=false;body.add(boxes);

  }
  const box=(parent,name,size,p,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.name=name;o.position.set(...p);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
  for(const lot of manifest.bulk){
    const centre=lot.min.map((v,i)=>(v+lot.max[i])/2),size=lot.min.map((v,i)=>lot.max[i]-v),g=new THREE.Group();g.name='bulk:'+lot.type;g.userData.cargoId=lot.id;body.add(g);
    if(lot.type==='cratedGeneralCargo'){
      box(g,'crate',size,centre,mat('#ac8151'));for(const dx of[-1.15,1.15])box(g,'crate-band',[.15,size[1]+.02,size[2]+.02],[centre[0]+dx,centre[1],centre[2]],mat('#4a4943'));
    }else{
      for(let row=0;row<2;row++)for(let col=0;col<4;col++){
        const m=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,6.8,8),mat('#596b75'));m.rotation.x=Math.PI/2;m.position.set(centre[0]+(col-1.5)*.7,lot.min[1]+.4+row*.7,centre[2]);m.castShadow=true;g.add(m);
      }
      for(const dz of[-2.5,2.5])box(g,'steel-band',[2.9,1.6,.12],[centre[0],lot.min[1]+.8,centre[2]+dz],mat('#242c32'));
    }
  }
}
