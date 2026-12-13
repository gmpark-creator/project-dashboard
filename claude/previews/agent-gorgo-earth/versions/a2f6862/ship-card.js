// 선박 호버 카드 내용(부산·대한민국·세계 지도 공통). 박사 지시 2·4: 어떤 선박인지 + 접안이면 어느 항구에 붙었는지.
import {stateText,destinationText,ago,shipState} from './ship-status.js';
import {portOf,coordText} from './ship-port.js';
export function shipCardContent(s,st=shipState(s)){
  const port=st==='stopped'?portOf(s):null,fleet=s.fleetLabel||s.fleet||'';
  const tag=st==='underway'?'운항 중 · '+s.speedKnots.toFixed(1)+'노트':st==='stopped'?(port?'⚓ '+port.ko+' 접안 중':'정박·대기 중 (항구 미확인)'):stateText(s,st);
  const desc=st==='stopped'?(port?`${port.country} ${port.ko}(${port.en})에 접안 중인 ${fleet} 선단 선박입니다. AIS 위치가 항구 안에 있어 접안으로 봅니다.`:'속력이 거의 없는 정박·대기 상태입니다. 위치가 등록된 항구 반경 밖이라 어느 항구인지는 확인되지 않았습니다.'):st==='underway'?`${fleet} 선단 선박이 ${s.speedKnots.toFixed(1)}노트로 항해 중입니다.`:'위치 정보의 최신성이 확인되지 않은 선박입니다.';
  return {kind:'ship',badge:'⚓',title:s.name,sub:[fleet,s.flag].filter(Boolean).join(' · '),tag,desc,accent:s.color||'#2f6f58',
    facts:[['접안 항구',port?port.ko+' · '+port.distKm+'km 이내':st==='stopped'?'항구 미확인':''],['목적지',destinationText(s).replace('목적지 · ','')],['위치',coordText(s)],['위치 보고',s.updatedAt?ago(s.updatedAt):'시각 미상'],['식별',['MMSI '+s.mmsi,s.imo?'IMO '+s.imo:'',s.callsign].filter(Boolean).join(' · ')],['클릭','브릿지로 이동']]};
}
