// 배의 해치 덮개 방식(폰툰형/유압식)을 한 곳에서 정한다. 장면의 배 모델(pier7-ais-view.js)과 하역 장부(pier7-ops2.js)가 같은 값을 써야 한다.
// 설계: 입항마다 50% 무작위(장부 v2 pickCoverType). N5-2(폰툰형 크레인 인양)까지 연결해 설계대로 무작위다.
import {pickCoverType} from './pier7-ledger2.mjs';
export const COVER_RANDOM=true;
export const coverTypeFor=(visitId,arrivalIndex=0)=>COVER_RANDOM?pickCoverType(visitId,arrivalIndex):'hydraulic';
