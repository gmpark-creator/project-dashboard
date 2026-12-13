// 평면도 v1의 좌표를 실제 지형·고정 시설·충돌 영역에 적용한다.
import * as THREE from 'three';
import {QUAY_H,LAND_POLYGON,BERTHS,ELEVATED_ROAD,GATE,WAREHOUSE,FACILITIES,YARD_BLOCKS,EQUIPMENT,NEIGHBOURS,BUILDINGS,STREETS,insidePolygon,segmentDistance} from './pier7-layout.js';
import {BOX_COLORS} from './pier7-ship.js';
const FONT="'Noto Sans KR','Malgun Gothic',sans-serif";
const mats=new Map();
const routeDistance=(x,z)=>Math.min(...GATE.route.slice(1).map((b,i)=>segmentDistance(x,z,GATE.route[i],b)));
function mat(c){if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.88}));return mats.get(c);}
function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?mat(c):c);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=h>.15;g.add(m);return m;}
function group(root,name,details={}){const g=new THREE.Group();g.name=name;g.userData=details;root.add(g);return g;}
function polygon(root,points,height,top,color,name){
  const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:height,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.translate(0,top-height,0);
  const m=new THREE.Mesh(geo,mat(color));m.name=name;m.receiveShadow=true;root.add(m);return m;
}
function segment(g,a,b,width,height,y,color){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!len)return;
  const m=box(g,width,height,len,(a[0]+b[0])/2,y,(a[1]+b[1])/2,color);m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);return m;
}
function sign(g,text,x,y,z,w=8,h=3,rotation=0,background='#24444f'){
  const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,1024,256);
  ctx.fillStyle='#fff7dc';ctx.textAlign='center';ctx.textBaseline='middle';let size=130;do{ctx.font=`800 ${size}px ${FONT}`;size-=4;}while(ctx.measureText(text).width>960&&size>20);ctx.fillText(text,512,128);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,roughness:.8,emissive:'#fff',emissiveMap:tx}));m.position.set(x,y,z);m.rotation.y=rotation;g.add(m);return m;
}
// 정적 시설은 재질별로 합친다. 컨테이너는 별도 InstancedMesh를 유지한다.
function batch(g){
  g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),sets=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;const a=sets.get(o.material)||[];a.push(o);sets.set(o.material,a);});
  for(const [material,list]of sets){if(list.length<2)continue;const attrs={position:[],normal:[],uv:[]};
    for(const o of list){const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
      for(const k of Object.keys(attrs))attrs[k].push(geo.getAttribute(k).array);geo.dispose();}
    const geo=new THREE.BufferGeometry();for(const [k,arrays]of Object.entries(attrs)){const a=new Float32Array(arrays.reduce((n,x)=>n+x.length,0));let i=0;for(const x of arrays){a.set(x,i);i+=x.length;}geo.setAttribute(k,new THREE.BufferAttribute(a,k==='uv'?2:3));}
    const m=new THREE.Mesh(geo,material);m.castShadow=list.some(o=>o.castShadow);m.receiveShadow=true;g.add(m);for(const o of list){o.removeFromParent();o.geometry.dispose();}
  }
}
function crane(root,p,type,aabbs){
  const g=group(root,'p7-'+type,{x:p.x,z:p.z});g.position.set(p.x,QUAY_H,p.z);
  if(type==='harbour-crane'){
    // 사각 케이지 타워·교차 보강·파랑 기계실. +x가 붐 방향.
    g.rotation.y=p.z<-40?Math.PI:-Math.PI/2;
    box(g,12,2.6,8,0,1.8,0,'#285c93');
    for(const x of[-4,4])for(const z of[-4,4]){box(g,2,1.3,2,x,.7,z,'#303639');box(g,.45,24,.45,x/2,15,z/2,'#a6afb0');}
    for(let y=4;y<27;y+=3){for(const z of[-2,2]){
      box(g,4,.25,.25,0,y,z,'#bcc4c4');const br=box(g,5,.2,.2,0,y+1.5,z,'#889497');br.rotation.z=(y%2?1:-1)*.64;}
      for(const x of[-2,2])box(g,.25,.25,4,x,y,0,'#a6afb0');}
    box(g,9,4.5,6,-1,29,0,'#285c93');box(g,3,2.8,3,5,29,0,'#e3e5df');box(g,.1,1.6,2.7,6.55,29.3,0,'#243e50');
    sign(g,'INTERGIS',-1,29,3.05,8,1.8);
    const boom=new THREE.Group();boom.position.set(2,30,0);boom.rotation.z=.45;g.add(boom);
    for(const z of[-.8,.8])for(const y of[0,1.6])box(boom,43,.22,.22,21.5,y,z,'#a7afb0');
    for(let x=1;x<43;x+=3){const b=box(boom,3.4,.16,.16,x,.8,0,'#859295');b.rotation.z=(x%2?1:-1)*.5;}
    const tipX=2+Math.cos(.45)*43,tipY=30+Math.sin(.45)*43;
    box(g,.08,18,.08,tipX,tipY-9,0,'#3c4243');box(g,12,.6,2.8,tipX,tipY-18,0,'#d7b13c');
    aabbs.push({x0:p.x-6,x1:p.x+6,z0:p.z-5,z1:p.z+5});
  }else if(type==='quay-gantry'){
    const red='#b04736';for(const x of[-6,6])for(const z of[-9,3])box(g,1.4,30,1.4,x,15,z,red);
    box(g,15,2.4,15,0,31,-3,red);box(g,2,2,61,0,34,12,'#d1c9b8');
    for(const z of[-9,3])box(g,14,1,1,0,7,z,red);
    for(const x of[-5,5]){const s=box(g,.3,20,.3,x,41,-3,red);s.rotation.x=-.4;}
    box(g,2.5,3,3,0,31.5,20,'#e1e4df');box(g,.08,20,.08,0,23,32,'#444b4b');box(g,12,.6,2.7,0,13,32,'#d4ab35');
    aabbs.push({x0:p.x-7,x1:p.x+7,z0:p.z-10,z1:p.z+4});
  }else{
    const y='#d9b53c';for(const x of[-18,18])for(const z of[-5,5]){box(g,1.3,20,1.3,x,10,z,y);box(g,2,1.3,2,x,.7,z,'#333a3e');
      aabbs.push({x0:p.x+x-1,x1:p.x+x+1,z0:p.z+z-1,z1:p.z+z+1});}
    box(g,39,2,13,0,21,0,y);box(g,5,2,3,0,18,0,'#e1e5df');box(g,12,.5,2.6,0,13,0,y);
    for(const x of[-3,3])box(g,.08,7,.08,x,16.5,0,'#41494b');
  }
  batch(g);return g;
}
export function buildPierGround(root,lamps,aabbs){
  const floor=group(root,'p7-land');polygon(floor,LAND_POLYGON,14,QUAY_H,'#777d7c','p7-land-polygon');
  polygon(floor,LAND_POLYGON,.035,QUAY_H+.02,'#606669','p7-yard-surface');
  // 배후지는 고가도로 북쪽에서만 연결한다. 동쪽 물양장을 덮지 않는다.
  polygon(root,[[0,-295],[105,-291],[105,-270],[264,-262],[264,-195],[800,-209],[800,-750],[0,-750]],14,QUAY_H-.06,'#7d827b','p7-inland');
  const quay=group(root,'p7-quays'),bollards=[];
  for(const [a,b]of [[[0,0],[0,-295.5]],[[0,0],[332.9,0]]]){
    const west=a[0]===b[0],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    segment(quay,a,b,.6,3.6,QUAY_H-1.8,'#999b91');
    const off=p=>[p[0]+(west?1.6:0),p[1]-(west?0:1.6)];segment(quay,off(a),off(b),.35,.04,QUAY_H+.05,'#d8b847');
    for(let t=8;t<len;t+=15){const x=west?-.25:t,z=west?-t:.25;box(quay,west?.5:1.1,1.6,west?1.1:.5,x,QUAY_H-1.4,z,'#20292b');}
    for(let t=10;t<len;t+=22){const x=west?2.2:t,z=west?-t:-2.2;box(quay,.6,.7,.6,x,QUAY_H+.35,z,'#252e30');aabbs.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3});bollards.push({id:(west?'west:':'south:')+t,edge:west?'west':'south',along:t,position:[x,QUAY_H+.7,z]});}
  }
  // 레일은 실제 갠트리 두 기가 있는 74번 뒤에만 둔다.
  for(const z of[-18,-6])segment(quay,[264,z],[328,z],.22,.1,QUAY_H+.06,'#333e42');
  for(const b of BERTHS){const west=b.edge==='west',mid=(b.a+b.b)/2,x=west?3.2:mid,z=west?mid:-3.2;
    const s=sign(quay,String(b.no)+' · '+b.lengthM+'m',x,QUAY_H+.09,z,8,3);
    s.name='p7-berth-marking';s.rotation.set(-Math.PI/2,0,west?Math.PI/2:0);lamps.push(s.material);
    for(const e of[b.a,b.b])box(quay,west?5:.4,.04,west?.4:5,west?3.5:e,QUAY_H+.045,west?e:-3.5,'#e4e2d6');}
  batch(quay);
  // 북·동 울타리는 외곽 다각형을 그대로 따른다.
  const fence=group(root,'p7-fence');for(let i=2;i<LAND_POLYGON.length-1;i++){
    const a=LAND_POLYGON[i],b=LAND_POLYGON[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4);
    for(let j=0;j<n;j++){const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],q=[a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n];
      if(routeDistance((p[0]+q[0])/2,(p[1]+q[1])/2)>10)segment(fence,p,q,.22,1.8,QUAY_H+.9,'#b0b6ad');}}
  batch(fence);
  const buildings=group(root,'p7-buildings');
  function shed(f,color,blue=false){const g=group(buildings,blue?'p7-warehouse':f.name,{rect:{...f}}),w=f.x1-f.x0,d=f.z1-f.z0,h=f.heightM||7;
    box(g,w,h-3,d,(f.x0+f.x1)/2,QUAY_H+(h-3)/2,(f.z0+f.z1)/2,'#c6c7ba');
    const roof=new THREE.Shape([new THREE.Vector2(-w/2-1,0),new THREE.Vector2(0,3),new THREE.Vector2(w/2+1,0)]);
    const geo=new THREE.ExtrudeGeometry(roof,{depth:d+2,bevelEnabled:false});geo.translate((f.x0+f.x1)/2,QUAY_H+h-3,f.z0-1);const m=new THREE.Mesh(geo,mat(color));m.castShadow=true;g.add(m);
    for(let x=f.x0+7;x<f.x1-4;x+=15)box(g,8,5,.12,x,QUAY_H+2.5,f.z1+.08,'#3c4648');
    if(blue)lamps.push(sign(g,'INTERGIS · CFS', (f.x0+f.x1)/2,QUAY_H+h-4.5,f.z1+.1,29,2.2).material);
    aabbs.push({x0:f.x0,x1:f.x1,z0:f.z0,z1:f.z1});batch(g);}
  shed(WAREHOUSE,'#356eab',true);
  for(const f of FACILITIES.slice(1)){if(!f.heightM)continue;if(f.name.startsWith('1CY')){
    const x=(f.x0+f.x1)/2,z=(f.z0+f.z1)/2;box(buildings,f.x1-f.x0,.5,f.z1-f.z0,x,QUAY_H+6,z,'#3e78a8');
    for(const xx of[f.x0,f.x1])box(buildings,.4,6,.4,xx,QUAY_H+3,z,'#aeb9b6');
  }else shed(f,f.name.startsWith('2CY')?'#414c50':'#a7b2b0');}
  for(const b of BUILDINGS){if(b.osmId===801799627)continue;const h=b.areaM2>1500?10:7;
    polygon(buildings,b.footprint,h,QUAY_H+h,'#b9bdb4','p7-background-building');
    const xs=b.footprint.map(p=>p[0]),zs=b.footprint.map(p=>p[1]);aabbs.push({x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)});}
  // 정문은 배후 도로에, 야드 출입구는 고가도로 남쪽에 각각 배치.
  const gate=group(root,'p7-main-gate',{at:GATE.main});const {x,z}=GATE.main;
  for(const xx of[x-11,x+11]){box(gate,1.2,5,1.2,xx,QUAY_H+2.5,z,'#697d84');aabbs.push({x0:xx-.6,x1:xx+.6,z0:z-.6,z1:z+.6});}box(gate,24,.8,1.4,x,QUAY_H+5.2,z,'#3e5864');
  lamps.push(sign(gate,'인터지스 북항 7부두',x,QUAY_H+5.2,z-.76,22,2.3,Math.PI).material);
  box(gate,3,2.8,4,x-15,QUAY_H+1.4,z+4,'#c9d0c7');aabbs.push({x0:x-16.5,x1:x-13.5,z0:z+2,z1:z+6});
  for(let i=1;i<GATE.route.length;i++)segment(root,GATE.route[i-1],GATE.route[i],16,.04,QUAY_H+.04,'#565f61');
  for(const r of STREETS)for(let i=1;i<r.line.length;i++)segment(root,r.line[i-1],r.line[i],10,.04,QUAY_H+.01,'#545f61');
  // 야드 블록: 축과 통로를 유지하며 40ft 단위를 인스턴싱한다. R/S는 바닥 표시만.
  const containers=[],containerBoxes=[],transferUnits=[],blocks=group(root,'p7-yard-blocks');let seed=41;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const b of YARD_BLOCKS){
    const g=group(blocks,'p7-block-'+b.name,{rect:{...b}}),w=b.x1-b.x0,d=b.z1-b.z0;
    for(const [a,c]of [[[b.x0,b.z0],[b.x1,b.z0]],[[b.x1,b.z0],[b.x1,b.z1]],[[b.x1,b.z1],[b.x0,b.z1]],[[b.x0,b.z1],[b.x0,b.z0]]])segment(g,a,c,.12,.025,QUAY_H+.055,'#d0cba2');
    const label=sign(g,b.name,(b.x0+b.x1)/2,QUAY_H+.085,b.z1-1,Math.min(10,w),3);label.rotation.x=-Math.PI/2;
    if(b.name==='R'||b.name==='S')continue;
    const alongZ=b.stackAxis==='z',sx=alongZ?2.55:12.3,sz=alongZ?12.3:2.55;
    for(let xx=b.x0+sx/2+.5;xx+sx/2<b.x1-.3;xx+=sx)for(let zz=b.z0+sz/2+.5;zz+sz/2<b.z1-.3;zz+=sz){
      if(random()<.17||routeDistance(xx,zz)<8+Math.hypot(sx,sz)/2)continue;const tiers=1+Math.floor(random()*4),c=b.name==='G'&&random()<.8?'#2c68ab':BOX_COLORS[Math.floor(random()*BOX_COLORS.length)];
      if(!insidePolygon(xx+sx/2,zz+sz/2)||!insidePolygon(xx-sx/2,zz-sz/2))continue;
      for(let t=0;t<tiers;t++)containers.push({x:xx,z:zz,y:QUAY_H+(t+.5)*2.591,sx:sx-.12,sz:sz-.12,c});
      const collider={x0:xx-sx/2,x1:xx+sx/2,z0:zz-sz/2,z1:zz+sz/2};aabbs.push(collider);containerBoxes.push(collider);}
    batch(g);
  }
  const cm=new THREE.MeshStandardMaterial({roughness:.8,metalness:.05}),canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,64,64);ctx.fillStyle='#ccc';for(let i=0;i<64;i+=5)ctx.fillRect(i,0,2,64);cm.map=new THREE.CanvasTexture(canvas);cm.map.colorSpace=THREE.SRGBColorSpace;
  const inst=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),cm,containers.length),matrix=new THREE.Matrix4(),color=new THREE.Color();inst.name='p7-yard-containers';
  containers.forEach((c,i)=>{matrix.compose(new THREE.Vector3(c.x,c.y,c.z),new THREE.Quaternion(),new THREE.Vector3(c.sx,2.54,c.sz));inst.setMatrixAt(i,matrix);inst.setColorAt(i,color.set(c.c));});inst.receiveShadow=true;inst.frustumCulled=false;root.add(inst);
  const bulkBoxes=[],cargo=group(root,'p7-east-cargo');for(let z=-160;z<-35;z+=16)for(let x=310;x<365;x+=14){if(!insidePolygon(x+6,z+6))continue;
    box(cargo,10,3.5,11,x,QUAY_H+1.75,z,'#e1dfd0');const b={x0:x-5,x1:x+5,z0:z-5.5,z1:z+5.5};aabbs.push(b);bulkBoxes.push(b);}
  for(let z=-185;z<-35;z+=10)segment(cargo,[269,z],[298,z],.15,.04,QUAY_H+.06,'#e2dfcd');batch(cargo);
  for(const p of EQUIPMENT.quayGantry)crane(root,p,'quay-gantry',aabbs);
  for(const p of EQUIPMENT.transferCrane){const before=aabbs.length,g=crane(root,p,'transfer-crane',aabbs);transferUnits.push({object:g,colliders:aabbs.slice(before)});}
  for(const p of EQUIPMENT.harbourCrane)crane(root,p,'harbour-crane',aabbs);
  // 고가도로는 지도에서 얻은 6개 선형을 따라 연결한다.
  const roads=group(root,'p7-overpass',{lines:ELEVATED_ROAD.lines}),y=QUAY_H+ELEVATED_ROAD.deckHeightM;
  for(const line of ELEVATED_ROAD.lines)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),w=ELEVATED_ROAD.deckWidthM;
    segment(roads,a,b,w,1.2,y,'#939990').name='p7-overpass-deck';segment(roads,a,b,w-.8,.06,y+.64,'#576164');
    for(const side of[-1,1]){const ox=-dz/len*(w/2-.2)*side,oz=dx/len*(w/2-.2)*side;segment(roads,[a[0]+ox,a[1]+oz],[b[0]+ox,b[1]+oz],.35,.9,y+1,'#b4b7ae');}
    const count=Math.max(1,Math.ceil(len/38));for(let j=0;j<count;j++){const t=(j+.5)/count,x=a[0]+t*dx,z=a[1]+t*dz;
      if(routeDistance(x,z)<10)continue; // 추정 교각은 정문 통로를 막지 않는 지점에만 둔다.
      box(roads,1.6,ELEVATED_ROAD.deckHeightM-1,1.6,x,QUAY_H+(ELEVATED_ROAD.deckHeightM-1)/2,z,'#9ca39a');
      aabbs.push({x0:x-.8,x1:x+.8,z0:z-.8,z1:z+.8});}
  }batch(roads);
  // 제5부두의 사선 안벽과 가까운 빨강 갠트리. 이전의 먼 평행 안벽을 대체.
  const neighbour=group(root,'p7-pier5'),[a,b]=NEIGHBOURS.pier5.facingQuay;
  polygon(neighbour,[a,b,[b[0]-240,b[1]-62],[a[0]-240,a[1]-62]],12,QUAY_H,'#858b83','p7-pier5-land');
  segment(neighbour,a,b,1,4,QUAY_H-2,'#a3a69d');
  for(let i=0;i<9;i++){const t=.1+i*.095,x=a[0]+(b[0]-a[0])*t-13,z=a[1]+(b[1]-a[1])*t;
    const g=crane(neighbour,{x,z},'quay-gantry',[]);g.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);}
  const shore=NEIGHBOURS.eastBasin.northShore;polygon(root,[...shore,[676,-500],[379,-500]],12,QUAY_H-.1,'#858d81','p7-east-basin-land');
  for(let i=1;i<shore.length;i++)segment(root,shore[i-1],shore[i],1,3,QUAY_H-1.5,'#a1a69a');
  box(root,85,8,30,530,QUAY_H+4,-237,'#65836f');
  return {yardContainers:containers.length,bollards,photoYard:inst,photoBulk:cargo,bulkBoxes,containerBoxes,transferUnits};
}
