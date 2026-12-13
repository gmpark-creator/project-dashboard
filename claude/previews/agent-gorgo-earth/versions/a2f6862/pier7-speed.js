// 7부두 속도 설정: 작업 배속(시뮬레이션), 추적 시점 이동, FPS 시점 이동. 모두 1~8배 정수.
// 이동 배속은 이 PC의 브라우저 저장소에 기억한다(진행 저장·업무자료와 별개). 작업 배속은 진행 저장(checkpoint)에 함께 보관한다.
export const SPEED_KEY='gorgo.pier7.speeds';
export const SPEED_VALUES=[1,2,3,4,5,6,7,8];
export const clampSpeed=value=>{const n=Math.round(Number(value));return Number.isFinite(n)?Math.min(8,Math.max(1,n)):1;};
export function loadMoveSpeeds(storage=globalThis.localStorage){try{const v=JSON.parse(storage?.getItem(SPEED_KEY)||'{}');return {follow:clampSpeed(v.follow),fps:clampSpeed(v.fps)};}catch{return {follow:1,fps:1};}}
export function saveMoveSpeeds(speeds,storage=globalThis.localStorage){try{storage?.setItem(SPEED_KEY,JSON.stringify({follow:clampSpeed(speeds.follow),fps:clampSpeed(speeds.fps)}));}catch{}}
