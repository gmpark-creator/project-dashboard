// N3 창내 화물 목록(시뮬레이션). 갑판 목록(pier7-cargo.js)과 같은 필드를 쓰고 level='hold'이다. 실제 적하 정보가 아니다.
// PANDA는 파란 계열 PANDA EXPRESS LINE 40ft만, KYOWA는 KYOWA/MATSON 컨테이너(20ft 반쪽 포함). 벌크는 갑판(H07) 전용이라 창내에 없다.
import {HOLD_SLOTS} from './data/pier7-hold-space.js';
import {seededRandom} from './pier7-cargo.js';
export const HOLD_CAPACITY={PANDA:313,KYOWA:313};
export function createHoldManifest(identity,{seed=1,fleet='PANDA',count=160,slots=HOLD_SLOTS}={}){
  if(!['PANDA','KYOWA'].includes(fleet))throw Error('Unsupported hold fleet '+fleet);
  const random=seededRandom((seed^0x9e3779b1)>>>0),columns=new Map(),key=identity.mmsi||identity.name;
  for(const slot of slots){const k=slot.zone+'-R'+slot.row;if(!columns.has(k))columns.set(k,{slots:[],split:fleet==='KYOWA'&&random()<.3,height:0});columns.get(k).slots.push(slot);}
  const cols=[...columns.values()],capacity=cols.reduce((n,c)=>n+c.slots.length*(c.split?2:1),0),target=Math.min(Math.max(0,count),capacity),cargo=[];
  while(cargo.length<target){
    const available=cols.filter(c=>c.height<c.slots.length&&cargo.length+(c.split?2:1)<=target);if(!available.length)break;
    const col=available[Math.floor(random()*available.length)],slot=col.slots[col.height++];
    const brand=fleet==='PANDA'?'PANDA EXPRESS LINE':random()<.5?'KYOWA':'MATSON';
    const colors=brand==='PANDA EXPRESS LINE'?['#245b9a','#306fb1','#19487f']:brand==='MATSON'?['#345d91','#637a92']:['#96503b','#b76143'];
    const color=colors[Math.floor(random()*colors.length)];
    for(let half=0;half<(col.split?2:1);half++)cargo.push({
      id:`${key}:${slot.id}${col.split?'-'+half:''}`,slotId:slot.id,zone:slot.zone,level:'hold',
      supportedBy:slot.supportedBy?`${key}:${slot.supportedBy}${col.split?'-'+half:''}`:null,
      centre:[slot.centre[0],slot.centre[1],col.split?slot.centre[2]+(half?3.067:-3.067):slot.centre[2]],
      size:[2.438,2.591,col.split?6.058:12.192],lengthFt:col.split?20:40,brand,color});
  }
  return {fleet,seed,source:'simulated-hold-N3',capacity,cargo};
}
