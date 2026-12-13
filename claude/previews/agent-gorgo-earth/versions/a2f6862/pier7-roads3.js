// r2 R1 도로 v3 (internal/designs/2026-11-15-pier7-terminal-ops-v2/r2-process-split.md 5장). 아직 앱·하역 제어기에 연결하지 않는다.
//  - 순환 도로: 서 x40.5 / 남 z-42.5 / 동 x245 / 북 z-190, 모퉁이 반경 12. 방향은 기존과 같다(서쪽 변은 안벽 쪽으로, 남쪽 변은 동쪽으로).
//  - 72 작업 차로(x34): 북쪽 도로 x52.5에서 갈라져 안쪽 북서 모퉁이를 돌고, x34로 내려와 안쪽 남서 모퉁이를 돈 뒤
//    완만한 S자(반경 24)로 남쪽 순환 도로 x70에 합류한다.
//    설계 문서의 "z-71 앞 합류"는 쓰지 않는다: x34→x40.5로 옮겨 타는 순간 18.5m 차체 꼬리가 안벽 쪽으로 휘어
//    72번 배 앞 리치스태커 띠(u60~160)를 침범한다(약 u65~100). 남서 모퉁이는 N4-3에서 띠 바깥(u<60)으로 확인한 궤적이다.
//  - 73 작업 차로(z-36): 남쪽 순환 도로 x76에서 S자로 갈라져, x176에서 S자로 x200에 합류한다. 싣는 자리 x130(R3에서 x166→130: 배 앞 리치스태커 이동 거리).
//    72 합류(x70)와 73 갈라짐(x76) 사이는 한 줄로 지나는 짧은 공용 구간이다(교차 없음).
//  - 야적장 대기줄: 남쪽 순환 도로 맨 앞 x223.75, 73 합류 구간(x176~211)을 비우고 그 뒤 x166.6부터.
//  - 야적장 앞: 동쪽 도로 x245, 야드 v2의 쓸 수 있는 통로마다 1곳. 벌크 패드 앞: 동쪽 도로 z-56(첫 야적장 앞과 자리가 겹쳐 함께 쓸 수 없음).
// S자는 반경 24의 원호 두 개다. 반경 12 S자는 기울어진 차체 모서리가 73번 띠(z-32)까지 닿는다.
import {createTrafficLayout,makePath,line,arc,footprint} from './pier7-traffic.js';

export const ROADS3=Object.freeze({
  ring:{west:40.5,south:-42.5,east:245,north:-190,radius:12},
  sRadius:24,laneShift:6.5,
  shuttle:{length:18.5,width:3.2,gap:3},
  lane72:{x:34,divergeX:52.5,exitZ:-36,stops:[-105,-126.5,-148,-169.5],loadingU:[100,160]},
  lane73:{z:-36,divergeX:76,mergeX:200,stops:[130,110],loadingX:[100,168]}, // R3: 싣는 자리를 띠 가운데 쪽(x130)으로. 그 뒤 한 자리(x110), 더 뒤는 남서 합류 구간이라 서지 않는다
  queueX:[223.75,166.6,145.1,123.6],
  frontX:245,frontStraight:[-178,-54.5],bulkFrontZ:-56,
  rsBands:{72:{u:[60,160],standV:26.24},73:{u:[52,168],standV:26}},
  rsSweep:Math.hypot(5.5,2.2),
});
const R=ROADS3;
const theta=Math.acos(1-R.laneShift/2/R.sRadius),sLen=2*R.sRadius*Math.sin(theta);
// +x로 달리며 z를 dz(±6.5)만큼 옮기는 S자: 두 원호가 가운데에서 맞닿는다.
function sBend(x,z,dz){const r=R.sRadius,t=theta,s=Math.sign(dz);
  return s<0?[arc(x,z-r,r,Math.PI/2,Math.PI/2-t),arc(x+2*r*Math.sin(t),z+dz+r,r,-Math.PI/2-t,-Math.PI/2)]
    :[arc(x,z+r,r,-Math.PI/2,-Math.PI/2+t),arc(x+2*r*Math.sin(t),z+dz-r,r,Math.PI/2+t,Math.PI/2)];}
