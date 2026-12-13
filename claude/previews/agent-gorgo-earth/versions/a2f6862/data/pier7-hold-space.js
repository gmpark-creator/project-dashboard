// N2 창내(홀드) 40ft 칸 313개. 설계 `internal/designs/2026-11-15-pier7-terminal-ops-v2` 4장. 선박 로컬 좌표(용골 y0, +Z 선수, +X 우현).
// 칸 수·열·단은 표현값이며 선도로 확인한 값이 아니다. 갑판 칸(CARGO_SLOTS)과 id가 겹치지 않는다.
import {SHIP_SPACE} from './pier7-ship-space.js';
export const HOLD_TANK_TOP_Y=1.5,HOLD_TIER_H=2.591,HOLD_ROW_PITCH=2.5,HOLD_SIZE=[2.438,2.591,12.192],HOLD_COVER_UNDERSIDE_Y=15.1;
export const HOLD_LAYOUT={H01:[5,3],H02:[7,4],H03:[9,5],H04:[9,5],H05:[9,5],H06:[9,5],H07:[9,5],H08:[9,5]};
const two=n=>String(n).padStart(2,'0');
export function buildHoldSlots(zones=SHIP_SPACE.hatchZones){
  const slots=[];
  for(const zone of zones){const [rows,tiers]=HOLD_LAYOUT[zone.id]||[0,0];
    for(let row=1;row<=rows;row++)for(let tier=1;tier<=tiers;tier++){
      slots.push({id:`HOLD-${zone.id}-R${two(row)}-T${two(tier)}`,zone:zone.id,row,tier,hold:true,
        centre:[+((row-(rows+1)/2)*HOLD_ROW_PITCH).toFixed(3),+(HOLD_TANK_TOP_Y+(tier-.5)*HOLD_TIER_H).toFixed(4),zone.centreZ],
        size:[...HOLD_SIZE],supportedBy:tier>1?`HOLD-${zone.id}-R${two(row)}-T${two(tier-1)}`:null});}}
  return slots;
}
export const HOLD_SLOTS=buildHoldSlots();
