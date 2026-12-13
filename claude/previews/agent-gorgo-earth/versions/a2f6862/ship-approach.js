// 선박 클릭 → 곧바로 브릿지로 들어가지 않고, 그 배를 향해 달려드는 이동 연출(박사 지시 1, 2026-11-10).
// 카메라가 배를 향해 가속하며 다가가고(ease-in), 배 위치에 조준 링이 수축하며, 화면 가장자리에 속도선과 어두운 비네트가 번지고,
// 마지막에 흰 섬광으로 브릿지 입장 화면에 이어진다. 끝나면 호출한 쪽이 restore()로 원래 구도를 되돌릴 수 있다.
import * as THREE from 'three';
const CSS=`#ship-warp{position:fixed;inset:0;z-index:45;pointer-events:none;overflow:hidden;font-family:'Noto Sans KR','Malgun Gothic',sans-serif}
#ship-warp .sw-vig{position:absolute;inset:0;background:radial-gradient(ellipse at var(--cx,50%) var(--cy,50%),transparent 22%,#10303a 135%);opacity:0}
#ship-warp .sw-streaks{position:absolute;left:var(--cx,50%);top:var(--cy,50%);width:240vmax;height:240vmax;margin:-120vmax 0 0 -120vmax;opacity:0;background:repeating-conic-gradient(from 0deg,#ffffff00 0deg 5.2deg,#ffffffcc 5.4deg 5.9deg,#ffffff00 6.1deg 11deg);-webkit-mask:radial-gradient(circle,transparent 7%,#000 26%,#000 70%,transparent 72%);mask:radial-gradient(circle,transparent 7%,#000 26%,#000 70%,transparent 72%)}
#ship-warp .sw-ring{position:absolute;left:var(--cx,50%);top:var(--cy,50%);width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:4px solid var(--c,#ffce86);box-shadow:0 0 0 2px #fffef480,0 0 30px var(--c,#ffce86);opacity:0}
#ship-warp .sw-ring.two{border-width:2px}
#ship-warp .sw-cap{position:absolute;left:50%;bottom:13%;transform:translateX(-50%);padding:11px 22px;border-radius:30px;background:#2f4c45ee;color:#fffef4;font-size:15px;font-weight:800;letter-spacing:.01em;box-shadow:0 8px 28px #0006;white-space:nowrap;opacity:0;transition:opacity .2s}
#ship-warp .sw-cap small{display:block;font-size:11px;font-weight:600;color:#cfe3da;text-align:center;margin-top:2px}
#ship-warp .sw-flash{position:absolute;inset:0;background:#fffef4;opacity:0}
body.ship-approaching #labels,body.ship-approaching .ship-layer{transition:opacity .25s;opacity:.15}`;
const easeIn=t=>t*t*t,easeOut=t=>1-Math.pow(1-t,3),clamp01=t=>Math.min(1,Math.max(0,t));
let styled=false;
function overlay(color,name,sub,caption){
  if(!styled){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);styled=true;}
  document.getElementById('ship-warp')?.remove();
  const o=document.createElement('div');o.id='ship-warp';o.style.setProperty('--c',color||'#ffce86');
  o.innerHTML='<div class="sw-vig"></div><div class="sw-streaks"></div><div class="sw-ring"></div><div class="sw-ring two"></div><div class="sw-cap"></div><div class="sw-flash"></div>';
  const cap=o.querySelector('.sw-cap');cap.textContent=caption||('⚓ '+name+' 으로 이동 중');if(sub){const m=document.createElement('small');m.textContent=sub;cap.append(m);}
  document.body.append(o);document.body.classList.add('ship-approaching');return o;
}
// o={camera,controls,point:Vector3(배 위치),name,sub,color,endDist,dir?:Vector3(도착 때 카메라가 놓일 방향),duration?}
// 반환: Promise<{restore(), done(), saved}> — done()은 오버레이를 걷어낸다.
export function shipApproach(o){
  const {camera,controls,point}=o,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,dur=(reduce?.35:(o.duration||1.35))*1000;
  const saved={pos:camera.position.clone(),target:controls.target.clone(),fov:camera.fov,zoom:camera.zoom};
  const ov=overlay(o.color,o.name,o.sub,o.caption),vig=ov.querySelector('.sw-vig'),str=ov.querySelector('.sw-streaks'),rings=ov.querySelectorAll('.sw-ring'),cap=ov.querySelector('.sw-cap'),flash=ov.querySelector('.sw-flash');
  const dir=(o.dir||saved.pos.clone().sub(point)).clone().normalize(),endPos=point.clone().addScaledVector(dir,o.endDist||2),v=new THREE.Vector3();
  if(reduce){str.remove();}
  return new Promise(resolve=>{
    const t0=performance.now();
    function frame(now){
      const t=clamp01((now-t0)/dur),k=easeIn(t),m=easeOut(t);
      camera.position.lerpVectors(saved.pos,endPos,k);controls.target.lerpVectors(saved.target,point,easeOut(clamp01(t*1.6)));
      camera.fov=saved.fov*(1+.18*Math.sin(t*Math.PI)*(reduce?0:1)-0*m);camera.updateProjectionMatrix();camera.lookAt(controls.target);controls.update?.();
      v.copy(point).project(camera);const onScreen=v.z<1,cx=(v.x*.5+.5)*innerWidth,cy=(-v.y*.5+.5)*innerHeight;
      ov.style.setProperty('--cx',onScreen?cx+'px':'50%');ov.style.setProperty('--cy',onScreen?cy+'px':'50%');
      vig.style.opacity=(clamp01(t*1.4)*.85).toFixed(3);
      if(!reduce){str.style.opacity=(clamp01((t-.15)/.5)*.55*(1-clamp01((t-.88)/.12))).toFixed(3);str.style.transform=`scale(${(1+t*1.4).toFixed(3)}) rotate(${(t*14).toFixed(2)}deg)`;}
      rings.forEach((r,i)=>{const p=clamp01((t-i*.18)/(1-i*.18)),s=3.2-2.7*easeOut(p);r.style.opacity=(p>0?Math.sin(Math.min(1,p*1.15)*Math.PI)*.95:0).toFixed(3);r.style.transform=`scale(${s.toFixed(3)})`;});
      o.onProgress?.(t);
      cap.style.opacity=t>.05&&t<.93?1:0;
      flash.style.opacity=(clamp01((t-.82)/.18)).toFixed(3);
      if(t<1)requestAnimationFrame(frame);
      else resolve({saved,
        restore(){camera.position.copy(saved.pos);controls.target.copy(saved.target);camera.fov=saved.fov;camera.zoom=saved.zoom;camera.updateProjectionMatrix();camera.lookAt(controls.target);controls.update?.();},
        done(){document.body.classList.remove('ship-approaching');flash.style.transition='opacity .45s';flash.style.opacity=0;vig.style.transition='opacity .45s';vig.style.opacity=0;str.style.opacity=0;setTimeout(()=>ov.remove(),520);}});
    }
    requestAnimationFrame(frame);
  });
}
// 지도에 없는 배(목록에서 다른 지도 배를 고른 경우 등): 짧은 조준·섬광 연출만
export async function shipFlash(name,color){
  const ov=overlay(color,name),flash=ov.querySelector('.sw-flash'),cap=ov.querySelector('.sw-cap');cap.style.opacity=1;
  await new Promise(r=>{const t0=performance.now();(function f(n){const t=clamp01((n-t0)/520);flash.style.opacity=t.toFixed(3);if(t<1)requestAnimationFrame(f);else r();})(t0);});
  return {restore(){},done(){document.body.classList.remove('ship-approaching');flash.style.transition='opacity .45s';flash.style.opacity=0;setTimeout(()=>ov.remove(),520);}};
}

// 장소 입장(2026-11-11): 선박과 똑같은 연출을 부산·대한민국·세계 지도의 모든 장소 입장에 쓴다. 캡션만 장소용.
export const placeApproach=o=>shipApproach({color:'#ffce86',...o,caption:'📍 '+o.name+' 으로 들어가는 중'});
