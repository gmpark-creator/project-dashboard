// N2 창내(홀드): 해치 개구부 아래의 창 바닥(이중저)·벽·셀가이드와 수면 가림막.
// 선박 로컬 좌표(용골 y0). 선체 윗면 개구부는 pier7-ship.js가 같은 사각형으로 뚫는다(holeRects).
import * as THREE from 'three';
import {HOLD_TANK_TOP_Y,HOLD_LAYOUT,HOLD_ROW_PITCH,HOLD_SLOTS,HOLD_SIZE} from './data/pier7-hold-space.js';
// 창 안쪽(바닥·벽·화물)은 수면 가림막보다 먼저 그려야 한다. 수면(y=흘수)보다 아래라 물 평면에 가려지기 때문이다.
// 가림막은 색은 쓰지 않고 깊이만 써서 개구부 안쪽에 물이 그려지지 않게 한다. 창내 화물도 markHoldInterior로 같은 순서에 둔다.
export const HOLD_INTERIOR_ORDER=-2,HOLD_MASK_ORDER=-1;
export const markHoldInterior=object=>{object.traverse(o=>{o.renderOrder=HOLD_INTERIOR_ORDER;});return object;};
export const holeRects=zones=>zones.map(z=>({id:z.id,x0:-z.width/2,x1:z.width/2,z0:z.centreZ-z.length/2,z1:z.centreZ+z.length/2}));
const box=(parent,name,size,pos,material)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;};
export function addHold(body,{zones,depth,draft,mat}){
  const root=new THREE.Group();root.name='holds';body.add(root);
  const floorM=mat('#4b5a60',{roughness:.9}),wallM=mat('#6c7d84',{roughness:.88}),guideM=mat('#c9a13a',{roughness:.7}),grating=mat('#8d9a9e',{roughness:.8});
  const maskM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true});
  const guideSpots=[];
  for(const z of zones){
    const [rows]=HOLD_LAYOUT[z.id]||[0],g=new THREE.Group();g.name='hold:'+z.id;g.userData.hold=z.id;root.add(g);
    // 이중저: 선체 개구부 아래 용골~창 바닥 높이를 채우는 블록. 윗면이 창 바닥(HOLD_TANK_TOP_Y)이다.
    box(g,'hold-floor:'+z.id,[z.width+.04,HOLD_TANK_TOP_Y,z.length+.04],[0,HOLD_TANK_TOP_Y/2,z.centreZ],floorM);
    box(g,'hold-floor-plate:'+z.id,[z.width-.2,.05,z.length-.2],[0,HOLD_TANK_TOP_Y-.025,z.centreZ],grating).castShadow=false;
    // 창 벽 안쪽 판: 개구부 벽(선체 색)을 가린다.
    const top=depth,h=top-HOLD_TANK_TOP_Y,cy=HOLD_TANK_TOP_Y+h/2,t=.06;
    box(g,'hold-wall:'+z.id+':port',[t,h,z.length],[-z.width/2+t/2,cy,z.centreZ],wallM);
    box(g,'hold-wall:'+z.id+':starboard',[t,h,z.length],[z.width/2-t/2,cy,z.centreZ],wallM);
    box(g,'hold-wall:'+z.id+':aft',[z.width,h,t],[0,cy,z.centreZ-z.length/2+t/2],wallM);
    box(g,'hold-wall:'+z.id+':fore',[z.width,h,t],[0,cy,z.centreZ+z.length/2-t/2],wallM);
    // 셀가이드: 열 사이 경계마다 앞뒤 끝에 세로 레일
    for(let i=0;i<=rows;i++){const x=(i-rows/2)*HOLD_ROW_PITCH;for(const dz of[-1,1])guideSpots.push([x,z.centreZ+dz*(HOLD_SIZE[2]/2+.15)]);}
    const mask=new THREE.Mesh(new THREE.PlaneGeometry(z.width-.1,z.length-.1),maskM);mask.name='hold-water-mask:'+z.id;mask.rotation.x=-Math.PI/2;mask.position.set(0,draft+.12,z.centreZ);mask.renderOrder=HOLD_MASK_ORDER;mask.castShadow=mask.receiveShadow=false;g.add(mask);
    markHoldInterior(g);mask.renderOrder=HOLD_MASK_ORDER;
  }
  const guideH=depth-HOLD_TANK_TOP_Y-.3,guides=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,1,.12),guideM,guideSpots.length),m4=new THREE.Matrix4();
  guideSpots.forEach(([x,z],i)=>{m4.compose(new THREE.Vector3(x,HOLD_TANK_TOP_Y+guideH/2,z),new THREE.Quaternion(),new THREE.Vector3(1,guideH,1));guides.setMatrixAt(i,m4);});
  guides.name='hold-cell-guides';guides.instanceMatrix.needsUpdate=true;guides.frustumCulled=false;guides.castShadow=true;guides.renderOrder=HOLD_INTERIOR_ORDER;root.add(guides);
  // 검토용: 창내 칸 일부를 채운 미리보기(실제 화물은 N3 장부가 관리한다)
  function fillPreview(fraction=1,colors=['#2c68ab','#b94a2c','#4b8657','#cfa23c']){
    const old=root.getObjectByName('hold-preview');if(old){old.removeFromParent();old.geometry.dispose();old.material.dispose();}
    const slots=HOLD_SLOTS.filter((s,i)=>(i*7919%100)/100<fraction);if(!slots.length)return 0;
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.7,metalness:.1}),slots.length),col=new THREE.Color();
    slots.forEach((s,i)=>{m4.compose(new THREE.Vector3(...s.centre),new THREE.Quaternion(),new THREE.Vector3(s.size[0]-.04,s.size[1]-.04,s.size[2]-.12));mesh.setMatrixAt(i,m4);mesh.setColorAt(i,col.set(colors[(s.row+s.tier)%colors.length]));});
    mesh.name='hold-preview';mesh.userData.cargoIds=slots.map(s=>s.id);mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=HOLD_INTERIOR_ORDER;root.add(mesh);return slots.length;}
  return {root,fillPreview};
}
