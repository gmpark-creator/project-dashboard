// I7 storage columns: horizontal containers, four uniform-size tiers, open aisles.
const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
export function createBatchYard({saved=null,obstacles=[]}={}){
 const columns=[];for(let g=0;g<7;g++)for(let row=0;row<(g===6?4:3);row++)for(let i=0;i<14;i++){
  const base=g===6?-35:-60-g*21.65,x=48+i*12.85,z=base-row*2.55,box={x0:x-6.1,x1:x+6.1,z0:z-1.22,z1:z+1.22};
  const sides=[{z:base+7.5,yaw:Math.PI},{z:base-(g===6?7.65:5.1)-7.5,yaw:0}].filter(a=>Math.abs(a.z-z)<=10.1);
  const approach=sides.find(a=>!obstacles.some(b=>overlap({x0:x-6.4,x1:238.4,z0:a.z-6.4,z1:a.z+6.4},b)));
  if(approach&&!obstacles.some(b=>overlap(box,b)))columns.push({id:'CY-'+g+'-'+row+'-'+i,x,z,approach,kind:null,slots:[]});
 }
 const assignments=new Map(),reservations=new Map();
 function restore(data){if(data.version!==1||!Array.isArray(data.columns))throw Error('Unknown yard layout');for(const c of data.columns){const target=columns.find(x=>x.id===c.id);if(!target)throw Error('Saved yard column is no longer accessible');if(c.slots.length>4)throw Error('Invalid yard tier');target.kind=c.kind;target.slots=c.slots.map(s=>({...s}));for(const s of target.slots){if(assignments.has(s.cargoId))throw Error('Duplicate yard assignment');assignments.set(s.cargoId,{columnId:c.id,...s});}}for(const r of data.reservations||[])reservations.set(r.visitId,r.cargoIds);}
 if(saved)restore(saved);
 function reserve(visitId,cargo,{excludeColumns=[]}={}){const batchId=visitId+':'+(cargo[0]?.pool||'stock'),added=[],modified=[];try{
  for(const c of cargo){if(c.type==='bulk')continue;if(assignments.has(c.id))continue;
   let col=columns.find(col=>!excludeColumns.includes(col.id)&&col.kind===c.lengthFt&&col.slots.length<4&&col.slots.every(s=>s.batchId===batchId));
   if(!col){col=columns.find(col=>!excludeColumns.includes(col.id)&&col.slots.length===0);if(!col)throw Error('No accessible yard capacity');modified.push(col);col.kind=c.lengthFt;}
   const slot={cargoId:c.id,visitId,batchId,tier:col.slots.length,occupied:false};col.slots.push(slot);assignments.set(c.id,{columnId:col.id,...slot});added.push(c.id);
  }
  reservations.set(visitId,[...(reservations.get(visitId)||[]),...added]);return added.length;
 }catch(e){for(const id of added){const a=assignments.get(id),col=columns.find(c=>c.id===a.columnId);col.slots=col.slots.filter(s=>s.cargoId!==id);assignments.delete(id);}for(const c of modified)if(!c.slots.length)c.kind=null;throw e;}}
 function get(id){const a=assignments.get(id);if(!a)throw Error('Cargo has no yard reservation');const c=columns.find(c=>c.id===a.columnId),slot=c.slots.find(s=>s.cargoId===id);return {id:c.id+':'+slot.tier,columnId:c.id,cargoId:id,occupied:slot.occupied,position:[c.x,3+(slot.tier+.5)*2.591,c.z],yaw:Math.PI/2,approach:{x:c.x,z:c.approach.z,yaw:c.approach.yaw,reach:Math.abs(c.approach.z-c.z)},supports:slot.tier?c.slots[slot.tier-1].cargoId:null,top:!c.slots.some(s=>s.tier>slot.tier&&s.occupied)};}
 function deposit(id){const p=get(id),col=columns.find(c=>c.id===p.columnId),slot=col.slots.find(s=>s.cargoId===id);if(slot.occupied)throw Error('Destination already occupied');if(p.supports&&!get(p.supports).occupied)throw Error('Yard support is absent');slot.occupied=true;assignments.get(id).occupied=true;}
 function pickup(id){const p=get(id);if(!p.occupied||!p.top)throw Error('Yard source is not an accessible top cargo');const col=columns.find(c=>c.id===p.columnId),slot=col.slots.find(s=>s.cargoId===id);slot.occupied=false;assignments.get(id).occupied=false;}
 function releaseEmpty(visitId){for(const col of columns){while(col.slots.length&&!col.slots.at(-1).occupied&&col.slots.at(-1).visitId===visitId){const s=col.slots.pop();assignments.delete(s.cargoId);}if(!col.slots.length)col.kind=null;}const remaining=(reservations.get(visitId)||[]).filter(id=>assignments.has(id));if(remaining.length)reservations.set(visitId,remaining);else reservations.delete(visitId);}
 return {reserve,get,deposit,pickup,releaseEmpty,has:id=>assignments.has(id),capacity:columns.length*4,columns:()=>columns.map(c=>({id:c.id,x:c.x,z:c.z,approach:{...c.approach}})),snapshot:()=>({version:1,columns:columns.filter(c=>c.slots.length).map(c=>({id:c.id,kind:c.kind,slots:c.slots.map(s=>({...s}))})),reservations:[...reservations].map(([visitId,cargoIds])=>({visitId,cargoIds:[...cargoIds]}))})};
}
