import * as THREE from 'three';

const materials=new Map(),geometries=new Map();
export function toyMaterial(color,extra={}){
 const key=color+JSON.stringify(extra);
 if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.82,metalness:0,...extra}));
 return materials.get(key);
}
function cached(key,make){if(!geometries.has(key))geometries.set(key,make());return geometries.get(key);}
export function toyKit(parent){
 const mesh=(geometry,color,x=0,y=0,z=0,extra={})=>{const m=new THREE.Mesh(geometry,typeof color==='string'?toyMaterial(color,extra):color);m.position.set(x,y,z);parent.add(m);return m;};
 const ball=(rx,ry,rz,x,y,z,color)=>{const m=mesh(cached('sphere',()=>new THREE.SphereGeometry(1,16,12)),color,x,y,z);m.scale.set(rx,ry,rz);return m;};
 const cylinder=(rt,rb,h,x,y,z,color,n=24)=>mesh(cached(['cyl',rt,rb,h,n].join(':'),()=>new THREE.CylinderGeometry(rt,rb,h,n)),color,x,y,z);
 const box=(w,h,d,x,y,z,color,r=.006)=>{
  r=Math.min(r,w*.22,h*.22,d*.22);
  const geometry=cached(['round',w,h,d,r].join(':'),()=>{
   const s=new THREE.Shape(),a=w/2-r,b=h/2-r;
   s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.quadraticCurveTo(a+r,-b-r,a+r,-b);s.lineTo(a+r,b);s.quadraticCurveTo(a+r,b+r,a,b+r);s.lineTo(-a,b+r);s.quadraticCurveTo(-a-r,b+r,-a-r,b);s.lineTo(-a-r,-b);s.quadraticCurveTo(-a-r,-b-r,-a,-b-r);
   const g=new THREE.ExtrudeGeometry(s,{depth:d-r*.8,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:r*.4,bevelThickness:r*.4,curveSegments:3});g.translate(0,0,-(d-r*.8)/2);return g;
  });return mesh(geometry,color,x,y,z);
 };
 const rod=(a,b,r,color)=>{const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),m=cylinder(r,r,av.distanceTo(bv),...(av.clone().add(bv).multiplyScalar(.5)).toArray(),color,10);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bv.sub(av).normalize());return m;};
 const ring=(r,t,x,y,z,color)=>mesh(cached(['torus',r,t].join(':'),()=>new THREE.TorusGeometry(r,t,8,32)),color,x,y,z);
 return {mesh,ball,cylinder,box,rod,ring};
}

export function starGeometry(radius=.12,depth=.025,points=5){
 const s=new THREE.Shape();for(let i=0;i<points*2;i++){const a=i*Math.PI/points+Math.PI/2,r=i%2?radius*.46:radius,x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y);}s.closePath();
 return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:1,bevelSize:depth*.3,bevelThickness:depth*.3});
}

// Bake static pieces by paint colour, so detailed miniatures do not require a
// draw call per window, tile or leaf. Animated pieces are attached afterwards.
export function bakeMiniature(root){
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),batches=new Map(),remove=[];
 root.traverse(m=>{if(!m.isMesh||m.material.transparent||Array.isArray(m.material))return;
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,m.matrixWorld));
  if(!batches.has(m.material))batches.set(m.material,[]);batches.get(m.material).push(g);remove.push(m);
 });
 for(const m of remove)m.removeFromParent();
 for(const [material,list]of batches){const count=list.reduce((n,g)=>n+g.attributes.position.count,0),positions=new Float32Array(count*3),normals=new Float32Array(count*3);let offset=0;
  for(const g of list){positions.set(g.attributes.position.array,offset);normals.set(g.attributes.normal.array,offset);offset+=g.attributes.position.array.length;g.dispose();}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));geometry.computeBoundingSphere();root.add(new THREE.Mesh(geometry,material));
 }
 root.userData.batches=batches.size;return root;
}

export function softShadow(parent,width=1,depth=.75,opacity=.25){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:opacity}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float opacity;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(.09,.16,.20,opacity*(1.-smoothstep(.15,1.,r)));}'}));
 m.rotation.x=-Math.PI/2;parent.add(m);return m;
}
