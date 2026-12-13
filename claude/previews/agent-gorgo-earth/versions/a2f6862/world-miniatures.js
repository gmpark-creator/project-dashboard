import * as THREE from 'three';
import {toyKit,toyMaterial,bakeMiniature,softShadow,starGeometry} from './miniature-kit.js';

// Small architectural scenes that read from orbit and hold up in a close-up.
export const miniatureStyles={
 korea:{name:'한국 · 한옥',accent:'#57765e',features:['curved-eaves','timber-columns','stone-courtyard']},
 moscow:{name:'모스크바 · 크렘린',accent:'#965e4d',features:['kremlin-wall','spasskaya-clock-tower','green-spire']},
 vladivostok:{name:'블라디보스토크 · 금각교',accent:'#647f81',features:['cable-bridge','harbour-station','stone-quay']},
 london:{name:'런던 · 웨스트민스터',accent:'#928169',features:['elizabeth-tower','gothic-windows','parliament-wing']},
 papendrecht:{name:'네덜란드 · 풍차와 운하',accent:'#776f57',features:['turning-windmill','dutch-gables','canal']},
 murmansk:{name:'무르만스크 · 쇄빙선',accent:'#6a8085',features:['icebreaker','harbour-beacon','arctic-quay']},
 shanghai:{name:'상하이 · 동방명주',accent:'#8b5d5e',features:['oriental-pearl','steel-supports','pudong-skyline']},
 tokyo:{name:'도쿄 · 일본식 성곽',accent:'#56665c',features:['japanese-keep','tiled-hipped-roofs','white-plaster-stone-wall']},
 barcelona:{name:'바르셀로나 · 사그라다 파밀리아',accent:'#9a8768',features:['sagrada-spires','stone-facade','rose-window']},
};

