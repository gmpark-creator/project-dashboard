// 7부두 VesselCore 선박 보기 — P5 다듬기: 흘수 눈금·밤 조명·계류줄 (설계 internal/designs/2026-11-27-pier7-vesselcore-berth/plan.md §5-3·§5-5, §6 P5)
// 모두 배 그룹(ship)의 자식. 좌표는 배 로컬(three: x = −X, y 기선 위, z 선수+, LOA 중앙 z=0). 계약 좌표 X는 우현+.
import * as THREE from 'three';
import {arr} from './pier7-vc-geo.js';

/** 선체 반폭 찾기 (z, y) → |X|: 그 앞뒤 위치(±dz) 정점 중 그 높이(±dy) 근처의 최대, 없으면 그 앞뒤 위치 전체 최대, 그것도 없으면 최대 반폭 */
export function hullHalfFn(model){
 const P=arr(model.hull.mesh.positions);let max=0;for(let i=0;i<P.length;i+=3)max=Math.max(max,Math.abs(P[i]));
 return (z,y=null,dz=2.5,dy=.9)=>{let m=0,mz=0;for(let i=0;i<P.length;i+=3){if(Math.abs(P[i+2]-z)>dz)continue;const a=Math.abs(P[i]);if(a>mz)mz=a;if(y!=null&&Math.abs(P[i+1]-y)<=dy&&a>m)m=a;}return (y!=null&&m)||mz||max;};
}

