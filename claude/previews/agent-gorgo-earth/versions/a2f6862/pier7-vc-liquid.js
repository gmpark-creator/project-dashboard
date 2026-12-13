// 7부두 VesselCore 선박 보기 — P4 액체(설계 internal/designs/2026-11-27-pier7-vesselcore-berth/plan.md §5-2·§5-4, p4-handoff.md §5)
// 액면 높이 = VesselCore levelOf(측심표 선형 보간)와 같은 식.
// 몸통 = 탱크 메시 + 액면 높이의 수평 자르기 평면(local clipping, 세계 좌표 — 배 자세로 바꾼다).
// 액면 = 탱크 메시를 그 높이에서 자른 단면 다각형을 xz 평면에서 삼각분할(선체 함수가 필요 없는 일반 방법). 바닥 쪽 어둡게·잔물결·둘레선.
// 모든 좌표는 배 그룹(ship) 로컬 = three 로컬(x = −X, y 기선 위, z 선수+).
import * as THREE from 'three';

// 액체 색: 속(body)·액면(top)·불투명도 — VesselCore 0.12 탱크 대장 3D와 같다
export const LIQUID={
 ballast:{body:'#1769b0',top:'#3fb4ee',op:.82},fw:{body:'#2a9ccc',top:'#8fdcfa',op:.74},
 fuel:{body:'#22140a',top:'#7a4a1e',op:.95},diesel:{body:'#b0740a',top:'#ffd257',op:.86},
 lube:{body:'#8c6012',top:'#ecc059',op:.9},oilmisc:{body:'#33231a',top:'#7d5b3b',op:.94},
 misc:{body:'#4c5a42',top:'#a2b28e',op:.9},void:{body:'#7a8a98',top:'#c6d2dc',op:.85},
};
const RIPPLE_M=6; // 잔물결 무늬 한 장의 크기(m)

/** VesselCore app/berth/berth-model.mjs levelOf와 같은 식 — 측심표(y: 기선 위 높이, v: 그 높이까지 누적 m³, V: 전체)에서 채움 → 액면 높이 */
export function levelOf(sounding,fill){
 if(!sounding)return null;
 const f=Math.min(1,Math.max(0,fill)),target=f*sounding.V,{y,v}=sounding;
 if(f<=0)return y[0];
 for(let k=0;k<v.length-1;k++)if(v[k+1]>=target){const s=v[k+1]-v[k];return s>0?y[k]+((target-v[k])/s)*(y[k+1]-y[k]):y[k+1];}
 return y.at(-1);
}

/**
 * 위치 배열 P(x,y,z…)·인덱스 I를 높이 y에서 자른 단면 고리들(xz 점 목록).
 * 정점이 그 높이에 딱 걸리면 아주 조금 내려 자른다(교점이 겹치지 않게). 돌려주는 것: { y(실제로 자른 높이), loops:[[ [x,z]… ]…] }
 */
export function sectionLoops(P,I,y){
 let L=y;
 for(let k=0;k<8;k++){let on=false;for(let i=1;i<P.length;i+=3)if(Math.abs(P[i]-L)<2e-6){on=true;break;}if(!on)break;L-=1e-5;}
 const key=(x,z)=>Math.round(x*1e4)+','+Math.round(z*1e4);
 // 변 a–b 위 교점: 두 끝을 늘 같은 순서로 놓고 계산 → 이웃 삼각형에서도 같은 값
 const cross=(a,b)=>{let i=a*3,j=b*3;if(P[i+1]>P[j+1]||(P[i+1]===P[j+1]&&(P[i]>P[j]||(P[i]===P[j]&&P[i+2]>P[j+2]))))[i,j]=[j,i];
  const s=(L-P[i+1])/(P[j+1]-P[i+1]);return [P[i]+s*(P[j]-P[i]),P[i+2]+s*(P[j+2]-P[i+2])];};
 const segs=[];
 for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]],pts=[];
  for(let e=0;e<3;e++){const a=v[e],b=v[(e+1)%3],da=P[a*3+1]-L,db=P[b*3+1]-L;if(da*db<0)pts.push(cross(a,b));}
  if(pts.length===2)segs.push(pts);}
 const ends=new Map();segs.forEach((s,i)=>{for(const p of s){const k=key(p[0],p[1]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push(i);}});
 const used=new Uint8Array(segs.length),loops=[];
 for(let i=0;i<segs.length;i++){
  if(used[i])continue;used[i]=1;const loop=[segs[i][0],segs[i][1]],start=key(...segs[i][0]);let cur=key(...segs[i][1]);
  for(let g=0;g<segs.length&&cur!==start;g++){const n=(ends.get(cur)||[]).find(j=>!used[j]);if(n==null)break;used[n]=1;const s=segs[n],o=key(...s[0])===cur?s[1]:s[0];loop.push(o);cur=key(...o);}
  if(loop.length>2&&key(...loop.at(-1))===start)loop.pop();
  if(loop.length>=3)loops.push(loop);
 }
 return {y:L,loops};
}
const ringArea=l=>{let s=0;for(let i=0;i<l.length;i++){const [x0,z0]=l[i],[x1,z1]=l[(i+1)%l.length];s+=x0*z1-x1*z0;}return s/2;};
const inRing=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [xi,zi]=l[i],[xj,zj]=l[j];if((zi>p[1])!==(zj>p[1])&&p[0]<(xj-xi)*(p[1]-zi)/(zj-zi)+xi)c=!c;}return c;};

