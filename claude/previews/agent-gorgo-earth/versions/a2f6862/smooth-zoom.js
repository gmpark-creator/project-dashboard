// Wheel zoom has its own inertia; following a moving target must not reset it.
export function smoothZoom({camera,controls,element,onInput=()=>{},onDistance=()=>{}}){
 let remaining=0;const offset=camera.position.clone();
 function update(dt){if(!remaining||!controls.enabled)return;const current=camera.position.distanceTo(controls.target);if(current<.00001)return;
  const fraction=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-Math.min(.1,Math.max(0,dt))/.11),step=remaining*fraction;
  const distance=Math.max(controls.minDistance,Math.min(controls.maxDistance,current*Math.exp(step)));
  remaining-=step;if(Math.abs(remaining)<.0001||distance===controls.minDistance||distance===controls.maxDistance)remaining=0;
  offset.copy(camera.position).sub(controls.target).normalize();camera.position.copy(controls.target).addScaledVector(offset,distance);onDistance(distance);
 }
 function wheel(event){if(!controls.enabled||!controls.enableZoom||!event.deltaY||window.__gorgoInteriorOpen)return;const target=event.target;if(target!==element&&!element.contains(target)&&!target.closest?.('.map-label.pin,.globe-ship'))return;event.preventDefault();event.stopImmediatePropagation();
  const units=event.deltaMode===1?16:event.deltaMode===2?element.clientHeight:1,delta=Math.max(-480,Math.min(480,event.deltaY*units));
  remaining=Math.max(-2,Math.min(2,remaining+delta*.0015));onInput();
 }
 const surface=element.ownerDocument;surface.addEventListener('wheel',wheel,{capture:true,passive:false});
 return {update,stop(){remaining=0;},dispose(){surface.removeEventListener('wheel',wheel,true);}};
}
