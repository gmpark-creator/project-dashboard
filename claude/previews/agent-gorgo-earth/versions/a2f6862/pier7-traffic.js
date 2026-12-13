// Metre paths and footprint checks shared by shuttles and yard equipment.
import * as THREE from 'three';
const P=(x,z)=>new THREE.Vector3(x,0,z),EPS=1e-8;
export function footprint(x,z,yaw,length,width){const f=[Math.sin(yaw),Math.cos(yaw)],s=[Math.cos(yaw),-Math.sin(yaw)];return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+f[0]*a*length/2+s[0]*b*width/2,z+f[1]*a*length/2+s[1]*b*width/2]);}
export function polygonsOverlap(a,b,margin=0){for(const shape of[a,b])for(let i=0;i<shape.length;i++){const p=shape[i],q=shape[(i+1)%shape.length],nx=-(q[1]-p[1]),nz=q[0]-p[0],len=Math.hypot(nx,nz),project=poly=>poly.map(v=>(v[0]*nx+v[1]*nz)/len),u=project(a),v=project(b);if(Math.max(...u)<=Math.min(...v)+EPS-margin||Math.max(...v)<=Math.min(...u)+EPS-margin)return false;}return true;}
export const rectPolygon=b=>[[b.x0,b.z0],[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1]];
export function footprintBox(poly){return {x0:Math.min(...poly.map(p=>p[0])),x1:Math.max(...poly.map(p=>p[0])),z0:Math.min(...poly.map(p=>p[1])),z1:Math.max(...poly.map(p=>p[1]))};}
export function line(a,b){return new THREE.LineCurve3(P(...a),P(...b));}
export function bend(a,c1,c2,b){return new THREE.CubicBezierCurve3(P(...a),P(...c1),P(...c2),P(...b));}
export function arc(cx,cz,r,a,b){return {getLength:()=>Math.abs(b-a)*r,getPointAt:t=>P(cx+Math.cos(a+(b-a)*t)*r,cz+Math.sin(a+(b-a)*t)*r),getTangentAt:t=>P(-Math.sin(a+(b-a)*t)*Math.sign(b-a),Math.cos(a+(b-a)*t)*Math.sign(b-a))};}
export function makePath(curves){const parts=curves.filter(c=>c.getLength()>.001).map(c=>({curve:c,length:c.getLength()})),length=parts.reduce((n,c)=>n+c.length,0);
  function sample(distance){let d=THREE.MathUtils.clamp(distance,0,length);for(let i=0;i<parts.length;i++){const c=parts[i];if(d<=c.length||i===parts.length-1){const t=THREE.MathUtils.clamp(d/c.length,0,1),p=c.curve.getPointAt(t),dir=c.curve.getTangentAt(t);return {x:p.x,z:p.z,yaw:Math.atan2(dir.x,dir.z)};}d-=c.length;}throw Error('Empty terminal route');}
  return {parts,length,sample};
}
// 순환 차로 배치: 서쪽 차로 x=westX, 남쪽 차로 z=southZ, 동쪽 x=245, 북쪽 z=-190, 모서리 반경 12.
// 기본 배치(22,-24)는 단일 장비 검증이 쓰고, 안벽 안쪽 차로(34,-36)는 N4 하역이 쓴다.
function buildLoopLayout(westX,southZ){
  const wx=westX,sz=southZ,R=12,A=sz-R+178,B=233-(wx+R),q=Math.PI*R/2,clampWest=z=>THREE.MathUtils.clamp(z,-178,sz-R),clampSouth=x=>THREE.MathUtils.clamp(x,wx+R,233);
  const TERMINAL_LOOP=makePath([line([wx,-178],[wx,sz-R]),arc(wx+R,sz-R,R,Math.PI,Math.PI/2),line([wx+R,sz],[233,sz]),arc(233,sz-R,R,Math.PI/2,0),line([245,sz-R],[245,-178]),arc(233,-178,R,0,-Math.PI/2),line([233,-190],[wx+R,-190]),arc(wx+R,-178,R,-Math.PI/2,-Math.PI)]);
  function loopPosition(x,z){
    if(Math.abs(x-wx)<.001&&z>=-178&&z<=sz-R)return z+178;
    if(Math.abs(z-sz)<.001&&x>=wx+R&&x<=233)return A+q+x-(wx+R);
    if(Math.abs(x-245)<.001&&z<=sz-R&&z>=-178)return A+q+B+q+(sz-R)-z;
    if(Math.abs(z+190)<.001&&x<=233&&x>=wx+R)return A+q+B+q+A+q+233-x;
    throw Error('Point outside terminal loop '+x+','+z);
  }
  function sliceLoop(from,to){let distance=(to-from+TERMINAL_LOOP.length)%TERMINAL_LOOP.length;if(distance<.1)distance=0;return {getLength:()=>distance,getPointAt:t=>{const p=TERMINAL_LOOP.sample((from+t*distance)%TERMINAL_LOOP.length);return P(p.x,p.z);},getTangentAt:t=>{const p=TERMINAL_LOOP.sample((from+t*distance)%TERMINAL_LOOP.length);return P(Math.sin(p.yaw),Math.cos(p.yaw));}};}
  function quayRoute(point,west){const [x,z]=point;return west?{
    arrive:line([wx,clampWest(z-24)],[x,z]),depart:line([x,z],[wx,clampWest(z+24)]),entry:[wx,clampWest(z-24)],exit:[wx,clampWest(z+24)],yaw:0
  }:{arrive:bend([clampSouth(x-24),sz],[x-12,sz],[x-12,z],[x,z]),depart:bend([x,z],[x+12,z],[x+12,sz],[clampSouth(x+24),sz]),entry:[clampSouth(x-24),sz],exit:[clampSouth(x+24),sz],yaw:Math.PI/2};}
  function connectRoute(from,to){const asCurves=p=>p.parts?p.parts.map(s=>s.curve):[p];return makePath([...asCurves(from.depart),sliceLoop(loopPosition(...from.exit),loopPosition(...to.entry)),...asCurves(to.arrive)]);}
  function routeFromLoop(point,to){return connectRoute({depart:line(point,point),exit:point},to);}
  return {westX:wx,southZ:sz,TERMINAL_LOOP,loopPosition,quayRoute,connectRoute,routeFromLoop,laneCorners:[[wx,sz],[245,sz],[245,-190],[wx,-190]]};
}
const DEFAULT_LAYOUT=buildLoopLayout(22,-24);
export const TERMINAL_LOOP=DEFAULT_LAYOUT.TERMINAL_LOOP,loopPosition=DEFAULT_LAYOUT.loopPosition,quayRoute=DEFAULT_LAYOUT.quayRoute,connectRoute=DEFAULT_LAYOUT.connectRoute,routeFromLoop=DEFAULT_LAYOUT.routeFromLoop;
export const createTrafficLayout=({westX=22,southZ=-24}={})=>{if(!(westX>=22&&westX<=60)||!(southZ>=-60&&southZ<=-24))throw Error('Traffic layout outside the supported range');return buildLoopLayout(westX,southZ);};
export function yardRoute(z,bulk=false){const x=bulk?294:264;return {
  arrive:makePath([arc(257,z+12,12,Math.PI,Math.PI*1.5),line([257,z],[x,z])]),
  depart:makePath([arc(x,z-12,12,Math.PI/2,-Math.PI/2),line([x,z-24],[257,z-24]),arc(257,z-36,12,Math.PI/2,Math.PI)]),
  entry:[245,z+12],exit:[245,z-36],point:[x,z],yaw:Math.PI/2};}
export function parkingRoute(index){const x=270+index*9,arrival=makePath([arc(257,-56,12,Math.PI,Math.PI*1.5),line([257,-68],[x-12,-68]),arc(x-12,-56,12,-Math.PI/2,0),line([x,-56],[x,-42])]);return {arrive:arrival,entry:[245,-56],exit:[245,-56],point:[x,-42],yaw:0};}
export function reversePath(path){return {length:path.length,sample:d=>{const p=path.sample(path.length-d);return {...p,yaw:p.yaw+Math.PI};}};}
export function pathMinimumRadius(path){let min=Infinity;const delta=.4;for(let d=delta;d<path.length-delta;d+=delta){const a=path.sample(d-delta),b=path.sample(d),c=path.sample(d+delta),ab=Math.hypot(a.x-b.x,a.z-b.z),bc=Math.hypot(b.x-c.x,b.z-c.z),ac=Math.hypot(a.x-c.x,a.z-c.z),twiceArea=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x));if(twiceArea>1e-8)min=Math.min(min,ab*bc*ac/(2*twiceArea));}return min;}