// ---------- 흘수 눈금(선수·중앙·선미, 양현) ----------
const MARK_W=1.4,PX_M=90; // 눈금 띠 폭(m) · 1 m당 글자판 픽셀
/** 기선에서 top(m)까지 눈금 글자판: 0.2 m마다 짧은 막대, 1 m마다 "nM"(읽히게 실제보다 크게) */
function markTexture(top){
 const H=Math.min(4096,Math.ceil(top*PX_M)),k=H/top,c=document.createElement('canvas');c.width=128;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#f4f6f8';x.strokeStyle='rgba(16,24,32,.85)';x.lineWidth=5;x.textBaseline='bottom';x.font=`bold ${Math.round(.42*k)}px Arial,sans-serif`;
 for(let d=2;d<=Math.floor(top*10);d+=2){const y=H-d/10*k;
  if(d%10===0){const t=`${d/10}M`;x.strokeText(t,6,y);x.fillText(t,6,y);}
  else{x.strokeRect(10,y-.1*k,52,.1*k);x.fillRect(10,y-.1*k,52,.1*k);}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
/**
 * 흘수 눈금 띠 6개: 선수(LOA 중앙 + 0.44 LOA)·중앙·선미(−0.44 LOA) × 좌우. 선체 곡면을 따라 높이마다 반폭을 맞춘다.
 * info: { loa, deckY, draft, bounds }. 돌려주는 것: 띠 Mesh 배열(userData {side:'P'|'S', at:'fore'|'mid'|'aft', z, top})
 */
export function addDraftMarks(g,model,info,half=hullHalfFn(model)){
 const top=Math.max(2,Math.min(info.deckY-.4,Math.ceil(info.draft)+2)),tex=markTexture(top),mid=(info.bounds.min[2]+info.bounds.max[2])/2,out=[];
 const grp=new THREE.Group();grp.name='p7-vc-draft-marks';g.add(grp);
 for(const [at,f] of [['fore',.44],['mid',0],['aft',-.44]]){
  const z=mid+f*info.loa,N=Math.max(4,Math.ceil(top/.25));
  for(const sX of [1,-1]){ // 계약 X 부호: +1 우현, −1 좌현 → three x = −X
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=N;i++){const y=top*i/N,x=-sX*(half(z,y)+.06);for(const [j,dz] of [[0,-MARK_W/2],[1,MARK_W/2]]){pos.push(x,y,z+dz);uv.push(sX>0?j:1-j,i/N);}}
   for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
   const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   m.name='p7-vc-draft-mark';m.renderOrder=3;m.userData={side:sX>0?'S':'P',at,z,top};grp.add(m);out.push(m);
  }
 }
 return out;
}

// ---------- 밤 조명(갑판등·거주구 창·항해등) ----------
/** 창 격자 글자판 — lit=false: 낮의 어두운 유리, lit=true: 밤 불빛(몇 칸은 꺼진 방) */
function windowTexture(cols,rows,lit){
 const c=document.createElement('canvas');c.width=Math.max(64,cols*32);c.height=Math.max(32,rows*40);const x=c.getContext('2d'),w=c.width/cols,h=c.height/rows;
 x.clearRect(0,0,c.width,c.height);
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){x.fillStyle=lit?((r*7+k*3)%5===0?'#000000':'#ffe0a3'):'#2c3a46';x.fillRect(k*w+w*.18,r*h+h*.25,w*.64,h*.45);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
/**
 * 밤 조명. 실제 광원은 더하지 않는다(장면 조명 수가 바뀌면 모든 재질 셰이더를 다시 만들기 때문) — 빛나는 재질로만.
 * 갑판등(양현 기둥, 약 24 m마다), 거주구 창(넓은 상부 구조 층마다 앞·옆면), 항해등(마스트 흰색·좌현 홍색·우현 녹색), 밤에 갑판·해치 덮개를 은은하게.
 * 돌려주는 것: { group, setNight(on), state() }
 */
export function addNightLights(g,model,info,{deck=null,coverMat=null,half=hullHalfFn(model)}={}){
 const L=new THREE.Group();L.name='p7-vc-lights';g.add(L);
 const lampMat=new THREE.MeshStandardMaterial({color:'#fff6dc',emissive:'#ffe2a0',emissiveIntensity:0,roughness:.4});
 const poleMat=new THREE.MeshStandardMaterial({color:'#5b6168',roughness:.6,metalness:.3});
 const z0=info.bounds.min[2]+.12*info.loa,z1=info.bounds.max[2]-.1*info.loa,n=Math.max(2,Math.round((z1-z0)/24)+1),spots=[];
 for(let i=0;i<n;i++){const z=z0+(z1-z0)*i/(n-1);for(const s of [1,-1])spots.push([s*Math.max(.6,half(z,info.deckY)-.5),z]);}
 const poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.09,2.6,6),poleMat,spots.length),lamps=new THREE.InstancedMesh(new THREE.SphereGeometry(.3,10,8),lampMat,spots.length);
 poles.name='p7-vc-deck-light-poles';lamps.name='p7-vc-deck-lamps';const m4=new THREE.Matrix4();
 spots.forEach(([x,z],i)=>{poles.setMatrixAt(i,m4.makeTranslation(x,info.deckY+1.3,z));lamps.setMatrixAt(i,m4.makeTranslation(x,info.deckY+2.75,z));});
 poles.instanceMatrix.needsUpdate=lamps.instanceMatrix.needsUpdate=true;L.add(poles,lamps);
 // 거주구: 선폭의 40% 넘고 높이 1.8 m 넘는 상부 구조 상자(층)마다 앞·양옆에 창. 굴뚝·마스트 같은 좁은 상자는 빼고, 같은 크기 글자판은 함께 쓴다
 const boxes=(model.superstructure||[]).map(s=>s.box),wide=boxes.filter(b=>b[1]-b[0]>=Math.max(4,.8*info.half)&&b[3]-b[2]>=1.8);
 const winMats=[],nav=[],texCache=new Map();
 const tex=(cols,rows,lit)=>{const k=cols+'x'+rows+(lit?'L':'D');if(!texCache.has(k))texCache.set(k,windowTexture(cols,rows,lit));return texCache.get(k);};
 for(const [X0,X1,Y0,Y1,Z0,Z1] of wide){
  const hY=Y1-Y0,rows=Math.max(1,Math.floor((hY-.6)/2.8)),cx=-(X0+X1)/2,cy=(Y0+Y1)/2,cz=(Z0+Z1)/2,W=X1-X0,D=Z1-Z0;
  const face=(w,pos,rotY)=>{const cols=Math.max(2,Math.round(w/2.2)),mat=new THREE.MeshStandardMaterial({map:tex(cols,rows,false),emissiveMap:tex(cols,rows,true),emissive:'#ffd98a',emissiveIntensity:0,transparent:true,depthWrite:false,roughness:.25,metalness:.2});winMats.push(mat);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(w*.9,Math.max(.8,hY-.6)),mat);p.position.set(...pos);p.rotation.y=rotY;p.name='p7-vc-windows';p.renderOrder=2;L.add(p);};
  face(W,[cx,cy,Z1+.03],0);           // 앞면(선수 쪽)
  face(D,[-X1-.03,cy,cz],-Math.PI/2); // 우현 면(three −x 쪽)
  face(D,[-X0+.03,cy,cz],Math.PI/2);  // 좌현 면
 }
 // 항해등: 마스트등(가장 높은 상자 꼭대기·흰색), 선교(가장 높은 넓은 층) 날개 끝 — 좌현 홍등·우현 녹등
 const navLamp=(color,pos,name)=>{const mat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.15,roughness:.3});const s=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),mat);s.position.set(...pos);s.name=name;L.add(s);nav.push(mat);};
 const bridge=[...wide].sort((a,b)=>b[3]-a[3])[0],top=[...boxes].sort((a,b)=>b[3]-a[3])[0];
 if(top)navLamp('#ffffff',[-(top[0]+top[1])/2,top[3]+.4,(top[4]+top[5])/2],'p7-vc-masthead-light');
 if(bridge){const wing=Math.max(...boxes.filter(b=>b[3]>=bridge[2]&&b[2]<=bridge[3]).map(b=>Math.max(Math.abs(b[0]),Math.abs(b[1]))))+.3;
  navLamp('#ff3b30',[wing,bridge[2]+1,bridge[5]-.5],'p7-vc-port-light');       // 좌현(three +x) 홍등
  navLamp('#2ee86c',[-wing,bridge[2]+1,bridge[5]-.5],'p7-vc-starboard-light');} // 우현(three −x) 녹등
 const deckMat=deck?.material||null;
 if(deckMat)deckMat.emissive?.set('#5a4c33');
 if(coverMat)coverMat.emissive?.set('#3b382c');
 let on=false;
 function setNight(v){on=!!v;lampMat.emissiveIntensity=on?2.6:0;for(const m of winMats)m.emissiveIntensity=on?1.4:0;for(const m of nav)m.emissiveIntensity=on?3:.15;
  if(deckMat)deckMat.emissiveIntensity=on?.32:0;if(coverMat)coverMat.emissiveIntensity=on?.22:0;}
 setNight(false);
 return {group:L,setNight,state:()=>({on,lamps:spots.length,lampGlow:lampMat.emissiveIntensity,windows:winMats.length,windowGlow:winMats[0]?.emissiveIntensity??0,nav:nav.length,deckGlow:deckMat?.emissiveIntensity??0})};
}

