// 종링파잔(ZHONG LING FA ZHAN) 공통 선박 모델 zlfz-common-v1 — 7부두 장면의 모든 선박이 이 외형·크기를 쓴다 (박사 결정 2026-11-12).
// 치수·해치 구역은 data/pier7-zlfz-common-model.json(설계 자료). 모델 좌표: 미터, 앞=+Z, 위=+Y, 용골 높이가 y=0, 길이 중앙이 z=0.
// D1 v1 coordinates; hull offsets and longitudinal datum remain approximate. Static I1 model only.
import * as THREE from 'three';
import {SHIP_SPACE as SPACE, CARGO_SLOTS} from './data/pier7-ship-space.js';
import {createCargoManifest} from './pier7-cargo.js';
import {addShipDetails} from './pier7-ship-details.js';
import {addCargoMeshes} from './pier7-cargo-mesh.js';
import {addHold,holeRects} from './pier7-hold.js';
import {addHatchCovers,COVER_TYPES} from './pier7-hatch-covers.js';
import {HOLD_SLOTS} from './data/pier7-hold-space.js';

const cache=new Map();
const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(!cache.has(k))cache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.82,...o}));return cache.get(k);};
export const BOX_COLORS=['#2c68ab','#2c68ab','#2c68ab','#2c68ab','#b94a2c','#4b8657','#cfa23c','#868c92','#38455e','#a6392b','#e6e2d6'];
const FONT="'Noto Sans KR','Malgun Gothic',sans-serif";

// 평면 외형: [앞뒤 위치 z, 반폭 비율(1=형폭/2)]. 선수는 뾰족한 둥근 선수, 선미는 넓은 트랜섬.
const STATIONS=SPACE.hullHalfWidthStations.map(([z,w])=>[z/(SPACE.dimensions.loa/2),w/(SPACE.dimensions.beam/2)]).reverse();
function halfWidth(zn){for(let i=1;i<STATIONS.length;i++){const [z0,w0]=STATIONS[i-1],[z1,w1]=STATIONS[i];if(zn<=z0&&zn>=z1){const t=(z0-zn)/(z0-z1||1);return w0+(w1-w0)*t;}}return 0;}
function outline(loa,beam,inset=0){const pts=[];
  for(const [zn,w] of STATIONS)pts.push([Math.max(0,w*beam/2-inset),zn*loa/2]);
  for(const [zn,w] of [...STATIONS].reverse())if(w>0)pts.push([-Math.max(0,w*beam/2-inset),zn*loa/2]);
  return pts;}
