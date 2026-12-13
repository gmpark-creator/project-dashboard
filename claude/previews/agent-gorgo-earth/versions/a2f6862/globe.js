import {makePerson} from './people.js';
import {createWorldLandmarks} from './world-landmarks.js';
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {smoothZoom} from './smooth-zoom.js';
import {initPlaceList} from './place-list.js';
import {initAiUI} from './ai-ui.js';
import {createEarth} from './earth-renderer.js';
import {createOrbitalFlight} from './orbital-flight.js';
import {enterWorldOffice,leaveWorldOffice} from './world-offices.js';
import {renderShipCatalogue} from './ship-catalogue.js';
import {hasShipPosition,stateText,destinationText} from './ship-status.js';
import {enterShipBridge,refreshShipBridge} from './ship-bridge.js';
import {attachHover} from './hover-card.js';
import {shipCardContent} from './ship-card.js';
import {shipApproach,placeApproach} from './ship-approach.js';

const R=10,$=id=>document.getElementById(id),clamp=THREE.MathUtils.clamp;
export const globePoint=(lon,lat,r=R)=>{const a=THREE.MathUtils.degToRad(lon),b=THREE.MathUtils.degToRad(lat);return new THREE.Vector3(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)).multiplyScalar(r);};
export async function initGlobe(){
 const state={ready:false,map:'world',frames:0,selected:null,speedMode:'normal'},places={},pins=[],shipPins=[];let shipData=[],shipEnvelope=null,selectedShipMmsi=null,last=0,shipSource='live',overviewMode=true,arrivalTimer=null,currentPlace=null;
 const load=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return url.endsWith('.bin')?r.arrayBuffer():r.json();};
 try{
 document.body.classList.add('globe-view');
 const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href='globe.css';document.head.append(stylesheet);
 const [meta,buffer,data]=await Promise.all(['data/world-meta.json','data/world-terrain.bin','data/world-places.json'].map(load)),heights=new Int16Array(buffer);
 const elevation=(lon,lat)=>{const x=clamp(Math.round((lon+180)/360*meta.nx),0,meta.nx),y=clamp(Math.round((85-clamp(lat,-85,85))/170*meta.nz),0,meta.nz);return Math.abs(lat)>85?(lat<0?1800:0):heights[y*(meta.nx+1)+x];};
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2.0));renderer.toneMappingExposure=1.18;renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;$('scene').append(renderer.domElement);
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.02,300);const overview=()=>R/Math.sin(Math.atan(Math.tan(THREE.MathUtils.degToRad(19))*Math.min(1,innerWidth/innerHeight)))*1.24;camera.position.copy(globePoint(115,22,overview()));
 const safePoint=(lon,lat)=>{if(elevation(lon,lat)>0)return globePoint(lon,lat,1);for(let k=1;k<=8;k++)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=lon+Math.cos(a)*k*.25,y=clamp(lat+Math.sin(a)*k*.25,-89,89);if(elevation(x,y)>0)return globePoint(x,y,1);}return globePoint(lon,lat,1);};
 const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=R+1.2;controls.maxDistance=150;controls.minPolarAngle=.001;controls.maxPolarAngle=Math.PI-.001;controls.update();
 $('loading-status').textContent='지구의 표면과 대기를 준비하고 있어요';
 const earth=await createEarth({scene,renderer,radius:R}),{terrain}=earth;
 const landmarks=createWorldLandmarks({scene,camera,radius:R,project:globePoint});
 function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),2200);}
 function enterKorea(){clearTimeout(arrivalTimer);orbitalFlight.cancel();const url='./?map=korea';if(window.GorgoHandoff)window.GorgoHandoff.leave(renderer.domElement,'korea',url);else location.href=url;}
 function enterBusan(){clearTimeout(arrivalTimer);orbitalFlight.cancel();const url='./?map=busan';if(window.GorgoHandoff)window.GorgoHandoff.leave(renderer.domElement,'busan',url);else location.href=url;}
 function marker(id,name,point,ship=false){const el=document.createElement('button');el.type='button';el.className=ship?'globe-ship':'map-label pin';el.textContent=ship?'●':name;el.title=name;el.setAttribute('aria-label',name);if(id)el.dataset.place=id;$('labels').append(el);const row={el,point,id,name};(ship?shipPins:pins).push(row);return row;}
 for(const p of data.places){places[p.id]={...p};const row=marker(p.id,p.name+(p.company?' · '+p.company:''),globePoint(p.lon,p.lat,R+.12));row.el.onclick=()=>rideTo(p.id);row.landmark=landmarks.add(p);row.el.classList.add('landmark-pin');row.el.style.setProperty('--landmark-accent',row.landmark.model.userData.accent);}
 const agent=makePerson({});agent.scale.setScalar(.22);agent.position.copy(safePoint(129.04,35.1).multiplyScalar(R+.03));agent.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),agent.position.clone().normalize());scene.add(agent);
 const keys=new Set();let walkTarget=null;const ray=new THREE.Raycaster();
 const setAgent=normal=>{const height=elevation(THREE.MathUtils.radToDeg(Math.atan2(normal.x,normal.z)),THREE.MathUtils.radToDeg(Math.asin(clamp(normal.y,-1,1))));agent.position.copy(normal).multiplyScalar(R+Math.min(6500,Math.max(0,height))*.000018+.015);agent.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);};
 const isLand=normal=>elevation(THREE.MathUtils.radToDeg(Math.atan2(normal.x,normal.z)),THREE.MathUtils.radToDeg(Math.asin(clamp(normal.y,-1,1))))>0;
 addEventListener('keydown',e=>{if(window.__gorgoInteriorOpen||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);walkTarget=null;e.preventDefault();}});addEventListener('keyup',e=>keys.delete(e.code));for(const button of document.querySelectorAll('#mobile-pad button')){const code={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD'}[button.dataset.move];button.onpointerdown=e=>{e.preventDefault();keys.add(code);};for(const event of ['pointerup','pointercancel','pointerleave'])button.addEventListener(event,()=>keys.delete(code));}addEventListener('blur',()=>keys.clear());
 let down;renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!down||orbitalFlight.active||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const picked=landmarks.pick(ray);if(picked){rideTo(picked);return;}const hit=ray.intersectObject(terrain)[0];if(hit){const normal=hit.point.clone().normalize();if(isLand(normal)){walkTarget=normal;currentPlace=null;}else toast('바다는 비행기로 이동하세요.');}});
 let officePending=false;
 async function openOffice(id){if(officePending||window.__gorgoInteriorOpen||state.selected!==id)return;officePending=true;keys.clear();walkTarget=null;zoom.stop();controls.enabled=false;try{await enterWorldOffice(places[id],{onExit(){keys.clear();walkTarget=null;controls.enabled=true;last=performance.now();},onError:toast});}finally{officePending=false;if(!window.__gorgoInteriorOpen)controls.enabled=true;}}
 function arrived(id){currentPlace=id;landmarks.arrive(id);toast(places[id].name+' 도착');if(places[id].enter==='korea')arrivalTimer=setTimeout(enterKorea,700);else enterOfficeFx(id);}
 // 장소 입장 연출(선박 입장과 같은 이동 연출) 뒤에 사무실로 들어간다. 연출이 실패해도 입장은 한다.
 let enteringOffice=false;
 async function enterOfficeFx(id){const p=places[id];if(!p||enteringOffice||officePending||window.__gorgoInteriorOpen){openOffice(id);return;}enteringOffice=true;const enabled=controls.enabled;let fx=null;
  try{controls.enabled=false;const pt=globePoint(p.lon,p.lat,R+.04),len=camera.position.length();
   fx=await placeApproach({camera,controls,point:pt,dir:pt.clone().normalize().multiplyScalar(.85).add(camera.position.clone().sub(pt).normalize().multiplyScalar(.15)),endDist:Math.max(1.5,(len-R)*.3),name:p.name,sub:p.company||p.region||''});}
  catch(error){console.error(error);}
  finally{enteringOffice=false;openOffice(id);if(fx){fx.restore();fx.done();}if(!officePending&&!window.__gorgoInteriorOpen)controls.enabled=enabled;}}
 const orbitalFlight=createOrbitalFlight({scene,camera,controls,radius:R,overview,onArrive(id,normal){setAgent(normal);agent.visible=true;arrived(id);}});
 function rideTo(id){const p=places[id];if(!p||orbitalFlight.active||window.__gorgoInteriorOpen||officePending)return;clearTimeout(arrivalTimer);walkTarget=null;keys.clear();zoom.stop();overviewMode=false;for(const d of document.querySelectorAll('dialog[open]'))d.close();state.selected=id;
  const from=agent.position.clone().normalize(),to=safePoint(p.lon,p.lat);
  if(from.angleTo(to)<.002){setAgent(to);arrived(id);return;}
  agent.visible=false;orbitalFlight.begin({id,from,to,originName:currentPlace?places[currentPlace].name:from.angleTo(safePoint(129.04,35.1))<.01?'BUSAN':'현재 위치',destinationName:p.name,fast:state.speedMode==='fast',reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});toast(p.name+'(으)로 비행합니다');}
 function homeView(){if(window.__gorgoInteriorOpen)leaveWorldOffice();zoom.stop();clearTimeout(arrivalTimer);overviewMode=true;orbitalFlight.cancel();agent.visible=true;walkTarget=null;keys.clear();camera.position.normalize().multiplyScalar(overview());controls.target.set(0,0,0);controls.update();}
 const zoom=smoothZoom({camera,controls,element:renderer.domElement,onInput:()=>overviewMode=false});controls.addEventListener('start',()=>{orbitalFlight.releaseCamera();overviewMode=false;});
 const heading=document.createElement('section');heading.className='globe-heading';heading.innerHTML='<small>GORGO · WORLD</small><h1>세계 지도</h1><p>드래그로 회전 · 스크롤로 확대<br>번호를 선택해 다음 목적지로</p><output aria-label="지구 중심 위도와 경도"></output>';document.body.append(heading);
 const coordinates=heading.querySelector('output');
 const navigation=document.createElement('nav');navigation.className='globe-navigation';navigation.setAttribute('aria-label','지구 보기 조절');
 for(const [label,title,action] of [['N','북쪽을 위로, 처음 구도로',()=>{zoom.stop();homeView();camera.position.copy(globePoint(115,22,overview()));controls.update();}],['+','지구 확대',()=>renderer.domElement.dispatchEvent(new WheelEvent('wheel',{deltaY:-200,bubbles:true,cancelable:true}))],['−','지구 축소',()=>renderer.domElement.dispatchEvent(new WheelEvent('wheel',{deltaY:200,bubbles:true,cancelable:true}))],['⊙','지구 전체 보기',()=>{zoom.stop();homeView();}]]){const button=document.createElement('button');button.type='button';button.textContent=label;button.title=title;button.setAttribute('aria-label',title);button.onclick=action;navigation.append(button);}document.body.append(navigation);
 const attribution=document.querySelector('.attribution');if(attribution)attribution.textContent='NASA Blue Marble · Mapzen · © OpenStreetMap';
 $('map-switch').textContent='대한민국 지도로';$('map-switch').onclick=enterKorea;
 // 박사 지시 3: 세계 → 부산 이동(전에는 대한민국 지도로만 갈 수 있었다)
 const busanSwitch=document.createElement('button');busanSwitch.id='busan-switch';busanSwitch.className='map-switch busan-switch';busanSwitch.type='button';busanSwitch.textContent='부산 지도로';busanSwitch.setAttribute('aria-label','부산 상세 지도로 전환');busanSwitch.onclick=enterBusan;document.body.append(busanSwitch);$('speed-mode').onclick=()=>{state.speedMode=state.speedMode==='fast'?'normal':'fast';$('speed-mode').textContent=state.speedMode==='fast'?'속도 3×':'속도 1×';};
 for(const id of ['work-open','sync-dot'])if($(id))$(id).hidden=true;document.querySelector('.drop-guide')?.remove();initAiUI({clearMovement(){},toast});
 const css=document.createElement('style');css.textContent='.globe-ship{position:absolute;pointer-events:auto;width:14px;height:14px;padding:0;background:transparent;border:0;color:#ffce86;font-size:11px;line-height:14px;text-shadow:0 0 3px #173841;transform:translate(-50%,-50%)}.globe-info{position:absolute;left:22px;bottom:42px;max-width:280px;padding:16px;background:#fffdf0ed;color:#304d40;border-radius:12px;z-index:15;font-size:12px}.globe-info button{padding:8px;margin-top:10px;border-radius:7px;background:#345b4d;color:white}';document.head.append(css);
 const info=document.createElement('aside');info.className='globe-info';info.hidden=true;document.body.append(info);
 const shipsButton=document.createElement('button');shipsButton.id='ships-open';shipsButton.className='ships-open';shipsButton.style.cssText='position:absolute;left:22px;bottom:20px;z-index:14;border-radius:20px;padding:10px 15px;background:#fff8df;color:#36594c';shipsButton.textContent='선박';if(shipSource==='snapshot')shipsButton.textContent+=' \u00b7 \uc800\uc7a5\ubcf8';document.body.append(shipsButton);
 const shipDialog=document.createElement('dialog');shipDialog.id='ships-dialog';shipDialog.className='ships-dlg';document.body.append(shipDialog);
 // 박사 지시 1: 눌러도 곧바로 들어가지 않고, 지구 위 그 배를 향해 다가가는 연출 뒤에 브릿지로 들어간다.
 let boarding=false;
 async function boardShip(s){if(boarding||window.__gorgoInteriorOpen||officePending)return;boarding=true;const enabled=controls.enabled;let fx=null;
  try{clearTimeout(arrivalTimer);orbitalFlight.cancel();keys.clear();walkTarget=null;zoom.stop();controls.enabled=false;
   if(hasShipPosition(s)){const p=globePoint(s.lng,s.lat,R+.04),len=camera.position.length();
    fx=await shipApproach({camera,controls,point:p,dir:p.clone().normalize().multiplyScalar(.85).add(camera.position.clone().sub(p).normalize().multiplyScalar(.15)),endDist:Math.max(1.5,(len-R)*.3),name:s.name,sub:stateText(s),color:s.color});}
   const ok=await enterShipBridge(s,{source:shipSource,stale:shipEnvelope?.stale,onRefresh:refreshShips,beforeEnter(){clearTimeout(arrivalTimer);orbitalFlight.cancel();agent.visible=true;keys.clear();walkTarget=null;zoom.stop();controls.enabled=false;},onExit(){fx?.restore();keys.clear();walkTarget=null;controls.enabled=enabled;last=performance.now();}});
   if(!ok){fx?.restore();controls.enabled=enabled;}
  }catch(error){fx?.restore();controls.enabled=enabled;toast('브릿지를 열지 못했습니다. 다시 시도해주세요.');console.error(error);}
  finally{fx?.done();boarding=false;}}
 function selectShip(s,{focus=true}={}){if(!hasShipPosition(s))return;selectedShipMmsi=String(s.mmsi);info.replaceChildren();const name=document.createElement('b'),note=document.createElement('p'),destination=document.createElement('p'),reported=document.createElement('p'),identity=document.createElement('p'),board=document.createElement('button'),close=document.createElement('button');name.textContent=s.name;note.className='ship-speed';note.textContent=[s.fleetLabel||s.fleet,stateText(s)].filter(Boolean).join(' · ');destination.className='ship-destination';destination.textContent=destinationText(s);reported.textContent=s.updatedAt?new Date(s.updatedAt).toLocaleString('ko-KR'):'위치 시각 미상';identity.textContent=['MMSI '+s.mmsi,s.imo?'IMO '+s.imo:'',s.callsign,s.flag].filter(Boolean).join(' · ');board.type='button';board.textContent='브릿지 입장';board.onclick=()=>boardShip(s);close.textContent='닫기';close.onclick=()=>{info.hidden=true;selectedShipMmsi=null;};info.append(name,note,destination,reported,identity,board,close);info.hidden=false;if(focus){camera.position.copy(globePoint(s.lng,s.lat,camera.position.length()));controls.update();}}
 function openShipList(){renderShipCatalogue(shipDialog,{data:shipEnvelope,source:shipSource,onSelect:selectShip,onBoard:boardShip});if(!shipDialog.open)shipDialog.showModal();}
 shipsButton.onclick=openShipList;
 async function refreshShips(){let d;try{d=await load('/api/ais');shipSource='live';}catch{if(shipEnvelope)d={...shipEnvelope,stale:true};else try{d=await load('data/ais-snapshot.json');shipSource='snapshot';}catch{return;}}shipEnvelope=d;shipData=(d.ships||[]).map(s=>d.stale?{...s,unavailable:true}:s);shipEnvelope={...d,ships:shipData};refreshShipBridge(shipEnvelope,shipSource);for(const r of shipPins)r.el.remove();shipPins.length=0;for(const s of shipData){if(!hasShipPosition(s))continue;const pin=marker(null,s.name,globePoint(s.lng,s.lat,R+.04),true);pin.mmsi=String(s.mmsi);pin.el.style.color=s.color||'#ffce86';pin.el.setAttribute('aria-label',s.name+' · '+stateText(s)+' · 브릿지 입장');pin.el.onclick=()=>boardShip(s);attachHover(pin.el,()=>shipCardContent(s));}shipsButton.textContent='선박 '+shipData.length+'척';if(shipSource==='snapshot')shipsButton.textContent+=' · 저장본';if(shipDialog.open)openShipList();if(selectedShipMmsi&&!info.hidden){const selected=shipData.find(s=>String(s.mmsi)===selectedShipMmsi);if(selected&&hasShipPosition(selected))selectShip(selected,{focus:false});else{info.hidden=true;selectedShipMmsi=null;}}}
 refreshShips().then(()=>{const wanted=new URLSearchParams(location.search).get('ship');const found=shipData.find(s=>String(s.mmsi)===wanted);if(found)selectShip(found);});const poll=setInterval(refreshShips,120000);addEventListener('pagehide',()=>clearInterval(poll),{once:true});
 function labels(){for(const row of [...pins,...shipPins]){
  if(row.landmark){const s=row.landmark.screen;row.el.style.display=s.visible?'':'none';if(s.visible){row.el.style.left=s.badgeX+'px';row.el.style.top=s.badgeY+'px';row.el.classList.toggle('selected',state.selected===row.id);}continue;}
  if(row.mmsi)row.el.classList.toggle('selected',row.mmsi===selectedShipMmsi);const point=row.point.clone(),visible=point.clone().normalize().dot(camera.position.clone().sub(point))>0;point.project(camera);const shown=visible&&Math.abs(point.x)<1.05&&Math.abs(point.y)<1.05;row.el.style.display=shown?'':'none';if(shown){row.el.style.left=(point.x*.5+.5)*innerWidth+'px';row.el.style.top=(-point.y*.5+.5)*innerHeight+'px';}
 }}
 function animate(now){requestAnimationFrame(animate);const dt=Math.min(.1,(now-last)/1000||.016);last=now;
  if(window.__gorgoInteriorOpen)return;
  orbitalFlight.update(now);
  if(!orbitalFlight.active&&!document.querySelector('dialog[open]')){const n=agent.position.clone().normalize(),next=n.clone(),speed=dt*.025*(state.speedMode==='fast'?3:1);if(walkTarget){const angle=n.angleTo(walkTarget);next.lerp(walkTarget,Math.min(1,speed/Math.max(.00001,angle))).normalize();if(angle<.002)walkTarget=null;}else if(keys.size){currentPlace=null;const east=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0);east.addScaledVector(n,-east.dot(n)).normalize();const north=new THREE.Vector3().crossVectors(n,east).normalize();next.addScaledVector(north,speed*((keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0))).addScaledVector(east,speed*((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0))).normalize();}if(isLand(next))setAgent(next);else walkTarget=null;}
  zoom.update(dt);controls.update();orbitalFlight.afterCamera();earth.update(camera);landmarks.update(dt,now,state.selected,orbitalFlight.active?orbitalFlight.plane:null);labels();
  if(agent.visible){const distance=camera.position.distanceTo(agent.position),unitsPerPixel=2*distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/innerHeight;agent.scale.setScalar(Math.min(.22,24*unitsPerPixel/.7));}
  const latitude=THREE.MathUtils.radToDeg(Math.asin(camera.position.y/camera.position.length())),longitude=THREE.MathUtils.radToDeg(Math.atan2(camera.position.x,camera.position.z));coordinates.textContent=Math.abs(latitude).toFixed(1)+'° '+(latitude>=0?'N':'S')+'  /  '+Math.abs(longitude).toFixed(1)+'° '+(longitude>=0?'E':'W');
  renderer.render(scene,camera);state.frames++;if(state.frames===2)window.GorgoHandoff?.finish();
 }
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);if(overviewMode)camera.position.normalize().multiplyScalar(overview());orbitalFlight.resize();});
 window.__gorgoEarth={map:'world',state,places,camera,controls,terrain,earthVisuals:earth,renderer,agent,landmarks,plane:orbitalFlight.plane,orbitalFlight,project:globePoint,rideTo,riding:()=>orbitalFlight.active,homeView,enterKorea,globeRadius:R,elevation,onLand:(lon,lat)=>elevation(lon,lat)>0};window.__gorgoShips={get count(){return shipData.length;},get source(){return shipSource;},reload:refreshShips,open:openShipList,ships:()=>shipData.map(s=>({...s,visible:hasShipPosition(s),pos:hasShipPosition(s)?globePoint(s.lng,s.lat,R+.04).toArray():null}))};
 initPlaceList({previewFor(id){const landmark=landmarks.entries.get(id);if(landmark)return {src:`assets/world-previews/${id}.webp`,alt:landmark.model.userData.name};}});
 state.ready=true;$('loading').classList.add('done');requestAnimationFrame(animate);
 }catch(error){console.error(error);$('loading-status').textContent='지구를 불러오지 못했어요: '+error.message;}
}
