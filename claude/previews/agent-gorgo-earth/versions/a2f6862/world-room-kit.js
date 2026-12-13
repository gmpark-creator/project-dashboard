// Original miniature architecture. All assets are local procedural geometry/textures.
import * as THREE from 'three';
import {box,cyl,sph,mat,canvasTex,grp,P,viewTexture} from './rooms.js';
export {box,cyl,sph,grp,P};

export function beam(r,a,b,width,color){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),m=box(r,width,start.distanceTo(end),width,0,0,0,color);
 m.position.copy(start).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;
}
export function surface(r,w,h,x,y,z,texture,ry=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:texture,roughness:.9}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;r.add(m);return m;}
export function floor(r,kind,a,b){
 const texture=canvasTex(1024,768,(c,w,h)=>{
  c.fillStyle=a;c.fillRect(0,0,w,h);
  if(kind==='tatami'){
   for(let row=0;row<3;row++)for(let col=0;col<5;col++){
    const x=col*w/5,y=row*h/3,tw=w/5,th=h/3;c.fillStyle=(row+col)%2?a:b;c.fillRect(x,y,tw,th);
    c.strokeStyle='rgba(70,85,48,.17)';c.lineWidth=1;for(let i=0;i<th;i+=4){c.beginPath();c.moveTo(x+6,y+i);c.lineTo(x+tw-6,y+i);c.stroke();}
    c.strokeStyle='#4c5d48';c.lineWidth=10;c.strokeRect(x+5,y+5,tw-10,th-10);
   }
  }else if(kind==='parquet'){
   c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);
   for(let y=-24;y<24;y++)for(let x=-12;x<12;x++){const xx=x*100+(y%2)*50,yy=y*24;c.fillStyle=['#b09264','#c3a87b',a,b][Math.abs(x+y)%4];c.fillRect(xx,yy,98,22);c.fillStyle='rgba(70,42,20,.08)';c.fillRect(xx+3,yy+6,90,1);}
   c.restore();c.strokeStyle=b;c.lineWidth=18;c.strokeRect(24,24,w-48,h-48);
  }else if(kind==='deck'){
   for(let i=0;i<22;i++){c.fillStyle=i%2?a:b;c.fillRect(0,i*h/22,w,h/22-2);c.strokeStyle='#454f4d';for(let x=0;x<8;x++){c.strokeRect(x*w/7+(i%2)*35,i*h/22,w/7,h/22);}}
  }else{
   const n=kind==='terracotta'?12:8,s=w/n;
   for(let y=0;y<h/s;y++)for(let x=0;x<n;x++){c.fillStyle=(x+y)%2?a:b;c.fillRect(x*s+1,y*s+1,s-2,s-2);}
   if(kind==='mosaic'){
    const cols=['#476f7c','#e7cc8f','#b57350','#748c70'];for(let i=0;i<100;i++){const t=i*Math.PI*2/100,x=w*.51+Math.cos(t)*w*.3,y=h*.55+Math.sin(t)*h*.3;c.save();c.translate(x,y);c.rotate(t);c.fillStyle=cols[i%4];c.fillRect(-10,-10,20,20);c.restore();}
   }
  }
 });
 const m=box(r,10,.2,7,0,-.1,0,new THREE.MeshStandardMaterial({map:texture,roughness:.86}));m.name='floor';return m;
}
export function walls(r,height,back,left=back,trim='#b5a184'){
 box(r,10.2,height,.2,0,height/2,-3.6,back);box(r,.2,height,7,-5.1,height/2,0,left);
 for(const [y,h]of[[.1,.2],[height-.05,.24]]){box(r,10.2,h,.26,0,y,-3.48,trim);box(r,.26,h,7,-4.98,y,0,trim);}
}
export function brickwork(r,width,height,x,y,z,color,ry=0){
 const texture=canvasTex(768,384,(c,w,h)=>{c.fillStyle='#b7a58c';c.fillRect(0,0,w,h);for(let row=0;row<12;row++)for(let col=-1;col<15;col++){c.fillStyle=(row+col)%3===0?color:'#9c6d55';c.fillRect(col*60+(row%2)*30,row*32,57,29);}});
 return surface(r,width,height,x,y,z,texture,ry);
}
export function arch(r,x,bottom,z,width,height,trim,view,ry=0,pointed=false){
 const g=grp(r,x,bottom,z,ry),radius=width/2,spring=height-radius;
 const shape=new THREE.Shape();shape.moveTo(-radius,0);shape.lineTo(radius,0);shape.lineTo(radius,spring);
 if(pointed){shape.quadraticCurveTo(radius*.8,height*.85,0,height);shape.quadraticCurveTo(-radius*.8,height*.85,-radius,spring);}
 else shape.absarc(0,spring,radius,0,Math.PI,false);
 shape.lineTo(-radius,0);
 const geo=new THREE.ShapeGeometry(shape,24),m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:viewTexture(view)}));
 const uv=geo.getAttribute('uv'),p=geo.getAttribute('position');for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+radius)/width,p.getY(i)/height);m.position.z=.012;g.add(m);
 box(g,.1,spring,.16,-radius,spring/2,.06,trim);box(g,.1,spring,.16,radius,spring/2,.06,trim);box(g,width+.18,.1,.24,0,.01,.1,trim);
 const pts=[];for(let i=0;i<=24;i++){const t=i/24;if(pointed){const xx=(t<.5?1:-1)*radius*Math.pow(Math.abs(1-2*t),.7),yy=spring+radius*(1-Math.pow(Math.abs(1-2*t),1.3));pts.push([xx,yy,.06]);}else pts.push([Math.cos(t*Math.PI)*radius,spring+Math.sin(t*Math.PI)*radius,.06]);}
 for(let i=1;i<pts.length;i++)beam(g,pts[i-1],pts[i],.1,trim);
 box(g,.045,height-.1,.06,0,(height-.1)/2,.09,trim);box(g,width,.05,.06,0,spring*.65,.09,trim);return g;
}
export function windowGrid(r,x,y,z,w,h,wood,view,columns=4,rows=3){
 const g=grp(r,x,y,z);surface(g,w,h,0,0,.01,viewTexture(view));
 for(let i=0;i<=columns;i++)box(g,i===0||i===columns?.11:.045,h+.12,.14,-w/2+i*w/columns,0,.09,wood);
 for(let i=0;i<=rows;i++)box(g,w+.12,i===0||i===rows?.11:.045,.14,0,-h/2+i*h/rows,.09,wood);return g;
}
export function ring(r,x,y,z,radius,color,ry=0,tube=.055){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,48),mat(color));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;r.add(m);return m;}
export function column(r,x,z,height,stone,gold){
 cyl(r,.14,height-.3,x,height/2,z,stone);for(const [y,rr,h]of[[.1,.26,.2],[.3,.19,.08],[height-.25,.21,.12],[height-.1,.28,.15]])cyl(r,rr,h,x,y,z,y>.3?gold:stone);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;beam(r,[x+Math.cos(a)*.145,.42,z+Math.sin(a)*.145],[x+Math.cos(a)*.145,height-.42,z+Math.sin(a)*.145],.015,gold);}
}
export function plaque(r,title,sub,color,trim,y=3.0,z=-1.15){const g=grp(r,-4.85,y,z,Math.PI/2);P.poster(g,0,0,0,0,2.1,.65,title,sub,color,trim);}
export function reception(r,{x=-2.6,z=-1.35,wood='#67523d',trim='#b79e6b',height=.7,style='panel'}={}){
 const g=grp(r,x,0,z);box(g,2.7,height,.65,0,height/2,0,wood);box(g,2.85,.07,.8,0,height+.035,0,trim);
 for(const xx of[-.9,0,.9]){box(g,.73,height*.65,.025,xx,height*.47,.34,style==='panel'?trim:wood);box(g,.66,height*.54,.025,xx,height*.47,.36,wood);}
 // A modest ledger and a desk lamp keep the host visible.
 box(g,.48,.025,.33,.65,height+.09,.05,'#ece4cb');cyl(g,.07,.03,-.8,height+.08,.02,trim);cyl(g,.018,.32,-.8,height+.24,.02,trim);cyl(g,.17,.09,-.8,height+.42,.02,trim);return g;
}
export function seat(r,x,z,color,wood='#5e4a35',width=.8){const g=grp(r,x,0,z);box(g,width,.16,.6,0,.42,0,color);box(g,width,.6,.12,0,.75,.26,color);for(const xx of[-width/2+.08,width/2-.08]){box(g,.07,.38,.5,xx,.19,0,wood);box(g,.1,.12,.6,xx,.66,0,wood);}return g;}
export function rug(r,x,z,w,d,a,b){const texture=canvasTex(768,512,(c,cw,ch)=>{c.fillStyle=a;c.fillRect(0,0,cw,ch);c.strokeStyle=b;c.lineWidth=12;c.strokeRect(18,18,cw-36,ch-36);c.lineWidth=3;c.strokeRect(40,40,cw-80,ch-80);for(let i=0;i<12;i++){c.save();c.translate(66+i*(cw-132)/11,65);c.rotate(Math.PI/4);c.fillStyle=b;c.fillRect(-5,-5,10,10);c.restore();}});const m=surface(r,w,d,x,.012,z,texture);m.rotation.x=-Math.PI/2;return m;}
export function chandelier(r,x,z,height,color){
 const g=grp(r,x,height,z);cyl(g,.025,.5,0,.1,0,color);const ringMesh=ring(g,0,-.17,0,.42,color);ringMesh.rotation.x=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,xx=Math.cos(a)*.43,zz=Math.sin(a)*.43;beam(g,[0,-.27,0],[xx,-.15,zz],.035,color);cyl(g,.055,.15,xx,-.06,zz,'#fff2c9');sph(g,.045,xx,.04,zz,'#edc47e');const crystal=sph(g,.05,xx,-.32,zz,'#e4e4d6');crystal.scale.y*=1.8;}return g;
}
export function portal(r,wood,trim,{height=2.5,round=false,shoji=false}={}){
 const g=grp(r,-4.91,0,2.2);box(g,.15,height+.15,1.45,0,(height+.15)/2,0,trim);box(g,.055,height,1.25,.09,height/2,0,wood);
 for(const zz of[-.5,.5])box(g,.035,height-.18,.055,.13,height/2,zz,trim);
 if(round){ring(g,.145,height*.65,0,.27,trim,Math.PI/2);const glass=new THREE.Mesh(new THREE.CircleGeometry(.23,24),mat('#97b6b9'));glass.rotation.y=Math.PI/2;glass.position.set(.15,height*.65,0);g.add(glass);}
 else if(shoji){for(let i=1;i<5;i++)box(g,.04,.035,1.1,.14,i*height/5,0,trim);box(g,.04,height,.035,.14,height/2,0,trim);}
 else for(const yy of[height*.3,height*.72]){box(g,.025,height*.3,.85,.13,yy,0,trim);box(g,.025,height*.26,.77,.15,yy,0,wood);}
 sph(g,.045,.18,1.02,.39,trim);return g;
}
export function catalogueStand(r,texture,index,count,wood,trim){
 const g=grp(r,4.12,0,-2.0+(count===1?0:index/(count-1)*2.05),-.6);
 box(g,.68,.12,.55,0,.06,0,wood);box(g,.45,.85,.32,0,.53,0,wood);box(g,.5,.06,.37,0,.88,0,trim);
 const display=grp(g,0,1.23,0);display.rotation.x=-.18;box(display,.86,1.08,.1,0,0,0,trim);
 const screen=surface(display,.75,.96,0,0,.06,texture);screen.material.emissive=new THREE.Color('#fff');screen.material.emissiveMap=texture;screen.material.emissiveIntensity=.22;return g;
}
// Bake only opaque static colour meshes; interaction targets and textured panels
// remain independent. Hundreds of masonry/lattice pieces become a few draw calls.
export function bake(r){
 r.updateMatrixWorld(true);const inverse=r.matrixWorld.clone().invert(),buckets=new Map(),remove=[];
 r.traverse(m=>{if(!m.isMesh||!m.material?.isMaterial||m.material.map||m.material.transparent)return;const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,m.matrixWorld));if(!buckets.has(m.material))buckets.set(m.material,[]);buckets.get(m.material).push(geo);remove.push(m);});
 for(const m of remove)m.removeFromParent();
 for(const [material,list]of buckets){const merged=new THREE.BufferGeometry();for(const key of['position','normal','uv']){if(!list.every(g=>g.getAttribute(key)))continue;const size=list[0].getAttribute(key).itemSize,length=list.reduce((n,g)=>n+g.getAttribute(key).array.length,0),array=new Float32Array(length);let offset=0;for(const g of list){array.set(g.getAttribute(key).array,offset);offset+=g.getAttribute(key).array.length;}merged.setAttribute(key,new THREE.BufferAttribute(array,size));}const m=new THREE.Mesh(merged,material);m.castShadow=m.receiveShadow=true;r.add(m);for(const g of list)g.dispose();}
}
