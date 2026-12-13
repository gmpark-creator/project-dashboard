// D1 v1 geometry in keel coordinates. Hull and datum remain drawing approximations.
import * as THREE from 'three';
import {SHIP_SPACE as S} from './data/pier7-ship-space.js';
export function addShipDetails(body, {mat, solid, outline, halfWidth, loa, beam, depth, mast}) {
  const box=(name,size,p,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.name=name;o.position.set(...p);o.castShadow=o.receiveShadow=true;body.add(o);return o;};
  const beamLine=(name,a,b,w,h,m)=>{const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const o=box(name,[w,h,d.length()],a.map((v,i)=>(v+b[i])/2),m);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.normalize());return o;};
  const rail=mat('#d8d4c8'),deck=mat('#6d7a6c'),white=mat('#eeeee8');
  const stairs=(name,a,b,n,w)=>{
    for(let i=0;i<n;i++){const top=a[1]+(b[1]-a[1])*(i+1)/n;
      const p=t=>[a[0]+(b[0]-a[0])*t,top-.09,a[2]+(b[2]-a[2])*t];
      const o=beamLine(name,p(i/n),p((i+1)/n),w,.18,rail);o.userData.stepTop=top;}
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
    for(const sign of[-1,1]){const off=[sign*dz/len*w/2,1.1,-sign*dx/len*w/2],start=a.map((v,i)=>v+(b[i]-v)*(.38/len)+off[i]),end=b.map((v,i)=>v+(a[i]-v)*(.38/len)+off[i]);beamLine(name+'-rail',start,end,.06,.06,rail);}
  };
  const clip=(zCut,sign)=>{const poly=outline(loa,beam),out=[];for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],inside=p=>sign*(p[1]-zCut)>=0;
    if(inside(a))out.push(a);if(inside(a)!==inside(b))out.push([a[0]+(b[0]-a[0])*(zCut-a[1])/(b[1]-a[1]),zCut]);
  }return out;};
  // Open side stairwells: a full raised slab would bury the main-to-poop treads.
  const aft=clip(-54,-1);aft.unshift([11.8,-49.5],[11.8,-54]);aft.push([-11.8,-54],[-11.8,-49.5]);
  const poop=solid(aft,depth,16.7-depth,deck);poop.name='poop-deck';body.add(poop);
  // Split perimeter at midship: openings are actual gaps, not labels on a closed wall.
  const pts=outline(loa,beam,.2);
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],parts=[];
    if(Math.abs(a[0])>13&&Math.abs(b[0])>13&&a[1]*b[1]<0){
      const at=z=>[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z],sign=Math.sign(a[1]);parts.push([a,at(sign*.8)],[at(-sign*.8),b]);
    }else parts.push([a,b]);
    const split=[],chocks=[-73,-40,40,66];
    for(const [p,q]of parts){const ts=[0,1];for(const z of[-49.5,68,...chocks.flatMap(z=>[z-.8,z+.8])]){const t=(z-p[1])/(q[1]-p[1]);if(t>0&&t<1)ts.push(t);}ts.sort((a,b)=>a-b);
      const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];for(let j=1;j<ts.length;j++)split.push([at(ts[j-1]),at(ts[j])]);}
    for(const [p,q]of split){const z=(p[1]+q[1])/2,y=z<-49.5?16.7:z>68?15:depth;
      if(!chocks.some(c=>Math.abs(z-c)<.8))beamLine('bulwark',[p[0],y+.43,p[1]],[q[0],y+.43,q[1]],.18,.86,mat('#2f858a'));
      else beamLine('chock-sill',[p[0],y+.1,p[1]],[q[0],y+.1,q[1]],.18,.2,mat('#2f858a'));
      beamLine('perimeter-rail',[p[0],y+1.1,p[1]],[q[0],y+1.1,q[1]],.1,.1,rail);}
  }
  const glass=new THREE.MeshStandardMaterial({color:'#1b3446',roughness:.25,metalness:.3,emissive:'#ffd98a',emissiveIntensity:0});
  for(let i=0;i<S.house.levelsY.length-1;i++){
    const lo=S.house.levelsY[i],hi=S.house.levelsY[i+1],w=i<3?23.2:i<5?21:19,z=-57.75+(i>=3?.5:0),len=i>=3?13.5:14.5,y=(lo+hi)/2;
    box('house-floor:'+i,[w,hi-lo,len],[0,y,z],white);box('house-deck:'+i,[w+.3,.16,len+.3],[0,hi,z],rail);
    const n=i===5?9:7;
    for(let c=0;c<n;c++)box('window-front',[1.3,i===5?1.25:.9,.07],[(c-(n-1)/2)*2.2,y+.15,z+len/2+.04],glass);
    for(const side of[-1,1])for(let c=0;c<5;c++)box('window-side',[.07,.9,1.3],[side*(w/2+.04),y+.15,z+(c-2)*2.2],glass);
  }
  box('bridge-wings',[26.3,.25,3.2],[0,30.4,-52],white);box('bridge-roof',[19.6,.25,13.9],[0,33.225,-57.25],rail);
  box('funnel',[4.2,4.3,3.2],[-4,31,-62],mat('#9c3a2e'));
  const mastBase=33.35,pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,mast-mastBase,10),rail);pole.name='radar-mast';pole.position.set(0,(mastBase+mast)/2,-56);body.add(pole);
  box('radar-yard',[7,.18,.18],[0,38,-56],rail);box('radar',[4.2,.3,.5],[0,mast-.6,-56],rail);
  for(const side of[-1,1]){
    box('lifeboat',[1.7,1.6,6],[side*12.1,24.2,-59],mat('#e0762c'));box('boat-davit',[.18,3,7],[side*12.8,24.6,-59],rail);
    stairs('main-poop-stair',[side*12.4,13.8,-49.5],[side*12.4,16.7,-54],16,1.2);
    box('side-walk',[1.2,.025,97],[side*12.4,13.815,-.5],mat('#8c997f'));
  }
  const floors=S.bridgeStairs.floorsY;
  for(let i=0;i<floors.length-1;i++){
    const lo=floors[i],hi=floors[i+1],mid=(lo+hi)/2;
    stairs('bridge-stair',[8,lo,-66.2],[5.2,mid,-66.2],8,1.2);
    box('stair-half-landing',[1.2,.18,2.8],[4.6,mid-.09,-67],rail);
    stairs('bridge-stair',[5.2,mid,-67.8],[8,hi,-67.8],8,1.2);
    box('stair-floor-landing',[1.2,.18,2.8],[8.6,hi-.09,-67],rail);
    box('stair-house-link',[1.2,.18,1.4],[8,hi-.09,-65.7],rail);
  }
  box('bridge-door',[1.05,2,.08],[8,31.4,-65.04],mat('#627f85'));
  const forecastle=solid(clip(68,1),depth,1.2,deck);forecastle.name='forecastle';body.add(forecastle);
  for(const side of[-1,1]){const route=S.foreWalkPoints.map(p=>[side*p[0],p[1]-.06,p[2]]);for(let i=1;i<route.length;i++)beamLine('fore-walk',route[i-1],route[i],1.2,.12,deck);}
  const anchors={};
  for(const [kind,entries]of Object.entries(S.anchors)){
    if(kind==='railOpening')continue;anchors[kind]={};
    for(const [side,pos]of Object.entries(entries)){
      const a=new THREE.Object3D();a.name='anchor:'+kind+':'+side;a.position.set(...pos);body.add(a);anchors[kind][side]=a;
      if(kind.includes('Winch')){
        const fore=kind==='foreWinch',cy=pos[1]+(fore?.85:0);
        box('winch-base',[2.8,fore?1.4:.3,2],[pos[0],fore?14.5:pos[1]-.45,pos[2]],mat('#39483f'));
        const drum=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,2,12),mat('#354149'));drum.name='winch-drum';drum.rotation.z=Math.PI/2;drum.position.set(pos[0],cy,pos[2]);body.add(drum);
        for(const dx of[-1,1]){const f=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.12,12),mat('#526358'));f.name='winch-flange';f.rotation.z=Math.PI/2;f.position.set(pos[0]+dx,cy,pos[2]);body.add(f);}
      }else if(kind.includes('Fairlead')){
        const x=kind==='springFairlead'?Math.sign(pos[0])*13.2:pos[0];
        box('fairlead-base',[1.25,.14,.8],[x,depth+.07,pos[2]],mat('#25282a'));
        for(const dz of[-.42,.42]){const roller=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.55,10),mat('#4d5354'));roller.name='fairlead-roller';roller.position.set(x,pos[1],pos[2]+dz);body.add(roller);}
      }
    }
  }
  const portal=new THREE.Object3D();portal.name='anchor:bridgePortal';portal.position.set(...S.bridgeStairs.portalKeel);body.add(portal);anchors.bridgePortal=portal;
  return {glass,anchors,bollards:[...Object.values(anchors.foreFairlead),...Object.values(anchors.aftFairlead)].map(a=>a.position.clone())};
}