export function createRoads3(){
  const ring=createTrafficLayout({westX:R.ring.west,southZ:R.ring.south}),wx=R.ring.west,sz=R.ring.south,L72=R.lane72,L73=R.lane73;
  // 72: 북쪽 도로(x52.5) → 안쪽 북서 모퉁이(중심 46,-178) → x34 → 안쪽 남서 모퉁이(중심 46,-48) → z-36 → S자 → 남쪽 순환 도로
  const c72=L72.x+12,mergeX72=c72+sLen;
  const lane72=makePath([line([L72.divergeX,R.ring.north],[c72,R.ring.north]),arc(c72,R.ring.north+12,12,-Math.PI/2,-Math.PI),line([L72.x,R.ring.north+12],[L72.x,L72.exitZ-12]),
    arc(c72,L72.exitZ-12,12,Math.PI,Math.PI/2),...sBend(c72,L72.exitZ,sz-L72.exitZ)]);
  const mergeX73=L73.mergeX-sLen;
  const lane73=makePath([...sBend(L73.divergeX,sz,L73.z-sz),line([L73.divergeX+sLen,L73.z],[mergeX73,L73.z]),...sBend(mergeX73,L73.z,sz-L73.z)]);
  const lanes={
    72:{berth:72,path:lane72,from:[L72.divergeX,R.ring.north],to:[mergeX72,sz],fromPos:ring.loopPosition(L72.divergeX,R.ring.north),toPos:ring.loopPosition(+mergeX72.toFixed(6),sz),
      stops:L72.stops.map((z,i)=>({id:'lane72:'+i,x:L72.x,z,yaw:0,u:-z,loading:i===0})),straight:{x:L72.x,z0:R.ring.north+12,z1:L72.exitZ-12}},
    73:{berth:73,path:lane73,from:[L73.divergeX,sz],to:[L73.mergeX,sz],fromPos:ring.loopPosition(L73.divergeX,sz),toPos:ring.loopPosition(L73.mergeX,sz),
      stops:L73.stops.map((x,i)=>({id:'lane73:'+i,x,z:L73.z,yaw:Math.PI/2,u:x,loading:i===0})),straight:{z:L73.z,x0:L73.divergeX+sLen,x1:mergeX73}},
  };
  // 공용 구간: 72 합류 끝(x70.1)과 73 갈라짐(x76) 사이. 갈라짐·합류는 통행권으로 한 대씩 지난다(R3).
  const junctions=[
    {id:'diverge72',kind:'diverge',lane:72,at:lanes[72].from,ringPos:lanes[72].fromPos},
    {id:'merge72',kind:'merge',lane:72,at:lanes[72].to,ringPos:lanes[72].toPos},
    {id:'diverge73',kind:'diverge',lane:73,at:lanes[73].from,ringPos:lanes[73].fromPos},
    {id:'merge73',kind:'merge',lane:73,at:lanes[73].to,ringPos:lanes[73].toPos},
  ];
  const queue=R.queueX.map((x,i)=>({id:'yardQueue:'+i,x,z:sz,yaw:Math.PI/2,ringPos:ring.loopPosition(x,sz),head:i===0}));
  const bulkFront={id:'bulkFront',x:R.frontX,z:R.bulkFrontZ,yaw:Math.PI,ringPos:ring.loopPosition(R.frontX,R.bulkFrontZ)};
  // 야적장 앞: yard v2 통로(접근선 z를 3m 안에서 묶음)의 가운데. 셔틀 차체가 동쪽 도로 직선 안에 들어가야 쓴다.
  function yardFronts(yard){const cols=yard.columns(),zs=[...new Set(cols.map(c=>+c.approach.z.toFixed(3)))].sort((a,b)=>b-a),clusters=[];
    for(const z of zs){const last=clusters.at(-1);if(last&&Math.abs(last.at(-1)-z)<3)last.push(z);else clusters.push([z]);}
    const half=R.shuttle.length/2,[zLo,zHi]=R.frontStraight;
    return clusters.map((zsC,index)=>{const zMid=zsC.reduce((a,b)=>a+b,0)/zsC.length,usable=zMid<=zHi-half&&zMid>=zLo+half;
      return {index,id:'yardFront:'+index,zMid,usable,approaches:zsC,columns:cols.filter(c=>zsC.some(z=>Math.abs(z-c.approach.z)<1e-3)).map(c=>c.id),
        x:R.frontX,z:zMid,yaw:Math.PI,ringPos:usable?ring.loopPosition(R.frontX,zMid):null,stand:{x:R.frontX-7.75,z:zMid,yaw:Math.PI/2},
        sharesWith:usable&&Math.abs(zMid-R.bulkFrontZ)<R.shuttle.length+.5?['bulkFront']:[]};});}
  const shuttleBox=(x,z,yaw)=>footprint(x,z,yaw,R.shuttle.length,R.shuttle.width);
  // 배 앞 리치스태커 띠: 서는 구간(u)과 회전 원(반경 5.92)을 덮는 직사각형(월드 좌표)
  function rsBand(berth){const b=R.rsBands[berth],w=R.rsSweep,u0=b.u[0]-w,u1=b.u[1]+w,v0=b.standV-w,v1=b.standV+w;
    return berth===72?{x0:v0,x1:v1,z0:-u1,z1:-u0}:{x0:u0,x1:u1,z0:-v1,z1:-v0};}
  // 셔틀 싣는 자리(박사 4차 지시 이후): 배 가운데(갱웨이) 앞. 차체가 작업 차로 직선 위에 있고 배 앞 리치스태커 띠 안이어야 한다.
  //  72: x34 직선 u48~178 → 가운데 u57.25~168.75 ∩ 띠 u60~160. 73: z-36 직선 x100.1~175.9 → x109.4~166.6 ∩ 띠 x52~168.
  //  뒤에 기다리는 자리는 21.5m 간격으로 상류 쪽, 직선 위이면서 남서 합류 구간(J1, x100까지) 밖에서만.
  const half=R.shuttle.length/2,step=R.shuttle.length+R.shuttle.gap;
  const headRange={72:[Math.max(R.rsBands[72].u[0],48+half),Math.min(R.rsBands[72].u[1],178-half)],73:[Math.max(R.rsBands[73].u[0],L73.divergeX+sLen+half),Math.min(R.rsBands[73].u[1],mergeX73-half)]};
  function headFor(berth,mid){const [a,b]=headRange[berth],u=Math.min(b,Math.max(a,mid)),f=berth===72?[L72.x,-u]:[u,L73.z];return {u,x:f[0],z:f[1]};}
  function stopsFor(berth,headU){const out=[];for(let k=0;k<4;k++){const u=berth===72?headU+k*step:headU-k*step;if(berth===72?u>178-half+1e-6:u<L73.divergeX+sLen+half-1e-6)break;out.push(berth===72?{x:L72.x,z:-u,yaw:0,u}:{x:u,z:L73.z,yaw:Math.PI/2,u});}return out;}
  return {ring,lanes,junctions,queue,bulkFront,yardFronts,shuttleBox,rsBand,headFor,stopsFor,sBendLength:sLen,sBendAngle:theta};
}
