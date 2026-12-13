// 오른쪽 위 한 줄 메뉴: 흩어져 있던 버튼(선박·업데이트·AI 연결·동기화·속도·지도 전환)을 한 줄로 모은다.
// 버튼은 각자의 코드가 만들고 동작시키므로, 여기서는 위치만 옮긴다(나중에 생기는 버튼도 따라 옮김).
const ORDER=['ships-open','update-open','ai-open','sync-dot','speed-mode','map-switch','world-switch','busan-switch'];
const bar=document.createElement('div');bar.id='top-menu';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','상단 메뉴');document.body.append(bar);
function adopt(){for(const id of ORDER){const el=document.getElementById(id);if(!el||el.parentElement===bar)continue;el.classList.add('tm-item');bar.append(el);}
 [...bar.children].sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id)).forEach(el=>bar.append(el));}
adopt();new MutationObserver(adopt).observe(document.body,{childList:true});