// ---------- 계류줄 ----------
/**
 * 계류줄 4개: 공통 모델(SHIP_SPACE)의 계류구 자리를 LOA 반길이 비율로 옮긴다 — 선수 계류구 0.845 · 스프링 ±0.512 · 선미 계류구 −0.934.
 * 선수줄은 앞으로, 선미줄은 뒤로, 스프링은 서로 반대쪽으로(0.09 LOA) 안벽 볼라드에 건다.
 */
export const MOORING=[{id:'head',name:'선수줄',at:.845,lead:.12},{id:'fwd-spring',name:'선수 스프링',at:.512,lead:-.09},{id:'aft-spring',name:'선미 스프링',at:-.512,lead:.09},{id:'stern',name:'선미줄',at:-.934,lead:-.12}];
/** pose: berthPose 결과(quaySign·offset·draft), quayH: 안벽 높이(수면 위). 돌려주는 것: Group(userData.ends = [{id,name,ship,quay}] 배 로컬) */
export function buildMooring(model,info,pose,{quayH,half=hullHalfFn(model)}){
 const g=new THREE.Group();g.name='p7-vc-mooring';const mid=(info.bounds.min[2]+info.bounds.max[2])/2,hl=info.loa/2,ends=[];
 const rope=new THREE.LineBasicMaterial({color:'#c9b68a'}),bollardMat=new THREE.MeshStandardMaterial({color:'#2b3035',roughness:.6,metalness:.4}),bollardGeo=new THREE.CylinderGeometry(.32,.4,.7,10);
 for(const m of MOORING){
  const z=mid+m.at*hl,X=pose.quaySign*Math.max(.5,half(z,info.deckY-.5)-.4);
  const ship=new THREE.Vector3(-X,info.deckY+.9,z),quay=new THREE.Vector3(-pose.quaySign*(pose.offset+2.2),quayH+.7+pose.draft,z+m.lead*info.loa);
  const sag=ship.clone().lerp(quay,.5);sag.y-=.6+.004*ship.distanceTo(quay);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(ship,sag,quay).getPoints(16)),rope);line.name='p7-vc-mooring-line';g.add(line);
  const b=new THREE.Mesh(bollardGeo,bollardMat);b.position.set(quay.x,quay.y-.35,quay.z);b.name='p7-vc-quay-bollard';g.add(b);
  ends.push({id:m.id,name:m.name,ship:ship.toArray(),quay:quay.toArray()});
 }
 g.userData.ends=ends;return g;
}
