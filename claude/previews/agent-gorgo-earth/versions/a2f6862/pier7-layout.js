import PLAN from './data/pier7-site-plan.js';
export const PLAN_VERSION=PLAN.version,GRID_BEARING_DEG=PLAN.frame.gridBearingDeg;
export const LAND_POLYGON=PLAN.outline.polygon;
export const ELEVATED_ROAD={...PLAN.elevatedRoad,lines:PLAN.elevatedRoad.lines.map(r=>r.line)};
export const GATE=PLAN.gate,WAREHOUSE=PLAN.facilities[0],FACILITIES=PLAN.facilities;
export const YARD_BLOCKS=PLAN.yardBlocks,EQUIPMENT=PLAN.equipment,NEIGHBOURS=PLAN.neighbours;
export const BUILDINGS=PLAN.buildings.list,STREETS=PLAN.streets.lines;
// 북항 7부두 미터 평면도 v1. 원점과 축은 11-14 설계 frame을 따른다.
// 1unit=1m. -Z 실제 방위 23.7°, +X 실제 방위 113.7°. 원점=72·73 안벽 교점.
// 평면은 지도+위성 정합 초판이며, 공식 선석 길이와 장면 선분 길이는 별도 보존한다.
export const QUAY_H=3.0; // 안벽 상면 높이(수면 기준) — 미측정, 선체 건현 3.7m와 사진 비례에 맞춘 초안
export const LAND={x0:0,x1:379,z0:-295.5,z1:0}; // 외접 상자일 뿐, 렌더·보행은 LAND_POLYGON 사용
export const PROVENANCE={
  status:'site-plan-v1-estimated',
  official:{berthLengthsM:{71:139,72:200,73:200,74:135},totalAreaM2:91175,source:'인터지스 북항 7부두 사업장 인프라 현황'},
  notes:['OSM 지도와 2023년 위성사진을 맞춘 평면도 초판입니다. 측량값이 아닙니다.','71번 공식 길이 139m와 지도상 남은 직선 95.5m의 차이는 미확정입니다.','정문·건물 위치는 약 10~25m 오차가 있고, 안벽·도로·건물 높이는 추정입니다.','지도 원자료: © OpenStreetMap contributors · ODbL. 평면도와 근거 자료는 안내 링크에서 볼 수 있습니다.']
};
export const BERTHS=PLAN.berths.map(b=>({...b,lengthM:b.officialLengthM,depth:b.depthM+'m',
  a:Math.min(...[b.from,b.to].map(p=>p[b.edge==='west'?1:0])),
  b:Math.max(...[b.from,b.to].map(p=>p[b.edge==='west'?1:0]))}));
// 장면 = 고정 날짜의 사진 재현. 현재 AIS 값과 섞지 않는다. 선박은 모두 종링파잔 공통 모델이고 이름·IMO·MMSI만 개별 값.
export const SCENARIO={
  id:'photo-2026-11-10',
  label:'2026-11-10 현장 사진 재현 · 평면도 v1',
  note:'선석은 사진·사용자 설명을 바탕으로 한 연출 배치이며 AIS로 확정된 접안이 아닙니다. 적재 상태는 시각 연출입니다.',
  ships:[
    {mmsi:'339301980',imo:'1183366',name:'ZHONG LING FA ZHAN',berth:73,evidence:'F03 선수(낮) · F04 선미(밤), 2026-11-10',
     at:{x:105,z:14.4},headingDeg:90,load:'half',fleet:'PANDA',seed:73,portOfRegistry:'MONTEGO BAY',template:true},
    {mmsi:'538003835',imo:'9464132',name:'KYOWA ROSE',berth:72,evidence:'사용자 파일명: 71번 선석에서 72번을 바라본 야간 장면(F48). 선명 직접 판독은 아님',
     at:{x:-14.4,z:-100},headingDeg:0,load:'half',fleet:'KYOWA',seed:72,template:false}
  ]
};
// headingDeg: 0=북(−Z), 90=동(+X). 모델 앞(+Z)이 이 방향을 향하도록 회전한다.
export const headingToRotY=deg=>Math.PI-deg*Math.PI/180;
export const aisHeadingToRotY=deg=>headingToRotY(deg-GRID_BEARING_DEG);
export const VIEWS={
  gate:{label:'정문',pos:[135,QUAY_H+1.7,-407],yaw:Math.PI*.94,pitch:.04},
  berth71:{label:'71→72',pos:[6,QUAY_H+1.7,-262],yaw:Math.PI,pitch:-.03},
  quay73:{label:'73 안벽',pos:[60,QUAY_H+1.7,-24],yaw:Math.PI*1.2,pitch:.02},
  bow:{label:'선수',pos:[218,QUAY_H+1.7,-1.2],yaw:Math.PI*.62,pitch:.12},
  stern:{label:'선미',pos:[8,QUAY_H+1.7,-9],yaw:Math.PI*1.22,pitch:.2},
  aerial:{label:'조감',pos:[-190,260,230],yaw:Math.PI*1.767,pitch:-.46}
};
export const WALK_LIMIT={x0:.8,x1:378,z0:-412,z1:-.8};
export function insidePolygon(x,z,poly=LAND_POLYGON){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
export function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
export function canWalk(x,z){
  if(x<WALK_LIMIT.x0||x>WALK_LIMIT.x1||z<WALK_LIMIT.z0||z>WALK_LIMIT.z1)return false;
  if(insidePolygon(x,z)&&LAND_POLYGON.every((a,i)=>segmentDistance(x,z,a,LAND_POLYGON[(i+1)%LAND_POLYGON.length])>=.8))return true;
  if(Math.hypot(x-GATE.main.x,z-GATE.main.z)<22)return true;
  return GATE.route.slice(1).some((b,i)=>segmentDistance(x,z,GATE.route[i],b)<8);
}
