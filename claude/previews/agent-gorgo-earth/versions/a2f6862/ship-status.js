export const STALE_MS=6*3600*1000;
export const hasShipPosition=s=>Number.isFinite(s.lat)&&Number.isFinite(s.lng)&&Math.abs(s.lat)<=90&&Math.abs(s.lng)<=180;
export function destinationText(s){const value=typeof s.destination==='string'?s.destination.trim():'';return value?'목적지 · '+value:'목적지 미수신';}
export const ago=ms=>{if(!ms)return '';const m=Math.max(0,Math.round((Date.now()-ms)/60000));return m<60?m+'분 전':m<2880?Math.round(m/60)+'시간 전':Math.round(m/1440)+'일 전';};
export function shipState(s,prev){
 if(!hasShipPosition(s)||s.freshness==='missing')return 'missing';
 if(s.unavailable||s.freshness==='cached'||!s.updatedAt||s.updatedAt>Date.now()+60000||Date.now()-s.updatedAt>STALE_MS)return 'stale';
 if(s.collectedAt!=null&&s.freshnessMaxAgeMs!=null&&(s.collectedAt>Date.now()+60000||Date.now()-s.collectedAt>s.freshnessMaxAgeMs))return 'stale';
 const sp=s.speedKnots,st=s.status;
 if(st===1||st===5||st===6)return 'stopped';
 if(sp==null)return 'unknown';
 if(sp>=1)return 'underway';
 if((st===0||st===8)&&sp>=.5)return 'underway';
 if(sp<.5)return 'stopped';return prev==='underway'?'underway':'stopped';
}
export const stateText=(s,st=shipState(s))=>st==='missing'?'위치 미수신':st==='stale'?(ago(s.updatedAt)?ago(s.updatedAt)+' 위치 · 최신성 미확인':'위치 시각·최신성 미확인'):st==='underway'?'운항 중 · '+s.speedKnots.toFixed(1)+'노트':st==='unknown'?'속력 미수신':'정박·접안';
