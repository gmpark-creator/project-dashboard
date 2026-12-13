import * as THREE from 'three';
import {makePerson} from './people.js';
import {SHIP_SPACE as S} from './data/pier7-ship-space.js';

// Follow the model's side walk, poop stair and named bridge stair dimensions.
// Port-side boarding uses the stern passage; it never cuts across a cargo hatch.
export function pilotDeckRoute(side){
  const x=side*12.4,p=[[x,13.8,-30],[x,13.8,-49.5],[x,16.7,-54]];
  if(side<0)p.push([x,16.7,-72],[12.4,16.7,-72]);
  p.push([12.4,16.7,-66.2],[8,16.7,-66.2]);
  const f=S.bridgeStairs.floorsY;
  for(let i=0;i<f.length-1;i++){const lo=f[i],hi=f[i+1],mid=(lo+hi)/2;p.push([5.2,mid,-66.2],[4.6,mid,-67],[5.2,mid,-67.8],[8,hi,-67.8],[8.6,hi,-67],[8,hi,-66.2]);}
  p.push([8,30.4,-65.04]);return p;
}
export function samplePilotPath(points,u){
  const lengths=points.slice(1).map((p,i)=>new THREE.Vector3(...p).distanceTo(new THREE.Vector3(...points[i]))),total=lengths.reduce((a,b)=>a+b,0);let d=Math.max(0,Math.min(1,u))*total;
  for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1)return new THREE.Vector3(...points[i]).lerp(new THREE.Vector3(...points[i+1]),lengths[i]?d/lengths[i]:0);d-=lengths[i];}
  return new THREE.Vector3(...points[0]);
}
export function createPilotActor(root){
  const person=makePerson({suit:'#24384d',sleeve:'#24384d',pants:'#202f42',vest:'#f29a35',hat:{type:'peak',color:'#263a56'},npc:true,goggles:false});
  const box=new THREE.Box3().setFromObject(person);person.scale.multiplyScalar(1.75/(box.max.y-box.min.y));person.name='p7-crew:pilot';person.visible=false;root.add(person);let state=null;
  return {
    update(v,pose,boat){
      const O=v.berth===72?[-1,0]:[0,1],side=Math.sign(Math.cos(pose.yaw)*O[0]-Math.sin(pose.yaw)*O[1])||1,model=v.entry.model;
      // VesselCore 배(entry.hull)면 공통 모델 기준 경로를 그 배 폭·길이·갑판 높이에 맞춰 늘이고 줄인다(공통 모델은 그대로)
      const hb=v.entry.hull,D=S.dimensions,fit=hb?([x,y,z])=>[x*hb.beam/D.beam,y+hb.deckY-D.depth,z*hb.loa/D.loa]:p=>p;
      model.updateWorldMatrix(true,false);const world=p=>model.localToWorld(new THREE.Vector3(...fit(p)));
      const deck=pilotDeckRoute(side),ladder=[side*(S.dimensions.beam/2+.1),S.dimensions.draftDefault+1.3,-30];
      const boardingDuration=v.kind==='arrive'?150:120;
      let p,action;
      if(v.t<30){p=new THREE.Vector3(boat[0]-Math.sin(pose.yaw)*4,1.5,boat[1]-Math.cos(pose.yaw)*4);action='boat';}
      else if(v.t<55){const a=new THREE.Vector3(boat[0]-Math.sin(pose.yaw)*4,1.5,boat[1]-Math.cos(pose.yaw)*4);p=a.lerp(world(ladder),(v.t-30)/25);action='boarding';}
      else if(v.t<75){p=world(ladder).lerp(world(deck[0]),(v.t-55)/20);action='ladder';}
      else if(v.t<boardingDuration){p=world(samplePilotPath(deck,(v.t-75)/(boardingDuration-75)).toArray());action='toBridge';}
      else if(v.kind==='arrive'&&v.phase==='gangway'){
        const start=v.route.at(-2).t,u=(v.t-start)/(v.duration-start),inward=-side;
        const path=[...deck].reverse();path.push([side*12.4,13.8,0],[inward*12.4,13.8,0]);
        // Cross at the gangway's deliberately empty midship strip, not through cargo.
        const shore=new THREE.Vector3(v.berth===72?1.8:pose.x,3,v.berth===72?pose.z:-1.8);
        p=u<.9?world(samplePilotPath(path,u/.9).toArray()):world(path.at(-1)).lerp(shore,(u-.9)/.1);action='disembarking';
      }else if(v.kind==='depart'&&v.t>v.duration-100){
        const u=(v.t-(v.duration-100))/100,path=[...deck].reverse();path.push(ladder);
        p=u<.9?world(samplePilotPath(path,u/.9).toArray()):world(ladder).lerp(new THREE.Vector3(boat[0]-Math.sin(pose.yaw)*4,1.5,boat[1]-Math.cos(pose.yaw)*4),(u-.9)/.1);action=u<.9?'toBoat':'disembarking';
      }else{p=world(deck.at(-1));action='bridge';}
      person.position.copy(p);person.rotation.y=pose.yaw;person.visible=true;
      const moving=!['bridge','boat'].includes(action);for(const [i,l]of (person.userData.legs||[]).entries())l.rotation.x=moving?Math.sin(v.t*8+i*Math.PI)*.4:0;
      state={role:'pilot',key:v.kind+':'+v.berth,berth:v.berth,x:p.x,y:p.y,z:p.z,state:action,moving,text:'도선사 · '+({boat:'도선 보트',boarding:'승선 준비',ladder:'사다리 승선',toBridge:'브릿지로 이동',bridge:'브릿지 도선',toBoat:'보트로 복귀',disembarking:'하선'}[action])};
    },
    hide(){person.visible=false;state=null;},snapshot:()=>state&&({...state}),person
  };
}