function shapeOf(pts,holes=[]){const s=new THREE.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  for(const r of holes){const h=new THREE.Path();[[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]].forEach(([x,z],i)=>i?h.lineTo(x,-z):h.moveTo(x,-z));h.closePath();s.holes.push(h);}return s;}
function solid(pts,y0,h,material,holes=[]){const g=new THREE.ExtrudeGeometry(shapeOf(pts,holes),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);const m=new THREE.Mesh(g,material);m.castShadow=m.receiveShadow=true;return m;}
function labelTexture(lines,{w=1024,h=256,fg='#f4f2ea',bg=null,size=150}={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const n=lines.length;lines.forEach((t,i)=>{let fs=Math.floor(size/(n>1?1.5:1));g.font=`800 ${fs}px ${FONT}`;while(g.measureText(t).width>w-40&&fs>24){fs-=4;g.font=`800 ${fs}px ${FONT}`;}g.fillText(t,w/2,h*(i+.5)/n);});
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;}

// spec = data/pier7-zlfz-common-model.json, identity = {name, imo, mmsi, portOfRegistry?}
export function buildCommonShip(spec,identity,{seed=1,load='half',fleet,coverType='pontoon'}={}){
  if(!COVER_TYPES.includes(coverType))throw Error('Unknown hatch cover type '+coverType);
  const D=spec.dimensions,loa=D.lengthOverallM,beam=D.breadthMouldedM,depth=D.depthMouldedM,draft=D.summerDraftM,mast=D.highestRadarMastAboveKeelM;
  const manifest=createCargoManifest(identity,{seed,load,fleet}),g=new THREE.Group();g.name='ship:'+(identity.mmsi||identity.name);
  const body=new THREE.Group();g.add(body);
  const lower=mat('#8f3f31',{roughness:.9}),upper=mat('#2f858a',{roughness:.7}),deckM=mat('#6d7a6c'),rail=mat('#d8d4c8');
  const holes=holeRects(SPACE.hatchZones.map(z=>({id:z.id,centreZ:z.centreZ,length:z.length,width:z.width})));
  const underwater=solid(outline(loa,beam),0,draft,lower,holes);underwater.name='hull-underwater';body.add(underwater); // 수면 아래: 적갈색
  const freeboard=solid(outline(loa,beam),draft,depth-draft,upper,holes);freeboard.name='hull-freeboard';body.add(freeboard); // 수면~갑판: 청록
  const deck=solid(outline(loa,beam,.35),depth-.02,.06,deckM,holes);deck.name='main-deck';body.add(deck);
  const {glass,anchors,bollards}=addShipDetails(body,{mat,solid,outline,halfWidth,loa,beam,depth,mast});
  const sorted=SPACE.hatchZones.map(z=>({...z,zc:z.centreZ,lengthM:z.length,widthM:z.width}));
  // 해치 입구 테두리(코밍): 속이 빈 네 벽. 창내가 열릴 수 있도록 안쪽을 비운다.
  for(const z of sorted){
    const coam=mat('#365a42'),wall=(size,pos)=>{const c=new THREE.Mesh(new THREE.BoxGeometry(...size),coam);c.name='coaming:'+z.id;c.position.set(...pos);c.castShadow=c.receiveShadow=true;body.add(c);};
    for(const sx of[-1,1])wall([.25,1.3,z.lengthM+.5],[sx*(z.widthM/2+.125),depth+.65,z.zc]);
    for(const sz of[-1,1])wall([z.widthM+.5,1.3,.25],[0,depth+.65,z.zc+sz*(z.lengthM/2+.125)]);
  }
  const hold=addHold(body,{zones:sorted.map(z=>({id:z.id,centreZ:z.zc,length:z.lengthM,width:z.widthM})),depth,draft,mat});
  const covers=addHatchCovers(body,{zones:sorted.map(z=>({id:z.id,centreZ:z.zc,length:z.lengthM,width:z.widthM})),type:coverType,mat,beam});
  addCargoMeshes(body,manifest,{mat,stripeTexture,labelTexture});
  const items=manifest.cargo;
  const nameTx=labelTexture([identity.name],{fg:'#f6f3ea',size:140});
  for(const sx of[-1,1]){const w=halfWidth(.62)*beam/2;const p=new THREE.Mesh(new THREE.PlaneGeometry(14,2.4),new THREE.MeshBasicMaterial({map:nameTx,transparent:true,depthWrite:false}));
    p.position.set(sx*(w+.03),depth-1.9,.62*loa/2);p.rotation.y=sx*Math.PI/2;body.add(p);}
  const sternLines=[identity.name,...(identity.portOfRegistry?[identity.portOfRegistry]:[]),...(identity.imo?['IMO '+identity.imo]:[])];
  const sternTx=labelTexture(sternLines,{w:1024,h:sternLines.length>2?300:200,fg:'#f6f3ea',size:110});
  const st=new THREE.Mesh(new THREE.PlaneGeometry(14,sternLines.length>2?3.4:2.4),new THREE.MeshBasicMaterial({map:sternTx,transparent:true,depthWrite:false}));
  st.position.set(0,depth-1.9,-loa/2-.04);st.rotation.y=Math.PI;body.add(st);

  g.position.y=-draft; // 기본 흘수(하기 10.1m): 수면=y0
  const walkSurfaces=[];body.traverse(o=>{if(o.isMesh&&/^(main-deck|poop-deck|forecastle|side-walk|fore-walk|main-poop-stair|bridge-stair|stair-half-landing|stair-floor-landing|stair-house-link)$/.test(o.name)){
    o.userData.surfaceId=`${identity.mmsi||identity.name}:${o.name}:${walkSurfaces.length}`;walkSurfaces.push(o);
  }});
  g.userData={model:spec.modelId,identity,dims:{loa,beam,depth,draft,mast},hatchZones:sorted.map(z=>({id:z.id,zc:+z.zc.toFixed(2),lengthM:z.lengthM,widthM:z.widthM})),holdSlots:HOLD_SLOTS,hold,hatchCovers:covers,coverType,
    bollards,containers:items.length,manifest,cargoSlots:CARGO_SLOTS,anchors,walkSurfaces,space:SPACE,glass,setNight(on){glass.emissiveIntensity=on?1.1:0;},mastAboveWater:mast-draft};
  return g;
}
let stripe=null;
function stripeTexture(){if(stripe)return stripe;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<64;i+=5)x.fillRect(i,0,2,64);
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,0,64,2);x.fillRect(0,62,64,2);stripe=new THREE.CanvasTexture(c);stripe.colorSpace=THREE.SRGBColorSpace;stripe.wrapS=stripe.wrapT=THREE.RepeatWrapping;return stripe;}
