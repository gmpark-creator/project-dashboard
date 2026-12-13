// 7부두 VesselCore 선박 보기 — 계약(vesselcore.berth-model/1) 기하 도우미. pier7-vc.js·pier7-vc-holds.js가 같이 쓴다.
// 계약은 "X 우현+, Y 기선 위, Z 선수+". three.js는 오른손 좌표라 선수(+z)를 볼 때 +x가 좌현 → 그릴 때 x = −X, 삼각형 감김을 바꾼다.
import * as THREE from 'three';

/** base64 묶음 → Float32Array | Uint32Array */
export function arr(p){const bin=atob(p.b64),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return p.dtype==='u32'?new Uint32Array(u8.buffer):new Float32Array(u8.buffer);}
/** 계약 메시 → three 기하(x 뒤집기 + 감김 바꾸기). colors는 sRGB 0~1 */
export function meshGeometry(mesh,colors=null){
 const P=arr(mesh.positions),I=arr(mesh.indices);
 for(let i=0;i<P.length;i+=3)P[i]=-P[i];
 for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));
 if(colors){const C=arr(colors),c=new THREE.Color();for(let i=0;i<C.length;i+=3){c.setRGB(C[i],C[i+1],C[i+2],THREE.SRGBColorSpace);C[i]=c.r;C[i+1]=c.g;C[i+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(C,3));}
 g.computeVertexNormals();return g;
}
/** 계약 상자 [X0,X1,Y0,Y1,Z0,Z1] → three 로컬 Box3 */
export function box3(b){return new THREE.Box3(new THREE.Vector3(-b[1],b[2],b[4]),new THREE.Vector3(-b[0],b[3],b[5]));}
/** 계약 상자 → three 상자 메시 */
export function boxMesh(b,mat,inset=0){const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.05,b[1]-b[0]-inset),Math.max(.05,b[3]-b[2]-inset),Math.max(.05,b[5]-b[4]-inset)),mat);m.position.set(-(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2);return m;}
/** 계약 상자 여러 개의 모서리 12개씩 → LineSegments용 위치 배열(three 로컬) */
export function boxEdges(boxes,inset=0){
 const out=new Float32Array(boxes.length*72);let k=0;
 for(const b of boxes){
  const x0=-b[1]+inset,x1=-b[0]-inset,y0=b[2]+inset,y1=b[3]-inset,z0=b[4]+inset,z1=b[5]-inset;
  for(const [a,c] of [[[x0,y0,z0],[x1,y0,z0]],[[x0,y1,z0],[x1,y1,z0]],[[x0,y0,z1],[x1,y0,z1]],[[x0,y1,z1],[x1,y1,z1]],
   [[x0,y0,z0],[x0,y1,z0]],[[x1,y0,z0],[x1,y1,z0]],[[x0,y0,z1],[x0,y1,z1]],[[x1,y0,z1],[x1,y1,z1]],
   [[x0,y0,z0],[x0,y0,z1]],[[x1,y0,z0],[x1,y0,z1]],[[x0,y1,z0],[x0,y1,z1]],[[x1,y1,z0],[x1,y1,z1]]]){out.set(a,k);out.set(c,k+3);k+=6;}
 }
 return out;
}
/** 글자 판(항상 카메라를 보는 Sprite). h: 세계 높이(m), fixed면 거리와 상관없이 화면에서 같은 크기(h = 화면 높이 비율 단위, 0.017 ≈ 800px 화면에서 15px) */
export function textSprite(text,{h=1.2,fg='#10202c',bg='rgba(244,247,250,.92)',border=null,bold=true,fixed=false}={}){
 const pad=18,fs=64,c=document.createElement('canvas'),x=c.getContext('2d'),font=`${bold?'bold ':''}${fs}px 'Malgun Gothic','Noto Sans KR',Arial,sans-serif`;
 x.font=font;const w=Math.ceil(x.measureText(text).width)+pad*2;c.width=Math.min(2048,w);c.height=fs+pad*1.6;
 x.font=font;x.fillStyle=bg;const r=c.height*.32;x.beginPath();x.roundRect(1,1,c.width-2,c.height-2,r);x.fill();
 if(border){x.strokeStyle=border;x.lineWidth=5;x.stroke();}
 x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,c.height/2+3,c.width-pad);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,sizeAttenuation:!fixed}));s.scale.set(h*c.width/c.height,h,1);s.renderOrder=6;s.userData.text=text;return s;
}
