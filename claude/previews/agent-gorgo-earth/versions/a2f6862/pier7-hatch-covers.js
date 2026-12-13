// N2 해치 덮개 두 방식. 선박 로컬 좌표(용골 y0, +Z 선수, +X 우현). 덮개 윗면은 갑판 화물 받침 높이(15.25)다.
//  - pontoon: 폰툰 판 2~3장. 크레인이 스프레더로 판을 집는다(N5가 크레인으로 구동). 여기서는 판을 개체로 두고 검토용 개방 연출만 제공한다.
//  - hydraulic: 선박이 스스로 여는 접이식. 해치 앞·뒤 끝에서 두 장씩 접혀 선다(경첩 + 유압 실린더).
// 해치 하나는 Group `hatch:Hxx`(userData.hatch)이고, 열림 정도는 progress 0(닫힘)~1(열림)로 다룬다.
import * as THREE from 'three';
export const COVER_TOP_Y=15.25,COVER_TYPES=['pontoon','hydraulic'];
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),clamp01=t=>Math.min(1,Math.max(0,t));
const PANELS={H01:2};export const pontoonPanelCount=id=>PANELS[id]||3;
export function addHatchCovers(body,{zones,type='pontoon',mat,beam}){
  if(!COVER_TYPES.includes(type))throw Error('Unknown hatch cover type '+type);
  const topM=mat('#4c7c58'),sideM=mat('#2f5238'),pocketM=mat('#1d2a22'),cleatM=mat('#d1a42f'),steelM=mat('#7c868b',{metalness:.3,roughness:.5}),rodM=mat('#c8ced2',{metalness:.5,roughness:.35});
  const hatches=new Map(),state=new Map(),progress=new Map();let quaySide=1;
  const mesh=(parent,name,size,pos,material)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;};
  for(const z of zones){
    const g=new THREE.Group();g.name='hatch:'+z.id;g.userData.hatch=z.id;g.userData.coverType=type;body.add(g);
    const cleats=new THREE.Group();cleats.name='cleats:'+z.id;g.add(cleats);
    for(const sx of[-1,1])for(let i=0;i<5;i++)mesh(cleats,'cleat:'+z.id,[.25,.2,.45],[sx*(z.width/2+.18),15.15,z.centreZ+(i-2)*z.length/5.2],cleatM);
    const rec={type,id:z.id,group:g,cleats,zone:z};hatches.set(z.id,rec);state.set(z.id,'closed');progress.set(z.id,0);
    if(type==='pontoon'){
      const n=pontoonPanelCount(z.id),w=z.width/n;rec.panels=[];
      for(let i=0;i<n;i++){
        const p=new THREE.Group();p.name=`pontoon:${z.id}-${i+1}`;p.userData={panelId:`P-${z.id}-${i+1}`,hatch:z.id,liftSpot:true};
        const x=-z.width/2+w*(i+.5);p.position.set(x,15.1,z.centreZ);g.add(p);
        mesh(p,'pontoon-top:'+z.id,[w-.05,.3,z.length],[0,0,0],topM);mesh(p,'pontoon-skirt:'+z.id,[w-.2,.5,z.length-.2],[0,-.4,0],sideM);
        for(const sx of[-1,1])for(const sz of[-1,1])mesh(p,'lifting-pocket',[.4,.03,.4],[sx*(w/2-.55),.155,sz*(z.length/2-.9)],pocketM);
        p.userData.closed={x:p.position.x,y:p.position.y,z:p.position.z};p.userData.index=i;rec.panels.push(p);
      }
    }else{
      const L=z.length,leaf=L/4-.02,hingeX=z.width/2+.35;rec.sets=[];
      // 유압 실린더는 해치 개구부 바깥 모서리(xr)에 둔다. 개구부 안에 두면 접혔을 때 개구부 안으로 기울어 크레인 화물 길을 막는다(N5).
      for(const end of[1,-1]){ // end=+1 선수 끝, -1 선미 끝
        const pivot=new THREE.Group();pivot.name=`hydraulic-leaf-a:${z.id}:${end>0?'fore':'aft'}`;pivot.position.set(0,15.1,z.centreZ+end*L/2);g.add(pivot);
        const a=mesh(pivot,'hatch-leaf-a:'+z.id,[z.width-.1,.3,leaf],[0,0,-end*leaf/2],topM);
        for(const sx of[-1,1])mesh(pivot,'hinge:'+z.id,[.5,.35,.5],[sx*hingeX,0,0],steelM);
        const pivotB=new THREE.Group();pivotB.name=`hydraulic-leaf-b:${z.id}:${end>0?'fore':'aft'}`;pivotB.position.set(0,.15,-end*leaf);pivot.add(pivotB);
        mesh(pivotB,'hatch-leaf-b:'+z.id,[z.width-.1,.3,leaf],[0,-.15,-end*(leaf/2+.02)],topM);
        for(const sx of[-1,1])mesh(pivotB,'hinge:'+z.id,[.5,.35,.5],[sx*hingeX,0,0],steelM);
        const xr=z.width/2+.25,base=new THREE.Vector3(xr,15.0,z.centreZ+end*(L/2+.12)),rod=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,1,8),rodM);rod.name='hydraulic-cylinder:'+z.id;rod.castShadow=true;g.add(rod);
        mesh(g,'cylinder-mount:'+z.id,[.4,.3,.4],[base.x,base.y,base.z],steelM);
        rec.sets.push({end,pivot,pivotB,rod,base,leaf,xr});
      }
    }
  }
  const setRod=(set)=>{const a=set.pivot,theta=a.rotation.x,L=set.leaf,e=set.end;
    // 가동 날개 A 아랫면 중앙 부착점(경첩 기준 y=-.15, z=-e*L/2)을 θ만큼 회전
    const y=-.15,zz=-e*L/2,cy=y*Math.cos(theta)-zz*Math.sin(theta),cz=y*Math.sin(theta)+zz*Math.cos(theta);
    const to=new THREE.Vector3(set.xr,a.position.y+cy,a.position.z+cz),dir=to.clone().sub(set.base),len=dir.length();
    set.rod.position.copy(set.base).addScaledVector(dir,.5);set.rod.scale.set(1,len,1);set.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());};
  function apply(id,p){const rec=hatches.get(id);rec.cleats.visible=p<=0;
    if(rec.type==='hydraulic'){const a=ease(p),b=ease(clamp01((p-.25)/.75));
      for(const s of rec.sets){s.pivot.rotation.x=s.end*a*Math.PI*.49;s.pivotB.rotation.x=s.end*b*Math.PI;setRod(s);}}
    else{ // 검토용 개방 연출: 판을 들어 올린 뒤 현측 밖 대기 자리로 옮긴다. 실제 개방은 N5가 크레인으로 판을 집어 안벽 거치장에 놓는다.
      const lift=ease(clamp01(p/.3)),move=ease(clamp01((p-.3)/.55)),down=ease(clamp01((p-.85)/.15));
      for(const panel of rec.panels){const c=panel.userData.closed,i=panel.userData.index,stackX=quaySide*(beam/2+4.5),stackY=19.6-down*3.4+i*.55;
        panel.position.set(c.x+(stackX-c.x)*move,c.y+4.2*lift+(stackY-c.y-4.2)*move*1,c.z);}}
  }
  for(const id of hatches.keys())apply(id,0);
  return {type,ids:[...hatches.keys()],hatch:id=>hatches.get(id)?.group||null,panelIds:id=>hatches.get(id)?.panels?.map(p=>p.userData.panelId)||[],panel:panelId=>{for(const h of hatches.values())for(const p of h.panels||[])if(p.userData.panelId===panelId)return p;return null;},
    setProgress(id,p,direction){if(!hatches.has(id))return false;const v=clamp01(Number(p));if(!Number.isFinite(v))return false;progress.set(id,v);apply(id,v);
      state.set(id,v<=0?'closed':v>=1?'open':direction==='closing'?'closing':'opening');return true;},
    progress:id=>progress.get(id)??null,state:id=>state.get(id)??null,setQuaySide(side){quaySide=side<0?-1:1;for(const id of hatches.keys())apply(id,progress.get(id));},
    allClosed:()=>[...state.values()].every(s=>s==='closed')};
}
