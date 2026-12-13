import * as THREE from 'three';
// Broad boxes first, then actual triangles. A merged facility's bounding box
// alone is not an obstacle: its empty interior may include an entire apron.
export function handlingObstacles(root,{exclude=[],cargoId,centre,radius=65}){
  const result=[],origin=new THREE.Vector3(...centre),matrix=new THREE.Matrix4();root.updateMatrixWorld(true);
  // 창 안 물 가림판과 화물 손상 표식은 화면 표시다.
  function omitted(o){if(o.name?.startsWith('hold-water-mask')||o.name?.startsWith('p7-damaged:'))return true;for(let p=o;p;p=p.parent)if(!p.visible||p.name==='p7-gorgo'||exclude.includes(p)||p.userData.cargoId===cargoId)return true;return false;}
  root.traverse(o=>{if(!o.isMesh||omitted(o))return;const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
    const add=(transform,index)=>{if(o.userData.cargoIds?.[index]===cargoId||o.userData.cargoId===cargoId)return;
      const bounds=geo.boundingBox.clone().applyMatrix4(transform);if(bounds.distanceToPoint(origin)>radius)return;
      result.push({name:o.name||o.parent?.name||'facility',geometry:geo,matrix:transform.clone(),bounds});};
    if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);if(matrix.determinant()!==0)add(new THREE.Matrix4().multiplyMatrices(o.matrixWorld,matrix),i);}
    else add(o.matrixWorld);
  });
  const tri=new THREE.Triangle(),test=new THREE.Box3();
  function intersects(box){test.copy(box);test.min.addScalar(.025);test.max.addScalar(-.025);
    for(const item of result){if(!test.intersectsBox(item.bounds))continue;const g=item.geometry,p=g.attributes.position,indices=g.index,n=indices?indices.count:p.count;
      for(let i=0;i<n;i+=3){tri.a.fromBufferAttribute(p,indices?indices.getX(i):i).applyMatrix4(item.matrix);tri.b.fromBufferAttribute(p,indices?indices.getX(i+1):i+1).applyMatrix4(item.matrix);tri.c.fromBufferAttribute(p,indices?indices.getX(i+2):i+2).applyMatrix4(item.matrix);if(test.intersectsTriangle(tri))return item.name;}
    }return null;
  }
  function intersectsBeam(a,b,width){const direction=b.clone().sub(a),length=direction.length();if(length<.001)return null;
    const world=new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize()),new THREE.Vector3(1,1,1)),inverse=world.clone().invert();
    const local=new THREE.Box3(new THREE.Vector3(-width/2,0,-width/2),new THREE.Vector3(width/2,length,width/2)),broad=local.clone().applyMatrix4(world);
    for(const item of result){if(!broad.intersectsBox(item.bounds))continue;const g=item.geometry,p=g.attributes.position,indices=g.index,n=indices?indices.count:p.count,transform=new THREE.Matrix4().multiplyMatrices(inverse,item.matrix);
      for(let i=0;i<n;i+=3){tri.a.fromBufferAttribute(p,indices?indices.getX(i):i).applyMatrix4(transform);tri.b.fromBufferAttribute(p,indices?indices.getX(i+1):i+1).applyMatrix4(transform);tri.c.fromBufferAttribute(p,indices?indices.getX(i+2):i+2).applyMatrix4(transform);if(local.intersectsTriangle(tri))return item.name;}
    }return null;}
  return {intersects,intersectsBeam,count:result.length};
}
