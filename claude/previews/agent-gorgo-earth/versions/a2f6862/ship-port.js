// 정박·접안 선박이 "어느 항구에 붙어 있는지" 알려 주는 항구 사전(박사 지시 4, 2026-11-10).
// AIS에는 접안 항구 이름이 없으므로, 위치가 아래 항구 반경 안에 들 때만 그 항구로 안내한다. 어느 항구에도 안 들면 「항구 미확인」으로 솔직하게 표시한다.
// [한국어, 영어, 나라, 위도, 경도, 반경 km]
const PORTS=[
 ['부산항 북항','BUSAN NORTH PORT','대한민국',35.105,129.06,4],['부산항 감천항','GAMCHEON PORT','대한민국',35.083,129.003,5],['부산항 남항','BUSAN SOUTH PORT','대한민국',35.082,129.025,1.8],['부산신항','BUSAN NEW PORT','대한민국',35.075,128.8,8],
 ['울산항','ULSAN PORT','대한민국',35.5,129.38,10],['포항항','POHANG PORT','대한민국',36.05,129.39,8],['동해·묵호항','DONGHAE PORT','대한민국',37.5,129.12,6],['인천항','INCHEON PORT','대한민국',37.45,126.6,12],['평택·당진항','PYEONGTAEK PORT','대한민국',36.97,126.82,10],['광양항','GWANGYANG PORT','대한민국',34.9,127.7,10],['여수항','YEOSU PORT','대한민국',34.74,127.74,6],['마산·창원항','MASAN PORT','대한민국',35.1,128.6,6],['목포항','MOKPO PORT','대한민국',34.78,126.38,6],
 ['요코하마항','YOKOHAMA PORT','일본',35.45,139.67,18],['도쿄항','TOKYO PORT','일본',35.62,139.8,12],['나고야항','NAGOYA PORT','일본',35.05,136.85,12],['고베항','KOBE PORT','일본',34.65,135.2,10],['오사카항','OSAKA PORT','일본',34.63,135.4,10],['하카타항','HAKATA PORT','일본',33.62,130.4,8],
 ['블라디보스토크항','VLADIVOSTOK PORT','러시아',43.1,131.88,12],['나홋카·보스토치니항','NAKHODKA PORT','러시아',42.78,132.95,15],['무르만스크항','MURMANSK PORT','러시아',68.97,33.07,15],
 ['상하이항','SHANGHAI PORT','중국',31.4,121.55,32],['닝보·저우산항','NINGBO-ZHOUSHAN PORT','중국',29.93,121.85,25],['칭다오항','QINGDAO PORT','중국',36.07,120.32,15],['톈진항','TIANJIN PORT','중국',38.98,117.75,20],['다롄항','DALIAN PORT','중국',38.93,121.65,15],['샤먼항','XIAMEN PORT','중국',24.45,118.08,15],['선전항','SHENZHEN PORT','중국',22.5,113.9,20],['광저우항','GUANGZHOU PORT','중국',22.75,113.6,20],['홍콩항','HONG KONG PORT','중국',22.3,114.15,15],['가오슝항','KAOHSIUNG PORT','대만',22.57,120.28,12],
 ['싱가포르항','SINGAPORE PORT','싱가포르',1.26,103.84,25],['방콕항','BANGKOK PORT','태국',13.7,100.58,15],['램차방항','LAEM CHABANG PORT','태국',13.08,100.89,12],['마닐라항','MANILA PORT','필리핀',14.6,120.95,12],['콜롬보항','COLOMBO PORT','스리랑카',6.95,79.85,10],['뭄바이·나바셰바항','MUMBAI-NHAVA SHEVA PORT','인도',18.95,72.9,15],
 ['제벨알리항(두바이)','JEBEL ALI PORT','아랍에미리트',25.01,55.06,15],['괌 아프라항','APRA HARBOR','미국(괌)',13.44,144.66,8],['호놀룰루항','HONOLULU HARBOR','미국',21.31,-157.87,8],
 ['로스앤젤레스·롱비치항','LOS ANGELES-LONG BEACH PORT','미국',33.74,-118.24,15],['휴스턴항','HOUSTON PORT','미국',29.73,-95.0,20],['뉴욕·뉴저지항','NEW YORK-NEW JERSEY PORT','미국',40.67,-74.05,15],['밴쿠버항','VANCOUVER PORT','캐나다',49.29,-123.1,10],['탐피코항','TAMPICO PORT','멕시코',22.26,-97.85,12],['알타미라항','ALTAMIRA PORT','멕시코',22.47,-97.9,10],['산투스항','SANTOS PORT','브라질',-23.97,-46.3,12],
 ['로테르담항','ROTTERDAM PORT','네덜란드',51.95,4.1,20],['앤트워프항','ANTWERP PORT','벨기에',51.27,4.35,15],['함부르크항','HAMBURG PORT','독일',53.54,9.97,15],['런던 게이트웨이항','LONDON GATEWAY PORT','영국',51.5,0.5,15],['바르셀로나항','BARCELONA PORT','스페인',41.35,2.17,10],['발렌시아항','VALENCIA PORT','스페인',39.45,-0.32,8],['제노바항','GENOA PORT','이탈리아',44.4,8.92,8],['피레아스항','PIRAEUS PORT','그리스',37.94,23.63,8],
 ['시드니항','SYDNEY PORT','호주',-33.85,151.2,12]
];
const R=6371;
const km=(a,b,c,d)=>{const t=Math.PI/180,x=(d-b)*t*Math.cos((a+c)*t/2),y=(c-a)*t;return R*Math.hypot(x,y);};
// 접안 항구: 가장 (거리/반경)이 작은 항구. 반경 밖이면 null.
export function portOf(s){
  if(!Number.isFinite(s?.lat)||!Number.isFinite(s?.lng))return null;let best=null;
  for(const [ko,en,country,lat,lng,r] of PORTS){const d=km(s.lat,s.lng,lat,lng),k=d/r;if(k<=1&&(!best||k<best.k))best={ko,en,country,distKm:d,k};}
  return best&&{ko:best.ko,en:best.en,country:best.country,distKm:Math.round(best.distKm*10)/10};
}
export const berthText=p=>p?p.ko+' 접안':'항구 미확인';
export const coordText=s=>Math.abs(s.lat).toFixed(3)+'°'+(s.lat>=0?'N':'S')+' '+Math.abs(s.lng).toFixed(3)+'°'+(s.lng>=0?'E':'W');