export function buildWorldMiniature(id){
 const spec=miniatureStyles[id];if(!spec)throw Error('Unknown world miniature: '+id);
 const model=new THREE.Group();model.name='world-miniature:'+id;model.userData={id,...spec,style:'terrain-architecture'};
 const {box,ball,cylinder,rod,ring,mesh}=toyKit(model),animated=[];
 const ivory='#eee5cc',stone='#c6b18c',slate='#394e5b',timber='#76503c',dark='#243e47',green='#638454',copper='#426759',gold='#c0a166';
 const winter=id==='murmansk';
 const footprint=[[-.84,-.39],[-.68,-.63],[.56,-.63],[.86,-.39],[.86,.35],[.64,.63],[-.60,.63],[-.84,.39]];
 const slab=(points,y,h,color,bevel=.018)=>{
  const shape=new THREE.Shape();
  points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel*.65,bevelSegments:2,curveSegments:3});
  geometry.rotateX(-Math.PI/2);return mesh(geometry,color,0,y,0);
 };
 const ground=id==='moscow'||id==='barcelona'?'#c5b595':winter?'#dce5e2':'#aebc91';
 slab(footprint.map(([x,z])=>[x*.97,z*.96]),.018,.105,winter?'#657e86':'#59665c',.027);
 slab(footprint,.113,.055,ground,.006);
 softShadow(model,1.58,1.10,.33).position.y=.173;
 const cube=new THREE.BoxGeometry(1,1,1);
 const block=(w,h,d,x,y,z,color)=>{const part=mesh(cube,color,x,y,z);part.scale.set(w,h,d);return part;};
 const paving=(x,z,w,d,nx,nz)=>{
  block(w,.012,d,x,.179,z,stone);
  for(let i=1;i<nx;i++)block(.006,.002,d,x-w/2+i*w/nx,.186,z,ivory);
  for(let i=1;i<nz;i++)block(w,.002,.006,x,.186,z-d/2+i*d/nz,ivory);
 };
 const water='#467f90',foam='#a8c8c5';
 const waterfront=(points,ripples)=>{
  slab(points,.172,.009,water,0);
  for(const [x,z,w] of ripples)block(w,.002,.008,x,.183,z,foam);
 };
 const tree=(x,z,s=1)=>{
  cylinder(.012,.021,.25*s,x,.18+.125*s,z,timber,7);
  for(const [dx,y,r,color] of [[0,.27,.12,green],[-.046,.32,.092,copper],[.058,.31,.087,green]])ball(r*s,r*s,r*.86*s,x+dx*s,.18+y*s,z,color);
 };
 const pine=(x,z,s=1)=>{
  cylinder(.014,.025,.23*s,x,.18+.115*s,z,timber,7);
  for(const [y,r,h,color] of [[.24,.128,.26,copper],[.33,.105,.23,green],[.42,.074,.18,copper]])cylinder(0,r*s,h*s,x,.18+y*s,z,color,8);
 };
 const doorway=(x,y,z,w=.1,h=.18,color=dark)=>{box(w,h,.018,x,y,z,color,.002);ball(w/2,w/2,.012,x,y+h/2,z+.008,dark);};
 const roof=(x,y,z,w,d,color,rise=.14,eave=.022)=>{
  const pos=[],indices=[],n=18;
  const roofY=(u,v)=>y+rise*(1-Math.abs(v))**1.45+eave*(Math.abs(v)**5+Math.abs(u)**6);
  for(let iz=0;iz<=n;iz++)for(let ix=0;ix<=n;ix++){const u=ix/n*2-1,v=iz/n*2-1;pos.push(x+u*w/2,roofY(u,v),z+v*d/2);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1;indices.push(a,c,b,b,c,c+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();mesh(g,toyMaterial(color,{side:THREE.DoubleSide}));
  const profile=(u,v)=>[x+u*w/2,roofY(u,v)+.004,z+v*d/2];
  rod(profile(-1,0),profile(1,0),.016,color);
  for(const v of [-1,1]){
   for(let i=0;i<8;i++)rod(profile(-1+i/4,v),profile(-.75+i/4,v),.009,color);
   for(let i=-6;i<=6;i++){
    const u=i/6;
    for(let j=0;j<4;j++)rod(profile(u,v*j/4),profile(u,v*(j+1)/4),.0038,i%2?color:'#637883');
   }
  }
 };
 const hipRoof=(x,y,z,w,d,h,color)=>{
  const p=[x-w/2,y,z-d/2,x+w/2,y,z-d/2,x+w/2,y,z+d/2,x-w/2,y,z+d/2,x-w*.24,y+h,z,x+w*.24,y+h,z];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,4,1,1,4,5,1,5,2,2,5,3,3,5,4,3,4,0]);g.computeVertexNormals();mesh(g,toyMaterial(color,{side:THREE.DoubleSide}));
 };
 const clock=(x,y,z,r=.1,faceColor=ivory,heading=0)=>{
  const dial=new THREE.Group(),parts=toyKit(dial),ink=faceColor===dark?gold:dark;
  parts.cylinder(r,r,.017,0,0,0,faceColor,32).rotation.x=Math.PI/2;
  parts.ring(r,.009,0,0,.012,gold);
  parts.box(.009,r*.8,.008,0,r*.18,.025,ink,.001);
  parts.box(r*.64,.009,.009,r*.17,0,.026,ink,.001).rotation.z=-.3;
  dial.position.set(x,y,z);dial.rotation.y=heading;model.add(dial);
 };
 const windows=(x,y,z,w,h,count=5,color=dark)=>{for(let i=0;i<count;i++){const xx=x+(i-(count-1)/2)*w/count;box(w/count*.40,h,.015,xx,y,z,color,.001);box(.008,h,.020,xx,y,z+.004,ivory,.001);}};
 const sideWindows=(x,y,z,span,height,count)=>{
  for(let i=0;i<count;i++){
   const p=z+(i-(count-1)/2)*span/count,width=span/count*.46;
   block(.013,height+.024,width+.018,x,y,p,ivory);
   block(.010,height,width,x+.008,y,p,dark);
   block(.023,.011,width+.027,x+.009,y-height/2,p,stone);
  }
 };
 const gableHouse=(x,z,w,h,color)=>{box(w,h,.36,x,.17+h/2,z,color,.002);hipRoof(x,.17+h,z,w+.05,.43,.18,slate);windows(x,.17+h*.66,z+.186,w*.82,.09,2);doorway(x,.26,z+.19,.067,.13);};
 if(id==='korea'){
  const vermilion='#a04c39',jade='#437d68';
  paving(0,.35,1.01,.48,9,5);
  box(1.12,.077,.65,0,.22,-.09,stone);box(.93,.31,.51,0,.415,-.09,ivory);
  for(let i=0;i<3;i++)block(.49-i*.06,.035,.13,0,.199+i*.022,.43-i*.055,stone);
  for(const x of[-.46,-.155,.155,.46]){
   cylinder(.024,.028,.34,x,.427,.20,vermilion,10);block(.075,.038,.070,x,.576,.20,jade);
   block(.064,.032,.068,x,.282,.20,stone);block(.102,.027,.07,x,.609,.20,vermilion);
  }
  for(const x of[-.31,0,.31]){
   block(.228,.217,.017,x,.421,.183,timber);block(.199,.184,.021,x,.419,.193,'#cabb9e');
   for(const dx of[-.064,-.032,0,.032,.064])block(.006,.186,.008,x+dx,.419,.209,timber);
   for(const y of [.361,.407,.453,.498])block(.200,.006,.008,x,y,.212,timber);
  }
  block(1.015,.032,.59,0,.586,-.07,vermilion);block(1.11,.033,.64,0,.617,-.07,jade);
  for(let i=0;i<13;i++)block(.026,.025,.012,-.47+i*.078,.615,.257,gold);
  for(const z of [-.21,.035]){
   block(.021,.165,.16,.472,.419,z,timber);block(.012,.131,.127,.483,.419,z,'#cabb9e');
   for(const dz of [-.039,0,.039])block(.014,.131,.006,.49,.419,z+dz,timber);
   block(.014,.006,.133,.49,.419,z,timber);
  }
  for(const z of [-.328,-.088,.150])block(.032,.286,.026,.473,.414,z,vermilion);
  roof(0,.638,-.08,1.25,.81,slate,.2,.05);
  pine(-.67,.23,.85);tree(.65,-.25,.97);pine(.70,.32,.65);
 }
 if(id==='moscow'){
  const red='#9e5c4b',trim='#ded5c0';
  paving(.04,.34,1.55,.44,13,4);tree(-.67,-.26,.78);pine(-.14,-.34,.68);
  box(1.39,.28,.105,0,.32,.37,red,.001);box(1.43,.035,.13,0,.47,.37,'#8e5143',.001);
  for(let i=0;i<15;i++){const x=-.66+i*.094;box(.065,.075,.115,x,.515,.37,red,.001);for(const s of[-1,1])box(.023,.028,.115,x+s*.021,.559,.37,red,.001);}
  for(let y=.24;y<.46;y+=.065)box(1.38,.006,.006,0,y,.427,'#875447',.001);
  const x=-.39,z=.32;box(.30,.72,.29,x,.54,z,red,.001);box(.34,.045,.33,x,.91,z,trim,.001);
  box(.27,.28,.27,x,1.065,z,red,.001);clock(x,1.08,z+.145,.093,dark);box(.30,.027,.30,x,1.218,z,trim,.001);
  box(.23,.19,.23,x,1.32,z,red,.001);for(const dx of[-.08,0,.08])doorway(x+dx,1.32,z+.125,.036,.105);box(.27,.027,.27,x,1.43,z,trim,.001);
  const spire=cylinder(0,.185,.39,x,1.64,z,copper,4);spire.rotation.y=Math.PI/4;rod([x,1.83,z],[x,1.91,z],.009,gold);mesh(starGeometry(.052,.009),red,x,1.94,z);doorway(x,.35,.474,.12,.26);
  ring(.103,.009,x,1.08,z+.171,trim);clock(x+.147,1.08,z,.075,dark,Math.PI/2);
  for(let y=.33;y<.87;y+=.083)for(const dx of[-.10,.10])block(.055,.008,.008,x+dx,y,z+.151,'#8e5143');
  for(const xx of[x-.105,x+.105])box(.018,.52,.016,xx,.62,z+.155,trim,.001);
  box(.69,.40,.43,.22,.43,-.16,'#d6c6a3');box(.72,.026,.46,.22,.65,-.16,trim);hipRoof(.22,.67,-.16,.78,.52,.13,copper);windows(.22,.46,.067,.62,.14,6);box(.69,.022,.45,.22,.37,-.16,trim);
  sideWindows(.57,.46,-.17,.32,.144,3);
  for(const [xx,zz,h]of[[.54,-.33,.81],[.64,-.09,.66]]){cylinder(.068,.073,h-.18,xx,(h+.18)/2,zz,ivory,16);const profile=[[0,0],[.07,.005],[.09,.06],[.075,.11],[.035,.16],[.005,.21]].map(([r,y])=>new THREE.Vector2(r,y));mesh(new THREE.LatheGeometry(profile,16),gold,xx,h,zz);rod([xx,h+.19,zz],[xx,h+.25,zz],.006,gold);}
 }
 if(id==='london'){
  const x=-.43,c='#c7b18d';box(.30,1.00,.31,x,.68,-.12,c);for(const yy of[.27,.43,.60,.77,.92,1.17])box(.33,.021,.34,x,yy,-.12,ivory,.002);
  waterfront([[-.78,.37],[.80,.26],[.78,.39],[.59,.58],[-.59,.58]],[[-.34,.50,.54],[.25,.41,.33],[.26,.54,.21]]);
  block(1.50,.022,.093,0,.191,.33,stone);for(let i=0;i<13;i++)block(.012,.046,.015,-.70+i*.112,.22,.36,slate);
  block(1.38,.010,.017,-.025,.246,.36,slate);
  for(const dx of[-.09,0,.09])box(.015,.49,.017,x+dx,.61,.044,'#a78e6a',.001);clock(x,1.025,.048,.108);
  const cap=cylinder(0,.22,.29,x,1.34,-.12,'#52645c',4);cap.rotation.y=Math.PI/4;rod([x,1.48,-.12],[x,1.64,-.12],.009,gold);
  box(.79,.38,.46,.16,.37,-.02,c);hipRoof(.16,.58,-.02,.83,.50,.17,'#616e6b');windows(.16,.38,.218,.72,.20,7);for(let i=0;i<8;i++)box(.025,.09,.037,-.19+i*.10,.61,.225,c,.001);tree(.63,.29,.7);
  for(let i=0;i<8;i++){
   const xx=-.24+i*.113;block(.020,.35,.030,xx,.381,.235,ivory);
   cylinder(0,.027,.076,xx,.687,.225,ivory,4);
  }
  for(const [xx,zz] of [[x-.13,-.24],[x+.13,-.24],[x-.13,0],[x+.13,0]])cylinder(0,.036,.159,xx,1.23,zz,c,4);
  sideWindows(.558,.39,-.021,.42,.22,4);
  ring(.116,.008,x,1.025,.068,gold);clock(x+.172,1.025,-.12,.101,ivory,Math.PI/2);
 }
 if(id==='papendrecht'){
  waterfront([[-.83,.09],[.82,.31],[.81,.40],[.60,.60],[-.60,.60],[-.83,.41]],[[-.47,.30,.38],[-.25,.52,.53],[.18,.38,.25],[.49,.49,.25]]);
  const bank=block(1.61,.026,.055,-.01,.198,.185,stone);bank.rotation.y=-.13;
  for(const x of [-.58,.03,.59])cylinder(.016,.016,.08,x,.22,.19+x*.13,timber,7);
  paving(.41,.072,.57,.12,6,2);
  cylinder(.17,.26,.66,-.32,.51,-.07,'#ab9070',16);cylinder(.29,.29,.035,-.32,.85,-.07,timber);cylinder(0,.30,.25,-.32,1.0,-.07,'#4b5554',12);
  for(let y=.28;y<.82;y+=.075)cylinder(.17+(.84-y)*.13,.17+(.84-y)*.13,.007,-.32,y,-.07,'#9a7e61',16);
  doorway(-.32,.32,.19,.10,.20);box(.08,.10,.015,-.32,.65,.153,dark);gableHouse(.28,-.24,.27,.40,'#bfa189');gableHouse(.57,-.09,.23,.33,'#d4cfbc');
  for(const [x,z,h,w] of [[.28,-.24,.4,.27],[.57,-.09,.33,.23]]){
   for(let i=0;i<3;i++)block(w*(.8-i*.22),.032,.021,x,.18+h+i*.048,z+.19,ivory);
   block(w+.02,.015,.024,x,.216,z+.19,stone);
  }
  const rotor=new THREE.Group();rotor.position.set(-.32,.82,.235);const rk=toyKit(rotor);
  for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;rotor.add(arm);const ak=toyKit(arm);ak.box(.022,.60,.019,0,.27,0,timber,.001);for(const xx of[-.043,.043])ak.box(.012,.38,.014,xx,.34,.01,'#d9d1bb',.001);for(let j=0;j<5;j++)ak.box(.10,.010,.015,0,.18+j*.075,.014,'#d9d1bb',.001);}
  rotor.rotation.z=Math.PI/8;rk.ball(.046,.046,.029,0,0,.03,timber);bakeMiniature(rotor);animated.push({object:rotor,axis:'z',speed:.22});tree(-.65,-.20,.62);
  for(let i=0;i<8;i++)block(.035,.025,.042,-.64+i*.083,.193,-.52,i%3===0?'#ad574b':gold);
 }
 if(id==='shanghai'){
  const glass='#538692',steel='#acc4c9',pearl='#b5526d';
  waterfront([[-.73,.37],[.08,.35],[.75,.24],[.81,.36],[.59,.6],[-.6,.6]],[[-.36,.46,.39],[.32,.50,.42],[.57,.37,.18]]);
  const promenade=block(1.43,.03,.10,0,.191,.317,stone);promenade.rotation.y=.09;
  for(const [x,z]of[[.01,-.21],[.39,-.21],[.20,.10]])rod([x,.205,z],[.20,.72,-.10],.032,steel);
  cylinder(.045,.06,1.04,.20,.77,-.10,steel,18);
  for(const [r,y] of [[.172,.79],[.104,1.25]]){
   ball(r,r,r,.20,y,-.10,pearl);cylinder(r*.985,r*.985,.031,.20,y+.026,-.10,ivory,28);
   cylinder(r*.83,r*.83,.012,.20,y-.085,-.10,steel,24);
  }
  cylinder(0,.023,.32,.20,1.51,-.10,slate,10);cylinder(.17,.22,.075,.20,.215,-.10,stone);
  for(const [x,z,h,w,taper]of[[-.52,-.22,.64,.21,1],[-.26,-.39,.96,.20,.66],[.58,-.32,.76,.17,.81]]){
   const tower=cylinder(w*taper*.707,w*.707,h,x,.172+h/2,z,glass,4);tower.rotation.y=Math.PI/4;
   for(let y=.26;y<h+.15;y+=.093){const width=w*(1-(1-taper)*(y-.17)/h);block(width+.012,.010,width+.012,x,y,z,steel);}
  }
  block(.38,.12,.16,-.40,.25,.17,ivory);roof(-.4,.31,.17,.45,.225,slate,.085,.012);
  windows(-.40,.254,.254,.34,.047,4);tree(.56,.13,.68);tree(-.69,.22,.48);
 }
 if(id==='tokyo'){
  waterfront([[-.75,.36],[-.27,.37],[.15,.49],[.53,.51],[.55,.60],[-.60,.60]],[[-.45,.48,.34],[-.19,.55,.28]]);
  const stonewall='#788d86',plaster='#f1ead8',roofTile='#344b52';
  box(.92,.255,.72,-.17,.30,-.10,stonewall,.008);
  for(let row=0;row<4;row++)for(let i=0;i<7;i++){
   const x=-.56+i*.125+(row%2)*.024,y=.207+row*.059;
   const rock=block(.101,.045,.015,x,y,.263,(i+row)%3?stonewall:stone);rock.rotation.z=(i%3-1)*.08;
  }
  block(.80,.034,.58,-.17,.437,-.10,timber);
  for(const [w,d,y,h] of [[.74,.52,.55,.24],[.57,.421,.82,.185],[.39,.33,1.055,.148]]){
   box(w,h,d,-.17,y,-.10,plaster,.003);windows(-.17,y,-.094+d/2,w*.88,h*.4,w>.6?5:3,dark);
   sideWindows(-.166+w/2,y,-.10,d*.89,h*.37,w>.6?4:3);
   roof(-.17,y+h/2,-.10,w+.21,d+.175,roofTile,.15,.032);
  }
  for(const x of[-.34,0])rod([x,1.275,-.10],[x,1.343,-.10],.009,gold);
  box(.35,.18,.23,.48,.269,.235,plaster);doorway(.48,.266,.361,.12,.17);roof(.48,.367,.235,.46,.39,slate,.112,.025);
  paving(.49,.445,.255,.25,3,4);pine(.56,-.29,.90);pine(-.68,.29,.61);
  cylinder(.013,.02,.20,.69,.279,.09,timber,7);
  for(const [x,y,z,r] of [[.68,.408,.096,.088],[.735,.372,.07,.061],[.65,.387,.13,.058]])ball(r,r*.80,r,x,y,z,'#c78592');
 }
 if(id==='barcelona'){
  const limestone='#c5a275',cutStone='#e1c79b',mosaic='#6e9a94';
  paving(0,.38,1.28,.44,12,5);
  box(.76,.433,.66,0,.386,-.055,limestone);box(.53,.20,.46,0,.695,-.13,cutStone);hipRoof(0,.75,-.13,.60,.53,.21,'#8c745f');
  for(const [x,z,h] of [[-.29,.21,1.15],[-.10,.235,1.39],[.10,.235,1.39],[.29,.21,1.15],[-.26,-.26,1.08],[.26,-.26,1.08]]){
   const profile=[[.083,0],[.080,.23],[.064,.51],[.052,.68],[.044,.84],[.037,.95],[.021,1]];
   mesh(new THREE.LatheGeometry(profile.map(([r,t])=>new THREE.Vector2(r,t*(h-.36))),12),limestone,x,.36,z);
   cylinder(.017,.045,.11,x,h+.035,z,cutStone,9);
   ball(.030,.040,.030,x,h+.10,z,mosaic);
   for(let y=.59;y<h-.065;y+=.11){block(.019,.059,.016,x,y,z+.055,dark);ring(.055,.004,x,y-.045,z,cutStone).rotation.x=Math.PI/2;}
  }
  for(const x of [-.34,-.16,.16,.34]){
   rod([x,.20,.326],[x*.89,.517,.292],.023,cutStone);cylinder(0,.047,.1,x,.493,.303,limestone,5);
  }
  ring(.092,.012,0,.51,.295,cutStone);mesh(new THREE.CircleGeometry(.077,24),mosaic,0,.51,.299);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
   rod([0,.51,.308],[x*.073,.51+y*.073,.308],.003,cutStone);
   ball(.008,.008,.003,x*.057,.51+y*.057,.311,i%2?'#b16555':gold);
  }
  for(const x of[-.22,0,.22])doorway(x,.282,.288,.109,.166);
  sideWindows(.383,.418,-.054,.56,.21,4);
  for(const z of [-.34,-.20,-.058,.085,.225]){
   rod([.431,.195,z],[.392,.562,z],.026,cutStone);
   cylinder(0,.032,.088,.393,.606,z,limestone,6);
  }
  for(const x of[-.67,.68]){tree(x,.20,.70);block(.22,.035,.18,x,.19,.209,stone);}
 }
 if(id==='vladivostok'){
  waterfront([[-.83,.115],[-.47,.168],[.19,.109],[.83,.163],[.83,.36],[.60,.60],[-.61,.60],[-.83,.39]],[[-.52,.48,.32],[.18,.54,.30],[.59,.24,.31],[.23,.21,.30]]);
  block(1.6,.038,.092,0,.186,.10,stone);
  box(1.02,.27,.45,0,.315,-.22,'#cfb994');box(.32,.43,.46,0,.395,-.22,ivory);
  hipRoof(0,.62,-.22,.43,.57,.21,copper);hipRoof(0,.46,-.22,1.14,.54,.14,copper);
  clock(0,.52,.023,.064);windows(0,.33,.02,.93,.12,7);
  sideWindows(.513,.33,-.22,.41,.12,4);
  for(const x of [-.50,-.35,-.20,.20,.35,.50])block(.028,.235,.025,x,.321,.015,ivory);
  const z=.373,concrete='#d9d7c4',deck='#70858c';
  block(1.54,.044,.146,0,.245,z,deck);
  for(const dz of [-.071,.071])block(1.54,.018,.013,0,.269,z+dz,concrete);
  for(let i=0;i<10;i++)block(.072,.003,.01,-.675+i*.149,.269,z,ivory);
  for(const x of[-.38,.38]){
   for(const dz of[-.10,.10])rod([x,.176,z+dz],[x,.94,z+dz*.40],.022,concrete);
   block(.050,.037,.134,x,.786,z,concrete);block(.052,.022,.113,x,.94,z,concrete);
   for(const dx of[-.32,-.242,-.155,-.073,.073,.155,.242,.32])for(const s of [-1,1])rod([x,.906-Math.abs(dx)*.25,z+s*.044],[x+dx,.270,z+s*.068],.0045,ivory);
  }
  tree(-.67,-.21,.78);pine(.68,-.31,.68);
  block(.12,.027,.051,.26,.191,.53,'#a86750');block(.045,.031,.038,.26,.222,.53,ivory);
 }
 if(id==='murmansk'){
  const snow='#e6eee7',ice='#a7c8cc',hullPaint='#293e4c',rust='#a15446';
  waterfront([[-.83,-.038],[-.41,.026],[.23,-.042],[.83,.09],[.83,.35],[.61,.60],[-.62,.60],[-.83,.36]],[[-.53,.53,.25],[.35,.53,.33],[.48,.10,.16]]);
  block(1.64,.04,.075,0,.191,-.058,'#8b9b99');
  for(const [x,z,s] of [[-.70,.43,.12],[-.51,.57,.085],[-.27,.51,.09],[.08,.53,.12],[.63,.49,.095],[.71,.124,.10],[-.67,.125,.084]]){
   slab([[x-s*.63,z-s*.34],[x+s*.10,z-s*.52],[x+s*.6,z-s*.1],[x+s*.33,z+s*.43],[x-s*.39,z+s*.37]],.183,.013,ice,.003);
  }
  const hullShape=new THREE.Shape();[[-.60,-.14],[.34,-.14],[.66,-.045],[.70,.025],[.37,.145],[-.60,.145]].forEach(([x,z],i)=>i?hullShape.lineTo(x,z):hullShape.moveTo(x,z));hullShape.closePath();
  const hull=new THREE.ExtrudeGeometry(hullShape,{depth:.121,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.015});hull.rotateX(-Math.PI/2);
  mesh(hull,hullPaint,0,.215,.27);const band=new THREE.ExtrudeGeometry(hullShape,{depth:.038,bevelEnabled:false});band.rotateX(-Math.PI/2);mesh(band,rust,0,.184,.27);
  box(.76,.062,.245,-.10,.366,.27,snow);box(.39,.17,.22,-.15,.477,.27,'#d8ddcf');box(.26,.085,.20,-.22,.602,.27,snow);windows(-.15,.515,.387,.35,.036,4);
  for(const z of [.145,.395]){
   block(.58,.009,.009,-.04,.410,z,snow);
   for(let i=0;i<7;i++)block(.008,.045,.009,-.32+i*.094,.390,z,snow);
  }
  box(.11,.21,.10,-.29,.70,.25,'#b17c55');box(.115,.043,.105,-.29,.82,.25,dark);rod([.10,.46,.27],[.10,.85,.27],.008,slate);cylinder(.085,.13,.62,-.46,.48,-.27,'#bcc7bb',12);cylinder(.14,.14,.026,-.46,.80,-.27,slate);cylinder(.08,.08,.12,-.46,.87,-.27,'#95aaa9',12);cylinder(0,.13,.11,-.46,.98,-.27,slate,12);box(.32,.13,.26,.46,.235,-.28,'#d5d9cd');hipRoof(.46,.31,-.28,.37,.31,.10,slate);
  cylinder(.098,.105,.14,-.46,.56,-.27,rust,12);ring(.135,.010,-.46,.824,-.27,snow).rotation.x=Math.PI/2;
  for(const x of [-.10,.09,.28,.60])cylinder(.018,.02,.065,x,.235,-.063,hullPaint,7);
 }
 bakeMiniature(model);for(const item of animated)model.add(item.object);
 const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());model.userData.modelSize=Math.max(size.x,size.y,size.z);model.userData.animated=animated;return model;
}