/** 단면 고리 → 액면 기하(위를 보는 삼각형, uv = 잔물결 무늬). 안쪽에 든 고리는 구멍으로 처리한다. area: 액면 넓이(m²) */
export function surfaceGeometry(loops,y){
 const rings=loops.map(l=>({l,a:Math.abs(ringArea(l))})).filter(o=>o.a>1e-6).sort((a,b)=>b.a-a.a),outers=[];
 for(const o of rings){const host=outers.find(h=>inRing(o.l[0],h.l)&&!h.holes.some(x=>inRing(o.l[0],x)));if(host)host.holes.push(o.l);else outers.push({l:o.l,holes:[]});}
 const pos=[],uv=[],nor=[],idx=[];let area=0;
 for(const o of outers){
  const contour=o.l.map(([x,z])=>new THREE.Vector2(x,z)),holes=o.holes.map(h=>h.map(([x,z])=>new THREE.Vector2(x,z)));
  const faces=THREE.ShapeUtils.triangulateShape(contour,holes),pts=[contour,...holes].flat(),base=pos.length/3;
  for(const p of pts){pos.push(p.x,y,p.y);uv.push(p.x/RIPPLE_M,p.y/RIPPLE_M);nor.push(0,1,0);}
  for(let [a,b,c] of faces){const A=pts[a],B=pts[b],C=pts[c],ny=(B.y-A.y)*(C.x-A.x)-(B.x-A.x)*(C.y-A.y);
   if(ny<0)[b,c]=[c,b];area+=Math.abs(ny)/2;idx.push(base+a,base+b,base+c);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
 g.userData.area=area;return g;
}

/** 잔물결 법선 지도(이음매 없이 반복, VesselCore 0.12와 같은 무늬) — 모든 액면이 한 장을 함께 쓴다 */
export function rippleTexture(){
 const N=128,data=new Uint8Array(N*N*4),TAU=Math.PI*2,e=1/N;
 const h=(u,w)=>.5*Math.sin(TAU*(3*u+w))+.35*Math.sin(TAU*(-2*u+4*w)+1.3)+.25*Math.sin(TAU*(5*u-3*w)+2.1)+.15*Math.sin(TAU*(7*u+6*w)+.4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,w=j/N;let nx=-(h(u+e,w)-h(u-e,w))/(2*e)*.03,ny=-(h(u,w+e)-h(u,w-e))/(2*e)*.03,nz=1;const l=Math.hypot(nx,ny,nz),k=(j*N+i)*4;
  data[k]=Math.round((nx/l*.5+.5)*255);data[k+1]=Math.round((ny/l*.5+.5)*255);data[k+2]=Math.round((nz/l*.5+.5)*255);data[k+3]=255;}
 const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}

/**
 * 탱크 하나의 액체. geo: 탱크 껍데기 기하(배 로컬, meshGeometry 결과 — 공유, 고치지 않음), category: 구분, ripple: rippleTexture().
 * 돌려주는 것: { group, plane(세계 좌표 자르기 평면), setLevel(y), updatePlane(ship), setOpacity(k), level, surfaceY, area, dispose() }
 */
export function createLiquid(geo,category,ripple){
 const L=LIQUID[category]||LIQUID.misc,g=new THREE.Group();g.name='p7-vc-liquid';
 const P=geo.attributes.position.array,I=geo.index?geo.index.array:Uint32Array.from({length:P.length/3},(_,i)=>i);
 let yMin=Infinity,yMax=-Infinity;for(let i=1;i<P.length;i+=3){yMin=Math.min(yMin,P[i]);yMax=Math.max(yMax,P[i]);}
 const plane=new THREE.Plane(),local=new THREE.Plane();
 // 몸통: 껍데기 기하를 복사해 정점 색(바닥 어둡게)만 붙인다
 const bodyGeo=geo.clone(),cols=new Float32Array(P.length);bodyGeo.setAttribute('color',new THREE.BufferAttribute(cols,3));
 const deep=new THREE.Color(L.body).multiplyScalar(.45),shallow=new THREE.Color(L.body).lerp(new THREE.Color(L.top),.3),cc=new THREE.Color();
 const bodyMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0,transparent:true,opacity:L.op,side:THREE.DoubleSide,clippingPlanes:[plane],depthWrite:L.op>.7});
 const body=new THREE.Mesh(bodyGeo,bodyMat);body.name='p7-vc-liquid-body';body.renderOrder=2;
 const topOp=Math.min(.92,L.op+.06);
 const topMat=new THREE.MeshStandardMaterial({color:new THREE.Color(L.top).lerp(new THREE.Color(L.body),.45),roughness:.12,metalness:0,normalMap:ripple,normalScale:new THREE.Vector2(.7,.7),
  transparent:true,opacity:topOp,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const rimMat=new THREE.LineBasicMaterial({color:new THREE.Color(L.top).lerp(new THREE.Color('#ffffff'),.35),transparent:true,opacity:.95,depthWrite:false});
 let surface=null,rims=[];
 const st={group:g,plane,level:null,cut:null,area:0,loops:0,base:{body:L.op,top:topOp,rim:.95}};
 function clearTop(){for(const o of [surface,...rims]){if(!o)continue;g.remove(o);o.geometry.dispose();}surface=null;rims=[];}
 function setLevel(y){
  const lv=Math.min(yMax,Math.max(yMin,y));st.level=lv;clearTop();
  const span=Math.max(1e-6,lv-yMin);
  for(let i=0;i<P.length;i+=3){cc.copy(deep).lerp(shallow,Math.pow(Math.min(1,Math.max(0,(P[i+1]-yMin)/span)),.8));cols[i]=cc.r;cols[i+1]=cc.g;cols[i+2]=cc.b;}
  bodyGeo.attributes.color.needsUpdate=true;
  // 꼭 찬 탱크(천장 높이)는 천장 면과 겹치지 않게 5 mm 아래에서 자른다
  const sec=sectionLoops(P,I,Math.min(lv,yMax-.005));st.cut=sec.y;st.loops=sec.loops.length;
  if(sec.loops.length){const sg=surfaceGeometry(sec.loops,sec.y);st.area=sg.userData.area;surface=new THREE.Mesh(sg,topMat);surface.name='p7-vc-liquid-surface';surface.renderOrder=2;g.add(surface);
   for(const l of sec.loops){const r=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(l.map(([x,z])=>new THREE.Vector3(x,sec.y+.03,z))),rimMat);r.name='p7-vc-liquid-rim';r.renderOrder=3;rims.push(r);g.add(r);}}
  else st.area=0;
  if(!body.parent)g.add(body);
 }
 /** 자르기 평면(로컬: 아래를 보는 면, 높이 = 액면)을 배 자세로 세계 좌표에 옮긴다 */
 function updatePlane(ship){if(st.level==null)return;ship.updateMatrixWorld(true);local.set(new THREE.Vector3(0,-1,0),st.level);plane.copy(local).applyMatrix4(ship.matrixWorld);}
 function setOpacity(k){
  bodyMat.opacity=st.base.body*k;bodyMat.depthWrite=k>=.999&&st.base.body>.7;topMat.opacity=st.base.top*k;rimMat.opacity=st.base.rim*k;g.visible=k>.001;
 }
 function dispose(){clearTop();bodyGeo.dispose();bodyMat.dispose();topMat.dispose();rimMat.dispose();g.parent?.remove(g);}
 return Object.assign(st,{setLevel,updatePlane,setOpacity,dispose,surfaceMesh:()=>surface,bodyMesh:body,bounds:{yMin,yMax}});
}
