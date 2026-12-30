/* PROJECT DATA — 보존: 원본 dashboard에서 추출, 한 글자도 안 바뀜.
   STATUS/ITYPE의 Tailwind 클래스는 더 이상 사용 안 함 (vanilla CSS 토큰으로 대체).
   원본 보존 목적상 그대로 둠. */

const PROJECTS = [
  {
    id: 'ais',
    no: 1,
    name: 'AIS Ship Tracker',
    subtitle: '실시간 선박 위치 추적 웹 앱',
    icon: 'ship',
    platform: '웹 앱 · Vercel 배포',
    status: 'completed',
    start: '2025-09-15',          // ← 예시 날짜 (실제 값으로 수정)
    latest: '2026-11-17',
    progress: 100,
    link: 'https://ais.vercel.co.kr/ops-main',
    preview: { type:'embed', items:[
      { url:'https://ais.vercel.co.kr/ops-main',       label:'ops-main — PEL · MAGE · OCEAN ACE' },
      { url:'https://ais.vercel.co.kr/kyowa-line-ops', label:'kyowa-line-ops — KYOWA LINE' },
      { url:'https://www.vercel.co.kr/all-fleets',     label:'all-fleets — 일반·교와 전체 선단 통합 (11-17 PR #16)' }
    ]},
    summary: '관리 대상 선단의 선박들을 지도 위에 실시간으로 추적·표시하는 웹 앱.\n'
           + '운영 노선에 따라 두 가지 버전으로 배포돼 있다.',
    method: 'Next.js·React로 UI를 구성하고 Leaflet 지도 위에 선박을 마커로 렌더링한다. '
          + '선박 선택 시 MMSI·속도(SOG)·침로(COG)·항행 상태를 사이드바에 표시하며, '
          + 'Vercel에 두 노선 버전(ops-main / kyowa-line-ops)으로 배포했다.',
    stack: ['Next.js', 'React', 'TypeScript', 'Leaflet', 'Vercel'],
    stackDetail: [
      { area: '전체 UI 구성·화면 구조', tech: 'Next.js, React', how: 'Next.js와 React로 선박 추적 웹 앱의 UI를 구성한다. 지도와 사이드바를 포함한 화면 전체를 React 컴포넌트 기반으로 만든다.' },
      { area: '지도·선박 마커 렌더링', tech: 'Leaflet', how: 'Leaflet 지도 위에 관리 대상 선단의 선박들을 마커로 렌더링해 실시간 위치를 표시한다.' },
      { area: '선박 상세 정보 사이드바', tech: 'React, Leaflet', how: '선박 마커 선택 시 MMSI, 속도(SOG), 침로(COG), 항행 상태를 사이드바 패널에 표시한다.' },
      { area: '실시간 위치 자동 갱신', tech: 'React', how: '선박별 정보 패널과 함께 주기적으로 위치를 갱신해 지도상 선박을 실시간으로 추적한다.' },
      { area: '타입 안정성', tech: 'TypeScript', how: '선언 스택에 포함된 TypeScript로 선박 데이터 구조와 UI 컴포넌트를 타입 기반으로 작성한다.' },
      { area: '두 노선 버전 배포·운영', tech: 'Vercel, Next.js', how: 'ops-main(PEL·MAGE·OCEAN ACE 선단)과 kyowa-line-ops(KYOWA LINE) 두 노선 버전을 Vercel에 배포해 웹에서 운영한다.' },
    ],
    versions: [
      { name: 'ops-main', desc: 'PEL · MAGE · OCEAN ACE 선단 추적 — ais.vercel.co.kr/ops-main' },
      { name: 'kyowa-line-ops', desc: 'KYOWA LINE 선박 추적 — ais.vercel.co.kr/kyowa-line-ops' },
      { name: 'all-fleets', desc: '일반·교와 전체 선단 통합 — www.vercel.co.kr/all-fleets' }
    ],
    issues: [
      { type:'완료', title:'지도 기반 실시간 선박 추적 구현', desc:'Leaflet 지도에 선박 마커·항행 정보를 실시간 표시.' },
      { type:'완료', title:'2개 노선 버전 Vercel 배포', desc:'ops-main / kyowa-line-ops 두 버전을 웹에 배포해 운영 중.' },
      { type:'이슈', title:'위치 데이터 소스 정식화 검토', desc:'추후 정식 서비스로 다듬을 경우 합법적 AIS 데이터 API 연동을 함께 검토 예정.' },
      { type:'완료', title:'협업 권한 확보 — gmpark 브랜치 작업 가능 (2026-06-05)', desc:'형(clavef)이 ship-ais-tracker 브랜치/배포 구조를 정비 — 박사(gmpark-creator)에게 WRITE 권한 + gmpark 전용 브랜치 부여. gmpark에 push하면 ais.vercel.co.kr에 자동 미리보기(public), railway-poller 백엔드도 gmpark-preview Railway 환경에 자동 재배포. main=production은 보호(직접 push 차단, PR→형 승인·CODEOWNERS 머지)라 실서비스와 완전 격리. 이제 막힘없이 수정 작업 가능 — 로컬 클론 ../ship-ais-tracker, gmpark 브랜치 셋업 완료.' },
      { type:'완료', title:'GREAT WENWU 추가(PR #15) · 일반·교와 통합 화면(PR #16) 운영 반영 (2026-11-17 병합)', desc:'OCEAN ACE 선단에 GREAT WENWU 추가. 일반 21척과 교와 8척의 전체 AIS 캐시를 한 지도에서 보는 통합 화면 all-fleets 신설. 11-26 통합·일반·교와 세 운영 주소 HTTP 200 확인(ais.vercel.co.kr은 www.vercel.co.kr로 연결).' },
      { type:'예정', title:'GEO ENERGY → OCEAN ACE · HIDDEN GEM → 새 선주사 PRINCIPIA 추가 (PR #19, Matt 승인 대기)', desc:'2026-12-09 clavef/ais PR #19. GEO ENERGY(파나마, IMO 9297797, MMSI 352006936)를 OCEAN ACE에 추가. HIDDEN GEM(몰타, IMO 9445150, MMSI 215700000)은 선주사 Société d’Exploitation du Principia SA로 PRINCIPIA 분류를 새로 만들어 추가. 일반 24척 + 교와 8척 = 32척. 병합·배포되면 VesselCore의 AIS Ship Tracker(all-fleets 화면)에도 그대로 보인다.' },
    ],
    milestones: [
      { date:'2025-09-15', title:'프로젝트 시작', desc:'선단 선박 목록·데이터 구조 정의' },
      { date:'2025-10-10', title:'지도 + 선박 마커', desc:'Leaflet 지도에 선박 렌더링' },
      { date:'2025-11-15', title:'상세 사이드바 + 자동 갱신', desc:'선박별 정보 패널·주기적 위치 갱신' },
      { date:'2025-12-20', title:'2개 노선 버전 배포', desc:'ops-main / kyowa-line-ops Vercel 배포' },
      { date:'2026-11-17', title:'GREAT WENWU 추가 · 일반·교와 통합 화면', desc:'clavef/ais PR #15·#16 병합 — all-fleets 신설' }
    ]
  },
  {
    id: 'sports',
    no: 2,
    name: 'DDUIM',
    subtitle: '뜀 — 스포츠 하이라이트 자동 생성 엔진 · 트래킹 데이터 기반 2D 매치 시각화',
    icon: 'trophy',
    platform: '웹 애플리케이션',
    status: 'paused',
    // 박사 지시 2026-06-14 — 「미해결 프로젝트」로 분류. 실패/난관 사유 표기.
    unresolved: true,
    stallReason: '실제 경기 영상·선수 추적 데이터를 확보하지 못해 2D 트래킹 모델을 학습·검증할 수 없는 상태.',
    blockers: [
      '핵심 입력인 실경기 영상·위치 데이터셋 확보 실패 — 데모(목업) 단계 이상으로 진전 불가.',
      '추적 정확도를 검증할 정답 데이터(annotation)가 없어 모델 신뢰도 확인 불가.',
      '데이터 확보 시점까지 무기한 보류 — 현재 우선순위 후순위.'
    ],
    start: '2026-02-20',          // ← 예시 날짜 (실제 값으로 수정)
    latest: '2026-05-22',
    progress: 78,
    link: 'https://gmpark-creator.github.io/project-dashboard/match-tracker/',
    preview: { type:'embed', height:600, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/match-tracker/', label:'2D 매치 트래커' }
    ]},
    summary: '경기 종료 후 확보되는 선수·공의 시계열 위치 데이터를\n'
           + '2D 경기장 위에 재생하는 매치 시뮬레이터.\n'
           + '이를 토대로 하이라이트 장면을 자동 추출하는 것이 최종 목표.',
    method: '웨어러블 센서(EPTS/GPS) 트래킹 데이터 — 선수 22명과 공의 시간대별 X·Y 좌표 — 를 '
          + '파싱해 HTML5 Canvas 경기장에 렌더링한다. AIS Ship Tracker가 선박 좌표를 지도에 '
          + '뿌린 것과 동일한 메커니즘이며, 재생·타임라인·선수별 분석 UI를 갖췄다.',
    stack: ['HTML5 Canvas', 'JavaScript', 'Tailwind CSS', 'EPTS 트래킹 데이터'],
    stackDetail: [
      { area: '2D 경기장 렌더링', tech: 'HTML5 Canvas', how: '선수 22명과 공의 시간대별 X·Y 좌표를 HTML5 Canvas 경기장 위에 점으로 렌더링한다. AIS Ship Tracker가 선박 좌표를 지도에 뿌리는 것과 동일한 메커니즘으로 위치 데이터를 시각화한다.' },
      { area: '트래킹 데이터 파싱·재생 로직', tech: 'JavaScript', how: 'EPTS·GPS 웨어러블 센서의 시계열 위치 데이터를 JavaScript로 파싱하고, 경기 장면을 시간 순으로 재생하는 재생 엔진과 타임라인 제어 로직을 구현한다.' },
      { area: '선수별 분석·인터랙션 UI', tech: 'JavaScript, HTML5 Canvas', how: '재생·타임라인·득점 마커 표시와 선수 클릭 시 개별 분석을 제공하는 인터랙션 UI를 Canvas 위 좌표 데이터와 JavaScript 이벤트 처리로 구성한다.' },
      { area: '화면 레이아웃·스타일링', tech: 'Tailwind CSS', how: '2D 매치 트래커 웹 애플리케이션의 화면 레이아웃과 UI 컴포넌트 스타일을 Tailwind CSS 유틸리티 클래스로 구성한다.' },
      { area: '실측 트래킹 데이터 연동', tech: 'EPTS 트래킹 데이터', how: 'Metrica Sports가 공개한 25Hz 광학 트래킹 실측 경기 데이터를 EPTS 형식으로 연동해, 재구성이 아닌 실제 선수·공 위치 데이터로 시뮬레이터를 구동한다.' },
    ],
    directorNote: {
      author: 'G.M.PARK',
      date: '2026-05-22',
      text: '본 프로젝트는 「실제 경기의 선수·공 위치 데이터를 확보해 2D로 재현한다」는 목표 아래 진행해 왔다. '
          + '기획 초기 자문(GPT) 단계에서는 경기 데이터 수집이 가능하다는 전제로 출발했고, 디렉터는 이 데이터 확보 문제의 해결을 요구했다. '
          + '그러나 실제 개발 단계에서 다음 장벽이 확인됐다 — 선수·공의 연속 광학 트래킹 데이터는 리그 공식 트래킹 업체가 '
          + '구단·방송사에 유료로만 판매하는 비공개 상업 데이터이며, 웹상에 공개돼 있지 않다. 따라서 무료·합법 경로로 확보 가능한 '
          + '연속 트래킹은 Metrica Sports가 연구용으로 공개한 익명 샘플 몇 경기(및 SkillCorner 공개 소수 경기)에 한정되며, '
          + '임의의 최신 경기를 경기 종료 직후 트래킹 데이터로 확보하는 것은 유료 라이선스 없이는 구조적으로 불가능함이 드러났다. '
          + '즉 초기 GPT 자문이 가능하다고 본 「데이터 수집」은 실제로는 Metrica 기본 샘플을 벗어나는 순간 성립하지 않는다. '
          + '이에 디렉터 판단으로, 데이터 수급 경로(유료 트래킹 라이선스 도입 또는 이벤트 데이터 기반 재설계)가 정해질 때까지 본 프로젝트의 개발을 잠정 보류한다.'
    },
    issues: [
      { type:'완료', title:'2D 매치 트래커 프로토타입 완성', desc:'트래킹 데이터를 2D 경기장에 시각화 — 재생·타임라인·득점 마커·선수 클릭 분석.' },
      { type:'완료', title:'데이터 기반 방식으로 방향 전환', desc:'영상 CV 추출 대신 웨어러블 위치 데이터 기반으로 전환 — 구현 난도·라이선스 부담 감소.' },
      { type:'완료', title:'실측 25Hz 광학 트래킹 적용', desc:'Metrica Sports 공개 실측 경기 데이터를 연동 — 재구성이 아닌 실제 트래킹. (임의 최신 경기의 연속 트래킹은 비공개 상업데이터)' },
      { type:'보류', title:'데이터 수급 장벽 — 개발 잠정 보류', desc:'임의 최신 경기의 선수 연속 광학 트래킹은 비공개 상업 데이터로 웹에 존재하지 않음. 무료·합법 확보 범위는 Metrica 기본 공개 샘플 몇 경기에 한정. 데이터 수급 경로 확정 시까지 디렉터 결정으로 보류.' }
    ],
    milestones: [
      { date:'2026-02-20', title:'프로젝트 시작', desc:'스포츠 하이라이트 엔진 컨셉 정의' },
      { date:'2026-04-22', title:'설계 수렴', desc:'데이터 기반 2D 점 시각화 방향으로 정리' },
      { date:'2026-05-22', title:'트래킹 데이터 방식 확정', desc:'영상 CV → 웨어러블/EPTS 위치 데이터 기반으로 전환' },
      { date:'2026-05-22', title:'2D 매치 트래커 프로토타입', desc:'경기장·재생·타임라인·선수 분석 UI 완성' },
      { date:'2026-05-22', title:'실측 트래킹 데이터 적용', desc:'Metrica Sports 공개 25Hz 광학 트래킹 — 실측 경기 데이터로 구동' },
      { date:'2026-05-22', title:'개발 잠정 보류 (디렉터 결정)', desc:'데이터 수급 장벽 확인 — 광학 트래킹 데이터 확보 경로 미정으로 개발 잠정 중단' }
    ]
  },
  {
    id: 'solar',
    no: 3,
    name: 'Solar System Simulator',
    subtitle: '3D 실시간 태양계 시뮬레이터',
    icon: 'orbit',
    platform: '웹 애플리케이션',
    status: 'in-progress',
    start: '2026-05-21',
    latest: '2026-05-24',
    progress: 99,
    link: 'https://gmpark-creator.github.io/project-dashboard/solar-project-claude/?v=final',
    preview: { type:'embed', height:520, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/solar-project-claude/?v=final', label:'태양계 시뮬레이터' }
    ]},
    summary: '실제 시각을 기준으로 태양·8행성·달이 케플러 궤도력대로 움직이는 3D 시뮬레이터.\n'
           + '초기엔 Claude·Codex 듀얼 트랙으로 동일 설계를 독립 구현해 비교 공개했으나,\n'
           + 'WebGL/GLSL 셰이더·프론트엔드 비주얼 분야에서 Claude 결과물이 더 우수하다고\n'
           + '디렉터가 판단해 Claude 단일 설계·구현 체제로 일원화.\n'
           + 'Codex는 런타임 오류·TDZ 진단 등 디버깅 서포트 역할로 전환.\n'
           + '외태양계 영역(카이퍼·오르트)·외계 항성계·인터스텔라 영화 시스템·부산 실시간 달 위젯까지 확장.',
    method: 'Three.js + 커스텀 GLSL ShaderMaterial로 3D 우주를 렌더링하고, 케플러 궤도요소로 임의의 날짜로부터 '
          + '각 천체 위치를 수학적으로 역산한다. Step 1~4에 걸쳐 천체력 엔진 → 8행성 → 조석 계산 → 인터랙션·비주얼 순으로 '
          + '고도화. 협업 체제 전환 후 Claude는 메인 구현 라인(텍스처·셰이더·UI·인터랙션)을 담당하고, '
          + 'Codex는 정밀 코드 진단(예: 3단 TDZ 에러를 GPT가 정확히 짚어 Claude가 즉시 fix)으로 '
          + '문제 발생 시 보조 라인에서 빠른 해결 — AI 협업의 강점 분리·역할 분담 모델.',
    stack: ['HTML5', 'JavaScript', 'Three.js', 'WebGL', 'GitHub Pages'],
    stackDetail: [
      { area: '3D 우주 렌더링·카메라 조작', tech: 'Three.js, WebGL, JavaScript', how: 'WebGLRenderer(antialias·logarithmicDepthBuffer)로 씬을 그리고 PerspectiveCamera와 OrbitControls(드래그 회전·휠 줌·damping)로 시점을 조작한다. PointLight 태양빛 + PCFSoftShadowMap 그림자, AmbientLight를 함께 쓴다.' },
      { area: '날짜 기반 천체력 엔진(8행성·달)', tech: 'JavaScript', how: '케플러 궤도요소(2000.0 기준값과 1일당 변화율)로 임의 날짜의 각 천체 위치를 수학적으로 역산하고, 달은 섭동항 12개를 더해 정밀 계산한다. 공전주기를 실제값 대비 오차 최대 0.22퍼센트로 재현한다.' },
      { area: '행성·위성 표면 텍스처', tech: 'Three.js, JavaScript', how: '7행성에 NASA 출처 디퓨즈·범프 텍스처(jsDelivr threex.planets)를 TextureLoader로 적용하고 토성 고리도 실제 색 텍스처를 쓴다. 텍스처가 없는 가스행성·암석행성은 Canvas 2D로 띠·크레이터 패턴을 절차적으로 생성한다.' },
      { area: '지구·태양·위성 GLSL 셰이더', tech: 'Three.js, WebGL, GLSL', how: '태양은 ShaderMaterial로 fbm 노이즈 granulation·흑점·limb darkening을 실시간 렌더하고, 가스행성은 Fresnel 기반 atmospheric halo, 11개 위성은 CRATERED·VOLCANIC·ICY·HAZY 4종 절차적 ShaderMaterial로 고유 표면을 그린다. 지구는 normalMap·구름·야경 emissiveMap 레이어를 쓴다.' },
      { area: '인터스텔라·블랙홀 셰이더 시스템', tech: 'Three.js, WebGL, GLSL', how: '가르강튀아 강착원반은 커스텀 GLSL ShaderMaterial로 케플러 회전·fBm 플라즈마·도플러 빔잉·view-dependent UV warp을 표현하고, EHT(M87) 블랙홀과 웜홀도 각각 별도 ShaderMaterial로 photon ring·중력렌즈·별 분광형 분포를 렌더한다.' },
      { area: '조석·실시간 달 위젯 UI', tech: 'JavaScript, HTML5', how: '부산 기준 이론 평형조석을 천체 인력으로 계산해 물때·조석곡선을 Canvas 2D로 그리고, 달 위젯은 NASA moon 텍스처를 Canvas 2D globalCompositeOperation multiply로 합성해 위상별 그림자만 정확히 변화시킨다. 한국어 8단계 위상명과 조명률을 표시한다.' },
      { area: '인터랙션·라벨·탐사선 마커', tech: 'Three.js, JavaScript, HTML5', how: '천체를 클릭하면 raycaster로 선택해 사이드바에 정보를 띄우고 카메라를 트윈 추적한다. 이름표는 Sprite 빌보드, 탐사선(보이저·뉴호라이즌스·파커·JWST)은 Mesh 그룹과 LineDashedMaterial 항적으로 표시한다.' },
      { area: '배포·로딩', tech: 'GitHub Pages, HTML5', how: '단일 index.html을 GitHub Pages로 배포하고, importmap으로 jsDelivr CDN의 three.module.js와 OrbitControls를 ES module로 로드한다. CDN 텍스처를 받는 동안 로딩 스피너 화면을 표시한다.' },
    ],
    issues: [
      { type:'완료', title:'날짜 기반 천체력 엔진', desc:'8행성 공전주기를 실제값 대비 오차 최대 0.22%로 재현.' },
      { type:'완료', title:'지구–달 정밀 동기화 + 조석 계산', desc:'달 섭동항 12개 반영, 그 위에 조석(물때) 계산을 구축.' },
      { type:'완료', title:'AI 협업 체제 전환 — Claude 단일 구현 + Codex 디버깅 서포트', desc:'프로젝트 초기: Claude·Codex 듀얼 트랙으로 동일 설계 독립 구현 → /claude/ /codex/ 분리 배포. 진행 중 WebGL·GLSL 셰이더·프론트엔드 비주얼 분야에서 Claude 결과물이 더 우수하다고 디렉터가 판단 → Claude 단일 설계·구현 체제로 일원화. Codex는 런타임 오류 진단·TDZ 분석 등 디버깅 서포트 역할로 전환 (AI 강점 분리 모델).' },
      { type:'완료', title:'시간 흐름 재생 타임머신 (Claude 버전)', desc:'«1년/1년» 이동을 즉시 점프가 아니라 1년치를 약 3초에 걸쳐 연속 재생하도록 변경 — 과거·미래로 무제한 진행.' },
      { type:'완료', title:'외태양계 영역 시각화 (Claude · 2026-05-23 / 24 정밀화)', desc:'카이퍼 메인 벨트(30~50 AU) + 산란 원반 Scattered Disk(50~1,000 AU) 입자 + 외곽 윤곽선 + 반투명 평면 띠. 오르트 구름(2,000~100,000 AU) 입자 구형 쉘 + 반투명 sphere shell. 「초점」 메뉴 선택 시에만 표시. NASA 카이퍼 영역 분류(메인+산란)를 전부 반영.' },
      { type:'완료', title:'외계 항성계 추가 (Claude · 2026-05-23 / 24 정밀화)', desc:'「프로젝트 헤일메리」 40 에리다니 A — Gaia DR3 측정값 16.340 ± 0.010 광년(5.010 pc · 약 1,033,359 AU · 154.6조 km). 「삼체」 α Centauri AB 4.344 광년(1.3319 pc · 약 274,719 AU · 41.1조 km), Proxima C 4.2465 광년. 항성간 거리는 visual 모드에서 L^0.35로 압축, real 모드에서는 camera.far 동적 확장.' },
      { type:'완료', title:'고해상 행성 텍스처 + 주요 위성 시스템 (Claude · 2026-05-24)', desc:'7행성(수성·금성·화성·목성·토성·천왕성·해왕성)에 NASA 출처 디퓨즈·범프 텍스처 적용(jsDelivr/threex.planets). 토성 고리도 실제 색상 텍스처. 주요 위성 11개 추가 — Phobos·Deimos·Io·Europa·Ganymede·Callisto·Titan·Rhea·Titania·Oberon·Triton. parent.group→pivot→mesh 계층으로 행성 이동 자동 추적. 이중 가시성 로직: (A) 행성 포커스 시 그 행성 위성만 fade-in (B) 「🌙 위성」 토글로 전체 동시 표시. opacity 트윈으로 0.25초 부드러운 전환.' },
      { type:'완료', title:'위성 셀렉터 계층화 + 클릭 정보 + 라벨 보정 (Claude · 2026-05-24)', desc:'「초점」 메뉴 위성 11개를 모행성 아래에 「└ 위성명」 형식으로 계층 표시. INFO 객체에 모든 위성의 천문학 정보 등록 — 셀렉터/mesh/라벨 어느 곳을 클릭해도 사이드바에 지름·모행성·공전주기·모행성과 거리·특징·해설이 「달」과 동일하게 표시. 위성 라벨이 본체에서 멀어 보이던 문제 해결 — 라벨 위치를 meshR×1.6 위로, 크기를 meshR×3.2로 본체 비례 산정해 위성에 근접하게 표시. opacity 0인 위성은 raycaster 자동 제외.' },
      { type:'완료', title:'부산 기준 실시간 달 모양 위젯 (Claude · 2026-05-24)', desc:'조석 패널 위에 신설 — Canvas 2D + NASA moon_1024.jpg 텍스처를 globalCompositeOperation 「multiply」로 합성. 표면 디테일(크레이터·바다·고지)을 유지하면서 위상별 그림자만 정확히 변화. 한국어 8단계 위상명 + 조명률(%) + 달 나이 표시.' },
      { type:'완료', title:'조석 기본 지점을 부산으로 (Claude · 2026-05-24)', desc:'curLoc 초기값을 인천 → 부산으로 변경, 셀렉터 selected 속성도 부산. 달 위젯 관측 지점과 일관성 확보.' },
      { type:'핵심', title:'GPT 협업 — 3단 TDZ 에러 진단·해결기록', desc:'2026-05-24 Phase 2 대규모 패치 직후 시뮬레이터 검은 화면 다운. Claude(나)가 첫 에러만 잡고 캐시 의심에 빠져 헛수고하던 중 GPT가 정확히 진단 — JavaScript TDZ(Temporal Dead Zone) 3단 연쇄. ①1차: buildProbes의 PR.direction.normalize() — Parker/JWST는 direction 필드 없는데 호출. Claude가 if 가드로 해결. ②2차 (GPT 진단): const moonSphereGeo가 line 1703 선언인데 line 1233 카모오알레와에서 먼저 참조 → unitGeo·earthGeo·moonSphereGeo 세 공용 geometry를 신규 코드 위로 이동. ③3차 (GPT 재진단): 화성 로버 즉시 실행 for문이 bodyObjs 선언 전 실행 → buildMarsRovers() 함수로 감싸고 PLANETS 빌드 후 호출. 3단 모두 해결 후 정상 복귀. AI 협업의 모범 사례 — Claude는 구현, GPT는 정밀 진단.' }
    ],
    milestones: [
      { date:'2026-05-21', title:'Step 1 — 태양·지구·달 실시간', desc:'우주 배경·카메라 조작·실시간 자전/공전' },
      { date:'2026-05-21', title:'Step 2 — 8행성 + 케플러 천체력', desc:'전 행성 확장, 토성 고리, 지구 NASA 텍스처' },
      { date:'2026-05-22', title:'Step 3 — 조석(물때) 계산', desc:'조석 팽대부 3D, 물때 패널, 48h 조석곡선' },
      { date:'2026-05-22', title:'Step 4 — 인터랙션·비주얼 고도화', desc:'타임머신, 클릭 포커싱, 정보 UI, 그림자' },
      { date:'2026-05-22', title:'AI 협업 체제 전환 — Claude 단일 구현 라인 + Codex 디버깅 서포트', desc:'프론트엔드 비주얼 우위로 Claude 일원화, Codex는 코드 진단 서포트로 역할 분담' },
      { date:'2026-05-22', title:'시간 흐름 재생 타임머신', desc:'Claude 버전 — 연 단위 이동을 연속 재생 방식으로 개선' },
      { date:'2026-05-23', title:'외태양계 영역 시각화', desc:'카이퍼 벨트·오르트 구름 입자 + 윤곽선·반투명 메시 + 거리 라벨, 「초점」 메뉴 연동' },
      { date:'2026-05-23', title:'외계 항성계 (헤일메리·삼체)', desc:'40 에리다니 A + 알파 센타우리 실제 거리 반영, 카메라 인터스텔라 줌' },
      { date:'2026-05-23', title:'부산 기준 실시간 달 위젯', desc:'조석 패널 위 신설 — NASA 텍스처 + multiply 합성으로 사실적 달 표면, 한국어 8단계 위상명' },
      { date:'2026-05-23', title:'조석 기본 지점 → 부산', desc:'관측 지점 일관성 확보, 달 위젯·조석곡선 모두 부산 기준' },
      { date:'2026-05-24', title:'NASA/Gaia DR3 팩트체크 정밀화', desc:'40 에리다니 A 16.45 → 16.340 ly(Gaia DR3), α Cen 4.37 → 4.344 ly. 카이퍼 영역에 NASA 분류상 산란 원반(Scattered Disk, 50~1,000 AU) 입자·윤곽 추가. 데이터 정확도 97% → ~99.5%' },
      { date:'2026-05-24', title:'고해상 행성 텍스처 + 위성 시스템', desc:'7행성에 NASA 출처 디퓨즈·범프 텍스처(jsDelivr/threex.planets) 적용. 주요 위성 11개 추가 — 화성(포보스·데이모스), 목성(갈릴레오 4), 토성(타이탄·레아), 천왕성(티타니아·오베론), 해왕성(트리톤). 부모-자식 계층(planet→pivot→moon), 가시성 이중 로직(focus 자동 표시 + 「🌙 위성」 전역 토글), opacity 페이드 트윈.' },
      { date:'2026-05-24', title:'위성 셀렉터 계층화 + 클릭 정보 + 라벨 보정', desc:'「초점」 셀렉터에 행성 아래 위성 들여쓰기 (└ 표기). 위성 11개 모두 INFO 등록 — 셀렉터 또는 mesh/라벨 직접 클릭 시 사이드바에 천문학 정보 표시(지름·공전주기·모행성 거리·특징·설명). 위성 라벨 위치/크기를 mesh 본체 크기 비례로 재산정(meshR×1.6 위, meshR×3.2 크기), 본체에 근접하게 표시. 보이지 않는 위성은 raycaster에서 자동 제외.' },
      { date:'2026-05-24', title:'인류 탐사선·라그랑주·공궤도·성간/미지 천체 통합 레이어', desc:'대규모 천체 추가 — 보이저 1·2호(169·141 AU), 뉴 호라이즌스호(58 AU), 파커 솔라 프로브(코로나 타원 궤도), JWST(L2). 지구-태양 라그랑주 L1~L5 매 프레임 동적 갱신(홀로그래픽 십자 마커). 목성 트로이 소행성군 2,400 입자×2(L4·L5). 카모오알레와 1:1 공명 궤도. 오무아무아 쌍곡선 궤도 + 미리 그린 path. Planet Nine 가상 행성 점선 궤도(a=600 AU). 「🛰 탐사선」「⚖ 라그랑주」「👽 미지」 3개 UI 토글로 카테고리별 표시. 셀렉터 구분자(──)로 그룹화.' },
      { date:'2026-05-24', title:'Phase 1 정리 — 화성 로버 제거 + 라그랑주/JWST 가시성 강화', desc:'디렉터님 지시로 화성 로버(퍼서비어런스·큐리오시티) 데이터·코드·셀렉터 완전 제거. 라그랑주 L1~L5 마커에 depthTest:false + renderOrder 999 적용해 지구 뒤에 있어도 가려지지 않음. sprite 크기 50% 강화로 멀리서도 명확. JWST는 황금 6각형 CylinderGeometry mesh + 진한 halo sprite로 차별화된 3D 마커 적용, 천천히 자전.' },
      { date:'2026-05-24', title:'Phase 2 — 인터스텔라 영화 시스템 (가르강튀아 GLSL + 웜홀 + 3행성)', desc:'영화 「인터스텔라」 시스템 통합 추가. 가르강튀아 초대질량 블랙홀: Event Horizon(검은 구) + 커스텀 GLSL Accretion Disk(케플러 회전·fBm 플라즈마 노이즈·Doppler 빔잉) + 위·아래 휘어진 Lensing Halo Torus(영화 시그니처) — 모두 GLSL ShaderMaterial로 실시간 렌더. 웜홀(토성 근처 발광 sphere, 홀로그래픽 격자 셰이더). 가르강튀아 주위 공전하는 3행성: 밀러(물·시간 지연 1시간=지구 7년) · 맨(얼음·거짓 신호) · 에드먼즈(사막·거주가능). 셀렉터 「🎬 인터스텔라 영화 시스템」 섹션 신설, 「👽 미지」 토글에 통합. 카메라 far 1.2e6까지 동적 확장.' },
      { isCore:true, date:'2026-05-24', title:'핵심 디버깅 스토리 — GPT 협업으로 3단 TDZ 에러 해결', desc:'Phase 2 대규모 패치(인터스텔라 시스템) 직후 시뮬레이터가 검은 화면 + 「실행에 실패했습니다」로 완전 다운. Claude(나)가 첫 에러만 잡고 캐시 의심으로 빠져 헛수고하던 중, GPT가 정확히 진단 — JavaScript의 TDZ(Temporal Dead Zone, const 선언 전 접근 불가) 문제가 3단으로 누적돼 있었음. (1차) buildProbes 안 PR.direction.normalize() — Parker/JWST가 direction 필드 없는데 호출 → 「Cannot read properties of undefined」. Claude가 if 가드로 1차 해결. (2차) GPT 진단: const moonSphereGeo가 line 1703에 선언됐는데 line 1233 카모오알레와에서 먼저 참조 → 「Cannot access before initialization」. unitGeo·earthGeo·moonSphereGeo 세 공용 geometry를 신규 코드 블록 시작 위로 이동해 해결. (3차) GPT 재진단: 화성 로버 즉시 실행 for문이 bodyObjs 선언 전 실행되어 「Cannot access bodyObjs before initialization」. 로버 빌드 코드를 buildMarsRovers() 함수로 감싸고 PLANETS 빌드 직후 호출하도록 재구조. 3단 모두 해결 후 시뮬레이터 정상 동작 복귀. 캐시 진단용 [BUILD-vN-FIX] 마커를 로딩 화면에 임시 표시했다가 해결 후 제거. AI 협업의 모범 사례 — 각 AI 강점 활용.' },
      { date:'2026-05-24', title:'Phase 3a — 「외계 항성계」 메뉴 재편 + 가르강튀아 셰이더 강화', desc:'디렉터님 지시 사양 반영: 셀렉터의 외계 항성계 항목을 「외계 항성계」 메인 카테고리 + 3개 optgroup 서브로 재편 — (1) 인터스텔라(웜홀·가르강튀아·밀러·맨·에드먼즈) (2) 삼체(알파 센타우리) (3) 프로젝트 헤일메리(40 에리다니 A). 가르강튀아 강착원반 셰이더 강화: view-dependent UV warp(카메라가 옆에서 볼수록 디스크가 휘어 보임) + 6단계 fBm 노이즈 + Einstein Ring 추가(가장 안쪽 강한 빛) + Doppler 청색편이 강화(밝은 쪽에 청색 가산) + 초고온 안쪽 청백색 그라데이션.' },
      { date:'2026-05-24', title:'Phase 3b — 목성 트로이 영역 시각화 (선택 시 바운딩)', desc:'디렉터님 지시: 「목성 트로이 소행성군」 선택 시 시각적으로 범위를 표현. L4(그리스 진영, 황갈색)·L5(트로이 진영, 연보라색) 위치에 60° 반폭의 반투명 호 + 외곽 LineLoop + 라벨 두 개(그리스 진영/트로이 진영). 입자 분포와 동일한 baseAng/회전 보정 사용해 입자와 정확히 겹침. 셀렉터 「목성 트로이 소행성군」 선택 시에만 표시(다른 선택 시 자동 숨김). 카메라는 목성 거리의 1.8배에서 호 전체 조망.' },
      { date:'2026-05-24', title:'Phase 3c — 「사건의 지평선 (과학적 실증)」 EHT 블랙홀 신규', desc:'디렉터님 지시: 가르강튀아(영화)와 별개로 EHT 관측 기반 두 번째 블랙홀 추가. M87* 발표(2019-04) 사진의 톤을 모티브 — 따뜻한 오렌지 ring + Photon Ring 강조(가장 안쪽 가는 빛) + 약한 Doppler(30% 비대칭, 가르강튀아 7배의 1/20) + view-warp 없음(정면 관측 사진 그대로) + 4단계 fBm 부드러운 노이즈. 가르강튀아와 완전 별도 GLSL ShaderMaterial. INFO에 EHT 협력단·M87*·관측 방식·VLBI 8개 망원경·Sgr A* 후속 등 천문학 사실 등록. 셀렉터 「⚫ 블랙홀」 카테고리 신설. 위치 (400000, -50000, 200000) — 가르강튀아와 별도 좌표.' },
      { date:'2026-05-24', title:'Phase 4 — 위성 PBR 텍스처 절충 적용', desc:'디렉터님 지시: 위성을 평면 sphere가 아닌 PBR 텍스처로 강화. 무료 CDN 위성 전용 텍스처가 사실상 없어(검색: jeromeetienne/threex.planets·solarsystemscope.com 모두 행성·달·명왕성만 제공) 절충안 적용 — NASA 달 텍스처(moon_1024.jpg)를 map+bumpMap으로 공유 + 위성별 color tint로 고유 색감(이오 노란·유로파 흰·가니메데 갈색·칼리스토 어두운회·타이탄 오렌지 등). bumpScale은 포보스/데이모스 같은 작은 위성에 더 강하게(0.05), 큰 위성은 약하게(0.022). 진짜 위성별 PBR은 디렉터님이 NASA 텍스처를 직접 폴더에 제공해주시면 즉시 적용 가능.' },
      { date:'2026-05-24', title:'Phase 5 — 위성별 GLSL 셰이더 (옵션 B 완전 구현)', desc:'디렉터님 선택 「B 절차적 셰이더」 진행. 4종 카테고리 ShaderMaterial 작성 — (1) CRATERED: 3D fbm 노이즈 + smoothstep 크레이터 패턴 (포보스·데이모스·칼리스토·레아·티타니아·오베론), (2) VOLCANIC: 황 화산 노랑/주황/검은 얼룩 (이오), (3) ICY: 얼음 + 갈라진 라인(abs sin pattern) (유로파·가니메데·트리톤), (4) HAZY: 두꺼운 오렌지 대기 + Fresnel 가장자리 발광 (타이탄). 각 위성에 surface:{type, color params, scale} 추가. 공통 hash3·noise3·fbm3 헬퍼 + MOON_VERTEX_SHADER + makeMoonShaderMaterial() 팩토리. uOpacity uniform으로 페이드 트윈 완벽 통합. 더 이상 단색 sphere 아님 — 11개 위성 모두 고유 표면 패턴.' },
      { date:'2026-05-24', title:'Phase 6 — 태양 GLSL 셰이더 + 가스 행성 atmospheric halo + EHT 강화', desc:'디렉터님 지시 「태양·토성·천왕성·해왕성도 최대 퀄리티」 + EHT 셰이더 보강. (1) 태양: MeshBasicMaterial → ShaderMaterial 전환. 3D fbm 노이즈로 표면 granulation(시간에 따라 흐름) + sunspot(어두운 흑점) + limb darkening(가장자리 어둠) + 코로나 떨림. (2) 가스 행성(목성·토성·천왕성·해왕성) atmospheric halo: 행성 외곽 unitGeo halo + Fresnel 셰이더 + BackSide + AdditiveBlending. 각 행성 palette 첫 색을 발광 색으로 적용. (3) EHT 셰이더 강화: Doppler 0.30→0.58 진폭(3.5배 차이), brightCore crescent 강조 ring(EHT 사진의 초승달 시그니처), gravitational lens edge 가장자리 빛, photon ring 1.1배 강화.' },
      { date:'2026-05-24', title:'후속 fix #1 — 위성 라벨이 본체 반대편에 표시되던 버그', desc:'디렉터님 지적: 위성 라벨이 위성 본체에 안 붙고 반대편에 떠 있음. 원인 분석: Three.js의 Y축 회전 매트릭스 R_y(θ) × (1,0,0) = (cos(θ), 0, -sin(θ)). 기존 라벨 코드는 (cos(θ), 0, +sin(θ))로 Z 부호 반대였음 → 라벨이 mesh 정반대 방향에 위치. 수정: mesh.getWorldPosition() → label.parent.worldToLocal() 변환으로 mesh의 실제 위치를 라벨 좌표로 직접 복사. 회전 매트릭스 부호 계산 자체를 안 함 → 버그 원천 차단. Y 오프셋 1.6 → 1.4로 더 가깝게.' },
      { date:'2026-05-24', title:'후속 fix #2 — 웜홀 회전·셰이더 흐름 대폭 감속 (디렉터님 눈 피로)', desc:'디렉터님: 「웜홀 빙빙 돌아 눈 아프다」. 단계별 감속: 1차 회전 0.02→0.0028 + 진동 줄임 + 셰이더 흐름 0.30→0.04. 2차 더 강하게: 회전 0.0006(거의 정지), 진동 완전 제거(= 0), 셰이더 흐름 0.008/0.005로 사실상 정적. 격자 패턴 유지하되 매우 천천히 흐름.' },
      { date:'2026-05-24', title:'후속 fix #5 — NASA Eyes 공식 실사 임베드 (JPL 자산 직접 참조)', desc:'디렉터님: 「실사로 반영」. 우리 시뮬레이터 자체에 NASA Eyes 자산 직접 가져오기는 라이센스·엔진 차이로 어려움 → 두 가지로 절충 — (1) 보고서 Solar 프로젝트 preview에 NASA Eyes iframe 항목 추가 「공식 실사 참조 (JPL)」, (2) 시뮬레이터 컨트롤바에 「📡 NASA Eyes」 토글 버튼 신설. 클릭 시 전체 화면 오버레이로 NASA Eyes iframe 표시 + 현재 focusKey에 따라 NASA Eyes의 해당 객체 자동 이동(NASA_EYES_MAP 매핑 — voyager1·voyager2·newhorizons·parker·jwst·sun·mercury~neptune·moon·갈릴레오 위성·titan·rhea·티타니아·오베론·트리톤·phobos·deimos). ✕ 닫기 버튼으로 iframe src 초기화(메모리 해제). Claude 자체 구현 + NASA 공식 실사 두 자산을 한 사용자 흐름에서 비교 가능.' },
      { date:'2026-05-24', title:'후속 fix #4 — 인류 탐사선 3D 모델 + 항적·예상 궤적·방향 화살표', desc:'디렉터님 지적: 「탐사선이 소행성같은 점」. sprite 점 → 실제 NASA 사양 기반 3D Group of Mesh로 교체. Voyager: BoxGeometry 황금 MLI 본체 + CylinderGeometry 큰 접시 안테나(3.7m) + TorusGeometry 림 + RTG 붐(2.4 길이) + RTG 모듈 + Magnetometer 붐(반대편 3.0). NewHorizons: 사다리꼴 본체 + 작은 접시(2.1m) + 측면 RTG. Parker Solar Probe: 어두운 본체 + 큰 흰 태양 가리개(1.6 반경, emissive) + 양옆 푸른 태양 패널 2개. JWST: 황금 6각형 거울(기존 유지). 각 탐사선 진행 방향으로 lookAt 회전. 포커스 시 항적 표시 — 과거(태양→현재, 옅은 청 LineDashedMaterial dashSize 60 gapSize 40, opacity 0.65) + 미래 예상(현재→1.55배, 주황 LineDashedMaterial dashSize 50 gapSize 55, opacity 0.60) + 현재 위치 +8 unit 앞에 ConeGeometry 화살표 (lookAt 방향). applyScales에서 스케일 모드 변경 시 line geometry 재생성.' },
      { date:'2026-05-24', title:'후속 fix #3 — 웜홀 천문학 사실 기반 셰이더 완전 재작성', desc:'디렉터님: 「푸른 sphere는 현실성 없음」. 이론물리 사실 반영 — 웜홀 자체는 시공간 통로(자체 빛 없음), 우리가 보는 건 반대편 우주의 빛이 강한 중력렌즈로 표면에 비친 모습. 새 셰이더: (1) 배경 검은 deep space(0.005,0.010,0.020) + 가장자리 옅은 푸른 lensTint, (2) Procedural Star Field 3 레이어 — 작은·중간·매우 큰 별, (3) 별 분광형 4종 — O/B 청색 5% · G 노랑 7% · K/M 적색 6% · 흰빛 82%(실제 천문학 분포), (4) Gravitational Lensing — starP += vNormal × fresnel × 4.5로 가장자리에서 별 휨, (5) Einstein Ring 청록 발광 ring(0.45,0.72,1.00), (6) AdditiveBlending → NormalBlending(검은 우주가 진짜 검정으로). Kip Thorne 자문 영화 인터스텔라 + 천문학 사실 충실.' }
    ]
  },
  {
    id: 'inst',
    no: 4,
    name: 'INST EXTRACTOR',
    subtitle: '고음질 반주(Inst) 추출기 · 음원 보컬 제거',
    icon: 'music',
    platform: '웹 앱 + 로컬 GPU 서버',
    status: 'completed',
    start: '2026-05-22',
    latest: '2026-05-26',
    progress: 100,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/inst-extractor/',
    preview: { type:'embed', height:560, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/inst-extractor/', label:'INST Extractor — 믹싱 콘솔 UI (드래그앤드롭 데모 모드)' }
    ]},
    summary: '음원에서 보컬을 제거하고 고음질 반주(Inst) 트랙을 추출하는 4번째 프로젝트.\n'
           + '믹싱 콘솔 콘셉트 UI(Claude) + demucs AI 분리 엔진(Codex/GPT 주도)으로 구성된다.\n'
           + '디렉터 지시로 공개 웹 보고서(/inst-app/)에 드래그앤드롭 UI를 배포했고,\n'
           + '실제 GPU 추출은 백엔드가 필요해 구조상 외부인 실사용은 불가 —\n'
           + '디렉터 본인 데스크탑 전용 도구로 운영하기로 합의하고\n'
           + '디렉터 실음원 분리 확인까지 통과해 100% 마무리됐다.',
    method: '프론트엔드(Claude 영역)는 믹싱 콘솔 다크 UI + 데모 모드 토글, 백엔드(Codex 영역)는 FastAPI + Demucs. '
          + 'AI 릴레이(HANDOFF.md 로그)로 인수인계하며 진행 — Claude 1차 UI·API 골격 → Codex 2차 demucs 핵심 엔진 → '
          + 'Claude 홈 PC 세팅·GPU 검증 → Codex 일본어 파일명 500 에러 협업 수정 → Claude 공개 보고서 UI 페이지 배포 → 디렉터 실음원 분리 확인으로 완주.',
    stack: ['Python 3.12', 'FastAPI', 'Demucs', 'PyTorch CUDA', 'HTML5 · Tailwind'],
    stackDetail: [
      { area: '백엔드 API 서버·라우팅', tech: 'Python 3.12, FastAPI', how: 'main.py에서 FastAPI 앱을 만들어 루트(/)로 index.html 서빙, /health 상태 점검, /extract 추출 엔드포인트를 라우팅한다. CORS 미들웨어와 UploadFile 업로드·Form 모델 파라미터를 처리한다.' },
      { area: '보컬 제거·반주 분리 엔진', tech: 'Demucs, PyTorch CUDA', how: 'separate_instrumental() 함수에서 demucs의 get_model로 모델을 로드하고 apply_model(split True, overlap 0.25, shifts 1)로 스템을 분리한다. vocals 스템을 제외한 나머지를 합산해 반주를 만든다.' },
      { area: 'GPU 자동 디바이스 분기·모델 캐시', tech: 'PyTorch CUDA', how: 'torch.cuda.is_available()로 CUDA 가능 시 cuda, 아니면 cpu로 디바이스를 자동 분기한다. (model_name, device) 키로 _MODEL_CACHE에 로드한 모델을 캐시해 재호출 비용을 줄인다.' },
      { area: '결과 오디오 WAV 출력', tech: 'Demucs, PyTorch CUDA', how: '분리·합산한 반주 텐서를 clamp(-1,1) 후 numpy로 변환하고 soundfile로 PCM_16 WAV 파일로 OUTPUT_DIR에 저장한다.' },
      { area: '믹싱 콘솔 프론트엔드 UI', tech: 'HTML5 · Tailwind', how: 'index.html에서 Tailwind CDN으로 다크 믹싱 콘솔 카드를 구성한다. 드래그앤드롭 드롭존, 모델 선택, 진행바(shimmer), VU 미터, 완료 팝업, Lucide 아이콘으로 화면을 만든다.' },
      { area: '데모 모드·실제 추출 분기 로직', tech: 'HTML5 · Tailwind', how: '사무실 데모 모드 토글이 켜지면 백엔드 없이 브라우저에서 5초 가상 처리 후 무음 WAV를 만들고, 꺼지면 FormData로 /extract에 POST해 실제 백엔드 분리를 호출한다.' },
      { area: '업로드 검증·모델 화이트리스트', tech: 'Python 3.12, FastAPI', how: 'ALLOWED_SUFFIXES 확장자 검증과 SUPPORTED_MODELS 화이트리스트로 모델명을 제한하고, 청크 단위 저장 중 MAX_UPLOAD_BYTES 초과 시 413 에러를 반환한다.' },
      { area: '비ASCII 파일명 헤더 처리', tech: 'Python 3.12, FastAPI', how: '응답 시 원본 파일명을 X-Original-Filename-Encoded 헤더에 urllib.parse.quote로 percent-encoding해 일본어 등 비ASCII 파일명의 Latin-1 헤더 인코딩 500 에러를 회피한다.' },
    ],
    issues: [
      { type:'완료', title:'Claude 1차 빌드 — UI + FastAPI 골격', desc:'믹싱 콘솔 다크 UI(드래그앤드롭·진행바·VU 미터·데모 모드 토글·완료 팝업) + FastAPI /extract·/health 라우팅 + 업로드 검증 + 모델 화이트리스트. 프론트엔드 전체는 Claude 영역으로 완성·고정.' },
      { type:'완료', title:'Claude — 홈 PC 자동 세팅 일체', desc:'집 데스크탑(RTX 4060 Ti)용 입문자 가이드(SETUP_HOME_PC.md) + 더블클릭 자동 세팅(setup_home.bat / scripts/setup_windows_desktop.ps1) + 서버 실행(start_server.bat / scripts/run_server.ps1) + AI 릴레이 로그 시스템 설계.' },
      { type:'완료', title:'Claude — 집 데스크탑 RTX 4060 Ti 풀스택 GPU 검증', desc:'verify_gpu.py + verify_http.py 검증 스크립트 2종 작성·실행. PyTorch 2.11+cu128 / CUDA True / Demucs 직호출 1.86초 / VRAM 543MB / HTTP /extract 200 OK 0.81초 확인. 카드 사양 8GB로 확정(4-소스 크로스체크).' },
      { type:'완료', title:'Claude — 공개 보고서 UI 페이지 (/inst-app/) 배포', desc:'디렉터 지시 「웹에서 다른 사람도 드래그하면 inst 생성」 반영. GitHub Pages에 데모 모드 기본 ON으로 드래그앤드롭 UI 즉시 체험 가능. 실제 추출 모드 토글 시 본인 백엔드 주소 입력란 노출, HTTPS 페이지에서 http:// 호출 시 mixed-content 차단 안내까지 포함. ※ 구조상 GPU 백엔드 없는 외부인은 데모 UI만 체험 가능 — 디렉터 본인 PC 전용 도구로 운영하기로 합의.' },
      { type:'핵심', title:'Codex(GPT) 주도 — 백엔드 핵심 엔진 separate_instrumental()', desc:'프로젝트의 본질적 가치(보컬 제거 자체)는 Codex 영역. main.py의 separate_instrumental()을 Codex가 전적으로 구현 — get_model() 로드 + (model_name, device) 메모리 캐시 + torch.cuda.is_available() 자동 디바이스 분기 + AudioFile read + apply_model(split=True, overlap=0.25, shifts=1) + vocals stem 제외 후 나머지 합산 + soundfile PCM_16 WAV 출력. requirements.txt의 demucs/torch/torchaudio/soundfile 의존성도 Codex가 활성화. 즉 이 프로젝트는 GPT 위주로 만들어졌다.' },
      { type:'핵심', title:'AI 협업 — 일본어/비ASCII 파일명 500 에러 진단·수정', desc:'2026-05-24 디렉터가 일본어 MP3(Hysteric Blue「今見える明日_戒める今日」)를 업로드하니 분리 자체는 성공해 outputs/에 WAV가 생성됨에도 응답은 500 Internal Server Error. Codex가 정밀 진단 — main.py의 X-Original-Filename 헤더에 비ASCII가 들어가 HTTP 헤더 Latin-1 인코딩 제한에 걸려 Starlette가 500을 내던 문제. Codex가 X-Original-Filename-Encoded로 헤더명 변경 + urllib.parse.quote() percent-encoding 적용으로 즉시 수정. 재검증: 235.519초 / 41.5MB WAV / 200 OK. AI 협업의 모범 사례 — Claude는 UI·인프라, Codex는 백엔드 정밀 진단·수정.' },
      { type:'완료', title:'디렉터 실음원 분리 확인 — 100% 완료 처리 (2026-05-26)', desc:'디렉터(G.M.PARK)가 본인 데스크탑에서 실음원으로 보컬 제거가 성공적으로 작동함을 확인. 분리 품질·처리 흐름 모두 통과. 프로젝트 #4 INST EXTRACTOR 100% 완료 처리.' }
    ],
    milestones: [
      { date:'2026-05-22', title:'Claude 1차 — 레포 초기 빌드 (UI + API 골격)', desc:'프로젝트 #4 신설 — 믹싱 콘솔 UI · FastAPI 골격 · 인수인계 문서 시스템(HANDOFF.md)' },
      { isCore:true, date:'2026-05-22', title:'Codex(GPT) 2차 — Demucs 분리 엔진 구현 (프로젝트 핵심 가치)', desc:'AI 릴레이로 인수 — main.py separate_instrumental() 전체 구현. Demucs 모델 로드·캐시·디바이스 분기·stem 분리·vocals 제외 합산·WAV 저장까지. 이 프로젝트의 본질적 변환 능력은 전적으로 Codex(GPT) 작업.' },
      { date:'2026-05-22', title:'Claude — 홈 PC 자동 세팅 일체', desc:'SETUP_HOME_PC.md + setup_home.bat + start_server.bat + Codex 구현 검수' },
      { date:'2026-05-24', title:'Claude — 집 데스크탑 RTX 4060 Ti 풀스택 GPU 검증', desc:'verify_gpu.py / verify_http.py 작성·실행. CUDA True, 직호출 1.86초/543MB VRAM, HTTP 0.81초. 카드 사양 8GB 확정.' },
      { isCore:true, date:'2026-05-24', title:'AI 협업 — 일본어 파일명 500 에러 진단·수정 (Codex)', desc:'디렉터 일본어 MP3 업로드 시 분리는 성공하나 응답 500. Codex가 X-Original-Filename 헤더의 Latin-1 인코딩 제한을 정밀 진단 → percent-encoded 헤더로 즉시 패치. 재검증 235.519초 41.5MB WAV 200 OK. Claude는 UI·인프라, GPT는 백엔드 정밀 진단 — 역할 분담 협업 모델 재확인.' },
      { date:'2026-05-24', title:'Claude — 공개 보고서 UI 페이지 (/inst-app/) 배포', desc:'디렉터 지시 「웹에서 다른 사람도 드래그하면 inst 생성」 반영. GitHub Pages에 드래그앤드롭 UI 공개. 단 실제 추출은 GPU 백엔드 필요 — 외부인 실사용은 구조상 불가, 디렉터 본인 PC 전용 도구로 운영 합의.' },
      { isCore:true, date:'2026-05-26', title:'디렉터 실음원 분리 확인 — 100% 완료', desc:'디렉터(G.M.PARK)가 본인 데스크탑에서 실음원 보컬 제거가 성공적으로 작동함을 확인. 프로젝트 #4 100% 완료 처리.' }
    ]
  },
  {
    id: 'jpglobal-web',
    no: 5,
    name: 'Frontend & Tone Atelier',
    subtitle: '프론트엔드 웹디자인 + 색감 톤 시범 워크숍 · 부산 거점 글로벌 해운 기업 JP GLOBAL 사이트로 테스트',
    icon: 'building',
    platform: '정적 웹사이트 · HTML/CSS/Vanilla JS',
    status: 'in-progress',
    start: '2026-05-27',
    latest: '2026-05-27',
    progress: 1,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/jpglobal-web/',
    preview: { type:'embed', items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/jpglobal-web/',            label:'Home — 화사한 톤 + 풀스크린 SVG 히어로(부산항) + 11섹션 (Brand Promises / About / Services / What We Do / Projects / Capabilities / Testimonials / Join / Contact / Partners / Footer)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/jpglobal-web/about.html',  label:'About Us — page hero + Company Profile + Mission Statement + History timeline 5건 + Values 4 + Reference 4' }
    ]},
    summary: 'G.M.PARK이 프론트엔드 웹사이트 디자인 + 색감 톤 구현 워크플로우를 점검하는 시범 프로젝트.\n'
           + '시범 대상으로 부산에 위치한 글로벌 해운 기업 JP GLOBAL CO.,LTD의 웹사이트(jpglobal.kr)를 채택 —\n'
           + 'G.M.PARK 본인이 소속된 회사가 아니라 외부 디자이너 입장에서 실사이트를 test subject로 사용.\n'
           + '같은 도메인의 동일 콘텐츠를 두고 코퍼레이트 톤(HMM21·COENS) → 라이트 클린 톤 →\n'
           + 'Plus X 미니멀 다크 톤까지 다중 시안을 영속화하며 디자인 언어를 단계별로 실험.',
    method: '(1) jpglobal.kr 콘텐츠 전량 추출 → 진짜 회사 정보(사명·슬로건·사업 3종·프로젝트 4종·부산 연락처)와 '
          + '버려진 워드프레스 건설 테마 데모 잔재(Construction Management / Mining Infrastructure / '
          + 'Lorem ipsum 증언글 / © Seven Construction 2016 푸터) 분리. '
          + '(2) 디자인 토큰 — deep navy #0a2540 (HMM21 기조) + bronze #b88a3e (한국적 모던 럭셔리 큐) + Pretendard 한글 폰트. '
          + '(3) 풀스크린 SVG 히어로(부산항 컨테이너선·크레인 실루엣) + About 분할 + Services 3카드 + Projects 4카드 + '
          + 'Capabilities 다크 밴드 + Contact CTA + 5컬럼 푸터. '
          + '(4) 반응형 + 스티키 헤더 + 모바일 nav 클론 + IntersectionObserver 리빌. '
          + '(5) ../jpglobal-web 신규 폴더, git init, 로컬 http.server 5050 띄움.',
    stack: ['HTML5', 'CSS3 (custom vars + Grid)', 'Vanilla JS', 'Pretendard', 'SVG'],
    stackDetail: [
      { area: '전체 정적 사이트 구조·페이지', tech: 'HTML5', how: 'index.html(11섹션)과 about.html을 직접 작성하고, GNB의 About Us 링크를 about.html로 연결해 is-current 표기까지 마크업으로 구성했다.' },
      { area: '색감 톤·디자인 토큰 시스템', tech: 'CSS3 (custom vars)', how: 'deep navy·bronze 토큰을 시작으로 화이트·스카이·크림 라이트 톤, 이후 검정·화이트·orange의 Plus X 톤까지 커스텀 변수 기반으로 단계별 시안을 교체했다.' },
      { area: '섹션·카드 레이아웃', tech: 'CSS3 (Grid)', how: 'Services 3카드, Projects 4카드, What We Do 6카드, Values·Reference 4카드 등 다중 카드 영역과 5컬럼 푸터를 그리드 레이아웃으로 배치했다.' },
      { area: '풀스크린 히어로 일러스트', tech: 'SVG', how: '부산항 컨테이너선·크레인 실루엣을 SVG 히어로로 그리고, v2에서 화이트·스카이·크림 그라데이션과 컬러풀 컨테이너 야드로 톤을 재조정했다.' },
      { area: '반응형·인터랙션 동작', tech: 'Vanilla JS', how: '스티키 헤더, 모바일 nav 클론, IntersectionObserver 기반 리빌을 바닐라 JS로 구현했다.' },
      { area: 'v3 Plus X 톤 인터랙션', tech: 'Vanilla JS, CSS3 (custom vars)', how: 'corner fixed UI 4종, mix-blend-mode difference 자동 invert, 풀스크린 오버레이 nav, IntersectionObserver 단어 단위 텍스트 마스크 reveal, RAF lerp 커서 follow dot, 좌하 KST 실시간 시계를 직접 작성했다.' },
      { area: '한글 타이포그래피', tech: 'Pretendard', how: '한국어·영문 병기 콘텐츠 전반에 Pretendard 한글 폰트를 적용해 본문·타이틀 텍스트를 표시한다.' },
    ],
    issues: [
      { type:'핵심', title:'기존 사이트의 워드프레스 건설 테마 데모 잔재 발견 (2026-05-27)', desc:'jpglobal.kr 분석 중 진짜 회사 콘텐츠 외에 The7 워드프레스 건설 테마 데모가 그대로 남아있는 흔적 다수 발견 — Construction Management / Facility Maintenance / Mining Infrastructure / Pavement Preservation / Residential Construction / Site Location 6개 placeholder 카드, Lorem ipsum 증언글(Gregor Blackwod 등) 3건, "© Seven Construction 2016" 푸터, hello@dream-theme.com 이메일, 011-987-65-43 전화 등. 로지스틱스 회사인데 건설 테마 데모가 라이브 상태로 노출 중. 새 사이트엔 전부 제거. 박사가 "다 살려" 지시 시 복구 가능.' },
      { type:'완료', title:'v1 첫페이지 빌드 — 6섹션 풀 코딩 (2026-05-27)', desc:'index.html(530줄) + css/style.css(약 750줄) + js/main.js. 히어로(2014 부산 설립 강조 + 4 stat) / About(EST.2014 배지 + 3 pillar) / Services(Port Operations·Shipping Agency·Support Services) / Projects(TCO·Martin Linge·Wind Resource·SR Input SVC) / Capabilities 밴드 / Contact + 5컬럼 푸터. 한국어/영문 병기.' },
      { type:'이슈', title:'박사 브라우저 시각 확인 대기 (2026-05-27)', desc:'로컬 http://127.0.0.1:5050/ 서빙 확인(HTTP 200, 18.5KB). Claude는 CLI 환경이라 실 브라우저 렌더링은 직접 못 봄. 박사가 브라우저로 열어 톤·디테일 확인 후 수정 지시 필요. 깃허브 push는 박사 결정 대기.' },
      { type:'핵심', title:'v2 톤 라이트닝 — 박사 피드백 "조금 더 밝고 화사하게" 반영 (2026-05-27)', desc:'deep navy(#0a2540) + bronze 베이스 → 화이트/스카이/크림 베이스 + golden honey + soft coral 액센트로 전면 교체. 히어로 SVG 어두운 navy → 화이트→스카이→크림 그라데이션 + sunset glow + 컬러풀 컨테이너 야드(coral/gold/sky/navy 믹스). 푸터·utility bar·band 섹션 톤 동시 조정. 카드 hover shadow 더 부드럽게.' },
      { type:'핵심', title:'v2 원본 jpglobal.kr 잔재 풀 복원 (걷어낼 거는 _curate-list.md로 영속) (2026-05-27)', desc:'박사 지시 "기존 jpglobal.kr 문구로 우선 진행, 나중 정리할 용어 따로 간추림" 반영. 5개 섹션 신설: Brand Promises 3-row(Highly Skilled Team / People Technology / Large to Small) + What We Do 6 카드(Construction Management / Facility Maintenance / Mining Infrastructure / Pavement Preservation / Residential Construction / Site Location) + Testimonials 3건(Gregor Blackwod / Tiffany White / Charles Dug) + Join Our Team CTA + Partners 6(Design & Build 외). 모두 원본 Lorem ipsum 그대로 보존. 정리 대상 카탈로그는 _curate-list.md 영속화(워드프레스 The7 건설 테마 잔재 분류 + 박사 결정 대기 4항목).' },
      { type:'핵심', title:'v2 About Us 페이지(about.html) 신설 (2026-05-27)', desc:'다음 페이지 진입 — 메뉴 트리 첫 항목. page hero(breadcrumb + 큰 타이틀 + lead) + Company Profile 재구성 + Mission Statement(label + 큰 카피 + pull quote) + History Timeline 5건(2014/2015-17 TCO/2018-20 Martin Linge/2021-23 풍력+산업/2024 10주년) + Values 4 카드(Client First/Tailor-Made/Specialist Team/Busan Roots) + Reference 4 카드 + Contact band + 푸터. GNB About Us 링크 about.html로 연결, is-current 표기. 브라우저 200 OK 18KB 확인.' },
      { type:'완료', title:'GitHub repo 생성 + push — gmpark-creator/jpglobal-web (private) (2026-05-27)', desc:'박사 지시 "커밋 푸쉬 레포저장도 프로젝트 6번에 따로 빼서 진행" 반영. gh repo create로 private 리포 생성. v1+v2 commit 2건 push 완료. URL: https://github.com/gmpark-creator/jpglobal-web (private). 박사 다른 프로젝트(DDuim/korea-gov-sim 등)와 동일 패턴.' },
      { type:'완료', title:'세션 종료 — Codex 핸드오프 영속화 + 로컬 서버 종료 (2026-05-27)', desc:'박사 발화 "멈추고 했던곳까지 저장, 코덱스가 확인할 수 있게 준비". internal/notes/HANDOFF_TO_CODEX_2026-05-27.md 신설(왜 존재 / v1+v2 ground truth / 11+6섹션 인벤토리 with WP 데모 ⚠️ / 박사 standing rules / pending 5건 / Codex가 cross-check할 7항목 / out-of-scope / 검증 명령 / 트랙 분리 프로토콜) + commit 9b321f6 push. 로컬 5050 dev 서버 PID 28268 정상 종료. Codex가 git pull 한 번이면 컨텍스트 잡힘.' },
      { type:'핵심', title:'v3 Plus X 톤 인터프리테이션 — monochrome + orange + 극대형 타이포 (2026-05-27)', desc:'박사 발화 "plus-ex.com/about 효과·스택·언어 모방, 톤·분위기 카피, 콘텐츠는 jpglobal 그대로 유지" 반영. 디자인 토큰 전면 교체: 라이트 cream → 검정 #0a0a0a + 화이트 #fafafa + orange #ff4f00. 헤더+nav 폐기 → corner fixed UI 4종(좌상 로고/우상 햄버거/좌하 KST 실시간 시계/우하 섹션 인덱스). mix-blend-mode: difference로 다크↔라이트 섹션마다 corner UI 자동 invert. 풀스크린 오버레이 nav + stagger fade-up. IntersectionObserver 텍스트 마스크 reveal(단어 단위 splitting + per-word stagger). RAF lerp cursor follow dot. 11 섹션 모두 data-index + data-theme 마킹. About 페이지도 6 인덱스 동일 톤 재구성. 콘텐츠 100% 동일 보존(원본 WP Lorem 잔재 포함). IP 안전: plus-ex 코드 미참조(SPA 셸만 옴), 디자인 언어 reinterpretation만, HTML/CSS/JS 처음부터 직접 작성. 롤백 안전망 v2-bright tag.' },
      { type:'완료', title:'v3 commit ceb22b8 push + dashboard previews 동기화 (2026-05-27)', desc:'jpglobal-web/master 푸시 완료. dashboard previews/jpglobal-web/ 폴더의 v2 파일 → v3로 교체. CSS 36KB / index 24KB / about 15KB. GitHub Pages 1-2분 후 라이브 데모 갱신.' }
    ],
    milestones: [
      { isCore:true, date:'2026-05-27', title:'프로젝트 신설 — JP GLOBAL 홈페이지 자체 리빌드 결정', desc:'박사 발화: 기존 jpglobal.kr이 워드프레스 외주로 운영비를 과하게 청구당하고 있어 자체 리빌드. coens.com + hmm21.com 톤 레퍼런스 지정. ../jpglobal-web 폴더 신설, git init.' },
      { isCore:true, date:'2026-05-27', title:'v1 첫페이지 빌드 완료 — deep navy 베이스', desc:'딥네이비+브론즈 디자인 토큰 + 풀스크린 SVG 히어로(부산항 컨테이너선) + 6섹션 + 반응형 + 모바일 nav. 로컬 5050 서빙 시작.' },
      { isCore:true, date:'2026-05-27', title:'v2 톤 라이트닝 + 원본 문구 풀 복원 + About 페이지 신설', desc:'박사 피드백 "조금 더 밝고 화사하게" 즉시 반영 → 화이트/스카이/크림 + golden honey + soft coral 팔레트 전면 교체. 원본 jpglobal.kr 5섹션(Promises/WhatWeDo/Testimonials/Join/Partners) 풀 복원. 워드프레스 데모 잔재 정리 후보는 _curate-list.md로 영속. About Us 페이지(about.html) 신설 — page hero + Mission + History 5 + Values 4 + Reference 4. index 32KB + about 18KB.' },
      { isCore:true, date:'2026-05-27', title:'GitHub repo 생성 + 푸시 — gmpark-creator/jpglobal-web (private)', desc:'박사 지시 "커밋 푸쉬 레포저장도 프로젝트 6번에 따로 빼서 진행". gh repo create로 private 리포 생성 + v1/v2 commit 2건 push. 박사 다른 프로젝트 패턴과 동일.' }
    ]
  },
  {
    id: 'us-kr-premarket',
    no: 6,
    name: 'Polaris Market Intelligence',
    subtitle: '증권 — 미국·한국 반도체 단타(당일매매) 의사결정 지원 터미널 · 실시간·기록 3종(①SOXL 실시간 ②Premarket Signal ③6월 시세·이벤트) + 신규 트레이딩 도구·데이터 5종(④단타 데스크 ⑤시그널 엔진 ⑥0%선 전환 리플레이어 ⑦데이터·지식 베이스 ⑧단타 생존 가이드 5원칙) + 디렉터 코멘트(실전 트레이딩 로그) + 암호화폐 크로스 워치(BTC 골드/데드크로스) + ⑨차트 교본(종목 중립 — 단타·스윙 정의·캔들 도감·지표 계층·용어 100·구조적 마찰 관측기) + ⑩SKHY 관측 대시보드(SK하이닉스 나스닥 ADR — 발행구조 원문 확정·두 시점 병기 가격괴리·SEC 공시, 경로 판별은 데이터 미확보로 판정 불가) + ⑪눌림목 반등 스크리너(6조건 동시충족 조건식을 나스닥100·코스피200 303종목에 전수 적용 — 신호 0개 종목·손실 사례 포함 전량 기록, 생존편향 미보정 명시) + ⑫KR SYS 전체 판독표 v2(박사 자작 TradingView 지표 KR SYS 1·2의 모든 선·음영·마커·표 색깔별 판독 — 2026-09-01 v2 전면 개정으로 거래량 막대 4색·WPR(21)·다이버전스 4종·화면 표 13줄/6줄·실전 판독 순서 8단계·세 종목 비교 예시 추가, ⑪과 동일 6조건의 육안 판정편) — Claude·Codex 변증법 구축',
    icon: 'trending-up',
    platform: '웹 앱 · Vite + React + TypeScript · Codex 트랙',
    status: 'in-progress',
    start: '2026-05-28',
    latest: '2026-09-01',
    progress: 30,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/',
    preview: { type:'embed', height:600, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/kr-sys-manual/', label:'⑫ KR SYS 전체 판독표 v2 (2026-08-31 편입 → 2026-09-01 v2 전면 개정) — 박사가 TradingView에 올린 자작 지표 KR SYS 1(메인 차트)·KR SYS 2(하단 패널)의 모든 선·음영·마커·표를 색깔별로 읽는 문서. 박사가 바탕화면 파일(KR_SYS_reference_v2.html)로 전달 → 원문 무수정 교체(22,718바이트 바이트 동일 확인). ★1부 메인 차트: 이평선 5(청록)·20(빨강, 볼린저 중심선과 동일)·60(주황, 수급선)·120(보라, 굵게)·200(파랑, 굵게) — 120·200을 굵게 그린 이유는 조건①의 판정선이기 때문. 더블 볼린저 ±1σ/±2σ 4선과 1σ~2σ 매수·매도존 음영. 피보나치는 자동 작도로 바뀌어 0%/100%(피벗 자동 탐지) 굵은 선, 38.2~61.8% 노란 진입 구간, 23.6·50·78.6% 보조선. 거래량 막대 4색(주황=20일 평균 1.5배 이상으로 조건⑥ 충족 / 파랑=1.0~1.5배 / 연청록=평균 이하 양봉 / 연빨강=평균 이하 음봉)에 20일 평균 노란 선, 막대 높이는 최근 200봉 최대치 대비 상대값이라 절대 수치는 표의 배수로 확인. 조건① 미충족 구간 전체 붉은 배경(떨어지는 칼날 차단), 시장 필터 주황 배경은 검증 결과 유효하지 않아 기본 꺼짐. 우측 상단 화면 표 13줄 판독법(추세 3중 / 하단 이탈 10봉 / 안쪽 밴드 회복 / RSI 45-60 + 방향 / MACD GC 경과 봉수와 0선 위아래 / 거래량 배수 / 시장 참고 / 충족 n·6 / 되돌림 % / GC 시점 되돌림 / 저점 상태 / 손절·리스크). ★2부 하단 패널: RSI(보라, 원본 0~100)·MACD(파랑, 0~100 정규화라 화면 50 = 실제 0)·Signal(주황)에 WPR(21, 하늘색, -100~0에 +100을 더해 0~100으로 이동)이 추가됐다. 두 선 사이 음영이 히스토그램 역할이며 폭이 좁아지면 꺾이는 중. 설계 핵심은 RSI 50선과 MACD 0선을 같은 위치에 겹쳐 가로선 하나로 두 지표를 동시 판정하게 만든 것. 마커 4종(▲ 골든크로스 / ▼ 데드크로스 / ◆ 하늘 = MACD 0선 상향 돌파로 가장 중요 / ◆ 자홍 = 0선 하향 이탈). 다이버전스 4종은 선 모양으로 성격이 갈린다 — 실선 = 추세 전환(R Bull·R Bear), 점선 = 추세 지속(H Bull·H Bear)이고 R은 RSI·M은 MACD 기준이라 같은 자리에 R과 M이 동시에 뜨면 신뢰도가 높다. 원문이 스스로 경고: 상승 다이버전스는 가격이 새 저점을 만들어야 성립하므로 반등 중에는 나오지 않고, 하락 추세에서는 반복해 뜨고도 계속 떨어질 수 있어 단독 진입 근거로 쓰면 안 된다. 좌측 하단 표 6줄(MACD·Signal·Hist·RSI·WPR·상태)도 정리. ★3부 실전 판독 순서 8단계: 배경이 붉은가(붉으면 즉시 다음 종목) → 충족 n/6 → 저점 상태가 초록인가 → 되돌림 38.2~61.8 안인가 → MACD 부호 → Hist 방향 → 거래량 막대 주황 여부 → 손절가·손실률 감당 가능 여부. 1~2번만 봐도 90%가 걸러진다고 명시. 끝에 세 종목 비교 예시(문서 표기 2026-09-02 기준) — AAPL 추세 3중 O·O·O에 되돌림 37.0%로 3/6 진입 구간 문턱, MSTR 되돌림 298.4%로 반등 후반부, APP MACD -27.50에 되돌림 10.4%로 바닥 미확인. 같은 3/6·2/6이어도 어느 조건이 X인지에 따라 의미가 다르다는 것이 결론. ★문서가 스스로 경고하는 최대 실수: 저점 미확정 상태에서 되돌림 숫자를 믿는 것 — 신저가마다 0%선이 내려가 기준이 흔들린다. ⑪에서 실패한 MCHP·ARM·MPWR이 이 상태였다고 지목(v1부터 유지). ★v1 대비 변경: 수기 작도 6단계와 ADI 2025-11-24 워크드 예시가 v2에서 삭제되고 자동 피보나치 + 화면 표 판독으로 대체됐다. 2026-08-31 Claude ADI 실측 대조 기록(앵커 3건 불일치·되돌림 55.8% 일치)은 아래 이력·타임라인에 그대로 보존. ★확인 필요: 세 종목 비교 예시의 기준일이 2026-09-02로 적혀 있는데 교체 시점은 2026-09-01이라 하루 앞선 날짜다. 원문 무수정 원칙에 따라 손대지 않았고 정정 여부는 박사 판단 대기. 밝은 지면(paper) 디자인 원문 유지. 연구·교육용·투자자문 아님.' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/rebound-screener/', label:'⑪ 눌림목 반등 스크리너 (2026-08-31 신설) — 박사가 지정한 6조건 동시충족 조건식(①추세: 종가>200일선 + 200일선이 20일 전보다 높음 + 종가>120일선 ②최근 10봉 내 볼린저 −2σ 이탈 이력 ③당일 종가>−1σ ④RSI(14) 45~60 이면서 전일보다 상승 ⑤최근 5봉 내 MACD 골든크로스 ⑥거래량>20일평균×1.5)을 2020-01-01~2026-08-31 구간에 적용. ★핵심 규율은 부합 사례만 추려오지 않는 것 — 나스닥100 102종목 + 코스피200 201종목 = 303종목을 전수 순회하고 신호 0개 종목도 0으로 기록했다. 결과 352건 / 종목당 평균 1.18건 / 그중 109종목(36.5%)은 0건. ★시세 출처는 이중화·교차검증 — 미국은 yfinance(Yahoo, auto_adjust=False의 Close = 분할 반영·배당 미반영), 한국은 pykrx(KRX 정보데이터시스템, adjusted=True). 삼성전자 2026-08-28 종가가 pykrx 257,000 = yfinance 005930.KS 257000 으로 일치 확인. 편입리스트는 Wikipedia List of NASDAQ-100 companies + 네이버 금융 KOSPI200 편입종목 21p(pykrx 지수 구성종목 API는 KRX 로그인 요구로 사용 불가). ★데이터 결함 1건 발견·수정 — pykrx가 거래정지 구간을 OHLC=0·거래량=0 가짜 봉으로 채워 반환하는 탓에 SK텔레콤(SK스퀘어 인적분할 정지 2021-10-26~11-26) 최대낙폭이 −100%로 계산됐다. 27종목 278행 제거 후 전량 재계산해 −7.41%로 정정. ★관측 결과(판단·추천 아님): 20일 승률 51.7%(평균 +1.99%·중앙값 +0.37%) / 60일 승률 56.8%(평균 +9.70%·중앙값 +2.75%) / −8% 손절 터치 59.5%. 평균과 중앙값이 3.5배 벌어져 있고 상위 5건을 빼면 60일 평균이 7.10%로 내려간다. 신호는 2021년에 99건으로 몰려 있고 하락장인 2022년은 16건 — 조건①이 하락장을 걸러내기 때문. ★한계 전면 고지 — 편입리스트가 2026-08-31 현재 구성이라 그 사이 지수 퇴출·상장폐지된 종목이 통째로 빠진 생존편향 상태이며(시점별 편입이력은 유료 데이터라 확보 불가), 거래비용·세금·슬리피지 미반영, 같은 국면의 연속 신호를 중복 계상, 2026년 6월 이후 신호는 T+60 미도래로 추정 없이 공란 처리. 재현용 원시 CSV(A_signals 352행·B_counts 303행)와 실행 코드 전체를 data/ 에 동봉. 연구·교육용·투자자문 아님.' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/skhy-tracker/', label:'⑩ SKHY 관측 대시보드 (2026-08-13 신설) — SK하이닉스 나스닥 ADR(SKHY, 2026-07-10 상장) 관측 전용. 박사가 별도 스펙 문서(웹 Claude 작성)를 주고 구현 지시 → Claude Phase 1 실측 → Codex(gpt-5.6-sol) 적대검토 `PHASE1 DISPUTED` → 정정 후 축소 구현. ★원 스펙의 목적(경로 A=ADR 유통시장 흡수 vs 경로 B=신규 ADS 발행 판별)은 데이터 미확보로 달성 불가 — data.krx.co.kr 통계 API가 인증 뒤로 이동(HTTP 400·본문 "LOGOUT", 쿠키·Referer·AJAX 헤더 선행에도 동일)했고 KRX OpenAPI 목록에 외국인 보유수량·종목별 투자자 순매수가 없어 계정 발급만으로 해결 안 됨. 추정·대체소스·보간으로 채우지 않고 「판정 불가」를 전면에 표시. ★SEC 원문 확정 사실: 1 ADS = 보통주 1/10주(F-6 원문 인용) / IPO 본주 17,790,000주 = ADS 177,900,000주(424B4) / 공모 전 발행총수 712,702,365주(424B4 직접 인용) → 공모 후 발행총수 730,492,365주(파생) vs outstanding 728,865,500주(자기주식 제외) 개념 구분 / issuer CIK 0002120882이나 F-6 archive registrant CIK는 1472033로 달라 문서 URL 조립 시 깨짐. ★지분율 분모는 고정 상수가 아니라 날짜별 상장주식수 — 공개표에서 7/28 보유373,374,636+매수가능339,327,729=712,702,365 → 7/29 371,422,583+359,069,782=730,492,365로 정확히 신주 17,790,000주만큼 전환됨을 산술 확인. 반올림 지분율 역산 금지(분모 선택만으로 최대 1,515만주, 반올림만으로 ±36,525주=ADS ±365,250주 오차). ★ADR 가격 괴리는 단일 수치 금지, 두 시점 정의 병기 — ①동일 날짜 라벨 15.33~60.11%(평균 32.76%, n=18) ②한국 종가 시점 기지 19.28~43.57%(평균 33.98%, n=17). 원인 미확정(비동시 비교·예탁 제한·시장분절·대차부족·편입기대 선반영·ADS outstanding 오인 6후보 병기). ★거래 규모는 종가×거래량 proxy임을 필드명·화면에 명시. ★사건 타임라인은 확정/관측/예정 3구분, 지수 편입은 미확정이며 $20~40억은 시나리오로만 표기. ★수집 receipt(URL·UTC 수집시각·HTTP status·바이트·SHA-256) 노출, 원본 응답은 .gitignore로 공개 저장소 커밋 차단, TTL 30시간 초과 시 stale 배너. ★검증 게이트 verify.mjs — 확정 수치 원문 대조·결측 0대체 금지·두 정의 병기·proxy 표기·차단 소스 노출·금지 표현(경로 우세/파이프 개폐/신뢰도 라벨/편입 확정) 부정문맥 밖 사용 차단, 음성 테스트 통과. 연구·교육용·투자자문 아님.' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/chart-playbook/', label:'⑨ 차트 교본 (2026-08-13 신설) — 종목 중립 차트 읽기 자료. 9섹션: ①스타일 정의(스윙=2~20거래일: 숏 2~5·코어 6~10·롱 11~20 / 단타=스캘핑+인트라데이, 정규장 종가 미통과 / 오버나이트 초단기는 별도 브리지 + Fidelity·Schwab 등 출처별 정의 병기로 "업계 통일 정의 없음" 명시) ②데이터 계약(D0 게이트 7종: 신선도·수정주가·기업행사·거래정지·세션은 전체 차단, 창 미달·호가 부재는 축 단위 차단) ③타임프레임 3역할(시장구조/셋업/체결 — 배율 고정 규칙은 자기모순으로 폐기) ④지표 계층(최상위=가격 OHLC+거래량 원자료, 하나만 덧붙이면 ATR(사용 봉·세션 병기) — 방향 예측이 아니라 고정 손절폭 착시 방지 목적 + 이평선 SMA/EMA/WMA/VWMA 종류·기간 관례·색: TradingView 공식 기본은 길이 9 단일이며 9·21·50·200은 사용자 관례, 키움 이평 기본 색·기간은 공개 문서 미확인으로 단정하지 않음) ⑤캔들·꼬리 도감 18종(한계 7종을 도감 상단에 고정 — 캔들은 신호·확률이 아님, 연구 결과 엇갈림 SAGE·Mathematics 인용 / 한·미 색 반전 경고: 같은 빨강이 한국=상승 미국=하락 / 색 외 ▲▼·실선·점선 이중 부호화) ⑥셋업 복기 4종(이동평균 되돌림·박스권 이탈·이탈 후 재확인·개장 레인지 — 관측→확인→무효화→실패각주 4블록, 운영 숫자 0, 무효화에 "자동 손절가 아님" 고정. 성공/실패 짝은 같은 시드로 관측 컷오프 이전 봉이 완전 동일) ⑦종목-스타일 구조적 마찰 관측기 9축(A1 유동성·A2 스프레드·A3 ATR%·A4 거래량 일관성·A5 갭·A6 구조 명료성·A7 상대강도·A8 상품구조 하드플래그·A9 시장깊이/가격충격 + D0 게이트. 출력은 관측값과 산출 완료/부분 산출/산출 불가까지이며 임계값이 없어 낮음·높음 범주 판정과 종목 추천을 하지 않음. 계획 손실거리는 사용자 직접 입력, ATR 자동 대입 없음) ⑧용어집 100개(눌림목 심화 포함 — 룩어헤드 경고·피보나치 38.2~61.8%는 보편 경계 아님) + 관행 주장 레지스트리(출처 미특정 수치는 라벨 없이 삭제, 현재 0건) ⑨방법론·출처 20건·면책. 캔들은 외부 라이브러리 없이 인라인 SVG 직접 렌더, 합성 OHLC는 시드 고정 결정론 생성(재생성 바이트 동일), 사전조건은 RFC 8785 JCS→SHA-256 해시로 검증기가 재계산 대조. 한국식(적/청)·TradingView식(청록/적) 프리셋 토글. 연구·교육용·투자자문 아님.' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/', label:'Polaris 허브 — 상단에 BTC 실시간 시세 패널(해외 Coinbase·Kraken·Gemini USD현물 + Binance USDT + USD평균 / 국내 업비트·빗썸 KRW, 1초 폴링·상승빨강 하락파랑) + 4섹션(디렉터 코멘트 + 암호화폐 크로스 워치 + 실시간·기록 3종 + 트레이딩 도구·데이터 5종) 카테고리 선택창 (2026-06-24 실시간 티커+BTC 워치 추가)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/btc-crosswatch/', label:'BTC 골드/데드크로스 워치 — 브라우저에서 Binance 일봉 직접 받아 SMA 실시간 계산. 기준 토글 5/20(단타·기본)·50/200(클래식) + 인라인 그래프(종가+단기선+장기선+교차 마커, canvas)·판정 배너·핵심수치·두 기준 비교·교차 이력·TradingView(MA5·20·50·200). 비트코인 일봉 50/200일 SMA 교차 상태 요약(레거시). Codex가 Binance BTCUSDT 1D klines + CoinGecko BTC/USD daily 기준 SMA 직접 계산. 판정: 현재 골든크로스 아님(50일선이 200일선보다 약 $5.2k 아래) — 2025-05-22 골드크로스 → 2025-11-16 데드크로스 → 이후 50<200 유지. 당일(2026-06-24 진행중 일봉) 장중 +0.4% 반등 반영. 핵심수치 패널·교차 이력 타임라인·영문 Market Summary·TradingView 라이브 차트(외부)·미확정 캔들 주의. 연구·교육용·투자자문 아님. (2026-06-24 신설)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/broadcom-oracle-earnings/', label:'브로드컴·오라클 실적 후 주가 + SOXL/SOXS — 2026년 AVGO(Q2 FY26, 6/3 장후)·ORCL(Q4 FY26, 6/10 장후) 실적 발표 당일·다음날·1주일 본주 종가 + 반도체 3배 ETF(SOXL 불·SOXS 베어) 반응. 둘 다 호실적인데 급락: AVGO 6/4 -12.6%(AI 연간목표 미상향·Q3 AI 가이던스 $16B<$17.2B), ORCL 6/11 -8.5%(FY27 $400억 조달·FCF -$237억·차입 우려). AVGO 약한 AI 가이던스가 6/5 반도체 섹터 급락(보도 기준 반도체지수 -10%대·$1T+ 증발)의 방아쇠 → SOXL 6/5 -30.5%·SOXS +31.5%. ORCL은 반도체 아니라 반응일 SOXL +24% 디커플링. 일별표(6/1~6/18)·레버리지 decay 경고(SOXL≈제자리 vs SOXS -26.9%). 데이터=Yahoo+stockanalysis 교차검증, Codex R1·R2 검수. 연구·교육용·투자자문 아님. (2026-06-24 신설) ' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/director-log/', label:'디렉터 코멘트 — 실전 트레이딩 로그. 디렉터(G.M.PARK)가 장중 직접 관찰한 1인칭 SOXL 매매 일지. Entry 01 = 2026-06-18→19 네 마녀의 날 야간 복기. 03:40 +19.38%·$279.20 → 04:36 LIVE 마감 24분 전 +20.7%·427,000원(21% 근접), 차익 매물보다 매수세 우위로 하락 없이 점진 상향, 스페이스X -10%→-2.5% 회복 관측 포함. (2026-06-19 신설)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/desk/', label:'④ 단타 트레이딩 데스크 (C1, 애널리스트 콕핏 유사) — 오버나잇 릴레이(lag1 전이)·KOSPI 피벗/ATR·리스크 계산기·섹터 히트맵·상관 스냅샷·라이브 차트. 실측 결정론 계산 (Claude·Codex 변증법, 2026-06-15)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/signal-engine/', label:'⑤ 단타 시그널 엔진 (Claude 아이디어) — rules.json 외부화·투명 조건 그레이더. 미국→한국 lag1 전이 등 요인 분해, 이벤트 게이트, 룩어헤드 차단. 매매신호 아님 (2026-06-15)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/flip-replay/', label:'⑥ 0%선 전환 리플레이어 (Codex 아이디어) — 실측 5분봉 양전/음전 전환으로 체결 난이도(휩쏘) 복기. Clean trend/Zero-line chop 등 결정론 라벨 (2026-06-15)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/data/', label:'⑦ 데이터·지식 베이스 (C3) — 반도체 유니버스(measured 4·referenceOnly 45)·실측 파생통계(상관·전이·변동성, n 표기)·플레이북·리스크규칙·용어집 (2026-06-15)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/market-ledger/', label:'③ Market Ledger — 삼성·하이닉스·SOXL·SOXS 6월 시세 + 미국·한국 6월 캘린더 (실측·이중 교차검증)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/soxl-live/', label:'① SOXL + 구성종목 30 실시간 시세 — 토스증권 스타일 (Claude 트랙)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/phase1/', label:'② US-KR Premarket Signal — Phase 1 (Codex 빌드 dist)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/us-kr-premarket/survival-guide/', label:'⑧ 단타 생존 가이드 5원칙 — 토스증권 화면 기준 5원칙 인터랙티브 인포그래픽 (2026-06-16)' }
    ]},
    summary: '미국 증시의 종가·매크로·테마 신호가 한국 프리마켓 시간대(KST 새벽~오전)에 미치는 영향을\n'
           + '분석·시각화하는 연구용 대시보드.\n'
           + 'Codex가 단독 트랙으로 설계+Phase 1 mock UI 완성 후, official 매크로 데이터 refresh 파이프라인까지 추가 —\n'
           + 'GitHub repo 생성·push 완료 (gmpark-creator/us-to-kr-premarket-impact-dashboard).\n'
           + 'safety 가드레일 유지 — "For research only. Not investment advice."\n'
           + '자동 주문·브로커리지·라이브 단일종목 데이터 금지.\n'
           + 'progress 30% (박사 발화 픽스).',
    method: 'Codex가 master 단일 트랙. Phase 1은 static fixture data 기반 mock UI만 — live provider, backend, DB migration, order routing 일체 미포함. '
          + 'Vite + React 18 + TypeScript + lucide-react. Dark report-dashboard 시각 언어 — "G.M.PARK dashboard reference" 명시 참조(near-black bg + paper text + orange accent + fixed corner UI + left nav + KST clock + report footer). '
          + 'UI 섹션: OverviewHero / OvernightMacroPanel / US Theme Heatmap / Theme Detail Drawer / KRX Pre-Market Signal Table / KRX Ticker Detail Panel / Data Quality·Run Audit Panel. '
          + 'docs/DESIGN.md + docs/PHASE1_RECEIPT.md 영속화 — Codex 특유의 receipt 패턴.',
    stack: ['Vite', 'React 18', 'TypeScript 6', 'lucide-react'],
    stackDetail: [
      { area: '프로젝트 골격·빌드', tech: 'Vite, TypeScript 6', how: 'Vite + React 18 + TypeScript 골격으로 Phase 1 정적 mock 대시보드를 셋업하고, npm install · typecheck · build · audit를 모두 PASS시켰다. Codex 빌드 산출물 dist를 vite assets path 상대경로로 변환해 미리보기 배포했다.' },
      { area: '대시보드 UI 섹션 구성', tech: 'React 18, TypeScript 6', how: 'src 아래 App · data · types · styles 구조로 OverviewHero, OvernightMacroPanel, US Theme Heatmap, Theme Detail Drawer, KRX Pre-Market Signal Table, KRX Ticker Detail Panel, Data Quality·Run Audit Panel 등 7개 UI 섹션을 mock data로 wiring했다.' },
      { area: '아이콘·시각 요소', tech: 'lucide-react', how: 'lucide-react 아이콘으로 다크 report-dashboard 시각 언어(near-black 배경 + paper text + orange accent + fixed corner UI + left nav + KST clock + report footer)를 구성했다.' },
      { area: '한국어 UI·도움말', tech: 'React 18, TypeScript 6', how: '한국어 라벨과 도움말 가이드를 추가하고 G.M.PARK dashboard 톤(dark + orange + corner UI) 시각 언어로 정렬했다. docs PHASE1_RECEIPT.md에 영속화했다.' },
      { area: '공식 매크로 데이터 refresh 파이프라인', tech: 'TypeScript 6, Node ESM 스크립트', how: 'scripts refresh-data.mjs를 신설해 FRED와 Bank of Korea ECOS 등 traceable 공식 소스를 우선 수집하고, data.generated.ts를 자동 생성해 USD/KRW · S&P500 · Nasdaq · Dow · VIX · US 10Y를 매핑했다. 소스 미확보 시 missing/delayed로 표시한다.' },
      { area: '정적 데이터·타입 정의', tech: 'TypeScript 6', how: 'Phase 1은 static fixture data 기반 mock UI만으로, live provider · backend · DB · order routing 없이 types로 데이터 형태를 정의하고 mock fixture로 각 섹션을 채웠다.' },
    ],
    issues: [
      { type:'완료', title:'KR SYS 판독 매뉴얼 v2 전면 교체 — 거래량·WPR·다이버전스·화면 표 판독 편입 (2026-09-01)', desc:'박사가 바탕화면 파일 KR_SYS_reference_v2.html 로 ⑫ 페이지를 교체하라 지시 → previews/us-kr-premarket/kr-sys-manual/index.html 을 원문 무수정 덮어쓰기(21,897바이트 v1 → 22,718바이트 v2, md5 바이트 동일 확인). v1은 이평선·볼린저·하단 패널 3선 + 수기 피보나치 작도 6단계 구성이었는데, v2는 화면에 실제로 그려지는 요소를 전수 정리하는 쪽으로 성격이 바뀌었다. 추가된 것: 거래량 막대 4색 체계(주황=20일 평균 1.5배 이상 = 조건⑥ 충족, 파랑=1.0~1.5배, 연청록·연빨강=평균 이하 양봉·음봉)와 막대 높이가 최근 200봉 최대 대비 상대값이라는 주의, 하단 패널 4번째 선 WPR(21)(원래 -100~0을 +100 이동해 0~100으로 표시, RSI보다 먼저 반응하는 조기 경보이나 단독 판단 금지), 다이버전스 4종(실선=추세 전환 R Bull·R Bear / 점선=추세 지속 H Bull·H Bear, R=RSI·M=MACD 동시 출현 시 신뢰도↑, 상승 다이버전스는 새 저점이 있어야 성립하므로 반등 중에는 안 나온다는 경고 포함), 우측 상단 화면 표 13줄·좌측 하단 표 6줄의 줄별 판독법, 실전 판독 순서 8단계, 세 종목 비교 예시(AAPL 3/6 진입 구간 문턱 / MSTR 되돌림 298.4% 반등 후반부 / APP MACD -27.50 바닥 미확인). 피보나치는 수기 드래그 6단계에서 피벗 자동 탐지(0%·100% 굵은 선, 38.2~61.8% 노란 진입 구간)로 바뀌었고 ADI 2025-11-24 워크드 예시는 v2에서 삭제됐다 — 2026-08-31 실측 대조 결과는 아래 항목에 그대로 보존한다. ★확인 필요 1건: 세 종목 비교 예시의 기준일이 2026-09-02로 적혀 있으나 교체 시점은 2026-09-01이라 하루 앞선 날짜이며, 해당 수치는 Claude가 실측 대조하지 않았다(박사 제공 원문 그대로). 원문 무수정 원칙에 따라 손대지 않았고 정정 여부는 박사 판단 대기. 대시보드 카드 문구도 v2 구성(1부 메인 차트+피보나치+거래량+표 13줄 / 2부 패널 4선+마커+다이버전스+표 6줄 / 3부 판독 순서 8단계)에 맞춰 갱신. 연구·교육용·투자자문 아님.' },
      { type:'완료', title:'KR SYS 지표 판독 매뉴얼 편입 + ADI 피보나치 수치 실측 대조 (2026-08-31)', desc:'박사가 바탕화면 파일 KR_SYS_reference.html 을 대시보드에 추가하라 지시 → previews/us-kr-premarket/kr-sys-manual/ 로 원문 무수정 편입(21,897바이트 바이트 동일 확인, 밝은 paper 디자인 원문 유지). 내용은 박사 자작 TradingView 지표 KR SYS 1(메인 차트)·KR SYS 2(하단 패널)의 선 판독법 + 골든크로스 자리 피보나치 되돌림 작도 6단계이며, ⑪ 스크리너와 동일한 6조건을 화면에서 육안 판정하는 쪽의 문서다. 설계상 눈에 띄는 점: 120·200일선을 굵게 그린 이유가 조건①의 판정선이라서이고, 하단 패널은 RSI 50선과 MACD 0선을 같은 좌표에 겹쳐 가로선 하나로 두 지표를 동시 판정하게 만들었다. ★Claude 실측 대조 수행(yfinance ADI 일봉) — 일치: ENTRY 종가 239.40, 되돌림 55.8%. 불일치 3건: 고점 250.00@2025-10-08은 그날 실제 고가가 239.36(250선 고가는 9/11 250.00·9/17 250.20·9/18 252.00·9/23 250.36) / 저점 226.00@2025-11-21은 그날 실제 저가가 225.00 / 그 저가는 구간 최저도 아님(11/07 223.47, 11/20 224.25가 더 낮음). 실측 앵커(252.00@9/18 - 223.47@11/07)로 재계산 시 되돌림이 55.8%로 우연히 동일해 진입 구간 안이라는 결론은 유지되지만, 파생 가격은 달라진다 — 진입 구간 234.37~241.10(문서 235.17~240.83), 손절 0선 223.47(문서 226.00), 1차 목표 245.89(문서 244.86). ★더 중요한 발견: 문서 2·3단계(골든크로스 직전 저점 → 그 하락이 시작된 고점)를 실제 봉에 문자 그대로 적용하면 직전 파동이 242.00@11/12 - 224.25@11/20이 되어 되돌림 85.4%, 즉 38.2~61.8% 구간 밖이라 진입 불가 판정이 나온다. 실제 ADI는 10/10·11/07·11/20에 저점이 세 번 찍힌 박스권이라 어느 파동을 잡느냐가 결과를 가르며, 문서의 절차 서술만으로는 그 선택이 일의적으로 정해지지 않는다. ★원문이 스스로 「차트 이미지에서 눈으로 읽은 근사치이니 TradingView에서 정확한 고가·저가로 다시 계산하라」고 명시하고 있어 박사 문서를 임의 수정하지 않고 원문 그대로 편입했으며, 수치 정정과 파동 선택 규칙 명문화 여부는 박사 판단 대기. 연구·교육용·투자자문 아님.' },
      { type:'핵심', title:'눌림목 반등 스크리너 신설 — 6조건 조건식 303종목 전수 검증 (Claude, 2026-08-31)', desc:'박사가 조건식 6개(①추세 필터: 종가>200일 SMA + 200일선이 20일 전보다 높음 + 종가>120일 SMA ②최근 10봉 내 볼린저 −2σ 하향 이탈 이력 ③당일 종가>−1σ ④RSI(14) 45~60 이면서 전일보다 상승 ⑤최근 5봉 내 MACD(12,26,9) 골든크로스 ⑥거래량>20일 평균×1.5)와 절대규칙 4개(확인 불가 수치 날조 금지 / 부합 사례만 골라오지 말고 전 종목 순회하며 0개도 0으로 기록 / 하락 사례 빠짐없이 포함 / 출처 명시)를 직접 지정. ★유니버스는 박사 선택으로 둘 다 — 나스닥100 102 + 코스피200 201 = 303종목, 2020-01-01~2026-08-31, 20종목 16배치로 분할 실행. ★가능성 사전 검증: yfinance 1.5.2·pykrx 1.2.8·pandas 설치 및 네트워크 실측 확인 후 착수. pykrx의 지수 구성종목 API는 KRX_ID/KRX_PW 로그인을 요구해 사용 불가 → 코스피200 편입리스트는 네이버 금융 21페이지 파싱으로 대체(신규 분할지주사 코드에 알파벳이 섞여 isdigit 필터로 2종목 누락 → isalnum 으로 정정, 최종 201). ★엔진 신뢰성 확보: AAPL 2026-01-30 신호를 6조건 전부 원자료 숫자로 수동 대조(SMA200 236.65·SMA200[t-20] 231.75·−2σ 이탈일 2026-01-20 종가 246.70<249.88·RSI 48.44>전일 46.32·골든크로스 2026-01-28·거래량 92,443,400>78,001,298) 후 배치 실행. 볼린저 STD는 모표준편차(ddof=0), RSI는 Wilder 평활, 거래량 20MA는 당일 포함(HTS 기본). ★데이터 결함 1건 자체 적발·수정 — pykrx가 거래정지 구간을 open=high=low=0·volume=0·close=직전종가 인 가짜 봉으로 채워 반환한다. SK텔레콤(SK스퀘어 인적분할 정지 2021-10-26~11-26)에서 저가 0이 잡혀 최대낙폭 −100%·손절 터치라는 허위값이 나왔고, OHLC 0 이하 행 제거 필터를 넣어 27종목 278행을 걷어낸 뒤 전량 재계산해 −7.41%·미터치로 정정(신호 개수 자체엔 영향 없음). ★결과: 신호 352건 / 종목당 평균 1.18건 / 신호 0개 109종목(36.5%) / 데이터 워밍업 220봉 미달로 판정불가 4종목(HONA·SPCX·삼성에피스홀딩스·한화머시너리앤서비스홀딩스)은 조회 불가가 아니라 판정불가로 구분 기록. 20일 승률 51.7%(평균 +1.99·중앙값 +0.37) / 60일 승률 56.8%(평균 +9.70·중앙값 +2.75) / −8% 손절 터치 59.5%. ★거래량 20MA를 당일 제외 방식으로 바꾸면 352→372건(+5.7%)이라는 민감도도 함께 산출. ★한계 명시(박사 승인 하에 감수) — 편입리스트가 현재 구성이라 지수 퇴출·상폐 종목이 빠진 생존편향으로 승률이 과대추정되며, 시점별 편입이력은 유료 데이터라 보정 불가. 거래비용·세금·슬리피지 미반영, 연속 신호 중복 계상, T+60 미도래 구간은 추정 없이 공란. 결과 페이지 전면과 각 표 상단에 경고를 고정 표시. ★산출물: previews/us-kr-premarket/rebound-screener/ (정렬·필터 가능한 352행 신호표 + 303종목 개수표) + data/ 에 원시 CSV 2종·final.json·실행 코드 4종 동봉해 재현 가능. 연구·교육용·투자자문 아님.' },
      { type:'핵심', title:'차트 교본 신설 + Polaris Core v2 마이그레이션 — Claude·Codex 변증법 5라운드 (2026-08-13)', desc:'박사 지시 8항(①차트 지표 토론 3회 이상 ②단타/스윙 정의 ③보유기간별 차트 구성 ④분봉·일봉·캔들·꼬리와 진입 시점 ⑤트레이딩뷰풍 가시성 프론트엔드 ⑥눌림목 등 용어 상세 ⑦이평선 종류·색·캔들 색 ⑧Claude가 gpt-5.6-sol 호출해 협업). ★진행 중 박사 전제 정정 하달 — "SOXL로 체결하지 않는다. 새로운 종목을 발굴하는 것이다. 밸류에이션은 내가 찾고 차트는 너희가 준다. SOXL 하나에 매몰되지 마라." → 산출물을 종목 중립 프레임으로 전환하고 「차트 기반 종목 적합성 축」 신설, SOXL은 레버리지 예외 경고 사례로 강등. 오염된 전제로 실행 중이던 R2를 중단(TaskStop)하고 v2 재발행. ★변증법 5라운드(Codex EXEC gpt-5.6-sol read-only xhigh): R1 DESIGN BLOCK(T1~T8 전항목, 반박 14건) → R2 BLOCK(+GO 체크리스트 20항) → R3 BLOCK(5·13·15·16·20 미충족) → R4 BLOCK(13·15·20) → R5 IMPLEMENTATION GO(미해소 0). Codex가 잡아낸 것: 내 타임프레임 배율 규칙이 제시표 스스로를 위반(3분→1분=3배, 일봉→15분≈26배), 기존 core-data.js의 "단타=당일 청산"과 신규 정의 충돌, "1일 매매횟수 5~50회" 표기가 과매매를 정상화, 꼬리는 체결 경로일 뿐 매수·매도 원인을 증명하지 않음(저유동성·단일가·시간외 이상체결로도 길어짐), 미검증 수치를 라벨 붙여 남겨도 행동 앵커로 작동하므로 출처 미특정 시 삭제, 산술값 산출과 낮음/높음 범주 판정은 별개(임계값 없으면 "산출 완료"까지만), 1×ATR 자동 손실거리 대입은 그 자체가 운영 파라미터. ★슬라이스 A(코어 마이그레이션 195dbe5): SOXL/SOXS 기초지수 사실오류 정정 — PHLX SOX → NYSE Semiconductor Index(Bloomberg ICESEMIT), 2021-08-25 PHLX→ICE 교체·2023-11-03 ICE→NYSE 명칭변경(Direxion 공지·NYSE Arca RB-21-075·ICE 공지·SEC 497 교차검증), 잔존 4곳 전수 정정. 전 엔터티 네임스페이스 안정 ID + Q16 공통 스키마 + sourceRegistry 분리 + legacyIdMap 20키 + fail-closed resolve(). 명령형 처방 4곳 관찰 서술형 이관("손익비를 사전에 고정한다"·"당일 매매 중단"·"단타 한정 도구로 본다"·"사이즈 축소 또는 관망"), 출처 미특정 수치 삭제. legacyView() 호환 projection으로 유일 소비자 data-hub.js 무수정 통과(desk.js는 CORE 선언만 하고 미사용 확인). 검증기 확장: 금지표현 열거형 블랙리스트+부정문맥 화이트리스트 선적용, parameters[].value는 sourceRefs 필수·operational 상수 false, 중복ID·깨진참조·PHLX잔존·cachebuster 잔존 차단, RFC 8785 JCS→SHA-256 재해시 대조, --selftest 음성 7종·회귀 2종. ★슬라이스 B: 코어 확장 123 엔터티(용어 103·한계 9·셋업 4블록 4) + 출처 20건 + chart-playbook/ 9섹션 페이지. 캔들은 외부 차트 라이브러리 없이 인라인 SVG 직접 렌더, 합성 OHLC는 시드 고정 LCG로 재생성 바이트 동일, 성공/실패 짝은 같은 시드로 컷오프 이전 봉이 완전 동일(사후확증 차단을 구조로 보장). ★Codex 사후검수 5라운드 → 최종 PASS(f4a5ad4): R1 FAIL[3,4,5,8,9,11,12,14] → R2 FAIL[8,9,11,14] → R3 FAIL[8,9,11] → R4 FAIL[8] → R5 PASS(미해소 0). ※박사 지시 8항은 R1에서 이미 전부 PASS — 지시 4(진입 시점) "회피 아님", 지시 7(이평선·캔들 색) "축소 없음" 명시 판정. Codex가 잡아낸 실제 결함: ①입력 검증 부재(음수 거래대금·음수 ATR·교차 호가·0 주문금액·존재하지 않는 날짜가 산출 완료로 통과, 0 거래량에서 NaN 생성) ②검증기 거짓 양성(read-only에서 생성기 EPERM 실패인데 변경 없는 같은 파일을 비교해 "바이트 동일" 출력) ③CRLF 정규화가 바이트 동일성 주장을 무력화 ④실행 순서 결함 2건(비유한값 방어가 상태판정 뒤 / 축 무효화가 축간산술 뒤 → D-COST가 걸러진 값으로 선계산) ⑤종목 중립 위반(term.hbm이 신규 페이지 용어집에서 실존 기업명 노출) ⑥cachebuster 누락(HTML만 검사해 engine.js의 rules.json?v=20260615 놓침) ⑦출처 원문 불일치 2건(삼성 POP PDF가 인용 내용 미포함, SEC 497 발행일) ⑧Claude 보고와 실제 파일 불일치(추가했다고 보고한 테스트가 파일에 없었음 — 패치 후 실행 확인 규율 위반). ★최종 게이트: verify-all 한 명령 재현(쓰기 없음·read-only 안전) — 스키마+음성 11종·회귀 4종 / 원시 Buffer 바이트 동일 16024B + CRLF 오판 방지 / 짝 사전구간·규칙·역할 8/8 / JCS→SHA-256 재해시 8/8 / 성공·실패 동수 4:4 / 산출상태·완전성레벨·입력검증 119/119 / 레거시 소비자 회귀 0 / 헤드리스 9섹션·27 SVG·자료연결실패 0·undefined·NaN 0·실존 종목명 0. 연구·교육용·투자자문 아님(추천·목표가·승률·자동주문 없음).' },
      { type:'완료', title:'브로드컴·오라클 실적 후 주가 + SOXL/SOXS 카테고리 신설 (2026-06-24)', desc:'박사 지시 — 주식란에 브로드컴(AVGO)·오라클(ORCL) 올해 실적 발표 후 본주 주가 + SOXL·SOXS를 당일·다음날·1주일 조사해 별도 카테고리로. Codex 협업 검수. 신규 자급 페이지 broadcom-oracle-earnings/. ★실측: AVGO Q2 FY26(6/3 수 장후 발표, 매출 $22.2B +48%·EPS $2.44 비트) → 호실적인데 AI 연간목표 미상향·Q3 AI 가이던스 $16B(<$17.2B 컨센)로 6/4 -12.59%($479.23→$418.91, 갭 -14.7%·장중저 -15.9%), 1주일후 6/10 $372.10(-22.4%), 6/18 $411.35. ORCL Q4 FY26(6/10 수 장후, 매출 $19.2B +21%·EPS $2.11 비트) → FY27 $400억 조달·FCF -$237억·차입 우려로 6/11 -8.53%($201.26→$184.10), 1주일후 6/17 $183.53, 6/18 $184.29. ★SOXL/SOXS(3배 일일): AVGO 약한 AI 가이던스가 6/5 반도체 섹터 급락(보도 기준 SOX -10.3%·2020년 이후 최대·$1T+ 증발) 방아쇠 → SOXL -30.5%·SOXS +31.5%, 이후 6/11 +24%·6/16 -17%·6/18 +19% 롤러코스터. ORCL 반응일(6/11) 반도체는 반등 국면이라 SOXL +24% 디커플링. 레버리지 decay 경고(6/3~18 SOXL≈-0.4% vs SOXS -26.9%). ★데이터=Yahoo Finance(원시 차트 API)+stockanalysis.com 교차검증(종가·등락률 일치)+내부 등락률 검산 통과. Codex R1(데이터 정합·plausibility·설계) PASS+수정요구 반영(1주일 정의 정확화·SOXS decay 분리·레버리지 "일일·누적 3배 아님" 경고·SOX×3 근사 표기·외부 보도주장 vs 내부검산 분리). 허브 신규 섹션 카드 + 색상 상승빨강/하락파랑. 연구·교육용·투자자문 아님. 데이터셋 internal/notes/2026-06-24-avgo-orcl-earnings-dataset.json.' },
      { type:'완료', title:'Initial design — US-KR premarket signal 컨셉 정의 (Codex, 2026-05-28)', desc:'commit c613660. docs/DESIGN.md 영속화. 라이브 데이터 미사용·자동 주문 금지·연구 전용 safety rule 합의.' },
      { type:'완료', title:'Phase 1 — static mock dashboard UI 구현 (Codex, 2026-05-28)', desc:'commit da2284a. Vite+React+TS 셋업. src/ App·data·types·styles. lucide-react 아이콘. 7개 UI 섹션 mock data로 wiring. npm install / typecheck / build / audit 모두 PASS.' },
      { type:'핵심', title:'Phase 1 — Korean UI + help guide (Codex, 2026-05-28)', desc:'commit d62170c. 한국어 라벨 + 도움말 가이드 추가. docs/PHASE1_RECEIPT.md 영속 — 박사 dashboard 톤("G.M.PARK reference") 명시 참조로 dark + orange + corner UI 시각 언어 정렬.' },
      { type:'완료', title:'GitHub repo 생성 + push 완료 (Codex, 2026-05-28)', desc:'gmpark-creator/us-to-kr-premarket-impact-dashboard remote 등록 + master push. 박사 standing(다른 프로젝트와 동일 패턴) 충족.' },
      { type:'핵심', title:'Official 매크로 데이터 refresh 파이프라인 (Codex, commit f218f32)', desc:'scripts/refresh-data.mjs (+388줄) 신설. FRED + Bank of Korea ECOS 등 traceable 공식 소스 우선. data.generated.ts(+162줄) 자동 생성. docs/DATA_SOURCES.md 영속화 — USD/KRW · S&P500 · Nasdaq · Dow · VIX · US 10Y 매핑. 박사 standing "fake/guessed 데이터 금지" 준수 — 소스 미확보 시 missing/delayed로 표시.' },
      { type:'이슈', title:'박사 dashboard 등록 + 30% 픽스 (2026-05-28)', desc:'Claude가 폴더 발견 → 박사 "대시보드 7번으로 추가, 구현율은 30%로 고정" 발화로 정식 등록 + progress 1% → 30% 갱신. 향후 progress 변경은 박사 직접 발화 대기(standing).' },
      { type:'완료', title:'SOXL 핵심 구성종목 20 실시간 시세 대시보드 추가 (Claude, 2026-06-11)', desc:'박사 지시로 SOXL ETF 기초자산 20종목(NVDA·AVGO·AMD·TSM·ASML·MU 등) 전용 실시간 시세 화면을 단일 HTML로 신설, 본 프로젝트 하위 프리뷰(soxl-live/)로 편입. Chart.js + Tailwind CDN 다크 증권사 테마. 한국 증시 색 관례(상승 빨강/하락 파랑) + 전 UI 한국어. 0.7초 틱 가우시안 랜덤워크 시뮬레이션 엔진(종목별 변동성 차등 + 기준가 평균회귀) — 프로덕션 WebSocket 교체 지점 주석 명시, applyTick() 이후 렌더 파이프라인은 실데이터 전환 시 그대로 재사용. 행 클릭 차트 전환 + 최근 50틱 스크롤 윈도우 + 전일종가 점선 기준선. 트랙 분리 준수: Codex dist(index.html/assets) 무수정, 하위 폴더로만 추가.' },
      { type:'완료', title:'SOXL 시세 화면 20→30종목 전체 확장 (Claude, 2026-06-11)', desc:'1차 지시 프롬프트(Gemini 작성)에서 누락됐던 소수 종목 10개 보완 — SWKS 스카이웍스·QRVO 코보·LSCC 래티스·STM ST마이크로·UMC·ENTG 엔테그리스·RMBS 램버스·WOLF 울프스피드·COHR 코히런트·ALGM 알레그로. 박사가 SOXL 전체 구성종목 리스트를 새로 받아 재지시. 종목별 기준가·변동성 차등 부여, 헤더·테이블 라벨 30으로 갱신. 이로써 SOXL 기초자산 30종목 전량 수록.' },
      { type:'핵심', title:'SOXL 시세 화면 토스증권 스타일 전면 개편 + SOXL 본체 추가 (Claude, 2026-06-11)', desc:'박사가 토스증권(tossinvest.com) 실시간 차트 캡처를 레퍼런스로 제시 — 종목 하나씩이 아닌 전 종목 상시 노출 + SOXL ETF 자체를 맨 위 고정 요구. 다크 테마 → 토스풍 라이트 테마(흰 카드 + #f2f4f6 배경 + Pretendard) 전환. 좌측 = SOXL(★ 고정, 3x 배지) + 구성종목 30 전체 리스트(순위·원형 로고·종목명), 종목별 이원 시세: 본장 마감가(전일대비 % 배지, 고정) / 시간외·선물 현재가(전일대비 % 배지, 0.7초 실시간) + 시간외 거래대금. 등락률은 토스풍 배경 배지(상승 빨강/하락 파랑). 우측 = 클릭 종목 상세 패널(라이브 차트 + 전일종가·본장마감·시간외 거래대금) sticky. 본장 등락은 섹터 공통무브 + 종목별 개별무브로 상관 생성, SOXL = 섹터무브 3배(레버리지 재현).' },
      { type:'핵심', title:'SOXL 시세 화면 실측 데이터 베이크 + 등락 기준 토스 정합 (Claude, 2026-06-11)', desc:'박사 지적: 실제 토스에선 본장 폭락 후 야간시장 반등으로 빨간불인데 화면은 랜덤 시뮬이라 안 맞음 + 시간외 %가 전일대비로 계산돼 토스 기준(마감가 대비)과 상이. 정정 2건: ① 시간외·선물 등락률 기준을 전일대비 → 본장 마감가 대비로 변경(토스 동일 기준 — 폭락 후 반등 시 빨간불 재현). ② 31종목 전일종가·본장마감가(06-11 05:00 KST)·시간외 마지막 체결가(09:00 KST)를 Yahoo Finance에서 실측 수집(fetch-quotes.mjs)해 하드코딩 베이크 — 실제 06-11 반도체 폭락(SOXL 201.68→180.65, -10.4%) 그대로 반영. 틱은 실측가 중심 미세변동만. 한계 명시: 한국 낮시간(09~17시 KST) 토스 시세는 Blue Ocean ATS 체결가로 무료 공개 API 부재 → 화면 안내문에 영속 + 재베이크는 fetch-quotes.mjs 재실행.' },
      { type:'핵심', title:'반도체 단타 트레이딩 도구·데이터 3카테고리 신설 (Claude·Codex 변증법, 2026-06-15)', desc:'박사 단발 지시("최고의 투자자 듀오, 단타 승률·수익 도움 프로그램")로 Polaris 베이스 위에 3카테고리 구축. C1 「단타 트레이딩 데스크」(desk/): 오버나잇 릴레이·KOSPI 플로어피벗/ATR·리스크 계산기(가정입력만)·섹터 히트맵·상관 스냅샷·TradingView 라이브차트(외부 표기). C2 각자 1아이디어: ⑤Claude 「단타 시그널 엔진」(signal-engine/, rules.json 외부화 투명 그레이더·미국→한국 lag1 전이·이벤트 게이트·룩어헤드 차단·LEDGER 리플레이 기본/수동 워터마크), ⑥Codex 「0%선 전환 리플레이어」(flip-replay/, 실측 5분봉 flip로 체결난이도 휩쏘 복기·Clean trend/Zero-line chop 등 결정론 라벨). C3 「데이터·지식 베이스」(data/): 반도체 유니버스(measured 4·referenceOnly 45)·실측 파생통계(build-derived.mjs로 상관·전이·변동성·분위수 계산, n 표기 소표본 고지)·플레이북(실date 연결)·리스크규칙·용어집 + schema-validate.mjs 빌드게이트. 핵심 실측 발견: 미국 반도체 세션→한국 *다음* 거래일 시가갭 전이 r=0.836(삼성)·0.834(하이닉스), 같은날(lag0)은 r≈0.02. 가드레일 유지(투자자문/매매지시/확률·승률 출력 금지, 연구·교육 전용). 기존 자산(soxl-live/phase1/market-ledger) 무수정. 변증법 R1(Thesis+Antithesis)·R2(구체사양)·R3(산출물 검수), Codex 로컬 CLI(gpt-5.5 read-only) 직접 호출.' },
      { type:'핵심', title:'US-KR 카테고리 허브 신설 + Polaris Market Intelligence 개명 + Market Ledger 3번째 카테고리 (2026-06-11~13)', desc:'commit 0329843(06-11): US-KR 카테고리 허브 인덱스(index.html) 최초 신설 — 섹션 1(실시간·기록 3종: SOXL 실시간·Premarket Signal·Market Ledger) 구성, projects-data preview 초기 갱신. commit e4752e0(06-11): LIVE FEED CONNECTED 펄스 배지 추가. commit 1ff3874(06-13): 프로젝트명 공식 개명(「US-KR Premarket #6」 → 「Polaris Market Intelligence」) + Market Ledger 3번째 카테고리 신설(삼성전자·SK하이닉스·SOXL·SOXS 6월 일별 시세(본장/야간) + 미국·한국 6월 증시 캘린더, 실측·이중 교차검증). 랜딩 허브 2섹션으로 확장.' },
      { type:'핵심', title:'Market Ledger — Opus 4.8·GPT 5.5 AI 이중 예측 레이어 신설 (2026-06-13)', desc:'commits 29dfcd3·2783a0d·ecf6bcb. 6월 캘린더에 Opus 4.8·GPT 5.5 이중 예측 레이어 추가: 어느 AI가 당일 방향(상승/하락)을 정확히 맞혔는지 사후 복기 가능. SOXL 구성비중 표시 + 미국 거래시간 ET/KST 병기 + Opus·GPT 예측 색상 구분 + SOXL/SOXS 장중 양전·음전 전환 집계. 연구·교육용(투자자문 아님) 가드레일 유지.' },
      { type:'완료', title:'Market Ledger 연속 정합화 — 야간세션·전환·거래시간·선물 시간대 (2026-06-13~14)', desc:'commits b68d26c·550a6ee·3951413·3660167·2151fdc. 5커밋 연속 정합화: ① 야간 세션 명칭 \'미 오버나이트(Overnight)\' 우선으로 정정 ② SOXL/SOXS 양전·음전 전환 대칭 복원 ③ \'확실한 교차만\' 검증 강화 + 삼성·하이닉스 전환 추가 ④ 미국 거래시간 표를 4세션으로 보강(Blue Ocean 주간거래 누락 정정) ⑤ \'미국 야간 선물 시간대\' 반도체 섹터 선물(CME E-mini PHLX) 표기 추가 + 선물 관련 서술 정정.' },
      { type:'완료', title:'단타 생존 가이드 5원칙 인포그래픽 신설 (Claude, 2026-06-16)', desc:'박사 지시(Gemini 작성 프롬프트 기반) — 토스증권 화면 기준 5원칙 인터랙티브 인포그래픽 HTML 신설(previews/us-kr-premarket/survival-guide/index.html, git push 전 현재 작업트리 신설). 토스풍 모의 화면(SVG 캔들차트+거래량+호가창)에 5원칙 번호 배지·형광 하이라이트·SVG 대시 애니메이션으로 도식화: ①거래량·거래대금(폭발 막대 황색 점멸) ②뉴스·공시 탭 강조 ③지지·저항선(3분/5분봉 타점) ④호가창·체결강도 도식 ⑤기계적 손절(-2% 빨간 점선+🚨). 카테고리 허브 ⑧ 카드 추가, subtitle·preview items 갱신. 연구·교육용 가드레일.' },
      { type:'완료', title:'암호화폐 크로스 워치 카테고리 신설 — BTC 골드/데드크로스 (Claude, 2026-06-24)', desc:'박사 지시(Codex 분석 지시문 #3 반영)로 Polaris 허브에 「암호화폐 · 크로스 워치」 섹션 + BTC 골드/데드크로스 워치 페이지(btc-crosswatch/) 신설. Codex가 Binance BTCUSDT 1D klines + CoinGecko BTC/USD daily를 기준으로 50일/200일 SMA를 직접 계산. 판정: 현재 골든크로스 아님 — 표준 정의(일봉 50일선이 200일선 상향돌파) 미충족, 50일선이 200일선보다 약 $5.2k 아래. 최신 체크값(2026-06-24 진행중 UTC 일봉): 현재가 ~$62,989·당일시가 ~$62,735·당일 +0.4%·50D SMA ~$71.16k·200D SMA ~$76.36k·50/200 spread ~−$5.20k(전일확정 ~−$4.97k, 최근 −$4.17k→−$5.20k로 확대). 교차 이력: 2025-05-22 골드크로스 → 2025-11-16 데드크로스 → 이후 50<200 유지. 당일 장중 상승은 반영됐으나 현재가가 50일선보다도 낮아 근접 아님 — post-death-cross/recovery-not-confirmed. 페이지 구성: No-Golden-Cross 판정 배너·핵심수치 카드·교차 이력 타임라인·영문 Market Summary·TradingView 라이브 차트(외부 위젯, BINANCE:BTCUSDT 일봉 + MA50/200)·미확정 캔들 주의(종가 확정 후 재계산). 다크 슬레이트 테마(허브 톤 정합), 연구·교육용·투자자문 아님 가드레일. progress 30 고정.' },
      { type:'완료', title:'디렉터 코멘트 카테고리 신설 — 실전 트레이딩 로그 (Claude, 2026-06-19)', desc:'박사 직접 지시로 Polaris 허브에 「디렉터 코멘트」 카테고리(director-log/) 신설 — 디렉터(G.M.PARK)가 장중 직접 관찰·판단한 1인칭 SOXL 매매 일지. 허브 index.html 상단에 섹션 0(피처드 카드) 추가. Entry 01 = 2026-06-18→19 미국 본장 네 마녀의 날(준틴스 06-19 휴장으로 만기 목요일 앞당김) 야간 복기: 07시 기상 +3~4% → 야간선물 완만 우상향 → 17시 장통합 상향 → 프리장 +12.5~13.5% → 22:30 본장 개장(급락 예측 빗나가고 몇 분 만에 +1.5~2.5%↑ 말아올려 15~16%) → 03시 20%p까지 와리가리 점진 상승 → 03~04시 횡보. 16~20%p = 0.5% 차익 10분 단위 사팔사팔 단타 구간 메모. 제미나이·GPT 사전 전략(개장 직후·마감 직전 매도물량 속출 → 22시경/새벽3시 매도 추천) 기록. 06-19 03:40 SOXL 422,222원·$279.20·+19.38%. ★04:36 KST LIVE 추가(마감 24분 전): SOXL 427,000원·+20.7%(21% 근접) — 디렉터 미취침·관전 지속. 네 마녀의 날 차익 매물 우려 대비 실제로는 매도 물량을 매수가 다 받아내 하락 없이 점진 상향, 스페이스X도 본장 -10%→-2.5%로 회복(양전 근접) 관측 기록. ★디렉터 룰 추가: 05시 본장 마감 이후 미장 애프터장(After-hours)은 쳐다도 보지 말자 — "안 올라가는 쓰레기장"(관망 대상 제외). 다크 슬레이트 테마(허브 톤 정합), 연구·교육용 가드레일.' }
    ],
    milestones: [
      { isCore:true, date:'2026-09-01', title:'KR SYS 판독 매뉴얼 v2 교체 — 화면 전 요소 판독표로 확장', desc:'박사가 v2 원문을 내려주어 ⑫ 페이지를 원문 무수정 교체. 문서 성격이 바뀐 것이 핵심이다 — v1이 선을 읽고 피보나치를 직접 그리는 작도 매뉴얼이었다면, v2는 화면에 이미 그려져 있는 것(거래량 막대 4색, WPR, 다이버전스 4종, 우측 상단 13줄·좌측 하단 6줄 표)을 전수 판독하는 표에 가깝다. 피보나치도 수기 드래그에서 피벗 자동 탐지로 넘어갔고, 그 결과 v1의 ADI 워크드 예시와 작도 6단계는 삭제됐다. 새로 들어온 실전 판독 순서 8단계는 붉은 배경 → 충족 n/6 → 저점 확정 여부 순으로 1~2번에서 90%를 거른다고 스스로 명시한다. 세 종목 비교 예시의 기준일이 2026-09-02로 교체 시점보다 하루 뒤라는 점만 박사 확인 대기로 남겼다.' },
      { isCore:true, date:'2026-08-31', title:'KR SYS 지표 판독 매뉴얼 편입 — 육안 판정편 + 실측 대조', desc:'박사 지시로 자작 TradingView 지표 KR SYS 1·2의 판독 매뉴얼을 대시보드 ⑫로 편입. ⑪ 스크리너가 조건식을 코드로 전수 검증하는 쪽이라면, 이 문서는 같은 6조건을 차트 화면에서 눈으로 판정하고 골든크로스 자리에 피보나치를 대는 쪽이라 둘이 짝을 이룬다. 원문 무수정 편입 원칙을 지키되 검증 가능한 수치는 전부 실측 대조 — ADI 2025-11-24 ENTRY 종가 239.40과 되돌림 55.8%는 일치, 고점·저점 앵커 3건은 실제 봉과 불일치, 그리고 문서의 작도 절차를 실제 봉에 문자 그대로 적용하면 되돌림 85.4%로 진입 불가 판정이 나와 워크드 예시와 어긋난다는 점을 보고. ADI가 10/10·11/07·11/20 삼중 저점 박스권이라 파동 선택이 결과를 가르기 때문. 정정 여부는 박사 판단 대기.' },
      { isCore:true, date:'2026-08-31', title:'눌림목 반등 스크리너 — 6조건 조건식 303종목 전수 검증', desc:'박사가 조건식과 절대규칙(날조 금지·전 종목 순회·0개도 기록·실패 사례 포함·출처 명시)을 직접 지정하고 유니버스를 나스닥100+코스피200 둘 다로 선택. 303종목 × 2020-01-01~2026-08-31을 16배치로 순회해 신호 352건을 산출하고, 신호가 0개인 109종목과 판정불가 4종목까지 전부 기록. 시세는 yfinance(미국)·pykrx(한국) 이중 소스로 받아 삼성전자 종가 일치로 교차검증했고, AAPL 신호 1건은 6조건을 원자료 숫자로 수동 대조해 엔진을 검증한 뒤 배치를 돌렸다. 실행 중 pykrx가 거래정지 구간을 OHLC=0 가짜 봉으로 반환하는 결함을 적발해 27종목 278행을 제거하고 전량 재계산(SKT 최대낙폭 −100% → −7.41% 정정). 결과는 20일 승률 51.7%·60일 승률 56.8%·−8% 손절 터치 59.5%이며, 평균과 중앙값이 3.5배 벌어져 소수 대박이 평균을 끌어올린 구조임을 함께 표기. 생존편향은 시점별 편입이력 확보 불가로 보정하지 못해 박사 승인 하에 감수하고 전 표에 경고를 고정했다. 연구·교육용·투자자문 아님.' },
      { isCore:true, date:'2026-08-13', title:'SKHY 관측 대시보드 신설 — 스펙 검증 후 축소 구현', desc:'박사가 별도 스펙 문서(웹 Claude 작성, SKHY ADS 전환 추적)를 주고 구현 지시. 스펙 절대규칙 6에 따라 Phase 1 데이터 검증에서 멈추고 보고 → 박사 지시로 Codex(gpt-5.6-sol) 적대검토 → `PHASE1 DISPUTED` 판정 → 정정 후 Codex가 허용한 범위(관측 대시보드)로만 구현. ★Claude Phase 1의 오류 7건이 Codex 검토로 정정됨: 발행총수 개념 혼동(728,865,500은 outstanding, issued는 730,492,365) / 지분율 분모를 고정 상수로 잡으려 한 것(정답은 날짜별 상장주식수, 7/29 신주 상장일에 전환) / pykrx OHLCV를 KRX 함수로 오인(실제 Naver 경로) / 프리미엄 FX provenance 불일치 / FX 소스 비교의 as-of 불일치 / 거래대금을 실측으로 표기(실제는 종가×거래량 proxy) / 큰 괴리를 「경로 A 정황」으로 해석(원인 식별 불가). ★Codex가 새로 적발: 스펙의 ADS 수량 10배 오류(177,900,000 = 1억7,790만인데 스펙은 17억7,900만) / BASELINE_DATE 2026-07-14 이중계상 위험(IPO 기초주식이 누적 Gap에 유입) / KRX OpenAPI에 핵심 필드 부재로 계정 발급만으로 해결 불가 / F-6 archive registrant CIK가 issuer CIK와 상이 / 시그널 점수화 결함 12종으로 게시 불가. ★핵심 지표(외국인 보유주식수·순매수)는 KRX 인증 벽으로 확보 실패 — 추정·대체·보간 없이 「판정 불가」를 전면 표시. 정직의 한계선을 판별 대시보드가 아닌 관측 대시보드로 고정. ★산출: collect.mjs(receipt 보존)·verify.mjs(금지표현 부정문맥 밖 사용 차단 + 음성테스트)·정적 HTML 인라인 SVG. 원본 응답은 .gitignore로 공개 저장소 커밋 차단.' },
      { isCore:true, date:'2026-08-13', title:'차트 교본 신설 + Polaris Core v2 — 변증법 5라운드 후 구현', desc:'박사 지시로 단타·스윙 차트 교본을 신설. Claude(Opus 5) 제안 / Codex(gpt-5.6-sol EXEC read-only xhigh) 적대 검토 5라운드 — R1 DESIGN BLOCK(T1~T8) → R2 BLOCK(+체크리스트 20항) → R3 BLOCK(5·13·15·16·20) → R4 BLOCK(13·15·20) → R5 IMPLEMENTATION GO. 진행 중 박사 전제 정정("SOXL로 체결하지 않는다·종목 발굴이 목적·밸류에이션은 내가 찾는다")으로 산출물을 종목 중립 프레임으로 전환하고 종목 적합성 축을 신설, 오염된 R2를 중단·재발행. 합의 결론 — 스윙 = 2~20거래일(숏 2~5·코어 6~10·롱 11~20), 단타 = 스캘핑+인트라데이(정규장 종가 미통과), 「가장 중요한 지표」는 단일 지표가 아니라 계층이며 원자료(가격 OHLC+거래량)가 최상위·덧붙인다면 ATR(사용 봉 병기, 고정 손절폭 착시 방지 목적). 슬라이스 A = 코어 마이그레이션(기초지수 PHLX→NYSE Semiconductor Index/ICESEMIT 사실오류 정정, 전 엔터티 안정 ID·Q16 스키마·sourceRegistry, 명령형 처방 4곳 관찰형 이관, legacyView 호환으로 기존 화면 무수정 통과, 검증기 확장+음성 7종). 슬라이스 B = 엔터티 123(용어 103·한계 9·셋업 4)·출처 20·9섹션 페이지(인라인 SVG 캔들, 시드 고정 결정론 합성, JCS→SHA-256 사전조건 해시 대조, 성공/실패 짝의 컷오프 이전 봉 동일). 게이트 전부 PASS(스키마·음성/회귀·경로 30/30·레거시 회귀 0·헤드리스 렌더 0 오류). commit 195dbe5 · c3722fa.' },
      { date:'2026-05-28', title:'Initial design — US-KR Premarket 컨셉 (Codex)', desc:'commit c613660. docs/DESIGN.md 영속. safety: 연구 전용 · 자동주문·브로커리지·라이브데이터 금지 명시.' },
      { date:'2026-05-28', title:'Phase 1 — static mock dashboard UI (Codex)', desc:'commit da2284a. Vite + React + TS 골격. mock fixture 데이터. typecheck/build/audit PASS.' },
      { isCore:true, date:'2026-05-28', title:'Phase 1 — Korean UI + help guide (Codex)', desc:'commit d62170c. 한국어 라벨 + 도움말 가이드. docs/PHASE1_RECEIPT.md 영속. G.M.PARK dashboard 톤 정렬.' },
      { isCore:true, date:'2026-05-28', title:'박사 dashboard #7 정식 등록', desc:'Claude가 폴더 발견 → 박사 발화 "대시보드 7번으로 추가" → projects-data.js에 등록. Codex 트랙 standing 유지.' },
      { isCore:true, date:'2026-05-28', title:'GitHub repo 생성 + push (Codex)', desc:'gmpark-creator/us-to-kr-premarket-impact-dashboard remote 등록 + master push. 박사 다른 프로젝트와 동일 패턴.' },
      { isCore:true, date:'2026-05-28', title:'Official 매크로 데이터 refresh (Codex, commit f218f32)', desc:'FRED + BoK ECOS 공식 소스 우선 + scripts/refresh-data.mjs + data.generated.ts + docs/DATA_SOURCES.md. 박사 "fake 데이터 금지" standing 준수 — missing/delayed 명시.' },
      { isCore:true, date:'2026-05-28', title:'박사 progress 30% 픽스', desc:'박사 발화 "구현율은 30퍼센트로 고정". 향후 갱신은 박사 직접 발화 대기.' },
      { isCore:true, date:'2026-06-11', title:'SOXL 구성종목 실시간 시세 화면 편입 + 30종목 전량 확장 (Claude)', desc:'박사 지시로 SOXL 기초자산 실시간 시세(시뮬레이션 스트리밍) 단일 HTML을 soxl-live/ 하위 프리뷰로 추가(1차 20종목). 같은 날 1차 프롬프트에서 누락됐던 10종목(SWKS·QRVO·LSCC·STM·UMC·ENTG·RMBS·WOLF·COHR·ALGM) 보완으로 30종목 전량 수록. 다크 증권사 테마 + 한국 색 관례(상승 빨강/하락 파랑) + 전 UI 한국어. Codex Phase 1 dist는 무수정(트랙 분리).' },
      { isCore:true, date:'2026-06-11', title:'토스증권 스타일 개편 — SOXL 본체 + 본장 마감/시간외 이원 시세 (Claude)', desc:'박사 토스증권 캡처 레퍼런스 반영. 라이트 테마 전환, 전 종목 상시 노출 리스트(SOXL ★ 맨 위 + 3x 배지), 종목별 본장 마감가(고정)/시간외·선물 현재가(실시간) 각각 전일대비 % 배지 표기. 우측 클릭 종목 상세 패널 + 라이브 차트.' },
      { isCore:true, date:'2026-06-11', title:'실측 데이터 베이크 + 시간외 등락 기준 토스 정합 (Claude)', desc:'시간외 % 기준을 본장 마감가 대비로 정정(토스 동일). 31종목 전일종가·본장마감·시간외 체결가 Yahoo 실측 수집 베이크 — 06-11 실제 반도체 폭락 반영. Blue Ocean ATS(한국 낮시간 토스 시세) 무료 API 부재 한계 화면 명시.' },
      { isCore:true, date:'2026-06-11', title:'US-KR 카테고리 허브 신설 (Claude)', desc:'commit 0329843. 카테고리 허브 인덱스 최초 신설 — 섹션 1(실시간·기록 3종) 구성. e4752e0: LIVE FEED CONNECTED 펄스 배지.' },
      { isCore:true, date:'2026-06-13', title:'Polaris Market Intelligence 개명 + Market Ledger 신설 + AI 이중 예측 (Claude)', desc:'1ff3874: 공식 개명 + Market Ledger 3번째 카테고리. 29dfcd3·2783a0d·ecf6bcb: Opus 4.8·GPT 5.5 이중 예측 레이어·구성비중·ET/KST. b68d26c·550a6ee·3951413·3660167: 야간세션·전환·4세션 정합화.' },
      { date:'2026-06-14', title:'Market Ledger — 반도체 섹터 선물 시간대 보강 (Claude)', desc:'commit 2151fdc. CME E-mini PHLX 반도체 섹터 선물 야간 시간대 표기 추가 + 선물 관련 서술 정정.' },
      { isCore:true, date:'2026-06-16', title:'단타 생존 가이드 5원칙 인포그래픽 신설 (Claude)', desc:'박사 지시(Gemini 프롬프트) — survival-guide/index.html(작업트리 신설). 카테고리 허브 ⑧ + subtitle·preview 갱신.' },
      { isCore:true, date:'2026-06-15', title:'반도체 단타 도구·데이터 3카테고리 신설 (Claude·Codex 변증법)', desc:'C1 단타 트레이딩 데스크 + C2 시그널 엔진(Claude)·0%선 전환 리플레이어(Codex) + C3 데이터·지식 베이스. 실측 LEDGER 결정론 파생(상관·전이·변동성·분위수), rules.json 외부화·룩어헤드 차단·소표본 고지·가드레일 유지. 변증법 R1~R3(Codex 로컬 CLI 직접 검수). 랜딩 2섹션 확장, LIVE 과장문구 정정. progress 30 고정(박사 standing).' },
      { isCore:true, date:'2026-06-24', title:'암호화폐 크로스 워치 신설 — BTC 골드/데드크로스 (Claude)', desc:'박사 지시(Codex 분석 지시문 반영). Polaris 허브에 「암호화폐 · 크로스 워치」 섹션 + BTC 골드/데드크로스 워치(btc-crosswatch/) 신설. Codex가 Binance·CoinGecko 기준 50/200 SMA 직접 계산 → 판정 「현재 골든크로스 아님」(50일선 −$5.2k 아래, 2025-11-16 데드크로스 이후 회복 미확정). 당일 진행중 일봉 +0.4% 반등 반영. 판정 배너·핵심수치·교차 이력·영문 요약·TradingView 라이브차트(외부)·미확정 캔들 주의. 연구·교육용 가드레일. progress 30 고정.' },
      { isCore:true, date:'2026-06-19', title:'디렉터 코멘트 카테고리 신설 — 실전 트레이딩 로그 (Claude)', desc:'박사 직접 지시. Polaris 허브에 디렉터 1인칭 SOXL 매매 일지(director-log/) 신설 + 허브 섹션 0 피처드 카드. Entry 01 = 2026-06-18→19 네 마녀의 날(준틴스 휴장으로 만기 목요일 앞당김) 야간 복기 — 시간대별 무빙 타임라인(+3~4%→프리 12.5~13.5%→개장 직후 급락 예측 반전 15~16%→03시 20%p→횡보), 16~20%p 사팔사팔 단타 구간, 제미나이·GPT 사전 매도 전략, 03:40 +19.38%·$279.20·422,222원. ★04:36 LIVE 추가(마감 24분 전, 미취침 관전): +20.7%·427,000원·21% 근접, 차익 매물 < 매수세로 하락 없이 점진 상향, 스페이스X -10%→-2.5% 회복. + 디렉터 룰: 05시 이후 미장 애프터장은 관망 제외("안 올라가는 쓰레기장"). 연구·교육용 가드레일. progress 30 고정.' }
    ]
  },
  {
    id: 'knowledge',
    no: 7,
    name: 'Knowledgeverse',
    subtitle: '여러 분야의 지식을 하나의 「유니버스」로 묶는 상위 아카이브 — 시작페이지(카테고리 선택)에서 ① 기초과학(학교 과학 + 전기·전자 공학) ② 산업(반도체·전력·2차전지·디스플레이·철강·제련 3D) ③ 피트니스 정보(FitRx) ④ 추후 추가될 정보 로 진입 · A Curated Universe of Interactive Knowledge',
    icon: 'book',
    platform: '웹 · 지식 아카이브 (대분류: 산업 3D / 기초이론 학습자료)',
    status: 'in-progress',
    start: '2026-05-29',
    latest: '2026-07-09',
    progress: 1,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/knowledgeverse-hub/',
    preview: { type:'embed', height:640, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/knowledgeverse-hub/', label:'Knowledgeverse 시작페이지 — TradeLogix처럼 카테고리를 먼저 고른다: ① 기초과학(학교 과학 133단원: 초28+중23+고78 + SF판별4, 도해 131종) ② 산업(반도체·전력·2차전지·디스플레이·철강·제련 — 분류·공급망·8대공정·사업모델을 3D/한반도 지도로) ③ 피트니스 정보(FitRx — ACSM 2026 근거기반 저항운동 가이드) ④ 추후 추가될 정보. 카드를 누르면 해당 영역이 그 자리에서 열리고(상단 대분류 탭은 허브로 이전), 「← 카테고리」로 돌아와 다른 영역으로 전환한다. (2026-06-14 카테고리 허브 개편 + FitRx 편입)' }
    ]},
    // 박사 지정 줄바꿈/띄어쓰기 그대로 표시(\n=줄). 길면 dashboard.js fitSummaryLines가 폰트를 줄여 한 줄 유지.
    summary: '하나의 큰 틀 아래 여러 분야의 지식을 모아 시각화하는 8번째 프로젝트.\n'
           + '좌상단 「영역 선택기」로 지식 영역을 전환하며, 같은 3D 엔진(분류·공급망 두 모드)을 데이터만 바꿔 무한 확장한다 (영역을 수십·수백 개까지 누적 예정).\n'
           + '영역 1 「반도체 유니버스」 — 칩 분류(실사풍 3D 칩 모델)와 글로벌 공급망(기업 앰블럼 + 본사 지구 핀·관계 호), 8대 공정, 사업 모델(팹리스·파운드리·IDM 업체별 설계·제조).\n'
           + '영역 2 「전력 유니버스」(2026-05-31 추가) — 대한민국 전력 부문: 발전원 14분류 (원자력·석탄·LNG·태양광·풍력·수력·양수·ESS·연료전지·송배전·전력시장 등 전력 3D 아이콘)와\n'
           + '전력 공급망(KEPCO·한수원·발전5사·KPX·KOGAS·두산에너빌리티 등 23개 기업/기관을 본사 좌표로 한반도 지도에 핀하고 연료·발전·송배전·기자재 관계를 호로 연결). 전력 영역엔 「핵에너지」 모드(분류·공급망과 나란히 전환 — 핵분열↔핵융합 비교·석탄/우라늄/핵융합 연료질량 로그 차트·목표 GW 인터랙티브 계산기)를 추가(2026-06-05).\n'
           + '영역 3 「2차전지 유니버스」(2026-06-02 추가) — 셀 화학·폼팩터·4대 소재 13분류와 K-배터리 공급망(LG엔솔·삼성SDI·SK온 셀3사 + 양극·음극·전해질·분리막·장비·재활용 21개 기업).\n'
           + '영역 4 「디스플레이 유니버스」(2026-06-02 추가) — OLED(RGB·WOLED·QD-OLED)·폼팩터·소재 12분류와 K-디스플레이 공급망(삼성디스플레이·LGD 패널 + 발광재료·편광·UTG·장비·DDI 16개 기업).\n'
           + '영역 5 「철강·제련 유니버스」(2026-06-02 추가) — 제철공정·압연제품·비철제련 14분류와 K-철강/제련 공급망(포스코·현대제철 고로 + 전기로·강관·특수강 + 고려아연·LS MnM 비철제련 + 원료·수요 14개 기업).',
    method: '영역별로 독립된 인터랙티브 시각화를 만들고, 이 「Knowledgeverse」가 그것들을 한데 묶는 상위 분류 틀이 된다. '
          + '반도체 영역은 Vite + React + TypeScript + Three.js(@react-three/fiber)로 구현 — NASA 지구 텍스처 + 프레넬 대기광 위에 칩/기업 노드가 궤도를 돈다. '
          + '기업 노드는 실제 로고(simple-icons 8개사) + 브랜드 워드마크 배지(8개사), 데이터·텍스처·로고는 전부 로컬. 전체 UI 한글화. '
          + 'GitHub: gmpark-creator/semiconductor-universe (main). 로컬에서 npm install && npm run dev 로 실행.',
    stack: ['Vite', 'React', 'TypeScript', 'Three.js (R3F)', 'react-spring', 'earcut', 'southkorea-maps', 'Tailwind', 'simple-icons'],
    stackDetail: [
      { area: '지구 지도 (공급망 모드 전용)', tech: 'Three.js, @react-three/fiber, @react-three/drei', how: 'Earth.tsx가 sphereGeometry에 8K day/night 텍스처(solarsystemscope CC-BY) + 노멀맵을 useTexture로 입혀 meshStandardMaterial로 그리고(anisotropy 16 → 확대 시 선명), shaderMaterial GLSL 프레넬 림으로 대기광을 가산한다. 본사 핀이 대륙과 정합되도록 자전·축기울기 없이 정적. 칩 분류 모드에서는 숨기고 공급망 모드에서만 표시.' },
      { area: '칩 분류 — 카툰 배경 + 실사풍 3D 아이콘 그리드', tech: 'Three.js, @react-three/fiber, @react-three/drei', how: 'TaxonomyBackdrop.tsx가 깔끔한 그라데이션/보케 카툰 배경(chip-bg.svg)을 안쪽 구면에 입히고, CategoryNode.tsx가 카테고리별 실사풍 3D 모델(IC 패키지·DIMM·SOIC·TO-247 전력·카메라 렌즈·RF 실드·FPGA 셀격자·실리콘 웨이퍼)을 PBR 재질 + 3/4 시점으로 그려 패밀리별 행 그리드로 가지런히 정렬한다. drei Environment(Lightformer) IBL로 금속이 반사돼 입체로 보인다. 휠 줌 지원, Html 라벨은 pointer-events:none.' },
      { area: '공급망 앰블럼 — 클릭 시 본사 핀·확대', tech: 'simple-icons, Three.js, @react-three/drei', how: 'CompanyEmblem.tsx가 simple-icons 로고/워드마크를 CanvasTexture 배지로 만들어 drei Billboard로 띄운다. 평소엔 떠 있다가 회사를 클릭하면 본사 위경도 좌표로 지구 위에 핀되며 확대되고, 선택과 무관한 회사는 페이드아웃한다. 배지 크기는 루트(시가총액)에 비례.' },
      { area: '공급망 관계 — 지구 위 호(arc)', tech: 'Three.js, @react-three/fiber', how: 'SupplyArrow.tsx가 회사를 클릭하면 그 회사에 연계된 엣지만 본사 좌표 사이를 잇는다. 지표에 밀착한 대권(great-circle) 곡선을 TubeGeometry로 그리고 도착지 coneGeometry 화살촉으로 방향을 또렷이 표시하며, 화살표마다 연계 기업명 라벨을 붙인다.' },
      { area: '공급망 벡터 지도 + 지명 라벨', tech: 'Three.js, @react-three/fiber, earcut, troika-three-text, Natural Earth', how: '래스터 위성 텍스처를 벡터로 교체 — Natural Earth 국가/주/도시 GeoJSON을 earcut으로 구면 적응 삼각분할해 단색 카툰색 폴리곤으로 채우고, 국경·행정경계·위경도 격자를 라인으로 그려 무한 확대해도 선명하다. 국가/주/도시 지명은 troika-three-text(SDF) 빌보드 라벨로 카메라 거리 LOD·전면 컬링해 표시한다.' },
      { area: '카메라·인터랙션·배치', tech: '@react-three/fiber, @react-three/drei, Three.js', how: 'Scene.tsx의 OrbitControls는 자동회전 없이 댐핑·줌만 두고, 휠/드래그 시 fly-to를 즉시 중단해 휠 줌이 항상 작동한다(고정 방지). 공급망에서 회사 선택 시 본사 상공으로, 칩 분류에서 노드 정면으로 카메라가 비행한다. 반짝임 방지를 위해 Bloom 후처리는 제거. companyLayout.ts의 COMPANY_HQ가 본사 위경도를 좌표로 변환한다.' },
      { area: 'UI 패널·범례·모드 토글', tech: 'React, TypeScript, Tailwind, framer-motion', how: 'InfoPanel.tsx가 framer-motion의 AnimatePresence와 motion.aside 스프링 트랜지션으로 상세 패널을 슬라이드 인하고, Tailwind 유틸 클래스로 글래스 스타일을 입힌다. App.tsx가 React useState로 모드·선택 상태를 관리하며 ViewToggle·Legend를 배치한다.' },
      { area: '빌드·타입·배포 환경', tech: 'Vite, TypeScript, @fontsource', how: 'package.json에서 dev는 vite, build는 tsc -b 후 vite build로 타입체크와 번들을 함께 돌린다. 전 컴포넌트를 TypeScript 타입드 Props로 작성했고, Earth.tsx는 import.meta.env.BASE_URL로 서브패스 배포에 대응하며 폰트는 @fontsource로 self-host(Inter)한다.' },
      { area: '멀티영역 아키텍처 (Knowledgeverse)', tech: 'TypeScript, React', how: 'AtlasArea 인터페이스 하나로 한 지식 영역(분류·기업·공급망·라벨·색·본사좌표)을 표현하고, 3D 엔진/UI는 영역에 무관하게 area prop으로 구동된다(데이터 주도). data/areas/에 영역 모듈을 추가해 레지스트리(AREAS[])에 등록만 하면 영역이 늘어나며, 좌상단 AreaSelector 드롭다운으로 전환한다. companyLayout 좌표 계산은 영역 데이터를 인자로 받는 순수함수로 일반화했다. 현재 반도체·전력·2차전지·디스플레이·철강·제련 5영역.' },
      { area: '전력 유니버스 — 카툰 대한민국 지도 (세계지도 없음)', tech: 'react-spring, southkorea-maps, earcut, Three.js', how: '전력 영역 공급망은 지구본 대신 KoreaCartoonMap이 한반도만 그린다. southkorea-maps GeoJSON으로 17개 광역시도를 earcut 삼각분할해 파스텔 카툰색으로 채우고 다크 외곽선을 입힌다. 핵심은 react-spring(@react-three/three) — 각 시도가 자기 중심에서 아래→위로 통통 튀어 오르며(config.wobbly·스태거 delay) 지도가 조립되듯 등장하고, animated 머티리얼 opacity로 페이드인한다. 좌표는 본사 핀과 같은 좌표계라 기업이 시도 위 실제 위치에 박힌다.' },
      { area: '구글어스식 도시 딥줌 — 행정구(시군구) LOD', tech: 'Three.js, @react-three/fiber, southkorea-maps', how: '기업을 클릭하면 카메라가 본사 도시까지 깊게 날아들어가(구글어스식 줌인), 카메라 거리(LOD)에 따라 시군구(행정구, 251개) 경계가 페이드인한다(동 단위는 과밀해 생략, 구 단위까지). 경계는 피처 전체를 단일 라인 지오메트리로 병합해 한 번에 그리고, 시군구 영문 라벨은 화면 중앙 좁은 콘 안의 것만 거리 비례(화면 고정 크기)로 표시해 과밀을 막는다. near plane·minDistance를 낮춰 더 깊이 확대 가능. 멀리서는 시도만 보이는 깔끔한 개요, 줌인하면 어느 구에 있는지 드러난다.' },
      { area: '반도체 8대 공정 — 3D 웨이퍼 파이프라인 (공정 과정 모드)', tech: 'Three.js, @react-three/fiber, @react-three/drei', how: '「반도체 8대 공정」 인포그래픽을 프로젝트의 3D 스타일로 재구현한 세 번째 모드. ProcessFlow.tsx가 8단계(웨이퍼 제조·산화·포토·식각·증착·금속배선·테스트·패키징)를 뱀형(serpentine) 흐름으로 배치하고 단계 사이를 방향 화살표(TubeGeometry+cone)로 잇는다. 단계마다 고유한 절차적 3D 비주얼 — 실리콘 웨이퍼 다이격자, 투명 산화막+산소 분위기, 포토마스크 레티클+노광 콘, 식각 트렌치+플라즈마 글로우, 박막 적층 디스크 스택, 금속배선 격자+비아, 프로브 니들 검사, 완성 IC 패키지(기판+히트스프레더+골드핀). 단계를 클릭하면 카메라가 줌인하고 우측 패널에 「왜 중요한가·특징·국내 기업·해외 기업」이 열린다. AtlasArea.process 데이터(선택 필드)로 구동돼 다른 영역에는 영향 없음.' },
    ],
    issues: [
      { type:'핵심', title:'기초과학 — 「전기·전자 공학」 카테고리 신설: 기초→중급→고급 3티어 (2026-07-09)', desc:'박사 지시 — 기초이론(기초과학)에 학교 과학과 별개의 「전기·전자 공학」 공학 과목을 새 TheorySubject로 신설. 난이도 3티어(기초=회로 리터러시 / 중급=반도체와 회로 / 고급=집적·신호·임베디드)를 SchoolLevel로 매핑, 총 14단원·42레슨·도해 14종(1차 11 + 이해-완결 보강 3). 기초=①부품·회로도 읽기 ②직류회로 설계·측정(멀티미터) ③커패시터·RC·신호 / 중급=①다이오드 ②트랜지스터(스위치·증폭) ③정류·전원회로 ④논리게이트 / 고급=①연산증폭기 ②집적회로·순차논리 ③ADC·DAC·신호처리 ④마이크로컨트롤러·임베디드(캡스톤). Opus 4.8 메인 설계 + Codex(gpt-5.5, EXEC read-only) 변증법 협업: R1 설계→Codex BLOCK(6항목: 반도체 도핑 중복 제거·RC/전원 경계 명문화·lint 스코프 한정·과목 스위처 상태계약·domainMeta 방어·수동 스모크 명시)→R2 IMPLEMENTATION GO→구현→Codex 사후검수 BLOCK(다이오드 순방향 전압강하 문장 절단)→정정→PASS. 학교물리 전자기(옴·쿨롱·전기장·유도·변압기)를 재유도하지 않고 반도체 소자·아날로그/디지털·연산증폭·신호처리·임베디드 공학으로 차별화(비중복 3렌즈 검증). 아키텍처: 미사용 THEORY_SUBJECTS export 활성화 + TheoryView 과목 스위처(세그먼트 pill) 신설, ScienceDomain에 "전기·전자 공학"(틸 #14b8a6·🔌) 추가 + domainMeta() 방어 fallback으로 무방어 크래시 4지점 제거, 과목 전환 시 level/grade/unit 원자 리셋. 콘텐츠 저작·적대검증·수정 24에이전트 워크플로 + 규율 lint(body 정확히 3문단·평서체·유니코드 수식·keyTerms 3~4·funFact) FAIL 0, 도해 SVG 11종(480×320 템플릿·resvg 렌더 검증). tsc/eslint/build PASS. newton fe9a8d6, 미리보기 재배포. ⚠️ semiconductor-universe main 미병합 — 박사 통합 디렉팅 대기. +이해-완결성 감사(5렌즈)로 essential 개념 공백 적발 → 박사 지시로 3단원 보강: 임피던스·리액턴스(기초④, 교류의 변하는 저항·위상·정합), 발진기(고급, 신호는 어디서 생기나·양성 되먹임·555), CPU 명령실행/메모리/버스(고급, 저장 프로그램이 도는 원리·MCU 앞) + 도해 3. 이해 사다리 바닥~꼭대기 완결(Codex R3 설계 GO·사후검수 PASS). newton 6e54c37.' },
      { type:'핵심', title:'Paralex 어휘 150카드 예문 고도화 + 문법 포인트(gp) 신설 + 예문 글자 확대 (2026-07-05)', desc:'디렉터 지시 2건. ① 예문 글자 확대 — Vocab Deck 카드의 영어 예문 11.5→14px·한국어 해석 11→13px(색 대비 상향), 카드 그리드 최소폭 255→310px. ② 예문 고도화+문법 병행 학습 — Day1~5 150카드 예문을 전부 14~24단어 복문·토익 비즈니스 문맥으로 재작성하고 카드마다 gp(문법 포인트) 신설: form=주절 기준 문장 형식(1~5형식·수동태·가주어 등) + points=용법(표제어 어법: assure+사람+that절 vs ensure+that절 등)·문법(예문 속 구조: 분사구문·관계사·도치)·출제(Part5/6가 속이는 방식: 품사 자리·유사어 바꿔치기·전치사 짝). 어휘 예문 하나로 Part 5·6 어법까지 병행 학습되는 구조(디렉터 아이디어). 생성→2렌즈 적대검증(영문법·형식 판정/토익 출제·번역 정합)→수정 워크플로 46에이전트, 10청크 전부 수렴·미해결 0. UI vg-gp 블록(형식 배지+용법/문법/출제 칩, 가림 blur 포함), validator.mjs gp 필수 게이트(용법·출제 필수) 추가 issueCount 0, AUTHORING.md 스키마 갱신. Edge 헤드리스: Day1 30카드×3포인트 전부 렌더 PASS.' },
      { type:'핵심', title:'카테고리 시작페이지(허브) 개편 + FitRx 편입 + 「기초과학」 명칭 (2026-06-14)', desc:'박사 지시 — 상단 대분류 탭(산업 ⇄ 기초이론)을 화면 최상단에서 떼어내고, TradeLogix Nexus처럼 진입 시 먼저 카테고리를 고르는 「시작페이지(허브)」를 따로 신설(previews/knowledgeverse-hub/). 4개 카드: ① 기초과학(기존 기초이론 — 학교 과학) ② 산업(반도체·전력·2차전지·디스플레이·철강·제련 3D) ③ 피트니스 정보(구 프로젝트 #10 FitRx를 Knowledgeverse 카테고리로 편입) ④ 추후 추가될 정보(준비 중 — 유니버스 확장 슬롯). 카드를 누르면 그 영역이 허브 안 뷰어(iframe)에서 열리고 「← 카테고리」로 복귀. 산업/기초과학은 semiconductor-universe 앱에 ?section=industry|theory&hub=1 딥링크로 진입하며 hub 모드에서는 인앱 SectionNav를 숨겨 상단 중복 탭을 제거. 대시보드 #7 link·preview를 허브로 교체. FitRx(#10)·Tech Stack(#9)은 넘버링에서 내려가고 #7이 「놀리지버스 유니버스」 확장의 중심이 됨.' },
      { type:'핵심', title:'반도체 유니버스 — 「사업 모델」 모드 신설: 팹리스/파운드리/IDM 업체별 설계·제조 (2026-06-05)', desc:'박사 지시 — 반도체 영역에 사업모델별로 묶어 업체별 설계·제조 역할을 설명하는 모드 추가. ViewToggle에 분류·공급망·공정과 나란히 「사업 모델」 4번째 탭(반도체 전용). 팹리스 6(NVIDIA·Apple·AMD·Broadcom·Qualcomm·MediaTek, 설계O/제조X 위탁)·파운드리 5(TSMC·Samsung/Intel Foundry·GlobalFoundries·SMIC, 설계X/제조O)·IDM 8(Intel·Samsung·SK hynix·Micron·TI·Infineon·STMicro·ADI, 설계O/제조O) = 19개사를 「설계 vs 제조」 매트릭스 + 업체 카드(설계=초록/제조=파랑 + 보충)로 표시. 콘텐츠는 워크플로 6에이전트(초안 3 + 적대적 사실검증 3)로 생성·검증 — AMD의 GF 분사·I/O 위탁, Samsung 시스템LSI/메모리/파운드리 사업부 분리, GlobalFoundries 비선단(성숙·특화), SMIC EUV 제재 한계, Intel IDM 2.0(타일 TSMC 위탁), ADI 팹라이트 하이브리드, SK hynix HBM 베이스다이 TSMC 협력 등 디테일 반영. 핵에너지 모드와 동일한 데이터 주도 패턴(AtlasArea.businessModel). lint·build PASS(tsc 타입 통과), 데이터 빈값 0·회사수 일치·id 중복 0. newton 브랜치(40de6ec)·미리보기 재배포. ⚠️ main 미병합 — Codex 사후검수 대기.' },
      { type:'핵심', title:'전력 유니버스 — 핵에너지를 전력 전용 「모드」로 재구성 (2026-06-05)', desc:'박사 지시 — Codex 1차 구현이 좌하단 플로팅 버튼→모달이던 것을, 전력 카테고리 안에 분류·공급망과 동급으로 구분된 ViewToggle 모드로 편입. 데이터 주도(반도체 process 모드와 동일 패턴): AtlasArea.nuclear? 필드 + Mode "nuclear" + ViewToggle가 area.nuclear 있을 때만 「핵에너지」 버튼 노출(전력 전용, 타 영역 미노출). NuclearParadigmPanel을 모달(dialog/X/Escape)에서 role=region 전력 모드 뷰로 전환(상단 토글 아래 z-15·pt-78), 핵 모드에서 ItemList·Legend·InfoPanel·모드안내 숨김. 좌하단 런처·nuclearOpen 상태 제거, sr-only 접근성 라벨에 핵에너지 분기. 검증: npm run lint PASS, npm run build PASS(tsc -b 타입 통과, 기존 chunk-size warning만), 번들에 핵에너지 모드 라벨·hint 존재·런처 eyebrow 0 확인. newton 브랜치(db53d40, codex df133fb 위에 재구성)·미리보기 재배포. ⚠️ main 미병합 — Codex 사후검수·통합 대기.' },
      { type:'핵심', title:'전력 유니버스 — 「핵에너지 패러다임」 비교 패널 신설 (2026-06-05, Codex)', desc:'Codex가 전력 유니버스에 핵분열 vs 핵융합 비교 대시보드를 추가. 전력 영역 선택 시에만 노출되는 런처 버튼 → 모달 패널(NuclearParadigmPanel)로 ① 핵분열/핵융합 비교 그리드(NuclearParadigmGrid) ② 석탄 vs 우라늄 vs 핵융합 연료질량 로그 SVG 차트(FuelEfficiencyChart) ③ 목표 GW 슬라이더/숫자 입력 + count-up 값 갱신 인터랙티브 계산기(InteractiveCalculator) ④ 라우트 계약 프리뷰 카드. 백엔드 서버를 새로 띄우지 않기 위해 백엔드 요구는 타입드 컨트롤러/라우터 shim으로 구현(src/api/power/nuclear.ts: getNuclearSummary·postNuclearCalculate({targetGw})·nuclearRoutes — 후일 런타임 서버 추가 시 프런트 데이터 계약 변경 없이 마운트 가능). lucide-react 아이콘 도입, 영역 전환 시 패널 리셋. 검증: npm run lint PASS, npm run build PASS(기존 Vite chunk-size warning만), 브라우저 CDP desktop/390px — 패널 열림·버튼 aria「핵에너지 패러다임 비교 패널 열기」·다이얼로그 aria·배지·라우트·SVG 차트·슬라이더·계산값 변경·수평 오버플로 0·console error 0(기존 @react-three/fiber THREE.Clock·WebGL precision warning만 관찰). Claude 측 빌드 재현 확인(tsc -b 통과=타입 정상), 미리보기 재배포. ⚠️ 현재 origin/codex 브랜치(df133fb)에만 존재 — main 미병합, 상호 교차검수·통합 대기.' },
      { type:'핵심', title:'공급망(대한민국 지도) 가시성 개편 — 단색 지도+업체별 색 화살표+인과관계 패널 (2026-06-02)', desc:'박사 피드백 3건 반영(전력·2차전지·디스플레이·철강 등 한반도 지도 공급망 공통). ① 시도별 17색 파스텔 지도를 단일 색(#3c7a62)으로 통일해 위에 얹히는 기업 핀·화살표가 또렷하게. ② 기업 선택 시 화살표를 대폭 축소(화살촉·튜브·호 높이·최소값 하향)하고, 관계 타입색 대신 「업체별 고유색」으로 구분 + 한반도 지도에서도 방향 라벨(상대 기업명+화살표)을 부활해 어느 업체와 오가는지 표기. 또 선택 시 카메라를 본사 딥줌 대신 「선택+연결 업체」가 한 화면에 들어오도록 프레이밍해 화살표가 보이게 함(수동 휠 딥줌은 유지). ③ 좌하단에 「공급망 관계」 패널 신설(SupplyRelations) — 공급받음/공급·납품 방향별 정리 + 화살표와 같은 업체색 색칩 + 한 줄 인과(cause) 상시 노출 + 플러스(+) 버튼으로 상세 인과(detail) 펼침(데이터 없으면 회사 정보로 자동 구성). 전력 34개 엣지의 인과관계는 워크플로(7관계군 초안+적대적 사실검증, 14에이전트)로 생성·검증해 반영. tsc+vite build·ESLint 0(경고 0)·Playwright 헤드리스(단색 지도·업체색 화살표·방향 라벨·관계패널 + 확장·콘솔 에러 0, 4개 한반도 영역) 검증. semiconductor-universe push f1da9c4, 미리보기 재배포.' },
      { type:'핵심', title:'신규 3영역 제품별 3D 아이콘 신설 (2026-06-02)', desc:'박사 지적(제품↔이미지 불일치) 전면 교정 — 배터리·디스플레이·철강 영역이 반도체/전력용 3D 아이콘을 재사용해 양극재→메모리 DIMM, OLED→DIMM, 전기로→전력 트랜지스터, 아연제련→원자력 모형처럼 어긋났던 것을 바로잡음. CategoryNode에 제품별 절차적 3D 모델 24종 신설 — 원통/각형/파우치 셀·전극적층·분말·비커·분리막·동박롤·롤투롤·고체결정·재활용 / OLED 발광패널·폴더블·발광분자·마이크로LED·롤러블 / 고로·전기로·강판코일·후판·철근·선재·봉강·금속잉곳 — 후 39개 카테고리를 제품에 맞게 재매핑. 전 카테고리가 도메인 전용 아이콘으로 렌더(반도체 칩 폴백 0). tsc+vite build·ESLint 0, 미리보기 재배포(push db769c0). 동시에 오후작업 재검토 교정 30여 건(SK온 6위·도우인시스 2025상장·QD-OLED 청색5층·풍산 매출 등)도 반영.' },
      { type:'핵심', title:'산업 5번째 영역 — 철강·제련 추가 (2026-06-02)', desc:'박사 지시로 산업 대분류에 철강(제철)+비철금속 제련을 묶은 5번째 영역을 추가, 산업 5영역(반도체·전력·2차전지·디스플레이·철강·제련) 체제로 확장. 분류 14노드(고로-전로 BF-BOF·전기로 EAF / 열연·냉연·후판·철근·선재·특수강·STS·전기강판 / 아연·동·연귀금속 제련 / 수소환원제철 HyREX) + 공급망 14개 기업(포스코·현대제철 고로, 동국제강·세아베스틸·세아제강·KG스틸 전기로/강관/특수강, 고려아연·영풍·LS MnM·풍산 비철제련, 포스코인터내셔널 원료, 현대차·HD현대중공업 수요, 산업부 규제)을 한반도 지도에 핀. 6에이전트 웹검증 리서치 + 6차원 적대적 자가검수(런타임 CLEAN; BLOCK 3정정: HD현대중공업 매출 23→17.6조·최대주주 30%대→69%, 영풍 영업손실 정정; STS 마르텐사이트·아연 유도로 등 야금 보정; poscoint→현대제철·lsmnm→현대차 허위 edge 삭제). 고려아연-영풍 경영권 분쟁·HyREX·미국 50% 관세 등 최신이슈 반영. 신규 IconKey 0. newton→main FF 통합(충돌0) push 00364f2, 미리보기 재배포(backdrop 5종). 5영역은 영역 선택기에서 각자 독립.' },
      { type:'핵심', title:'산업 영역 2개 추가 — 2차전지·디스플레이 (2026-06-02)', desc:'박사 지시로 산업 대분류를 4영역(반도체·전력·2차전지·디스플레이) 체제로 확장. ▸2차전지: 분류 13노드(삼원계/LFP·원통46파이/각형/파우치·양극/음극/전해질/분리막·전고체·재활용) + K-배터리 공급망 21개 기업(셀3사 LG엔솔·삼성SDI·SK온 + 소재·장비·재활용·완성차·규제)을 한반도 지도에 핀. ▸디스플레이: 분류 12노드(RGB OLED/WOLED/QD-OLED·LCD·폴더블·발광재료·편광·TFE·UTG/CPI·MicroLED·투명롤러블) + K-디스플레이 공급망 16개 기업(삼성디스플레이·LGD 패널 + 소재·장비·DDI·세트·규제). 두 영역 모두 6에이전트 웹검증 리서치 + 6차원 적대적 자가검수(Codex 토큰 소진으로 Claude 대체 — 좌표·기업수치·과학·공급망 오류 다수 정정, 런타임 CLEAN). 신규 IconKey 0(기존 3D 아이콘 재사용). newton→main FF 통합(충돌0) push e8c8c35, 미리보기 재배포(백드롭 4종 포함). 4영역은 영역 선택기에서 각자 독립으로 전환 — 합쳐진 게 아님.' },
      { type:'완료', title:'브랜드 「Knowledgeverse」로 개명 + 공정 모드 대상 반도체 안내 (2026-06-01)', desc:'프로젝트 브랜드를 「Knowledgeverse(놀리지버스)」로 확정(영문 표기) — 「아틀라스」(가족 출판물명과 중복)를 빼고, 지식(Knowledge)+유니버스(-verse)로 각 영역=하나의 우주, 전체=Knowledgeverse 위계와 정합시킴. brand.ts 단일 소스로 상단 워드마크·기초이론 브레드크럼·페이지 타이틀·학습 콘텐츠 문구를 일괄 교체(사용자 노출 옛 명칭 잔존 0 검증). 산업>반도체 「공정 과정」 모드에는 이 8대 공정이 특정 제품 하나가 아니라 모든 실리콘 기반 반도체(메모리 DRAM·낸드 / 시스템반도체 CPU·AP·이미지센서)의 공통 제조 과정임을 알리는 안내 배너(ProcessGuide, 단계 선택 전 개요 상태에만 노출·우측 패널과 비충돌) + 8대 공정 목록 부제를 추가. 적대적 사실검증 반영으로 5공정을 「증착·이온주입」, 7공정을 「EDS(웨이퍼 테스트)」 정식 명칭으로 정렬하고 이미지센서 제품별 추가공정 주석을 보강. tsc+vite build PASS. push abc88a2, 미리보기 재배포. 더불어 대시보드 전 프로젝트(1~8) 설명란의 한글 줄바꿈을 어절(word) 단위로 교정(word-break:keep-all + 줄간격·자간 정리)해 「제대로 쓴 한글 글」처럼 보이도록 가독성을 일괄 정비.' },
      { type:'핵심', title:'반도체 영역 — 8대 공정 모드 추가 (2026-06-01)', desc:'「반도체 8대 공정」 인포그래픽을 프로젝트의 3D 스타일로 재구현해 산업>반도체에 세 번째 모드 「공정 과정」을 추가. 8단계(웨이퍼 제조·산화·포토·식각·증착·금속배선·테스트·패키징)를 뱀형 흐름 + 방향 화살표의 3D 웨이퍼 파이프라인으로 그리고, 단계마다 고유 비주얼(웨이퍼·산화막·포토마스크·식각 트렌치·박막 스택·금속 격자·프로브 니들·완성 IC 패키지)을 입혔다. 단계 클릭 시 줌인 + 「왜 중요한가·특징·국내/해외 기업」 패널. 데이터 주도(AtlasArea.process 선택 필드)라 전력·타 영역엔 무영향. tsc+vite build·ESLint 0·Playwright 헤드리스 검증(콘솔 에러 0). push db120a3, 미리보기 재배포.' },
      { type:'핵심', title:'「SF 과학 판별」 신설 — 소설 삼체 과학 4단원 + 전체 QA 통합 (2026-06-01)', desc:'기초이론 과학에 5번째 학교급(레벨) 「SF 과학 판별」 신설. Codex가 류츠신 소설 『삼체』의 과학 설정을 ① 세 태양과 혼돈 궤도(삼체 문제·다중성계·외계행성) ② 양자 통신과 소폰(양자 얽힘·no-communication) ③ 성간 항행과 우주 공학(핵추진·솔라세일·토퍼) ④ 우주 문명과 위험 상상(SETI·행성방어) 4단원으로 작성 — 각 단원을 "소설 상상력 / 현실 과학 / 판정" 3층으로 분해, NASA·Caltech 출처 명시, 저작권 산문 인용 0. Claude 내용 검수: 과학적으로 모범적(특히 양자 얽힘 초광속 통신 불가를 명확히 함). domain "SF 과학", 도해 4종(threebody-*). 동시에 본 통합 사이클에서 ▸Claude 과학 내용 최종 QA 20건(5e37fc1) ▸Codex 구현 최종 QA(스크롤바·부제·track 검증, 34f4571)도 함께 main 통합. newton+codex 머지 충돌 0(ort), build/lint PASS, figureId 133 refs/131 unique/누락0/고아0, SVG 131 깨짐0. main push a06e3dd, 프리뷰·대시보드 갱신. 기초이론 과학 누적 133단원·도해 131종.' },
      { type:'완료', title:'진로선택 Codex 교차검수 3건 반영 + 선택군 네비게이션 main 통합 (2026-06-01)', desc:'격리 worktree 체계 가동 후 첫 통합 사이클. ① Codex가 Claude 진로선택 물리·화학을 교차검수 — 3건 타당, newton 브랜치서 수정(총 반동: 총알+화약 가스 닫힌 계 운동량 보존으로 보정 / 충돌 운동량 보존: 외부 충격량 무시되는 닫힌 계 조건 추가 / 절대온도: "운동이 멈춘다"→0 K=열운동E 최소·양자역학적 잔여 운동 명시). Codex가 origin/newton PASS 확인. ② 박사 디렉팅으로 newton(검수 반영)→codex(7b7584c 심화파트 선택군 네비게이션: types.track 필드 + TheoryView 공통/일반선택/진로선택/융합선택 구분) 순서로 main 통합 — 충돌 0(ort auto-merge). build/lint PASS, figureId 129 누락0. main push 0830cf3. 검수노트 internal/notes 영속화(claude·codex 양측). → 격리 후 첫 양방향 검수+통합 성공.' },
      { type:'핵심', title:'고등 진로 선택 물리·화학 4과목 신설 — 24단원 + 도해 24종 (2026-06-01)', desc:'Claude가 2022 개정 「진로 선택」 과학 4과목 직접 구현 — ① 역학과 에너지(시공간·뉴턴·일에너지·운동량·중력장·열역학) ② 전자기와 양자(전기장·축전기·회로·자기장·전자기유도·광전효과/물질파) ③ 물질과 에너지(오비탈·주기성·결합에너지·분자간힘·상변화·엔탈피) ④ 화학 반응의 세계(반응속도·평형·산염기·전기화학·용액·산업환경). 각 6단원(총 24), strand "진로 선택 · 물리/화학", grade=3. 도해 advphys-*(12)·advchem-*(12) 신규 24종. 심화 프레이밍(복습 아닌 정량화·메커니즘 확장). 안전 준수: 산·염기 맛/촉감/의료 예시 전면 배제(지시약·pH로만 확인), 전자=행성궤도 부정·오비탈/확률로 일관. build/lint PASS, figureId 127/127 매칭. push fe3aed7. Codex 트랙(생물·지구·융합 7과목, 2bba6cf)과 파일·figureId 네임스페이스 완전 분리 — 충돌 0. → 검수 노트 internal/notes/claude-build-2026-06-01-high-career-physics-chemistry.md, Codex 교차검수 대기.' },
      { type:'완료', title:'화학 Codex 교차검수 4건 반영 (2026-06-01)', desc:'Codex가 Claude 고2 화학을 검수 — 4건 타당, 수정 완료. ① 산·염기 맛/촉감 판별 인상(안전 위험)→"실험에서는 절대 맛보거나 만지지 않고 지시약·pH로 확인" 경고 추가. ② 벌 쏘임 중화 예시(의학처치처럼 읽힘·부정확)→호수/토양/폐수 중화 등 안전한 환경 예시로 교체. ③ 전자 "돈다"(행성 모형 고착)→"원자핵 주위에 분포(현대 모형은 확률)"로 완화. ④ 1몰 모래알 "수십 미터" 과장→검증가능 비유로 교체. 검수 internal/notes 영속화. gate PASS. push f57c812. → 고등 5과목 전부 양방향 교차검수 완료(통합·물리·화학·생명·지구).' },
      { type:'완료', title:'Codex 고2 생명과학 Claude 교차검수 PASS (2026-06-01)', desc:'Claude가 Codex 생명과학(3단원 12레슨 + 도해 3종)을 교차검수. 과학 정확성(막전위·활동전위·역치·실무율·도약전도, 인슐린/글루카곤·음성 피드백, 선천/후천 면역·항체·기억세포, 감수분열·교차·유전적 부동·계통수)·교육과정 적합성·도해 일치·strand 컨벤션 전 차원 PASS. 내용 수정 0건 — Codex 작업 정확·양호(특히 "우열로 항상 설명되지 않음"·"표현형은 환경 영향" 신중한 보충). 검수 internal/notes 영속화. push d1df1be. → 이로써 기초이론 과학 전 학교급·고등 5과목(통합·물리·화학·생명·지구) 교차검수 1라운드 완료.' },
      { type:'핵심', title:'기초이론 고등 화학 신설 — 10단원 + 도해 10종 (2026-06-01)', desc:'Claude가 고2 「화학」(2022 개정) 직접 구현 — 화학의 언어(화학식·몰·농도)+물질의 구조와 성질(원자·주기성·결합·분자극성)+화학 반응(동적평형·산염기·산화환원) 10단원. 2에이전트 병렬 집필+검수, 도해 10종(분자·주기율표·pH·화학전지). 마지막 산화환원(화학전지)이 산업영역 전력으로 연결. strand "화학 · 영역"으로 배지 표시. (Codex는 고2 생명과학 병렬 진행 — 곧 Claude 검수 예정.) gate PASS, figureId 82/82. push 56c137a. → 기초이론 과학 누적: 초28+중23+고(통합6+물리10+화학10+생명+지구4).' },
      { type:'완료', title:'통합과학(고1) Codex 교차검수 3건 반영 (2026-06-01)', desc:'Codex가 통합과학 high1을 검수 — 3건 타당, 수정 완료. ① 통합 단원이 배지에서 단일 분야(물리/화학/지구과학)로 오인되던 문제 → unitLabel 일반화 + 6단원 strand "통합과학"으로 표시(도메인 색만 유지). 동시에 물리학 strand도 "물리 · 전기와 자기" 형태로 통일. ② 별의 원소 생성 "태양보다 무거운 별→철"을 "훨씬 무거운(질량 큰) 별"로 한정. ③ 산·염기 아레니우스 정의에 "이 단원 물속 반응 기준" 범위 표기 추가(화학 선택과목과 충돌 방지). 검수 internal/notes 영속화. gate PASS. push 55aae6f. → 기초이론 과학 전 학교급(초·중·고)에서 양방향 교차검수 1라운드 완료.' },
      { type:'완료', title:'물리학 Codex 교차검수 4건 반영 (2026-06-01)', desc:'Codex가 Claude 고2 물리학을 교차검수 — 4건 전부 타당, 수정 완료. ① 속도-시간 그래프 넓이=변위로 정정(이동거리 아님, 본문·용어·도해 일괄). ② 포물선 수직 속도 "점점 빨라진다"→상승 시 감소·꼭대기 0·하강 시 증가로 정정. ③ 운동량 보존 "힘 상쇄" 모순→"계 전체 운동량 변화 0"으로 정정(작용·반작용과 정합). ④ 전기·빛 단원이 전부 "운동과 에너지" 배지로 표시되던 문제→Unit.strand 필드 + unitLabel 추가로 "물리·전기와 자기"·"물리·빛과 물질" 구분 표시. +highPhysics id 추가, 물리학 단독 분리 커밋. 검수 internal/notes 영속화. typecheck/build/eslint PASS. push 4f2d55c.' },
      { type:'완료', title:'Codex 고2 지구과학 Claude 교차검수 PASS (2026-06-01)', desc:'초등편을 Codex가 검수했듯, 이번엔 Claude가 Codex 지구과학(4단원 12레슨 + 도해 4종)을 교차검수. 과학 정확성(열염순환·표준화석 삼엽충/암모나이트·H-R도 온도축·절대등급 10파섹·허블법칙·우주배경복사)·교육과정 적합성·도해-본문 일치·스키마 전 차원 PASS. 내용 수정 0건 — Codex 작업이 정확·양호(특히 화강암=심성암 구분을 올바르게 사용). 검수 내역 internal/notes/claude-review-2026-06-01-high2-earth-science.md 영속화. 선택적 하모나이즈(도해 in-SVG 제목 중복 제거)는 박사 결정 대기. push 3ce8c0d.' },
      { type:'핵심', title:'기초이론 고등학교 과학 신설 — 물리학 10단원 + 통합과학·지구과학 (2026-06-01)', desc:'고등 레벨 활성화(준비중→완료). 고등은 학년이 아니라 과목 단위라, Grade에 label을 추가해 칩을 "통합과학·물리학·지구과학" 과목명으로 표시(TheoryView gradeLabel). [Claude] 고2 「물리학」 10단원 직접 구현 — 2022 개정 물리학(힘과 에너지/전기와 자기/빛과 물질), 2에이전트 병렬 집필+검수, 도해 10종(그래프·벡터·관계식). 마지막 반도체 단원이 산업영역으로 연결. [Codex] 고1 통합과학·고2 지구과학 데이터+도해(병렬 트랙, 내용 cross-review 예정). 게이트 PASS, figureId 69/69. push f394932. 기초이론 과학 누적 = 초28+중23+고(통합6+물리10+지구4)=71단원·도해 69종.' },
      { type:'완료', title:'초등 과학 Codex 교차검수 5건 반영 (2026-06-01)', desc:'Codex(KA-ELEM-REVIEW-1)가 초등 과학편을 검수 — Claude가 5건 전부 타당 판단·수정. ① BLOCK 모바일 깨짐: useIsMobile 훅 + TheoryView 데스크탑/모바일 2-레이아웃(모바일=상단 컴팩트 네비+학년 가로스크롤+단원 select+본문 100%)+SectionNav compact. ② 볼록렌즈 근시 안경 오류→오목 렌즈로 정정. ③ 화강암을 화산암 문맥에서 분리(심성암). ④ 남중고도↔낮길이 인과 표현 완화·달 물공기 완화. ⑤ 이미지-단원 매칭: 전용 도해 4종 신규(물질의성질·혼합물분리·산과염기·물체의운동)+오타 수정. 검수내역 internal/notes 영속화. typecheck/build/eslint PASS, figureId 49/49. push 875aa9b.' },
      { type:'핵심', title:'기초이론 중학교 과학 신설 — 23단원 + 도해 23종 (2026-06-01)', desc:'기초이론 과학에 중학교 과정 추가(중등 탭 준비중→완료). 2022 개정 교육과정 기준 중1 8 + 중2 7 + 중3 8 = 23단원, 본문·핵심용어·흥미사실 집필(3에이전트 병렬+검수). 통합 단원(지속가능·재해·진로)을 위해 5번째 영역 "과학과 사회" 도메인 신설. 중학교 SVG 도해 23종은 입자 모형·그래프·법칙 관계를 강조해 신규 제작(전부 로컬). 출발점은 Codex가 만든 준비노트(KA-MIDSCI-PREP-1, ac95267) 명세 — Claude가 검토 후 실제 콘텐츠로 구현·통합. typecheck+build+eslint(0) PASS, figureId 45/45 매칭. push e299b00. (지금 기초이론 과학: 초등 28단원 + 중등 23단원 = 51단원, 도해 45종)' },
      { type:'핵심', title:'대분류 2층 구조 + 기초이론(초등 과학) 신설 (2026-06-01)', desc:'기존 평면 영역 위에 「대분류」 2층을 얹음 — 최상단 SectionNav로 ① 산업(반도체·전력 3D) ⇄ ② 기초이론 전환. 기초이론은 3D가 아닌 읽기형 학습자료 뷰(TheoryView): 과학 → 학교급(초/중/고) → 학년 → 단원 → 레슨(본문+핵심용어+흥미사실). 초등 과학 3~6학년 전 단원 28개를 교육과정(2015/2022 개정) 기준으로 집필(5에이전트 병렬 + 사실검증)하고, 단원별 SVG 도해 22종을 직접 제작(전부 로컬·외부호출 0). 중/고등은 "준비 중" 플레이스홀더(초등 우선). 산업 렌더링은 IndustryView로 분리. typecheck+build PASS. push 7ee3fbf.' },
      { type:'핵심', title:'영역 2 — 전력 (전력 유니버스, 2026-05-31)', desc:'대한민국 전력 부문을 반도체 유니버스와 동일 스타일로 구현. 발전원·계통 14분류(원자력 1위 ≈32%·석탄 3위·LNG·태양광·육상/해상풍력·수력·양수·ESS·바이오·연료전지·송전·배전·전력시장) 3D 아이콘 그리드 + 전력 공급망(발전5사·한수원·KEPCO·KPX·KOGAS·두산에너빌리티·효성/HD현대 변압기·한화큐셀·씨에스윈드·산업부 등 23 기업/기관). 회사 클릭 시 본사 실좌표로 한반도 딥줌·핀 + 연료/발전/송배전/기자재/규제 관계 호. 데이터는 워크플로 5에이전트 수집·적대적 사실검증(2024 발전믹스 원자력 1위·석탄 3위·설비·본사좌표 교정). 앱을 데이터 주도 멀티영역 구조로 일반화 + 좌상단 영역 선택기 추가. semiconductor-universe push(08db798).' },
      { type:'핵심', title:'영역 1 — 반도체 (반도체 유니버스)', desc:'반도체 산업 3D 시각화 웹앱 — 두 모드: ① 칩 분류(깔끔한 카툰 배경 위 실사풍 3D 칩 모델 그리드, 휠 줌) ② 공급망(회사 아이콘 → 클릭하면 8K 지구 위 본사 위치로 핀·확대되고 연계사·화살표 연동). 노드 크기 ∝ √시가총액, 전체 한글화. GitHub gmpark-creator/semiconductor-universe (main).' },
      { type:'완료', title:'반도체 영역 — 지구 배경 + 기업 앰블럼 + 한글화 라운드 완료', desc:'우주 배경 → NASA 지구(낮/구름/노멀/야간조명) + 프레넬 대기광. 동그라미 노드 → 실제 기업 앰블럼(공식 로고 8개사 + 워드마크 8개사). 데이터·UI 전체 한국어. tsc + vite build 통과, dev 정상.' },
      { type:'완료', title:'반도체 영역 — 검수 체크리스트 수정 완료 + ESLint 0', desc:'HANDOFF 체크리스트(#1~#8)를 9개 에이전트 적대적 검증 후 마감 — 자동회전 버그·Designer 클러스터 지구앞 겹침·Bloom 과다·aria-label 한글화·Google Fonts 제거(@fontsource self-host)·README 현행화 모두 수정. ESLint 14건→0(컴포넌트 모듈 호이스팅·레이아웃 모듈 분리·텍스처 colorSpace onLoad). 워드마크 8개사 진짜 로고는 P3로 보류. tsc+vite build 통과, push 완료(b8d6be7).' },
      { type:'완료', title:'반도체 영역 — 시각화 전면 재설계 (2026-05-30)', desc:'디렉터 지시 반영 — 반짝임/깨짐 제거(Bloom·가산 글로우·halo 펄스 제거), 자동회전·부유 제거, 클릭 후 휠 줌 고정 해제. 칩 분류는 자체 생성 카툰 회로 배경 위 가지런한 그리드로, 공급망은 회사 클릭 시 지구 위 본사 위치(28사 위경도)로 핀·확대 + 연계사·화살표(지구 위 호) 연동으로 재구성. build·eslint 통과, push e38ce50.' },
      { type:'완료', title:'반도체 영역 — 수정 라운드 (UI/아이콘/지도 고도화, 2026-05-30)', desc:'디렉터 피드백 5건 반영 — ① 칩 분류 휠 줌 활성 + 배경을 깔끔한 그라데이션 카툰으로 교체, ② 칩 아이콘을 실사풍 3D 모델(IC 패키지·DIMM·전력 모듈·렌즈·실리콘 웨이퍼 등)로 고도화 + IBL 조명, ③ 공급망 클러스터 겹침 해소(같은 도시 회사 링 정렬·핀 축소), ④ 지구 2K→8K(solarsystemscope CC-BY)로 확대 디테일 향상, ⑤ 전체 조명·재질 폴리시. Playwright 헤드리스 검증 통과(에러 0). push 7519aa0.' },
      { type:'완료', title:'반도체 영역 — 좌측 목록 패널 + 기업 세계시장 점유율 (2026-05-30)', desc:'칩분류·공급망 둘 다 좌측 중단에 클릭 가능한 목록 추가 — 항목 클릭 시 해당 아이콘으로 이동·선택·우측 상세 열림(아이콘 클릭과 동일), 선택 항목 하이라이트. 기업 28사의 분야별 세계시장 점유율(COMPANY_SHARES)을 데이터화해 목록 부제 + 우측 상세 「세계시장 점유」 섹션에 표시(예: NVIDIA AI가속기 ≈90%, TSMC 파운드리 ≈70%, ASML EUV 100%). Playwright 검증·재배포. push 5df1623.' },
      { type:'완료', title:'반도체 영역 — 공급망 도시 줌 + 화면이동(pan) (2026-05-30)', desc:'공급망에서 회사 클릭 시 본사 도시 상공까지 더 깊게 확대 + 선택 회사를 정확한 본사 좌표에 작은 지도 핀으로 표시(라벨 화면 고정 크기). 마우스 드래그 화면 이동(pan) 추가, 근접 줌 허용. 버튼 매핑은 기본과 반대 — 좌클릭=화면이동 / 우클릭=각도조절(휠=줌). push 9b20978 · c39afc5.' },
      { type:'완료', title:'반도체 영역 — 공급망 지도 벡터화(무한 확대) (2026-05-31)', desc:'래스터 8K 위성 텍스처는 확대하면 깨져서, 공급망 지도를 벡터로 전면 교체 — Natural Earth 국가 폴리곤을 earcut 삼각분할(구면 적응 분할)해 단색 카툰색으로 채우고 국경·행정경계·위경도 격자를 라인으로. 벡터라 아무리 확대해도 선명. 회사 클릭 시 정확한 본사 좌표로 도시/마을 레벨까지 딥 줌(minDistance 0.02), 핀은 화면상 일정 크기 지도 마커. 8K 텍스처 제거로 번들↓. Playwright 검증·재배포. push 566c4ff.' },
      { type:'완료', title:'반도체 영역 — 지도 국가/주/도시 라벨 + 화살표 정리 (2026-05-31)', desc:'벡터 지도에 지명 표기 추가(troika 3D 텍스트) — 멀리선 국가명, 가까이 가면 주/도(예: California) + 주요 도시(점+이름, 예: San Francisco·Los Angeles). 카메라 거리 LOD + 전면 컬링 + 빌보드, 영문 표기. 공급망 화살표는 흐르는 입자 제거(정신사나움 해소) → 정적 아치+화살촉으로 깔끔하게. Playwright 검증·재배포. push 8090bf8.' },
      { type:'완료', title:'반도체 영역 — 라벨 폰트·크기 + 화살표 다듬기 (2026-05-31)', desc:'지도 국가 라벨을 Inter 폰트(로컬)로 교체 + 크기 축소(너무 컸음)·자간 보정. 공급망 화살표를 솟던 포물선 → 지표 밀착 대권(great-circle) 곡선 + 도착지 화살촉으로 재설계해 방향이 또렷·세련(항로 느낌). 회사 선택 시 지역 레벨로 프레이밍해 화살표가 보이게(더 깊은 줌은 휠). Playwright 검증·재배포. push 43a0c1e.' },
      { type:'완료', title:'반도체 영역 — 화살표 연계 기업명 라벨 (2026-05-31)', desc:'공급망 화살표 각각에 연계 기업명 라벨(관계 색상 매칭)을 표시 → 연계 회사 핀이 화면 밖이어도 그 화살표가 어느 기업과의 관계인지 즉시 식별. 화살표 끝을 핀과 정확히 일치. push 5171afd. (별개로 이 프로젝트 .claude/settings.local.json에 defaultMode:bypassPermissions를 넣어 배쉬 권한 프롬프트를 영구 차단 — 전역 bypass가 프로젝트 local에 덮이던 문제 해결.)' },
      { type:'이슈', title:'앞으로 — 다른 지식 영역 확장 예정', desc:'이 프로젝트는 상위 틀. 반도체 외 다양한 지식 분야를 같은 틀 안에서 새 영역으로 분류해 추가해 나갈 예정 (영역 2, 3, … 누적).' }
    ],
    milestones: [
      { isCore:true, date:'2026-07-05', title:'Paralex 어휘 gp(문법 포인트) 시스템 — 150카드 전면 고도화', desc:'디렉터 지시 — 어휘 예문을 복문·토익 문맥으로 전면 재작성하고 카드마다 형식·용법·문법·출제 4요소 해설(gp)을 부착해, 어휘 카드가 Part 5·6 어법 학습을 겸하게 전환. 워크플로 46에이전트 생성·2렌즈 적대검증·수정 수렴(미해결 0), validator gp 게이트 추가(issueCount 0), 예문 폰트 확대(14px/13px)·그리드 확대. AUTHORING.md standardBatch 스키마에 gp 필수 반영.' },
      { isCore:true, date:'2026-06-01', title:'브랜드 「Knowledgeverse」로 개명 + 공정 모드 대상 반도체 안내', desc:'프로젝트명을 「Knowledgeverse(놀리지버스)」로 확정(영문 표기) — 「아틀라스」(가족 출판물명과 중복)를 빼고 지식+유니버스(-verse)로 각 영역=하나의 우주, 전체=Knowledgeverse 위계와 정합. brand.ts 단일 소스로 중앙화(워드마크·브레드크럼·타이틀·학습문구 일괄 교체, 옛 명칭 잔존 0). 산업>반도체 「공정 과정」에 8대 공정이 모든 실리콘 기반 반도체의 공통 제조 과정임을 알리는 안내 배너+목록 부제 추가, 5공정 「증착·이온주입」·7공정 「EDS」 정식 명칭 정렬. tsc+vite build PASS. push abc88a2, 미리보기 재배포.' },
      { isCore:true, date:'2026-06-01', title:'영역 1 — 반도체 8대 공정 모드 추가', desc:'「반도체 8대 공정」 인포그래픽을 3D로 재구현 — 산업>반도체에 세 번째 모드 「공정 과정」. 8단계(웨이퍼~패키징)를 뱀형 흐름+방향 화살표의 웨이퍼 파이프라인으로, 단계별 고유 3D 비주얼(웨이퍼·산화막·포토마스크·식각·박막 스택·금속배선·프로브·IC 패키지) + 단계 클릭 시 「왜 중요한가·특징·국내/해외 기업」 패널. tsc+vite·ESLint 0·Playwright 검증(콘솔 에러 0). push db120a3, 미리보기 재배포.' },
      { isCore:true, date:'2026-06-01', title:'「SF 과학 판별」 신설(소설 삼체 4단원) + 과학 파트 전체 QA 통합', desc:'기초이론 과학 5번째 레벨 「SF 과학 판별」 추가 — 소설 삼체의 과학을 상상력/현실/판정 3층으로 분해한 4단원(천체역학·양자정보·우주공학·문명윤리, 출처 명시). 같은 통합에서 Claude 과학 내용 최종 QA 20건 + Codex 구현 최종 QA를 main 통합(충돌 0). 기초이론 과학 누적 133단원·도해 131종. gate PASS, main push a06e3dd, 라이브 프리뷰·대시보드 동시 갱신.' },
      { isCore:true, date:'2026-06-01', title:'기초이론 고등 진로 선택 과학 신설 (물리·화학 4과목 + 도해 24종)', desc:'2022 개정 「진로 선택」 과학 진입. Claude=역학과 에너지·전자기와 양자·물질과 에너지·화학 반응의 세계 4과목 24단원+도해 24종(strand "진로 선택 · 물리/화학"), Codex=생물·지구·우주·융합 7과목(병렬 트랙, 네임스페이스 분리·충돌 0). 안전 준수(산·염기 맛/촉감 배제, 전자=오비탈/확률). 기초이론 과학 누적 129단원(초28+중23+고78), 도해 127종. gate PASS, push fe3aed7, 라이브 프리뷰 동시 갱신.' },
      { isCore:true, date:'2026-06-01', title:'기초이론 고등학교 과학 신설 (물리학 + 통합과학 + 지구과학)', desc:'고등 레벨 활성 — 과목 단위(label) 칩 구조 도입. Claude=고2 물리학 10단원+도해 10종(2022 개정), Codex=고1 통합과학·고2 지구과학(병렬 트랙). 기초이론 과학 누적 71단원(초28+중23+고20). gate PASS, 라이브 프리뷰 동시 갱신.' },
      { isCore:true, date:'2026-06-01', title:'기초이론 중학교 과학 신설 (23단원 + 도해 23종)', desc:'Codex 준비노트(23단원 명세)를 Claude가 검토·구현해 중등 과학 완성 — 중1·2·3 총 23단원 본문/핵심용어 + "과학과 사회" 도메인 추가 + 중학교 SVG 23종. 중등 탭 활성화. 기초이론 과학 누적 51단원(초28+중23). semiconductor-universe push e299b00, gate(typecheck/build/eslint) PASS, 대시보드 라이브 프리뷰 동시 갱신.' },
      { isCore:true, date:'2026-06-01', title:'대분류 2층 구조 + 기초이론(초등 과학) 신설', desc:'Knowledgeverse를 「산업 / 기초이론」 2개 대분류로 재편. 기초이론에 학교 과학을 신설하고 초등 3~6학년 전 단원 28개를 본문·핵심용어·흥미사실로 집필 + 단원별 SVG 도해 22종 제작(전부 로컬). 산업/기초이론 최상단 전환, 중·고등은 준비 중. semiconductor-universe push 7ee3fbf, typecheck+build PASS.' },
      { isCore:true, date:'2026-05-29', title:'프로젝트 #8 신설 — 정보·지식 모음 (상위 틀)', desc:'다양한 지식을 한 틀 아래 영역별로 모으는 상위 프로젝트로 신설. 첫 영역 = 반도체. 박사 발화 "정보·지식 모음 같은 이름으로 #8에 추가, 반도체는 그 안의 한 영역으로 분류".' },
      { isCore:true, date:'2026-05-29', title:'영역 1 — 반도체 유니버스 등록', desc:'지구 배경 + 기업 앰블럼 + 한글화 완료한 3D 반도체 시각화 앱을 첫 영역으로 분류·등록. GitHub gmpark-creator/semiconductor-universe push 완료, HANDOFF.md 수정 체크리스트 동봉.' },
      { isCore:true, date:'2026-05-30', title:'영역 1 — 검수 체크리스트 수정·ESLint 0·재배포', desc:'집 데스크탑에서 HANDOFF 체크리스트 #1~#7 수정 마감(#8 로고 P3 보류), ESLint 14→0, tsc+vite build 통과. semiconductor-universe push(b8d6be7) + 대시보드 VIEW LIVE 미리보기를 새 빌드로 갱신(폰트 self-host 반영, 런타임 외부호출 0).' },
      { isCore:true, date:'2026-05-30', title:'영역 1 — 시각화 전면 재설계', desc:'디렉터 지시로 전면 재설계 — 반짝임/깨짐·자동회전·휠 고정 제거. 칩 분류는 자체 생성 카툰 회로 배경(chip-bg.svg) 위 패밀리별 그리드 정렬, 공급망은 회사 클릭 시 지구 위 본사 위치(COMPANY_HQ 28사 위경도)로 핀·확대 + 연계사·화살표(지구 위 호) 연동. Earth 정적화로 핀 정합. push e38ce50 + 미리보기 재배포.' },
      { isCore:true, date:'2026-05-30', title:'영역 1 — 수정 라운드 (UI/아이콘/지도)', desc:'디렉터 피드백 5건 — 칩분류 휠줌+깔끔 배경, 실사풍 3D 칩 아이콘(PBR+IBL), 공급망 클러스터 링 정렬·핀 축소, 지구 8K day/night(solarsystemscope CC-BY) 확대 디테일, 전체 조명·재질 폴리시. Playwright 헤드리스 검증(에러 0)·재배포. push 7519aa0.' },
      { isCore:true, date:'2026-05-30', title:'영역 1 — 좌측 목록 패널 + 세계시장 점유율', desc:'좌측 중단 클릭 목록(분류/기업, 클릭 시 아이콘 이동·선택) + 기업 28사 분야별 세계시장 점유율(COMPANY_SHARES)을 목록·우측 상세에 추가. push 5df1623.' },
      { isCore:true, date:'2026-05-30', title:'영역 1 — 공급망 도시 줌 + 화면이동(pan)', desc:'회사 선택 시 본사 도시까지 깊게 확대 + 정확한 본사 좌표에 작은 지도 핀. 드래그 화면 이동 추가 — 좌클릭=이동 / 우클릭=각도조절(휠=줌). push 9b20978 · c39afc5.' },
      { isCore:true, date:'2026-05-31', title:'영역 1 — 공급망 지도 벡터화(무한 확대)', desc:'래스터→벡터(단색 카툰 폴리곤) 지도로 전면 교체 — 무한 확대해도 선명. 회사 클릭 시 정확한 본사 주소까지 도시/마을 레벨 딥 줌, 핀은 화면상 일정 크기 마커. push 566c4ff.' },
      { isCore:true, date:'2026-05-31', title:'영역 1 — 지도 지명 라벨 + 화살표 정리', desc:'지도에 국가/주/도시 라벨(LOD: 멀리=국가, 가까이=주·도시) 추가, 공급망 화살표 입자 제거→정적 깔끔. push 8090bf8.' },
      { isCore:true, date:'2026-05-31', title:'영역 1 — 라벨 폰트/크기 + 화살표 great-circle', desc:'국가 라벨 Inter 폰트·축소, 화살표를 지표 밀착 대권 곡선+화살촉으로 재설계(방향 또렷). push 43a0c1e.' },
      { isCore:true, date:'2026-05-31', title:'영역 1 — 화살표 연계 기업명 라벨', desc:'공급망 화살표마다 연계 기업명 라벨(색 매칭) 표시 → 어느 기업과의 관계인지 식별. push 5171afd.' },
      { isCore:true, date:'2026-05-31', title:'영역 2 — 전력 유니버스 신설 + 멀티영역 구조·영역 선택기', desc:'반도체 전용 앱을 데이터 주도 멀티영역 Knowledgeverse로 일반화(AtlasArea + AreaSelector 드롭다운). 두 번째 영역 「전력 유니버스」(대한민국 전력) 추가 — 발전원 14분류 + 전력 3D 아이콘 9종(원자로·냉각탑·태양광·풍력·댐·수소탱크·배터리·송전탑·계통허브) + 전력 기업/기관 23 + 공급망 33관계, 본사 한반도 핀. 데이터는 워크플로 5에이전트 수집·적대적 사실검증. tsc+vite·ESLint 0·Playwright 2영역×2모드 검증(콘솔 에러 0). semiconductor-universe push 08db798, 미리보기 재배포.' }
    ]
  },
  {
    id: 'tradelogix',
    no: 8,
    name: 'TradeLogix Nexus',
    subtitle: '무역과 물류 — Part 1. 통관 마스터(Customs Clearance Core) · 부산항 북항/신항 통관 + Incoterms 2020 + 수입신고필증 / 선사 업무(판다 익스프레스 라인 + MAGE 프로젝트 supply DB + 선박 증서 31종 도해) / 보세사 기출문제 뷰어(1~5과목 2025~2019년 전연도 875문항 + 2023년 1과목 B형 25문항 = 900문항, A·B형 토글 — 공식정답표 전수검증 + 중요 개념·7개년 빈출 1~5과목 완성 + 정답 해설·빠른회독 1~5과목 완성 + 희소 유형·낯선·저빈출 1~5과목 40선 완성 + 숫자 정리 1~5과목) / 위험물산업기사 기출 뷰어(구 #12 편입, 3과목 180문항)',
    icon: 'trade-globe',
    platform: '웹 애플리케이션 (단일 HTML · Tailwind Play CDN · Vanilla JS)',
    status: 'in-progress',
    start: '2026-06-04',
    latest: '2026-07-05',
    progress: 1,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/tradelogix-hub/',
    preview: { type:'embed', height:660, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/tradelogix-hub/', label:'VIEW → 카테고리 선택: 「통관절차」(부산항 통관 + Incoterms 2020 + 수입신고필증)와 「선사업무」(판다 익스프레스 라인 + MAGE 프로젝트 supply DB + 선박증서 31종)를 한 화면에서 선택·전환 — 보세사 뷰어는 1~5과목 2019~2025 전연도 875문항 + 2023년 1과목 B형(A·B형 토글) + 중요 개념·7개년 빈출(1~5과목 완성) + 정답 해설·빠른회독(1~5과목, 875문항 전수검증 PASS) + 희소 유형·낯선·저빈출(1~5과목, 40→33선 재컷) + 중빈도 유형·남은문항(1~5과목 41클러스터/100문항, ?mid=1)' }
    ]},
    summary: '지식 대시보드 시리즈 9번 — 무역·물류 「통관」을 인터랙티브하게 학습하는 단일 페이지 대시보드.\n'
           + '부산항 북항/신항을 기준으로 수입·수출·반송 통관 프로세스, Incoterms 2020 비용/위험 분기점, 한국 수입신고필증 10대 항목을 한 화면에서 탐색한다.\n'
           + '변증법 협업(Claude 제안 ↔ Codex 반박·검수) R1~R3 수렴 후 Codex 사후검수 PASS — Part 1 통관 마스터 구현 완료(라이브 프리뷰).\n'
           + '또한 #9의 또 다른 축인 「선사 업무」 자료로, 국제항해 컨테이너선의 선박 증서 31종을 8개 기능분류로 정리한 도해(종류·용도·근거협약)를 별도 단일 HTML로 추가했다 — 식별·상업·개인정보를 제거한 공개 마스킹본.',
    method: '단일 HTML5 + Tailwind(Play CDN) + Vanilla JS + FontAwesome로 구현. 중앙 상태머신(통관유형·항만·Incoterm·활성필드)을 '
          + '단방향 setState→render 루프로 돌리고, 인라인 SVG로 보세창고 플로우차트와 비용/위험 분기점 게이지를 그린다. 모든 텍스트 한국어, 실무급 통관·관세 콘텐츠.',
    stack: ['HTML5', 'Tailwind CSS', 'Vanilla JS', 'FontAwesome', 'SVG'],
    stackDetail: [
      { area: '상태머신·렌더 엔진', tech: 'Vanilla JS', how: '통관유형(수입·수출·반송)·항만(북항·신항)·선택 Incoterm·활성 신고필증 필드를 단일 상태 객체로 두고, setState→render 단방향 루프로 패널별 부분 렌더한다. 프레임워크 0, zero-latency 트랜지션.' },
      { area: '보세창고 프로세스 플로우차트', tech: 'SVG, Vanilla JS', how: '부산항 북항(세방·동방 우암물류·BPA 지정보세창고)·신항(HJNC 배후물류단지·세방부산신항물류센터·DWL글로벌·BIDC) 보세창고 노드를 인라인 SVG로 그리고, 노드 클릭 시 관세법 이론 vs 부산항 실무·리스크 스플릿 뷰포트를 렌더한다.' },
      { area: 'Incoterms 2020 매트릭스·분기점 게이지', tech: 'SVG, Vanilla JS', how: '11규칙(Multimodal 7 + Maritime 4)을 그리드로 배치하고, 클릭 시 매도인→매수인 축에 비용 분기점·위험 분기점을 마커로 표시하는 게이지를 그린다(C-텀 비용≠위험 분리 강조).' },
      { area: '수입신고필증 인스펙터', tech: 'Tailwind, Vanilla JS', how: '한국 수입신고필증 레이아웃을 Tailwind grid로 재현하고 10개 핵심 항목(신고번호·납세의무자·HS세번·과세가격·세액 등)을 핫스팟으로, 클릭 시 의미+실무 리스크 모달을 띄운다.' },
      { area: '디자인 시스템', tech: 'Tailwind CSS, FontAwesome', how: '다크 엔터프라이즈 SaaS(베이스 #0F172A, slate 컨테이너) + 재무/리스크 경계 그라데이션(비용 emerald·위험 rose·세액 violet). FontAwesome 아이콘.' },
    ],
    issues: [
      { type:'완료', title:'위험물산업기사 기출 뷰어 편입 — 구 #12 통관파트 소속화 (2026-07-05)', desc:'디렉터 지시 — 소형 기출 뷰어가 대형 프로젝트 그리드 사이에 껴 있는 어색함 해소. 위험물산업기사 기출 뷰어(3과목 180문항, previews/hazmat-exam/)를 보세사 기출문제와 동급으로 tradelogix-nexus 사이드바 「위험물산업기사」 섹션에 편입(?view=hazmat 딥링크, iframe 임베드 + 새 탭 링크, 첫 진입 시 lazy 로드). 대시보드 #12 독립 슬롯은 hideFromGrid+mergedInto:tradelogix로 폐지(FitRx→Knowledgeverse 편입과 동일 패턴), 뷰어 데이터·검수 이력은 그대로 유지.' },
      { type:'완료', title:'보세사 「중빈도 유형」 신규 카테고리 + 희소 유형 재컷 (2026-06-24)', desc:'박사 지시 — 희소유형 8개 일괄고정을 해제하고 버려도 되는 1회성은 폐기, 남은 문항으로 「중빈도 유형」 신규 카테고리 제작(Codex 검수 병행). 중요개념 sourceRef를 전수 파싱해 5과목 875문항을 커버(615)/남음(260)으로 분리한 뒤, 남은 260문항을 멀티에이전트 워크플로(원문 토픽 재검산→토픽 클러스터링→자체감사)로 4-tier 재분류: 중요개념(꼭)·중빈도(가능하면)·희소(여유되면)·버림(포기). 결과 — 중빈도 41클러스터/100문항(sky 카테고리, bosesa-midfreq.js 신규), 희소 40→33개 재컷(이미 중요개념에 잡힌 19개+1회성 비전이 제외), 버림 15문항(학습 비노출·단 정답해설 전수뷰엔 존재, discard 매니페스트+dropReason 기록), alreadyCovered 112문항(sourceRef 누락분 토픽 복원). 데스크톱+모바일 양쪽 렌더러·사이드바·칩 배선(?mid=1 딥링크), 대표문항+출제이력 멤버칩+묶음근거/공부포인트/시험장팁 표시. Codex R1(설계)·R2(산출물) 2라운드 적대검수 반영: 4과목 과소커버 복원, 2019년 4·5과목 과목배치 스왑 처리, 선박용품 조건부하역 1개월(오답 "1년" 교정)·2021#18 승선신고 오분류 분리·버림 2건(체크리스트 기간·관리책임자 자격) 희소 환원 등 6건 정정. 완전성(남은 260 모두 정확히 1회 귀속·누락중복 0) + 헤드리스 렌더 PASS.' },
      { type:'완료', title:'보세사 placeholder 해설 25개 파일(625문항) 실해설 전면 재작성 (2026-06-14)', desc:'박사 지시 — "해설에 doc 파일과 교차검증해서 수정해놓았다 식 가짜 문구만 있어 공부가 불가능한 문항"을 실제 법령 해설로 교체. 전수 스캔 결과 25개 파일이 placeholder(①"DOCX 정답표 기준 정답…"=1과목 2019·2020, ②"공식 정답표에서 정답이 X로 제시…후속 검수 대상"=2·4·5과목 전연도+3과목 2019·2020)였음. 멀티에이전트 워크플로(파일별 생성→적대적 법령검증 2단계, 50에이전트)로 625문항 answerBasis·choiceAnalysis를 관세법/시행령·시행규칙/보세화물관리고시/AEO고시/자유무역지역법 등 근거 해설로 재작성. 정답(answer)은 공식 정답표 기준 전건 불변 보존(검증 통과), 선지별 정답/오답 사유 명시. 검증단계서 WebSearch로 조문·기간·금액 확정 + 1차 환각 교정(예: 4-2024 적하목록 제출시기 라/마 정정). 전수검증: 625문항·3,125 선지해설 실질·정합, 잔존 placeholder 0(2-2020 Q21은 전항정답 정당 해설), 문법 OK, Edge 헤드리스 렌더 확인. 보존(이미 실해설): 1과목 2021~2025·B형, 3과목 2021~2025. ※해설은 AI가 법령근거로 작성+적대검증한 학습용(공식 해설과 대조 권장).' },
      { type:'완료', title:'보세사 1과목 2023년 B형 추가 — A·B형 토글 + Codex 교차검증 (2026-06-14)', desc:'박사 지시 — 「2023년 보세사 기출문제(강의용)」 PDF(1과목 수출입통관절차 B형 1~25번) + 공식 정답표(B형)를 대시보드에 B형으로 추가. 분석 결과 B형은 A형과 동일한 시험(문항·선지·정답 동일)으로 출제 순서만 13칸 회전된 형태임을 확인 — 검증된 A형(bosesa-data-1-2023.js)을 B형 출제순서로 재배열하고 2023년 B형 공식 정답표로 25문항 정답을 전수 대조해 일치 확인(Q16 복수정답 ④⑤ 포함). PDF 문제·정답 이미지를 Claude 비전 정독 + Codex(codex exec, 이미지 첨부)로 교차검증해 원문 일치 확인. bosesa-data-1-2023b.js(BOSESA_DATA_1_2023B, answerForm "B형") 신규. 본 뷰어·모바일 뷰어 모두 2023 1과목에서 「A형/B형」 토글 제공(?form=B 딥링크), Edge 헤드리스로 A·B 전환·내용·정답 렌더 검증. 이로써 2023 1과목은 A형(기존)·B형(신규) 2개 유형 보유.' },
      { type:'완료', title:'#9 워크스페이스·레포 신설 (변증법 협업 베이스 적용)', desc:'기존 프로젝트와 분리된 독립 레포 gmpark-creator/tradelogix-nexus(private) 생성 — master(박사 베이스라인)/newton(Claude)/codex(Codex) 3 worktree 물리 격리. AGENTS.md·CODEX_SYNC.md 변증법 규약 + Part 1 R1 Thesis 영속화.' },
      { type:'완료', title:'Part 1 통관 마스터 구현 완료 — 변증법 R1~R3 + Codex 검수 PASS', desc:'Claude 제안 ↔ Codex 반박 3라운드(R1·R2 BLOCK → R3 PASS·IMPLEMENTATION GO) 후 Claude 단독 구현(index.html 52KB): 상태머신 v2, 통관 3유형 동등 플로우(수입9/수출6/반송5), Incoterms 11 8필드 구조체+비용/위험 게이지, 수입신고필증 10필드 인스펙터+세액 read-only 카드(부가세 과표=과세가격+관세+내국세), desktop/mobile 이중렌더+lazy+접근성+fallback. Codex 사후검수 PASS(데이터계약 55 + Playwright headless + 390px overflow0 + 모달 생성/제거 + CDN fallback smoke). 라이브 프리뷰 배포.' },
      { type:'완료', title:'선사 업무 — 선박 증서 31종 도해 추가 (2026-06-05)', desc:'#9의 두 축(통관 / 선사 업무) 중 「선사 업무」 자료. 국제항해 컨테이너선 증서철 31종 PDF를 Claude 워크플로(32 에이전트 병렬)로 명칭·근거협약·용도·유효기간을 추출·교차감사해 8개 기능분류(등록·국적 / 선급·구조·안전·통신 / 해양환경 / 안전관리·보안 / 선원·노동 / 보험·재정보증 / 위험물 / 검역) 인터랙티브 도해(자급식 단일 HTML)로 작성. 각 증서의 정의·「선사 업무 용도」·미보유 시 결과·근거협약을 카드+분류 필터+검색으로 제공. 공개 게시 위해 선명·IMO·소유/관리회사·보험·선원·증서번호 등 식별·상업·개인정보를 마스킹(상세본은 로컬 비공개). Part 1 통관 마스터와 별개의 독립 단일 HTML로 previews/ship-certs/에 배치.' },
      { type:'완료', title:'VIEW 카테고리 선택 허브 신설 — 통관절차/선사업무 통합 (2026-06-05)', desc:'박사 지시 — VIEW 클릭 시 두 카테고리를 따로 분리하지 않고 한 화면에서 선택. previews/tradelogix-hub/ 신설(자급식 단일 HTML): 「통관절차」(통관 마스터 앱)·「선사업무」(선박 증서 31종 도해) 두 카드 선택 화면 + 카드 선택 시 동일 화면 내 임베드 뷰어(← 카테고리 복귀, 딥링크 #customs·#carrier). #9 프리뷰를 이 허브 하나로 통합(기존 2탭 분리 → 1 진입+카테고리 전환). 통관 앱·선사업무 도해 자체는 그대로 두고 허브가 둘을 연결.' },
      { type:'완료', title:'선사업무 서브허브화 — MAGE 프로젝트(supply DB) 통합 (2026-06-05)', desc:'박사 지시(집작업 선박증서 + Claude 정리 MAGE를 합쳐 정리) — #9 선사업무를 서브허브(previews/ship-ops-hub/)로 재편: ① MAGE 프로젝트 = 북극 탐사선단(NIKOLAY TRUBYATCHINSKY·AKADEMIK KAZANIN·SAPFIR) 선박 supply 조달 DB(raw 361→표준 199품목; A화학2·B식료품95·C기관예비품76[Cummins N14]·D전자전기15·E공구위생11)를 previews/mage-supply/에 marked.js 뷰어로 배치(batch-01, 50/215p, Codex 교차검수 대기). ② 선박증서 = 박사 작성 31종 도해(ship-certs) 그대로 연결. tradelogix-hub 선사업무 카드 → 서브허브 링크. 통관(Module1) + 선사(Module2: MAGE·증서) 통합 완성.' },
      { type:'완료', title:'MAGE supply — 214p 전량 종결 + \'부식\' 제외 + 누락배치 정리 (2026-06-09)', desc:'박사 지시 — 선박 supply 조달기록 PDF 4분할 중 남은 batch-02(p51~100)·batch-03(p101~160, 60p)·batch-04(p161~214, 54p)를 220DPI 비전 OCR + (b04는 텍스트레이어 병행) 2단 적대검증 워크플로로 정리해 214페이지 전량 종결. \'부식\'(식료품·식수)은 박사 지시로 제외 — batch-01의 식료품 95품목도 소급 삭제, 비식품(선용품·예비품·소모품·기술개념)만 수록. 신규 선박 ALMAZ·FEDOR KOVROV 식별, 신규 카테고리(배관·유압·탐사장비[Sound Oceanics·Trelleborg]·항해통신·안전구명). cross-batch 중복(주방·침구·디스차지밸브·TrioVing·시멘트 FFE) 재계상 제외. previews/mage-supply/ 뷰어를 4배치 탭+종합 인덱스로 갱신.' },
      { type:'완료', title:'MAGE supply 전배치 — Claude 2라운드 적대 자체검수 (2026-06-09)', desc:'Codex 토큰 부재로 변증법 검수 역할을 Claude가 대행 — 자기검수 sycophancy 차단 위해 독립 적대 에이전트 fan-out. R1 적발(25 감사관, 원본 PNG↔DB 재대조) 139건 → R2 독립 재대조(11, 검증8+완전성비평3) 오탐 0으로 확정 → 88건 정정. OCR 환각 적발(Epson→Kyocera·TV→토너·BLUE→GLUE GUN·DNPF→DMP333·Cummins 부품번호 \'1자리 차\' 환각 13건), 누락품목 복원(ALMAZ 연료필터·Sanding머신 등), 시멘트 cross-batch 이중계상 제거, b01 통계 104(미집계)→129행 교정. 정정후 누적 ~404행. 한계: Claude 단독이라 모델 공통 맹점 잔존 가능 → Codex 3자 검수 권장.' },
      { type:'완료', title:'보세사 기출문제 뷰어 + 좌측 사이드바 개편 (2026-06-10)', desc:'상단탭을 좌측 사이드바(통관/보세사업무 2섹션)로 전환. 보세사 1과목(수출입통관절차) 2025년 25문항 인터랙티브 뷰어 구현 — 공식 정답표(A형) 기반 전수검증(정답 25문 1:1 대조 PASS), 정답/오답 컬러 피드백, 정답 근거, 선지별 분석 아코디언. 2024~2019년·2~5과목은 준비중 잠금. bosesa-data-1-2025.js 별도 데이터 모듈화.' },
      { type:'완료', title:'보세사 1과목 2024년 기출 추가 (2026-06-10)', desc:'2024년 25문항 전수 분석(정답근거+선지별분석) 작성 — 공식 정답표(A형) 1차 검수 25/25 PASS. bosesa-data-1-2024.js 신규, 사이드바 2024년 버튼 활성화, renderBosesaQuiz/renderSidebar 2024 분기 추가. newton push 완료.' },
      { type:'완료', title:'보세사 1과목 2023년 기출 추가 (2026-06-10)', desc:'2023년 25문항 전수 분석 작성 — 공식 정답표(A형) 1차 검수 25/25 PASS. Q3 복수정답(④⑤) 처리 포함. bosesa-data-1-2023.js 신규, 사이드바 2023년 버튼 활성화. newton push 완료.' },
      { type:'완료', title:'보세사 1과목 2022년 기출 추가 (2026-06-10)', desc:'2022년 25문항 전수 분석 작성 — PDF 이미지(p03~p14) 직접 판독 + 공식 정답표(A형, 가나다라마→①②③④⑤) 1차 검수 25/25 PASS. Q11 복수정답(④⑤) 처리 포함. bosesa-data-1-2022.js 신규, 사이드바 2022년 버튼 활성화. newton push 완료.' },
      { type:'완료', title:'보세사 1과목 2021년 기출 추가 (2026-06-10)', desc:'2021년 25문항 전수 분석 작성 — PDF 이미지(p04~p16) 직접 판독 + 공식 정답표(A형) 1차 검수 25/25 PASS. Q19 모두정답([1,2,3,4,5]) 처리, Q22 소멸시효 정지사유 법령 기준 적용(관세법 제23조제4항), Q24 4지선다 확인. bosesa-data-1-2021.js 신규, 사이드바 2021년 버튼 활성화. newton push 완료.' },
      { type:'완료', title:'보세사 1과목 2020년 기출 추가 (2026-06-10)', desc:'2020년 25문항 전수 분석 작성 — PDF 이미지(p04~p13) 직접 판독 + 공식 정답표(A형) 1차 검수 25/25 PASS. Q21 모두정답([1,2,3,4,5]) 처리. bosesa-data-1-2020.js 신규, 사이드바 2020년 버튼 활성화. newton push 완료.' },
      { type:'완료', title:'보세사 1과목 2019년 기출 추가 (2026-06-10)', desc:'2019년 25문항 전수 분석 작성 — PDF 이미지(p04~p14) 직접 판독 + 공식 정답표(A형) 1차 검수 25/25 PASS. bosesa-data-1-2019.js 신규, 사이드바 2019년 버튼 활성화(준비중 버튼 교체). newton push 완료.' },
      { type:'완료', title:'보세사 2과목(보세구역관리) 2025년 기출 추가 (2026-06-10)', desc:'2025년 2과목 25문항 전수 분석(정답근거+선지별분석) 작성 — 공식 정답표(A형) 1차 검수 25/25 PASS. bosesa-data-2-2025.js 신규, 2과목 사이드바 섹션(toggleSubject2 + 접이식 메뉴) 신설, 라우팅(bosesaSubject===2) 추가. newton push 완료(aa3fe66).' },
      { type:'완료', title:'보세사 2과목(보세구역관리) 2024년 기출 추가 (2026-06-10)', desc:'2024년 2과목 25문항 전수 분석(정답근거+선지별분석) 작성 — 공식 정답표(A형) 1차 검수 25/25 PASS. bosesa-data-2-2024.js 신규, 사이드바 2024년 버튼 활성화(준비중→활성). newton push 완료(f973952).' },
      { type:'완료', title:'보세사 3과목(화물관리) 2024년 기출 추가 (2026-06-10)', desc:'2024년 3과목 25문항 전수 분석(정답근거+선지별분석) 작성 — 공식 정답표(A형) 1차 검수 25/25 PASS. bosesa-data-3-2024.js 신규, 사이드바 2024년 버튼 활성화. newton push 완료(9fabd4c).' },
      { type:'완료', title:'보세사 3과목(화물관리) 2023년 기출 추가 (2026-06-10)', desc:'2023년 3과목 25문항 전수 분석(정답근거+선지별분석) 작성 — 공식 정답표(A형) 대조 검증. bosesa-data-3-2023.js 신규, 사이드바 2023년 버튼 활성화. newton push 완료(9394168).' },
      { type:'완료', title:'보세사 1과목 2025년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/25년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2025.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2025-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2024년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/24년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2024.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2024-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2023년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/23년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2023.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2023-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2022년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/22년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2022.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2022-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2021년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/21년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2021.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2021-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2020년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/20년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2020.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2020-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2019년 PDF 원문 텍스트 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음/19년 1과목.pdf를 렌더 이미지로 직접 대조해 bosesa-data-1-2019.js의 문제 본문·보기 텍스트를 공식 PDF 기준으로 보정. 이번 범위는 오탈자/문구 불일치 수정만이며 정답·오답·해설 검수는 후속 작업으로 분리. 상세 수정 항목은 internal/notes/2026-06-12-bosesa-subject1-2019-pdf-text-audit.md에 기록.' },
      { type:'완료', title:'보세사 1과목 2019~2025년 공식 정답표 번호 대조 보정 (2026-06-12)', desc:'박사 지시 — 바탕화면 보세사 기출/기출과 정답/1과목 모음의 19~25년 PDF 1쪽 공식 정답표를 기준으로 1과목 175문항 answer 배열만 전수 대조. 2019·2020은 불일치 없음, 2021~2025 총 28문항 정답 번호를 PDF 기준으로 보정. 해설·오답 분석은 이번 범위에서 제외하고 answerTargets 인덱스에 후속 검수 대상으로 기록. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2019-2025-answer-key-audit.md.' },
      { type:'완료', title:'보세사 중요 개념 · 7개년 빈출 — 1~5과목 전과목 완성 (2026-06-22)', desc:'Codex 작업. 보세사 1~5과목 × 2019~2025년 기출에서 반복 출제된 핵심 개념을 과목별로 정리한 「중요 개념 · 7개년 빈출」 카테고리를 전과목 완성. 데이터 파일: bosesa-concepts-{1~5}.js (bosesa-concepts-1.js ~ bosesa-concepts-5.js), 렌더러: renderBosesaConcepts(). 관련 커밋: e4878ca(1과목) · 33a0bab(2과목) · 37d900f(3과목 신설) · fd54263(3과목 보충 마무리 + 모바일 정답 배지 정렬) · 085f321(4과목) · c485cbe(5과목). Claude 독립 검수: node --check 41파일 ALL PASS + 인라인 스크립트 파싱 OK.' },
      { type:'완료', title:'보세사 정답 해설 · 빠른회독 — 1~5과목 전과목 완성 (2026-06-22)', desc:'Codex 작업. 문제·공식 정답·정답 근거·정답 선지 해설만 표시하고 오답 선지는 숨긴 「정답 해설 · 빠른회독」 카테고리를 1~5과목 전과목 완성. 2019~2025년 875문항 전수 커버. 데이터: bosesa-data-{1~5}-{2019~2025}.js, 렌더러: renderBosesaAnswerNotes(), 준비배열: BOSESA_ANSWER_NOTES_READY=[1,2,3,4,5]. 관련 커밋: 181738e(1과목) · 459d83c(2과목) · ec6faa2(3과목) · 8f5ee0c(4과목) · db6d837(5과목) · 2c99e8a(PDF 보정). Claude 독립 5중 검수: ①node --check 41파일 ALL PASS ②인라인 스크립트 파싱 OK ③875문항 상세 감사(answerBasis≥40자·choiceAnalysis 정답선지≥20자·placeholder 0건) issueCount=0 ④브라우저 DOM 감사(Chrome headless, 각 과목 cards=175·basis=175·analysis=175·wrong=0) 전과목 PASS ⑤JS 파일 41개 syntax PASS.' },
      { type:'완료', title:'보세사 희소 유형 · 낯선·저빈출 — 1~5과목 전과목 완성 (2026-06-22)', desc:'Codex 작업(369295c). 「중요 개념」의 반대편 — 2019~2025년 기출 중 반복 빈도가 낮은 절차형·예외형·기관/기간 매칭형·서식형 문제만 과목별 8선으로 선별한 「희소 유형 · 낯선·저빈출」 카테고리를 1~5과목 전과목 완성. 총 40선. 데이터: bosesa-rare-types.js (BOSESA_RARE_TYPES.subjects[s].items[]), 렌더러는 기존 bosesa-data 원본에서 실문제·정답·근거·정답선지해설을 참조(데이터 중복 없음), 과목마다 원문 출처 링크 버튼(fa-arrow-up-right-from-square). Claude 독립 4중 검수: ①node --check 42파일 ALL PASS ②인라인 스크립트 파싱 OK ③source-ref 감사(5과목 × 8항목, 필수 필드·watch≥3·원본 Q 존재·정답·근거 확인) issueCount=0 ④Chrome headless DOM 감사(cards/rareMeta/source/basis/analysis=8, wrong=0, sourceButtons=8) 5과목 PASS.' }
    ],
    milestones: [
      { date:'2026-06-04', title:'프로젝트 #9 신설 — TradeLogix Nexus (무역과 물류)', desc:'지식 대시보드 시리즈 9번으로 신설. Part 1 = 통관 마스터(부산항 북항/신항 통관 + Incoterms 2020 + 수입신고필증). 독립 레포·worktree 격리 셋업, 대시보드 등록.' },
      { date:'2026-06-04', title:'Part 1 통관 마스터 — R1 Thesis(설계) 작성', desc:'변증법 협업 베이스 첫 적용 — Claude가 설계 제안(R1 Thesis) 작성·영속화. 다음 = Codex R1 Antithesis(반박) → 라운드 무제한 → Codex 구현 승인 후 Claude 단독 구현.' },
      { date:'2026-06-04', title:'Part 1 구현 완료 + Codex 검수 PASS (변증법 1사이클 종료)', desc:'설계 변증법 R1~R3(R1·R2 Codex BLOCK → R3 PASS·IMPLEMENTATION GO) → Claude 단독 구현(index.html) → Codex 사후검수 PASS(데이터계약 55·Playwright headless·390px·fallback). 라이브 프리뷰 대시보드 임베드. master 통합은 박사 디렉팅 대기.' },
      { date:'2026-06-05', title:'「선사 업무」 선박 증서 31종 도해 추가 + 대시보드 #9 임베드', desc:'#9의 선사 업무 축으로 선박 증서 31종(등록·국적 / 선급·구조·안전·통신 / 해양환경 / 안전관리·보안 / 선원·노동 / 보험·재정보증 / 위험물 / 검역) 도해를 마스킹 공개본으로 작성해 previews/ship-certs/에 배치. 증서철 31종 PDF를 워크플로(32 에이전트)로 추출·교차감사. Edge 헤드리스 렌더 검증(데스크탑·모바일 리플로우 정상).' },
      { date:'2026-06-05', title:'VIEW 카테고리 선택 허브 — 통관절차/선사업무 통합 전환', desc:'#9 VIEW 진입을 카테고리 선택 허브(previews/tradelogix-hub/)로 전환 — 통관절차·선사업무를 한 화면에서 선택/전환(딥링크 #customs·#carrier). 기존 프리뷰 2탭 분리 → 허브 1개로 통합, 통관 앱·선사업무 도해는 그대로 연결.' },
      { date:'2026-06-05', title:'선사업무 서브허브화 — MAGE 프로젝트 supply DB 통합', desc:'박사 집작업(선박증서 허브)과 Claude 정리(MAGE)를 합침 — 선사업무를 서브허브(ship-ops-hub)로 재편: MAGE 프로젝트(북극 탐사선단 supply DB, raw361→표준199품목, mage-supply) + 선박증서(31종) 2분기. batch-01(50/215p) marked.js 뷰어 배치, Codex 교차검수 대기.' },
      { date:'2026-06-09', title:'MAGE supply 214p 전량 종결 + 부식 제외 (batch-02·03·04)', desc:'남은 3배치(p51~214)를 비전 OCR 2단 적대검증으로 정리해 214p 전량 처리 종결. \'부식\'(식료품·식수)은 박사 지시로 제외(b01 식료품 95품목 소급 삭제). 신규 선박 ALMAZ·FEDOR KOVROV, 신규 카테고리(탐사장비 Sound Oceanics·Trelleborg / 배관·유압 / 항해통신 / 안전구명). cross-batch 중복 재계상 제외. mage-supply 뷰어를 4배치 탭+종합 인덱스로 갱신.' },
      { date:'2026-06-09', title:'MAGE supply 전배치 Claude 2라운드 적대 자체검수 (88건 정정)', desc:'Codex 토큰 부재로 Claude가 검수 대행 — 독립 적대 에이전트로 R1 적발 139건 → R2 독립 재대조(오탐 0) → 확정 88건 정정. OCR 환각(Epson→Kyocera·TV→토너·글루건·DMP333·Cummins 부품번호 환각 13)·누락품목 복원·시멘트 cross-batch 이중계상 제거·b01 통계 104→129 교정. 누적 ~404행. 한계상 Codex 3자 검수 권장.' },
      { date:'2026-06-09', title:'데이터 범위 확정 — 현재 2026.4~5월분 종결 / 25.10~26.3월분 추후', desc:'박사 안내 — 지금까지 정리한 MAGE supply DB는 2026년 4~5월 조달분(PDF 214p 전량)이다. 2025년 10월~2026년 3월 조달분은 박사가 자료 준비되는 대로 추후 제공 → 동일 워크플로(비전 OCR 2단검증 + 부식 제외)로 이어 누적 예정. 현재는 자료 미수신 대기. \'부식\'(식료품·식수)은 batch-02~04에서 애초 미정리 → 그대로 미수록 확정(원본 PDF·git 178affa 커밋에 원천 보존).' },
      { date:'2026-06-10', title:'보세사 기출문제 뷰어 + 좌측 사이드바 레이아웃 개편', desc:'상단탭을 좌측 사이드바(통관/보세사업무)로 전환, 보세사 1과목 2025년 25문항 인터랙티브 뷰어 구현(공식 정답표 기반 전수검증 PASS). 정답/오답 피드백 + 정답 근거 + 선지별 분석. 데이터 모듈(bosesa-data-1-2025.js) newton push 완료.' },
      { date:'2026-06-10', title:'보세사 1과목 2024년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2024년 25문항 전수 분석(정답근거+선지별분석 125개) 작성. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-1-2024.js 신규, 사이드바 2024년 버튼 활성화, 대시보드 프리뷰 갱신.' },
      { date:'2026-06-10', title:'보세사 1과목 2023년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2023년 25문항 전수 분석 작성. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. Q3 복수정답(④⑤) 처리. bosesa-data-1-2023.js 신규, 사이드바 2023년 버튼 활성화. newton push 완료.' },
      { date:'2026-06-10', title:'보세사 1과목 2022년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2022년 25문항을 PDF 이미지(p03~p14) 직접 판독으로 추출, 공식 정답표(A형, 가→①나→②다→③라→④마→⑤ 변환) 대조 1차 검수 25/25 PASS. Q11 복수정답(④⑤) 처리. bosesa-data-1-2022.js 신규, 사이드바 2022년 버튼 활성화. newton push 완료.' },
      { date:'2026-06-10', title:'보세사 1과목 2021년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2021년 25문항을 PDF 이미지(p04~p16) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. Q19 모두정답([1,2,3,4,5]) 처리, Q22 소멸시효 정지사유 법령 기준 확정(관세법 제23조제4항), Q24 4지선다 확인. bosesa-data-1-2021.js 신규, 사이드바 2021년 버튼 활성화. newton push 완료.' },
      { date:'2026-06-10', title:'보세사 1과목 2020년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2020년 25문항을 PDF 이미지(p04~p13) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. Q21 모두정답([1,2,3,4,5]) 처리. bosesa-data-1-2020.js 신규, 사이드바 2020년 버튼 활성화. newton push 완료.' },
      { date:'2026-06-10', title:'보세사 1과목 2019년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2019년 25문항을 PDF 이미지(p04~p14) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-1-2019.js 신규, 사이드바 2019년 버튼 활성화. newton push 완료(ac0232f).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2025년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2025년 2과목 25문항을 PDF 이미지(bosesa_25_2) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-2-2025.js 신규, 2과목 사이드바 섹션 신설. newton push 완료(aa3fe66).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2024년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2024년 2과목 25문항을 PDF 이미지(bosesa_24_2) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-2-2024.js 신규, 사이드바 2024년 버튼 활성화. newton push 완료(f973952).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2023년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2023년 2과목 25문항을 PDF 이미지(bosesa_23_2, 13장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-2-2023.js 신규, 사이드바 2023년 버튼 활성화. newton push 완료(1305cf5).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2022년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2022년 2과목 25문항을 PDF 이미지(bosesa_22_2, 13장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. Q1 복수정답(①④) 처리. bosesa-data-2-2022.js 신규, 사이드바 2022년 버튼 활성화. newton push 완료(afbe965).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2021년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2021년 2과목 25문항을 PDF 이미지(bosesa_21_2, 13장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-2-2021.js 신규, 사이드바 2021년 버튼 활성화. newton push 완료(1623373).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2020년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2020년 2과목 25문항을 PDF 이미지(bosesa_20_2, 12장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. Q21 모두정답([1,2,3,4,5]) 처리. bosesa-data-2-2020.js 신규, 사이드바 2020년 버튼 활성화. newton push 완료(edc2913).' },
      { date:'2026-06-10', title:'보세사 2과목(보세구역관리) 2019년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2019년 2과목 25문항을 PDF 이미지(bosesa_19_2, 12장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. 2과목 전연도(2025~2019년) 완료. bosesa-data-2-2019.js 신규, 사이드바 2019년 버튼 활성화. newton push 완료(45fd2f3).' },
      { date:'2026-06-10', title:'보세사 3과목(화물관리) 2025년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2025년 3과목 25문항을 PDF 이미지(bosesa_25_3, 12장) 및 공식 최종정답표(전과목 통합) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. 3과목 사이드바 섹션 신설(toggleSubject3). bosesa-data-3-2025.js 신규. newton push 완료(e7725fa).' },
      { date:'2026-06-10', title:'보세사 3과목(화물관리) 2024년 — 25문항 전수 분석 + 1차 검수 PASS', desc:'2024년 3과목 25문항을 PDF 이미지(bosesa_24_3, 14장) 직접 판독으로 추출. 공식 정답표(A형) 대조 1차 검수 25/25 PASS. bosesa-data-3-2024.js 신규, 사이드바 2024년 버튼 활성화. newton push 완료(9fabd4c).' },
      { date:'2026-06-10', title:'보세사 3과목(화물관리) 2023년 — 25문항 전수 분석 완료', desc:'2023년 3과목 25문항을 PDF 이미지(bosesa_23_3, 13장) 직접 판독으로 추출. 공식 정답표(A형) 대조 검증. bosesa-data-3-2023.js 신규, 사이드바 2023년 버튼 활성화. newton push 완료(9394168).' },
      { date:'2026-06-10', title:'통관 실무 절차(현장) 추가 — 수입·수출·반송 (누가 누구에게 / 어디에 어떻게)', desc:'통관 마스터 뷰어(tradelogix-nexus)에 「실무 절차」 차원을 추가. 플로우 노드 클릭 시 ③실무 절차 카드(이 단계 주도 주체 + 누가→누구에게 연락 사슬 + 신고처/방식 + 현장 서류·전표 + 현장 팁)가 열리고, 통관유형별 연락체계 배너와 현장 등장인물·용어 사전(15개: 화주·포워더·선사·관세사·D/O·THC·UNI-PASS·적하목록 등)을 신설. 수입 9·수출 6·반송 5 노드 전부 채움. 핵심 검증사실: 적하목록 제출의무자=운항선사(포워더=혼재 작성책임자), 통관 신고수리(세관)와 D/O 화물인도(선사/포워더)는 별개 관문, 관세환급(관세청/관세사)≠부가세 영세율 환급(국세청/세무사) 주체 분리. 리서치+적대검증 워크플로(에이전트 7개)로 합성, customs-practice-data.js 모듈화. 헤드리스 렌더 검증 PASS(20개 노드 전부, page error 0).' },
      { date:'2026-06-10', title:'보세사 기출 17파일 425문항 정답·내용 전수 QA — 오류 76건 정정 + 렌더 버그 수정', desc:'손넷이 만든 보세사 데이터(1·2·3과목 × 연도, 425문항)를 공식정답표+관세법령 기준 리서치+적대검증(에이전트 34개)으로 전수 검토하고 정정. ①스키마 드리프트 수정: 파일마다 필드명이 제각각(번호 no/id/number, 지문 text/stemText/question, 정답 배열/숫자, 해설 answerBasis+choiceAnalysis / explanation)이라 2과목 2019~2024 등이 뷰어에서 q.answer.includes·choiceAnalysis.map TypeError로 렌더 깨지던 것을 렌더 정규화로 흡수(17조합 전부 PASS). ②확정 오류 76건 반영: 정답 자체 변경 26문항(예: 1-2019 Q24 ②→④·Q25 ③→⑤, 1-2025 Q4 단일→[④⑤]복수정답, 2-2024 Q4 ②→⑤·Q16 ②→③, 2-2022 Q21 ③→①, 2-2023 Q14 ②→④, 3-2024 Q22 ③→①), 전사오류 정정(재산관서→체신관서·동락→등락·국세청장→관세청장·킴벌리프로세스 등), 법령 근거조문 정정. 불확실 42건은 공식정답표 추가확인 필요로 보류(미수정). node 문법 17파일 + 17조합 헤드리스 렌더 에러0 검증. ⚠적대검증 기반이나 일부 정답변경은 KCLA 공식 최종정답표 교차확인 권장.' },
      { date:'2026-06-10', title:'보세사 3과목 화물관리 2022·2021·2020년 추가 (GPT 산출물 통합)', desc:'GPT(코덱스)가 웹에서 3과목 2020·2021·2022년 기출 25문항씩 분석·정답키와 함께 패키지로 전달 → Claude가 대시보드에 통합. bosesa-data-3-{2020,2021,2022}.js 3개 추가(공식 A형 정답키 기준, GPT 검증기 통과). index.html에 script 태그·사이드바 연도 버튼·active 처리는 GPT 자동패처로, GPT 패처/diff가 누락한 renderBosesaQuiz 데이터 매핑 분기(3개)는 Claude가 수동 보완. 3과목 이제 2019년만 빼고 2020~2025 완비. 헤드리스 검증: 3과목 6개 연도 전부 25문항 렌더·정답공개·사이드바 에러0, 2020 Q1 정답키(①) 하이라이트 일치. ⚠정답 정확도 적대QA는 미실시(GPT 자체 정답키 기준) — 필요시 별도 QA 가능.' },
      { date:'2026-06-11', title:'보세사 3과목 2020·2021·2022 정답 적대QA 완료 — 정답오류 0건', desc:'GPT 산출 3과목 75문항을 공식정답표+관세법령 기준 적대검증(에이전트 6개). 결과: 손넷 파일과 달리 정답 오류 0건(전부 정확). 적대검증이 1차 오판도 기각(예: 3-2021 Q22를 ④로 바꾸자던 1차 제안을 보세화물장치기간고시 제5조 원문으로 기각, 원본 ③ 유지)하고, 1차가 제안한 부정확한 해설값(자본금·기한 등)도 주입 차단. 확정 보강 1건만 반영: 3-2021 Q4 선지④ 해설을 관세법 제160조 제4항 기준으로 정정(정답 ② 불변 — ④가 틀린 진짜 이유는 "변질이 예상되는"이 폐기대상 "변질된"과 다른 점). node 문법·GPT 검증기·헤드리스 렌더(에러0) 재검증.' },
      { date:'2026-06-11', title:'보세사 4과목 수출입안전관리 2021~2025 신설 + 3과목 2019 보충 — 3·4과목 풀세트 (GPT 산출물 통합)', desc:'GPT 패키지(tradelogix_bosesa_3_complete_4_2021_2025) 통합. 신규 6파일: bosesa-data-4-{2021~2025}.js + bosesa-data-3-2019.js (각 25문항, GPT 검증기 9세트 전부 OK). 기존 3과목 2020~2022는 적대QA 통과본 보존(지시 7번 — 패키지 동봉본과 차이 있으나 미덮어씀). index.html: 4과목 사이드바 섹션(toggleSubject4+5개년)·script 태그·active 처리=GPT 자동패처, 데이터 조회 분기 6개=전례와 동일하게 패처 누락 → Claude 수동 보완. 2021년 4과목 정답키 25문항 지시문 대조 1:1 일치. 렌더러 스키마(번호/지문/선지/정답범위/해설) 6파일 전수 호환 검증 PASS. 보세사 뷰어 이제 1~3과목 2019~2025 + 4과목 2021~2025 = 총 26세트 650문항.' },
      { date:'2026-06-12', title:'보세사 3·4·5과목 최종 패키지 통합 — 1~5과목 전연도 875문항 완성', desc:'GPT 웹 작업 최종 패키지(tradelogix_bosesa_FINAL_3_4_5_complete_2019_2025) 적용. 3과목 2019~2022, 4과목 2019~2025, 5과목 2019~2025 데이터를 누적 반영해 보세사 뷰어가 1~5과목 × 2019~2025 전연도 35세트(875문항)를 모두 연다. 2019년 과목명 예외(4과목=자율관리 및 관세벌칙, 5과목=수출입안전관리)와 복수정답 6건 유지. 패키지 검증기 PASS, Chrome headless로 18조합(3과목 2019~2022, 4·5과목 2019~2025) 전수 렌더/정답토글/active/복수정답 검증 PASS.' },
      { date:'2026-06-12', title:'보세사 1과목 2025년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/25년 1과목.pdf를 기준으로 2025년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 변경하지 않고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2025-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2024년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/24년 1과목.pdf를 기준으로 2024년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 변경하지 않고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2024-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2023년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/23년 1과목.pdf를 기준으로 2023년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 변경하지 않고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2023-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2022년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/22년 1과목.pdf를 기준으로 2022년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 변경하지 않고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2022-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2021년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/21년 1과목.pdf를 기준으로 2021년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 변경하지 않고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2021-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2020년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/20년 1과목.pdf를 기준으로 2020년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 이번 대조 범위에서 제외하고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2020-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2019년 — PDF 원문 문제·보기 텍스트 보정', desc:'바탕화면 보세사 기출/기출과 정답/1과목 모음/19년 1과목.pdf를 기준으로 2019년 1과목의 문제 본문과 보기 텍스트를 대조하고 오탈자·문구 불일치를 보정. 정답·해설은 이번 대조 범위에서 제외하고 후속 전수 검수 대상으로 남김. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2019-pdf-text-audit.md.' },
      { date:'2026-06-12', title:'보세사 1과목 2019~2025년 — 공식 정답표 번호 전수 대조 보정', desc:'19~25년 1과목 PDF 공식 정답표를 기준으로 175문항 answer 배열만 전수 대조. 2019·2020은 불일치 없음, 2021~2025 총 28문항 정답 번호를 PDF 기준으로 보정. 정답 근거와 오답 해설은 후속 검수 대상으로 분리하고 answerTargets 인덱스에 기록. 상세 기록: internal/notes/2026-06-12-bosesa-subject1-2019-2025-answer-key-audit.md.' },
      { date:'2026-06-12', title:'판다 익스프레스 라인 카테고리 신설 — 카히제·핀인베스트 그룹 분석 인포그래픽', desc:'박사 직접 지시. TradeLogix Nexus 카테고리 선택 허브(tradelogix-hub)에 통관절차·선사업무와 동일 계층의 세 번째 카테고리 「판다 익스프레스 라인」(보라 액센트)을 순수 추가 — 기존 2카드·URL·라우팅 무수정. 신규 페이지 previews/panda-express-line/kakhidze-fininvest-intel/ — 러시아 물류기업 핀인베스트(ФинИнвест)/소유주 알렉산드르 카히제(Александр Кахидзе)의 지배구조·매출(2024 그룹합산 690억₽)·자금조달(국가·은행 레버리지 약 80%)·대외관계(CMA CGM 로고페르 50% €1 인수, 동명이사 주의 등) 분석. 9개 섹션, 조직도·자금플로우·관계맵을 인라인 SVG(텍스트 검색가능)로, 신뢰도 3등급 배지(확인·추정·미검증), 다크/라이트·A4 print·상단 고정 목차, 외부 네트워크 의존성 0. 헤드리스 QA 전체 PASS(콘솔에러 0·허브에서 판다→카히제 페이지 라우팅 진입 확인) + 데이터 정합성 적대감사(섹션별 에이전트 4개) 실결함 0건.' },
      { date:'2026-06-22', title:'보세사 중요 개념 · 7개년 빈출 — 1~5과목 전과목 완성 (Codex 작업 + Claude 검수)', desc:'Codex가 1~5과목 × 2019~2025년 기출 핵심 개념을 과목별로 정리한 bosesa-concepts-{1~5}.js 완성. renderBosesaConcepts() 렌더러 연동. 3과목은 토큰 한도 초과 이후 Codex 보충(fd54263). Claude 독립 검수: node --check 41파일 ALL PASS + 인라인 스크립트 파싱 OK.' },
      { date:'2026-06-22', title:'보세사 정답 해설 · 빠른회독 — 1~5과목 전과목 완성 + 5중 독립 검수 PASS (Codex 작업 + Claude 검수)', desc:'Codex가 1~5과목 전과목에 renderBosesaAnswerNotes() 기반 빠른회독 카테고리를 완성. 2019~2025년 875문항 전수 커버, 오답 선지 비표시 설계. Claude 5중 독립 검수: ①node --check 41파일 ALL PASS ②인라인 스크립트 파싱 OK ③875문항 상세 감사(answerBasis≥40자·정답선지해설≥20자·placeholder 0건) issueCount=0 ④Chrome headless DOM 감사(각 과목 cards=175·basis=175·analysis=175·wrong=0) 5과목 전부 PASS ⑤JS 파일 41개 syntax PASS. 전 게이트 PASS 확인 후 대시보드 반영.' },
      { date:'2026-06-22', title:'보세사 희소 유형 · 낯선·저빈출 — 1~5과목 40선 완성 + 4중 독립 검수 PASS (Codex 작업 + Claude 검수)', desc:'Codex(369295c)가 보세사 학습 세 번째 카테고리 「희소 유형 · 낯선·저빈출」을 1~5과목 완성. 2019~2025년 기출 중 반복 빈도 낮은 절차형·예외형·기관/기간 매칭형·서식형 유형만 과목별 8선, 총 40선. bosesa-rare-types.js가 year+questionNo 참조로 기존 bosesa-data 원본에서 실문제·정답·근거·정답선지해설을 pull(데이터 중복 없음). Claude 4중 독립 검수: ①node --check 42파일 ALL PASS ②인라인 스크립트 파싱 OK ③source-ref 감사(필수 7필드·watch≥3·원본 Q 존재·정답·근거 확인) issueCount=0 ④Chrome headless DOM(cards/rareMeta/source/basis/analysis=8, wrong=0, sourceButtons=8) 5과목 PASS.' },
      { date:'2026-07-05', title:'위험물산업기사 기출 뷰어 편입 — 구 #12 통관파트 소속화', desc:'디렉터 지시 — 위험물산업기사 기출 뷰어(3과목 180문항)를 보세사 기출문제처럼 통관파트 안으로 편입. tradelogix-nexus 사이드바에 「위험물산업기사」 섹션 신설(?view=hazmat 딥링크), previews/hazmat-exam/ 뷰어를 iframe lazy 임베드 + 새 탭 링크 제공. 대시보드 #12 독립 슬롯 폐지(hideFromGrid+mergedInto:tradelogix).' }
    ]
  },
  {
    id: 'tech-stack',
    no: 9,
    name: 'Tech Stack Collection',
    subtitle: '기술 스택 모음 — 대시보드 프로젝트들이 각 화면·기능에 어떤 기술을 쓰는지 분해하고, 다른 기술로 바꾸면 무엇이 달라지는지 시뮬레이션하며, 아직 안 쓴 기술로 만들 미래 프로젝트를 제안하는 3탭 아키텍처 진화 허브',
    icon: 'stack',
    platform: '웹 · 참고 시각화 (자급식 단일 페이지 + Tailwind)',
    // 박사 지시 2026-06-14 — 프로젝트 넘버링에서 제외. 사이드바·홈 그리드에는 안 뜨고,
    // 메인 홈 「기술 스택 총집합」 섹션 바로 아래 전용 섹션으로 노출(homeFeature).
    hideFromGrid: true,
    homeFeature: 'tech-stack',
    status: 'completed',
    start: '2026-06-05',
    latest: '2026-06-05',
    progress: 100,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/tech-stack-architecture-hub/',
    preview: { type:'embed', height:640, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/tech-stack-architecture-hub/', label:'기술 스택 아키텍처 & 진화 허브 — ①현재 스택 정밀 분해(프로젝트 × 화면영역별 사용기술 인스펙터, 95개 스택을 역할·한마디·없으면·예시 5필드로 설명) ②기술 대체 시뮬레이션(22개 시나리오: UI·스타일·시각화·데이터·배포 계층 대체안 → 렌더링효율·구조복잡도·유지보수성·초기가벼움 4지표 + 트레이드오프) ③미래 스택 조합 엔진(미사용 88후보 기반 5종 조합)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/future-stack-demos/', label:'미래 스택 데모 (프리마켓 콕핏) — ①프리마켓 콕핏: ECharts 매크로 히트맵·시그널 타임라인·Transformers 감성 시뮬·4시나리오·WebSocket 푸시 시뮬 ②프로젝트별 도입: StackForge 통합 — 프로젝트별 미사용 스택 도입 우선순위·커버리지·시너지(ECharts 게이지) ③노리지 그래프 비서: D3 force·WebGPU 감지 ④스택 사용 지도. 「이때까지 안 쓴 스택」을 실제로 사용해 만든 정적 교육용 데모(가상 데이터·투자자문 아님)' }
    ]},
    summary: '대시보드의 다른 프로젝트들이 각각 어느 화면·기능에 어떤 기술을 쓰는지 비개발자도 알 수 있게 분해하고, 그 스택을 다른 기술로 바꾸면 무엇이 달라지는지 시뮬레이션하며, 아직 안 쓴 기술로 만들 수 있는 미래 프로젝트를 제안한다.\n'
           + '데이터는 projects-data.js의 각 프로젝트 stackDetail(seed)을 단일 소스로 읽고, 모듈 내부 보강 레이어(역할·한마디·없으면·예시)를 normalize로 합쳐 화면에 띄운다 — 별도 카탈로그 중복 없음.\n'
           + '①현재 스택 정밀 분해(95스택) ②기술 대체 시뮬레이션(22시나리오) ③미래 스택 조합 엔진(미사용 핵심 기반 5조합)의 3탭 구성. 별도 프로젝트로 독립 운영.',
    method: 'HTML5 + Tailwind CSS(Play CDN) + Vanilla JS 자급식 단일 페이지(index.html + tech-hub.js + tech-hub-data.js). '
          + 'normalize(seed+enrichment)로 PROJECTS.filter(id!=="tech-stack")를 정규화 → 7필드(tech/role/what/withoutIt/example/sourceArea/sourceHow) 빈값 0. '
          + '상태머신(setTab→renderS1/S2/S3, lazy 활성탭만 DOM). 변증법 규약: Codex R2 IMPLEMENTATION GO 후 Claude 구현, node --check·6게이트(정규화·S2≥16·S3 unused≥2·언어·위치·렌더) 자동검수 PASS.',
    stack: ['HTML5', 'Tailwind CSS', 'Vanilla JS'],
    stackDetail: [
      { area: '데이터 소스 (단일 진실)', tech: 'Vanilla JS', how: 'projects-data.js의 window.PROJECTS(각 프로젝트 stackDetail)와 window.STACK_ATLAS를 읽어 단일 소스로 삼는다. 스냅샷 복사 없이 대시보드와 동일 데이터를 공유해 drift 0.' },
      { area: '정규화 레이어 (seed+보강)', tech: 'Vanilla JS', how: 'stackDetail(area/tech/how) seed에 보강 데이터(role/what/withoutIt/example)를 area 키로 합쳐 7필드로 normalize한다. 빈 문자열 0을 게이트로 검증.' },
      { area: '3탭 렌더·상태머신', tech: 'Vanilla JS', how: 'setTab→renderS1/S2/S3 상태머신으로 활성 탭만 렌더(lazy). S1 화면청사진·인스펙터, S2 대체 게이지·before/after, S3 조합 아키텍처·데이터흐름.' },
      { area: '스타일·반응형', tech: 'Tailwind CSS', how: 'Tailwind Play CDN + 커스텀 색 토큰(다크). lg 브레이크포인트로 390px 모바일에서 단일 컬럼 — 수평 오버플로 0.' },
    ],
    issues: [
      { type:'완료', title:'전면 재구축 — 「하나도 안 맞음」 폐기 후 변증법 재설계 (2026-06-05)', desc:'박사 피드백 「결과물이 처음 요구와 하나도 맞지 않는다」 → 기존 tech-stack-collection 폐기. Codex가 프롬프트(R2 계약)부터 재작성, Claude Thesis→Codex Antithesis R1 BLOCK 6→R2 GO. 핵심 정정: 분석 대상을 단일 프로젝트가 아니라 PROJECTS.filter(id!=="tech-stack") 전체로, stackDetail 3필드를 seed로 두고 보강 5필드를 normalize, S2 시나리오 프로젝트별≥2·전체≥16, S3 미사용은 STACK_ATLAS.unused 기준. previews/tech-stack-architecture-hub/에 구현, tech-stack-collection 삭제.' },
      { type:'완료', title:'6게이트 자동검수 PASS (2026-06-05)', desc:'정규화·스택 95개 빈필드 0·시나리오 22(≥16)·프로젝트별≥2·affectedComponents≥2·metrics 4수치·combos 5(≥4)·unused핵심 전부 STACK_ATLAS.unused 대조 통과·렌더 카피 한글 게이트 0·node --check PASS.' },
      { type:'완료', title:'별도 프로젝트로 복원 (2026-06-06)', desc:'박사 지시 — 기술 스택은 별도 프로젝트로 유지(TradeLogix에 끼워넣지 않음). 원래 영어 이름 Tech Stack Collection 그대로, 대시보드 9번 프로젝트로 독립 등록. (TradeLogix는 통관/선사 2축만 유지.)' }
    ],
    milestones: [
      { date:'2026-06-05', title:'기술 스택 아키텍처 & 진화 허브 — 재구축 완료', desc:'프로젝트 × 화면영역별 사용기술 정밀 분해(95스택 5필드 설명) + 22개 대체 시뮬레이션(4지표 게이지+트레이드오프) + 미사용 88후보 기반 5종 미래 조합 엔진. HTML5+Tailwind+Vanilla JS, normalize(seed+보강), 6게이트 PASS.' },
      { date:'2026-06-06', title:'별도 프로젝트 9번으로 복원', desc:'박사 지시로 TradeLogix와 분리 — Tech Stack Collection을 독립 프로젝트(9번)로 환원.' }
    ]
  },
  {
    id: 'health',
    no: 10,
    name: 'FitRx',
    subtitle: '헬스케어 · 근거기반 건강 도움 — ACSM 2026 저항성 운동 Position Stand(17년 만의 개정, 137편 체계적 문헌고찰·3만 명 종합)를 임상 가이드 톤으로 정리한 인터랙티브 운동 가이드. 목표별 근거기반 처방 + 신화 검증.',
    icon: 'vitality',
    platform: '웹 · 인터랙티브 건강 가이드 (자급식 단일 HTML · Vanilla JS · 라이트 임상 테마)',
    // 박사 지시 2026-06-14 — FitRx를 #7 Knowledgeverse 안의 「피트니스 정보」 카테고리로 편입.
    // 독립 프로젝트 슬롯(#10)에서 내려, Knowledgeverse 시작페이지(허브) 카드로만 노출.
    hideFromGrid: true,
    mergedInto: 'knowledge',
    status: 'completed',
    start: '2026-06-06',
    latest: '2026-06-06',
    progress: 100,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/fitrx/',
    preview: { type:'embed', height:680, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/fitrx/', label:'FitRx — ACSM 2026 근거기반 저항운동 가이드. 개관 리뷰 3층 구조 도해 + 「목표별 처방」 인터랙티브(근력/근비대/파워/기능·낙상예방) + 무게-근비대 슬라이더 데모 + 2009 vs 2026 신화 검증 + 실전 6원칙. GRADE 근거수준 배지·교육목적 고지 포함.' }
    ]},
    summary: '지식 대시보드 시리즈 10번 — 「건강 도움(헬스케어)」 영역의 첫 모듈.\n'
           + '미국스포츠의학회(ACSM)가 2026년 발표한 저항성 운동 Position Stand를, 일반인이 임상 가이드라인 읽듯 이해하게 정리한 인터랙티브 단일 페이지.\n'
           + '2002·2009년에 이어 17년 만의 개정으로, 전문가 합의(편향 비판)를 버리고 개관 리뷰(umbrella review = 리뷰의 리뷰) 방식 채택 — 137편 체계적 문헌고찰·3만 명 이상 종합, AMSTAR·GRADE로 근거 수준 명시(Stuart Phillips/맥마스터대, MSSE 2026.04).\n'
           + '핵심 반전: 근비대 「8~12회 황금 범위」 폐기(무게보다 주간 총 세트), 실패 지점까지 불필요, 주기화 비필수. 목표별(근력=무게·근비대=주간세트·파워=속도) 처방을 클릭으로 안내. ※ 근거 대부분 초보자 대상 → 교육용, 상급자 미검증.',
    method: '자급식 단일 HTML5 + Vanilla JS + 인라인 SVG. 외부 의존 0(폰트 폴백). 라이트 임상 테마(teal/emerald). '
          + '인터랙션: 목표 선택(근력/근비대/파워/기능)→근거기반 처방 카드 렌더, 무게-근비대 슬라이더 데모(부하↔근력/근비대 막대), 앵커 내비. '
          + 'GRADE 근거수준(높음/중간/낮음) 배지로 결론별 신뢰도 표기. 상단·하단 교육목적·전문가 상담 고지. 모든 사용자 텍스트 한국어.',
    stack: ['HTML5', 'Vanilla JS', 'SVG', 'CSS3'],
    stackDetail: [
      { area: '목표별 처방 엔진', tech: 'Vanilla JS', how: '근력/근비대/파워/기능 4개 목표를 RX 데이터 객체로 두고, 선택 시 핵심변수·부하·볼륨·수행법·「신경 안 써도 되는 것」을 처방 카드로 렌더. 모델/외부 호출 없는 정적 상태머신.' },
      { area: '무게-근비대 데모', tech: 'Vanilla JS, CSS', how: '슬라이더(30~100% 1RM)에 따라 근력 막대는 비례 상승, 근비대 막대는 거의 일정하게 유지 — 「충분히 힘들게+주간 세트면 무게 무관」을 시각화. 부하별 반복수 캡션 동적 표시.' },
      { area: '근거 시각화', tech: 'SVG', how: '개관 리뷰 3층 구조(개별연구→체계적문헌고찰→개관리뷰) 피라미드를 인라인 SVG로. GRADE 배지(높음/중간/낮음)로 결론별 근거수준 표기.' },
      { area: '임상 디자인 시스템', tech: 'CSS3', how: '라이트 헬스케어 테마(teal #0e7490 / emerald) + 소프트 카드·그림자, 가독성 중심 타이포. 상단 sticky 앵커 내비, 모바일 단일 컬럼 반응형.' },
    ],
    issues: [
      { type:'완료', title:'#10 신설 — 헬스케어 「건강 도움」 영역 + FitRx 가이드 (2026-06-06)', desc:'박사 지시 「#10에 헬스케어 영역 언어로 예쁘게, 이 가이드를 바탕으로 건강 도움 쪽을 만들어」 — 폐지된 옛 #10(Tech Stack) 슬롯에 건강 도움 영역을 신설. ACSM 2026 저항성 운동 Position Stand를 임상 가이드 톤의 인터랙티브 단일 페이지로 구현(previews/fitrx/). 목표별 처방·무게-근비대 데모·2009vs2026 신화검증·실전 6원칙. teal 테마(구 #9 반납분) 재사용, vitality 아이콘 추가. 교육목적·전문가상담 고지 명시.' },
      { type:'완료', title:'근거 충실도 + 헤드리스 렌더 검증', desc:'본문은 박사 제공 ACSM 2026 요약을 충실히 반영(근비대 8리뷰·5천명, ROM 근거 낮음 2리뷰, 파워 reps×sets≤24, 빈도 주2회 등). GRADE 배지로 근거수준 구분. Edge 헤드리스로 4개 목표 처방 렌더·슬라이더·앵커 내비·콘솔에러 0 검증.' }
    ],
    milestones: [
      { date:'2026-06-06', title:'프로젝트 #10 신설 — FitRx (헬스케어 · 건강 도움)', desc:'대시보드 시리즈 10번으로 「건강 도움」 영역 신설. 첫 모듈 = ACSM 2026 저항성 운동 가이드(근거기반 목표별 처방 인터랙티브). teal 테마·vitality 아이콘 등록, 라이브 프리뷰 임베드.' }
    ]
  },
  {
    id: 'aivideo',
    no: 11,
    name: 'Cutpilot',
    subtitle: '아이디어에서 스토리보드, 컷 생성, 편집, MP4 내보내기까지 연결하려던 AI 영상 제작 프로젝트. PC에서 실행하는 로컬 영상 화질 개선기도 개발했다.',
    icon: 'film',
    platform: '웹 프로토타입 (Next.js · TypeScript) · 로컬 화질 개선기 (FFmpeg · Real-ESRGAN)',
    status: 'archived',
    stallReason: '비용 모델을 확정하지 못했고 영상 렌더러가 구현되지 않아 실제 영상 생성 서비스 연동 단계에서 중단. 2026-11-22에 실패로 폐기 결정.',
    blockers: [
      'Codex 비용 모델 3중 불일치(design/35) blocker 미해소 — 엔진 라우팅·예산 정책 확정 불가.',
      '영상 렌더러(자막 삽입·오디오 믹스·다중 길이컷) 미구현 — mock vertical slice에서 실제 영상 출력으로 진입 못 함.',
      'Runway·Luma·Veo 등 고비용 외부 영상생성 API 의존 — 실 provider adapter 연결의 비용·리스크가 큼.'
    ],
    start: '2026-06-06',
    latest: '2026-11-22',
    progress: 1,
    summary: '지식 대시보드 시리즈 11번 — Runway·Luma·Veo 등 영상 생성 엔진을 *직접 고르는 앱이 아니라*, 요구(의도·티어·샷 조건)를 받아 가능한 엔진을 자동 선택하는 오케스트레이션 레이어를 올려 비전문가가 "아이디어→완성 영상"을 끝까지 만들게 하는 앱.\n'
           + '사용자는 모델명을 모른 채 「빠른 미리보기 / 게시용 품질 / 저비용」 티어와 목적만 고르고, 컷별 후보를 비교·선택하며, 실패/불만 컷만 다시 시도(이전 후보 보존)한다.\n'
           + '클로드(UX/제품·프론트엔드 방향) ↔ 코덱스(아키텍처·백엔드·모델 어댑터·렌더/큐·검증) 변증법으로 진행: R1 설계·프로토타입 → Codex R1 계약(OpenAPI·schema·routing) → R2 UX보정 → Codex R2 mock vertical slice → R3 QA(23건) → Codex Next.js 앱화 + R3 UX 통합. 설계·계약 산출물은 ai-video-studio/.',
    method: '프론트는 엔진을 모른 채 (의도+티어+샷 요구플래그)만 보내고, 백엔드 라우팅 테이블(데이터)이 입력타입·길이·비율·지역·가용성 필터로 엔진을 결정. engineUsed는 디버그 전용·UI 비노출. 컷 단위 독립 잡(부분 실패 격리), 이전 Take 보존, 자막/BGM/보이스는 라이선스 확인 소스만. Next.js+TS 앱화 + mock provider→실 provider 단계 적용.',
    stack: ['Next.js', 'TypeScript', 'HTML5', 'Vanilla JS', 'Remotion', 'FFmpeg'],
    stackDetail: [
      { area: '사용자 경험·화면 흐름 (Claude)', tech: 'UX 설계', how: '아이디어→목적→스토리보드 자동분해→컷별 후보 비교/선택→대화형 다듬기→내보내기 7단계. 모델명 숨김·드래프트 후 「게시용 품질로 다듬기」·실패 컷만 재생성·버튼 위 ⚡비용. 6화면 클릭형 프로토타입.' },
      { area: '엔진 라우팅 (요구사항)', tech: 'routing config(데이터)', how: '(intent+tier+requirements)→provider 후보. 입력타입/길이/비율/지역/장애 필터, 폴백, 비교용 Take 분산은 예산 정책에 묶음. 엔진 스펙 변동은 config 교체.' },
      { area: 'mock vertical slice (Codex)', tech: 'Vanilla JS, localStorage', how: '실 provider 없이 전체 경로 통과 — Project/Shot/Take/Job 상태머신, 2/10컷 실패 주입으로 부분 격리 검증, 렌더 잡 6/15/30s.' },
      { area: '앱화·렌더 (Codex)', tech: 'Next.js, TypeScript, Remotion, FFmpeg', how: 'Next.js 앱(studio-app) + API route + TypeScript mock provider + R3 UX 통합 완료. 다음 단계는 provider adapter와 렌더(영상 자막 삽입·오디오 믹스·다중 길이컷) PoC.' },
    ],
    issues: [
      { type:'핵심', title:'Codex — Next.js 앱화 + R3 UX 통합 완료', desc:'studio-app(Next.js+TS)에 API route, TypeScript mock provider, 상태머신, 비용/렌더/재시도 UX를 통합. Claude R3 QA 중 P0/P1 핵심 항목을 반영하고 검증 완료. 다음은 렌더 PoC와 첫 provider adapter 연결.' },
      { type:'완료', title:'R1 — UX/제품 설계 + 클릭형 프로토타입 (Claude)', desc:'핵심 플로우·6화면 구성안·UX 규칙·프롬프트/스토리보드 템플릿 6종·품질 평가 기준·프론트↔백 계약(요구사항). 모델명 비노출·티어 추상화·완성본 우선·대화형 편집·실패컷만 재생성. ai-video-studio/design/ + prototype/.' },
      { type:'완료', title:'Codex R1 — 아키텍처 반박·계약 (OpenAPI·Schema·routing config)', desc:'벤더 기능 직접 약속 금지, capability snapshot+routing config로 "가능한 때만 실행". 열린질문 10개 1차 결정.' },
      { type:'완료', title:'R2 — Codex 피드백 반영 UX 보정 (Claude)', desc:'Veo 4K=내보내기/업스케일 옵션(보장X), Gen-4 Turbo=I2V 후보(text-fast 기본 아님), 부분재생성 capability-gated, 「게시용 품질로 다듬기」 카피, 품질검사 MVP=경고, 실패폴백 7상황·라이선스 helper.' },
      { type:'완료', title:'Codex R2 — mock backend vertical slice 구현·배포', desc:'정적 페이지 상태머신으로 전체 경로 통과. 라이브 mock-app.' },
      { type:'완료', title:'R3 — 라이브 mock-app QA (Claude)', desc:'헤드리스 실측+독립 3-렌즈 교차검증. 23건(P0×2·P1×13·P2×8) + 15컴포넌트 UX요구·11상태 문구·QA 체크리스트. 통과: 모델명누출0·부분실패격리·이전Take보존·모바일오버플로0(다듬기 제외).' }
    ],
    milestones: [
      { date:'2026-06-06', title:'프로젝트 착수 — 변증법 R1~R3', desc:'Claude R1 설계·프로토타입 → Codex R1 계약 → R2 UX보정 → Codex R2 mock slice → R3 QA. 모델명 비노출·티어 추상화·오케스트레이션 방향 확립.' },
      { date:'2026-06-07', title:'대시보드 #11 등록 + Next.js 앱화/R3 통합', desc:'박사 지시로 AI 영상 제작 앱(가칭 Cutpilot)을 프로젝트 11번으로 대시보드 등록(라이브 mock-app·프로토타입 프리뷰). Codex가 Next.js 앱(studio-app)에 Claude R3 QA 핵심 항목을 반영. rose 테마·film 아이콘 등록.' },
      { date:'2026-11-22', title:'실패로 폐기', desc:'Cutpilot AI 영상 제작 앱과 로컬 영상 화질 개선기 개발을 종료. 비용 정책과 실제 렌더링 연동 문제를 종료 사유로 기록.' }
    ]
  },
  {
    // 박사 지시 2026-06-14 — 숨겨놨던 standalone 프로젝트를 「미해결 프로젝트」로 노출. 번호 미부여(standalone).
    id: 'korea-gov-sim',
    name: '2026 PRESIDENT KOREA',
    subtitle: '대한민국 대통령 정치 시뮬레이션 게임 — 전체화면 인터랙티브 지도 위에서 유세·정책·위기·선거를 60개월에 걸쳐 운영하는 Map-first 시뮬레이션. 현재는 vertical slice 프로토타입.',
    icon: 'landmark',
    platform: '웹 게임 (Vite · React · TypeScript · SVG/Three.js 지도 · Zustand 그라운드트루스 스토어)',
    status: 'paused',
    unresolved: true,
    stallReason: '정치 시뮬레이션 게임으로서 범위가 과도 — map-first 프로토타입(진행률 1%)에서 정체.',
    blockers: [
      '전체 게임 시스템(정책·위기·선거·60개월 진행·민심 엔진)이 단일 트랙으로 완주하기엔 범위가 지나치게 큼.',
      '현재 산출물은 SVG 지도 + Zustand 그라운드트루스 스토어 중심의 vertical slice 1개뿐 — 핵심 게임 루프 미완성.',
      'Claude→Codex로 메인 개발이 인수(handoff)됐으나 다른 프로젝트에 밀려 후순위, 진행률 1%로 고정.'
    ],
    start: '2026-05-20',
    latest: '2026-06-01',
    progress: 1,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/korea-gov-sim/',
    preview: { type:'embed', height:600, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/korea-gov-sim/', label:'2026 PRESIDENT KOREA — Map-first vertical slice. 전체화면 SVG 한국 지도(휠 줌·드래그 팬), 17개 광역시도 호버/클릭/패널, 10개 데이터 레이어 토글, 줌 4+ POI 인장, Zustand 그라운드트루스 스토어, 월 단위 진행 stub(1→60).' }
    ]},
    summary: '대한민국 대통령 정치 시뮬레이션 게임의 첫 vertical slice — 「숨겨놨던」 미완 프로젝트.\n'
           + '전체화면 인터랙티브 지도(순수 SVG)를 토대로 17개 광역시도·POI·정책·위기·선거를 60개월에 걸쳐 운영하는 구상이지만, 현재는 지도+스토어+월진행 stub 수준의 프로토타입에서 멈춰 있다.\n'
           + 'UI는 Zustand 그라운드트루스 스토어만 읽는 단방향 구조로 설계됐고, Region/POI/Policy/Crisis/MapState/GameState 5종 스키마가 잡혀 있다.',
    method: 'Vite + React + TypeScript. 지도는 순수 SVG(d3-geo 투영) + Three.js. 상태는 Zustand 단일 스토어(ground truth)에서 UI로 단방향. 데이터 레이어 토글·POI 인장·월 단위 진행은 stub. Claude(프론트엔드 별도작업) ↔ Codex(메인 개발 인수) 협업이었으나 정체.',
    stack: ['Vite', 'React', 'TypeScript', 'Three.js', 'd3-geo', 'Zustand', 'SVG'],
    issues: [
      { type:'이슈', title:'범위 과대 — 핵심 게임 루프 미완성', desc:'정책 결정·위기 대응·선거·민심 시뮬레이션 등 본 게임 시스템이 구현되지 않음. 현재는 지도 조작 + 스토어 + 월진행 stub 단계에 머묾.' },
      { type:'이슈', title:'개발 인수 후 정체', desc:'Claude→Codex로 메인 개발을 인수(handoff)했으나 다른 프로젝트 우선순위에 밀려 진행이 멈춤. 진행률 1%로 고정.' },
      { type:'완료', title:'Map-first vertical slice 동작', desc:'전체화면 SVG 지도(줌·팬), 17개 광역시도 인터랙션, 10개 데이터 레이어 토글, 줌 4+ POI 인장(10종 mock), Zustand 스토어, 5종 스키마, 월 단위 진행 stub(1→60)까지 동작.' }
    ],
    milestones: [
      { date:'2026-05-20', title:'착수 — Map-first vertical slice 설계', desc:'설계 문서 v0.1·구현 계획 v0.1 승인 기반 M1~M10 통합 슬라이스. 지도·스토어·스키마 골격.' },
      { date:'2026-06-01', title:'개발 인수(handoff) — Claude → Codex', desc:'메인 개발을 Codex가 이어받고 Claude는 프론트엔드 별도작업. 이후 우선순위에 밀려 정체.' }
    ]
  },
  {
    id: 'hazmat',
    no: 12,
    name: '위험물산업기사 기출문제 뷰어',
    subtitle: '국가기술자격 위험물산업기사 필기 CBT 기출 인터랙티브 뷰어 — 3과목(일반화학·화재예방과 소화방법·위험물의 성질과 취급) × 복수 회차. kinz.kr 데이터 + Claude 1차 오답검수(kinz 오류 정정) + Codex 교차검증.',
    icon: 'fire',
    platform: '웹 (단일 HTML · Tailwind Play CDN · Vanilla JS · 과목 필터 + 정답 인터랙션)',
    // 디렉터 지시 2026-07-05 — 독립 프로젝트 슬롯(#12)에서 내려 #8 TradeLogix 통관파트에
    // 보세사 기출문제와 동급으로 편입(tradelogix-nexus 사이드바 「위험물산업기사」 섹션 임베드).
    hideFromGrid: true,
    mergedInto: 'tradelogix',
    status: 'in-progress',
    start: '2026-06-15',
    latest: '2026-07-05',
    progress: 1,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/hazmat-exam/',
    preview: { type:'embed', height:640, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/hazmat-exam/', label:'위험물산업기사 기출문제 뷰어 — 2019년 3회(60문항 완전본)·2019년 1회(60문항 부분본)·2020년 2회(60문항 Claude 검수본). 과목별 필터·정답/오답 인터랙션·Codex 검증 예정 문항 표시.' }
    ]},
    summary: '위험물산업기사 필기 CBT 기출문제를 인터랙티브하게 풀어볼 수 있는 뷰어.\n'
           + '3과목(일반화학 20문항 / 화재예방과 소화방법 20문항 / 위험물의 성질과 취급 20문항)으로 구성되며, 회차별·과목별 필터로 원하는 범위만 선택 학습 가능.\n'
           + 'kinz.kr 기출 데이터를 수집해 Claude 1차 오답검수(계산 오류·물질 특성 오류 정정)를 거쳐 수록, Codex 2차 교차검증 예정.',
    method: '단일 HTML(Tailwind CDN + Vanilla JS) + 회차별 데이터 JS 파일 분리 구조. 정답 선택 시 즉각 피드백(정답=초록/오답=빨강/정답 공개=보라). Codex 검증 필요 문항은 ⚠️ 표시.',
    stack: ['HTML5', 'Tailwind CSS', 'Vanilla JS', 'FontAwesome'],
    stackDetail: [
      { area: '문제 렌더링·인터랙션', tech: 'Vanilla JS', how: '과목 필터, 정답 선택, 오답 피드백, 점수 집계를 상태 기반으로 구현. 카드 단위 업데이트로 리렌더 최소화.' },
      { area: '스타일링', tech: 'Tailwind CSS', how: '다크 엔터프라이즈 테마(베이스 #0F172A, slate 카드). 과목별 색(1과목=cyan, 2과목=amber, 3과목=purple).' },
      { area: '데이터', tech: 'Vanilla JS (JS 모듈 파일)', how: '회차별 hazmat-YYYY-N.js 파일 분리. kinz.kr 원본 + Claude 검수(계산오류 정정, needsVerify 플래그, hasImage 플래그).' }
    ],
    issues: [
      { type:'완료', title:'2019년 3회 — 60문항 완전본 수록', desc:'kinz.kr/exam/5942 기반 60문항 전수록. 전 정답 kinz.kr 확인 완료. hazmat-2019-3.js 신규.' },
      { type:'완료', title:'2019년 1회 — 60문항 부분본 수록', desc:'kinz.kr/exam/5944 기반 60문항 수록. 일부 needsVerify 플래그 + 이미지 포함 문항 hasImage 표시. hazmat-2019-1.js 신규.' },
      { type:'완료', title:'2020년 2회 — 60문항 Claude 검수본 수록', desc:'kinz.kr/exam/98244 기반 60문항 수록. Claude 1차 오답검수: Q21 계산오류(22.4→61.2L), Q35 계산오류(23.81→47.62m³), Q41 물질특성오류(적린≠자연발화→4번), Q48 needsVerify(동유 vs 피마자유). hazmat-2020-2.js 신규.' },
      { type:'예정', title:'Codex 2차 교차검증', desc:'needsVerify 플래그 문항 전수 Codex 검증 예정. 2018년·2020년 1회·3회 등 추가 회차 수록 예정.' }
    ],
    milestones: [
      { date:'2026-06-15', title:'프로젝트 #12 신설 — 위험물산업기사 기출문제 뷰어', desc:'kinz.kr 기출 수집 → Claude 1차 오답검수 → 인터랙티브 뷰어 빌드(index.html). 2019년 3회·1회·2020년 2회 3개 회차 = 180문항 수록. Codex 교차검증 대기.' },
      { date:'2026-07-05', title:'#8 TradeLogix 통관파트 편입 — 독립 슬롯 폐지', desc:'디렉터 지시("대형 프로젝트들 사이에 껴있는 건 어색하다") — 보세사 기출 뷰어처럼 TradeLogix 통관파트 소속으로 이동. tradelogix-nexus 사이드바에 「위험물산업기사」 섹션 신설(?view=hazmat, hazmat-exam 뷰어 임베드 + 새 탭 링크). 대시보드 그리드에서 제외(hideFromGrid+mergedInto:tradelogix), 뷰어 자체(previews/hazmat-exam/)와 기존 데이터·검수 이력은 그대로 유지.' }
    ]
  },
  {
    id: 'creator-toolset',
    no: 13,
    name: 'Creator Toolset · Export Runner',
    subtitle: '유튜브용 영상 내보내기 + 이미지 추출 (무료 로컬 도구)',
    icon: 'film',
    platform: '로컬 데스크톱 · Python/FastAPI + ffmpeg',
    status: 'in-progress',
    start: '2026-06-28',
    latest: '2026-06-28',
    progress: 90,
    link: 'https://gmpark-creator.github.io/project-dashboard/claude/previews/creator-toolset/',
    preview: { type:'embed', height:560, items:[
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/creator-toolset/', label:'Export Runner UI — 레시피·파일 입력·내장 사용설명서 (데모 미리보기, 실제 변환은 로컬)' },
      { url:'https://gmpark-creator.github.io/project-dashboard/claude/previews/creator-toolset/guide.html', label:'📖 사용설명서 A to Z (설치·사용·업로드·문제해결 전부)' }
    ]},
    summary: '내 영상을 유튜브용으로 다듬어 한 번에 내보내는 무료 100% 로컬 도구.\n'
           + '클로드·코덱스 변증법(설계 3R + 단계별 적대 검수)으로 "무료보다 신뢰성" 원칙 아래 설계.\n'
           + 'Phase 1 = Export Runner(정규화→자막→음량→내보내기+업로드 패키지), Phase 2 = 이미지 후보추출/업스케일·배경제거, Phase 3 = 개인채널 비공개/예약 업로더. 3단계 모두 빌드·검증 완료(업로드는 GCP 1회 셋업 후 사용).',
    method: 'ffprobe 진단 → 단일 정규형(CFR·BT.709·48k, 무음 보정) → concat → SRT/ASS 자막 번인(한글 폰트) → loudnorm 2-pass(-14 LUFS) → libx264 +faststart. '
          + '제한형 JSON 레시피 4종 + 단일 HTML에 초보자용 사용설명서 내장. 최종물은 ffprobe로 자동 검증. ReMaster의 Real-ESRGAN·ffmpeg·서버 골격 재사용(중복 0).',
    stack: ['Python', 'FastAPI', 'ffmpeg', 'Real-ESRGAN', 'Vanilla JS'],
    stackDetail: [
      { area: '영상 파이프라인', tech: 'ffmpeg (subprocess)', how: '정규화(CFR/스케일/색태깅)·concat·자막 번인·loudnorm 2-pass·libx264 인코딩을 명령으로 직접 제어. 결과물은 ffprobe로 규격(해상도·CFR·색·오디오·길이) 자동 검증.' },
      { area: '서버 / UX', tech: 'FastAPI + Vanilla JS', how: '비동기 잡(POST → 진행률 폴링 → 결과 패키지). 단일 HTML에 초보자용 1분 사용설명서 내장. 포트 8020, GPU 불필요(libx264 CPU).' },
      { area: '이미지 후처리', tech: 'Real-ESRGAN(ncnn-vulkan) + rembg', how: '씬 키프레임 + 균등 간격 후보 추출 후, 디렉터가 고른 1장만 업스케일/배경제거(휴먼인더루프). GPU/AI 엔진은 코어와 분리된 선택 모듈.' }
    ],
    issues: [
      { type:'완료', title:'Phase 1 — YouTube Export Runner', desc:'레시피 4종·내장 사용설명서·최종 자동검증·HDR 거부·경로 안전화. 코덱스 3라운드 적대 검수 반영, 스모크 9/9 PASS.' },
      { type:'완료', title:'Phase 2 — 이미지 후보추출 + 후처리', desc:'씬감지 + 간격 후보 + 연락처 시트, Real-ESRGAN 업스케일(ReMaster 바이너리 재사용)·rembg 배경제거(선택). 코덱스 2라운드 검수, 스모크 11/11 PASS.' },
      { type:'완료', title:'Phase 3 — 개인 채널 업로더', desc:'OAuth2 + videos.insert(비공개/예약). CSRF 가드·자격증명 격리·예약시각 검증. 코덱스 2라운드 검수 통과. 실제 업로드는 디렉터의 GCP 콘솔 1회 셋업(약 20분, 앱 내 안내) 후.' }
    ],
    milestones: [
      { date:'2026-06-28', title:'프로젝트 #13 신설 — 크리에이터 툴셋', desc:'클로드·코덱스 변증법으로 설계 합의 → Phase 1·2·3 빌드·검증 완료. ReMaster 자산 재사용(중복 0).', isCore:true }
    ]
  },
  {
    id: 'agent-gorgo',
    no: 14,
    name: 'AGENT GORGO WORLD',
    subtitle: '세계 → 한반도 → 부산으로 이어지는 3D 지도 위 개인 업무 도구 · AIS 선박 실위치 · 장소별 안내원 (GORGO EARTH 3D)',
    icon: 'building',
    platform: '웹 앱 + Windows 설치형 · Three.js 3D (빌드 없음)',
    status: 'in-progress',
    start: '2026-11-03',
    latest: '2026-12-02',
    progress: 1,
    link: 'previews/agent-gorgo-earth/versions/a2f6862/?map=world',
    preview: { type:'embed', height:640, items:[
      { url:'previews/agent-gorgo-earth/versions/a2f6862/?map=world', label:'최신 고르고월드 웹 미리보기 · a2f6862 (12월 2일)' }
    ]},
    summary: '세계에서 한반도와 부산으로 이동하는 3D 업무 지도다. 웹 미리보기는 최신 설치판 a2f6862 기준으로 세계지도 장소 모형과 사무실, 전국 철도, 부산 7부두의 3D 하역과 입출항 재생을 제공한다.',
    method: '세계지도에서 한국을 선택해 전국 지도로 이동하고, 부산 상세 지도에서 북항 7부두를 연다. 웹 AIS는 위치 저장본을 사용한다. 진도 해상풍력 1·2편, VesselCore 선박, AI 연결, 업무 자료는 Windows 설치 앱에서 연다.',
    stack: ['Three.js', 'Vanilla JS', 'HTML5 · CSS', 'Node.js 로컬 서버', 'Git 자료 동기화'],
    stackDetail: [
      { area: '3D 지도와 이동', tech: 'Three.js · OSM · Mapzen', how: '세계와 한반도, 부산 지형을 렌더링하고 지역에 따라 비행기, 기차, 자동차로 이동한다.' },
      { area: '부산 7부두', tech: 'Three.js · JavaScript', how: '선박 접안과 크레인·장비 작업을 시뮬레이션한다. 72·73번 선석의 입항과 출항도 재생할 수 있다.' },
      { area: 'Windows 앱 기능', tech: 'Node.js · Git', how: '설치 앱에서 VesselCore 모델을 불러오고, 개인 PC의 업무 기록과 AI 연결을 관리한다.' }
    ],
    issues: [
      { type:'완료', title:'진도 해상풍력 2편 「설치와 운영」 A판·C판 (12-02 노트북 Claude, afe9b0f · 배포 41d1f93)', desc:'6분 54초 · 장 9개 · 자막 58개 · 자료 카드 22장(화면 오른쪽). 콘티 8~11단원 + 실무자 증언 본편: #2·#5 해상 설치(해무 대기·안전회의·침추→중간부이→메인부이→침추 #3·추가 체인) · #2 여름 수색·인양·재설치 · #6·#7·#8 증설 · 진도항로표지사무소 준공확인(설치일≠확인일) · 라이다·등명기 Fl(5) 20s·AIS · 남도드림 통선 월 점검(블루투스 점등·DGPS 허가/실측) · #5 유실·표류·애월 인양·복구 · 변경 절차 · 3편 예고. 진도 로비 「2편 · A판」「2편 · C판」. 검사 6종 PASS, 노트북 설치 앱 41d1f93 확인.' },
      { type:'완료', title:'진도 1편 수정 — 공항 마중 삭제 · 함안 공장 사전 작업 · 현장 설치 순서 (12-02 노트북 Claude, 1f2a42c · 배포 a2f6862)', desc:'박사 직접 지시(12-01 밤 데스크탑 미반영분 대체): 한국팀은 공항 마중 없이 함안에서 대기 · 새 장 「함안 공장 · 사전 작업」(체인 길이 맞추기·샤클·중간부이·부이·지점별 세트) · 새 장 「현장 설치」(침추 → 중간부이 먼저 → 라이다 부이 마지막). 1편 9분 23초. 검사 6종 PASS, 노트북 설치 앱 a2f6862 확인.' },
      { type:'이슈', title:'2편 설치 순서 정정 여부 (박사 결정 대기)', desc:'2편 8단원은 작업 스토리보드(계획) 순서(침추 #1·#2 → 중간부이·메인부이 → 마지막 침추 #3)로 그려져 1편의 박사 진술 순서(라이다 부이 마지막)와 다름.' },
      { type:'완료', title:'진도 해상풍력 1편 「바다를 쓸 수 있게 준비하기」 A판·C판 (12-01 집 데스크탑 Claude, 9bacc51·56b9f29 · 배포 03dd1bd)', desc:'7분 38초 · 장 8개 · 자막 65개. 콘티 1~7단원: 후보 해역·관할 협의·점용면적·허가·실시계획·등부표/AIS · EOLOS 입국·2+1 팀·PAT 원격 시험(인터텍 입회)·RAMS·출항 판단. 비교 시안 A·B·C 중 사용자 선택으로 A·C 두 판.' },
      { type:'완료', title:'7부두 VesselCore 접안 선박 보기 P0~P4 (11-27 집 데스크탑·노트북 Claude, 9f4a51f~4c1604f)', desc:'7부두 「VesselCore 선박」 단추 → VesselCore에 등록된 배를 72·73번 선석에 실제 크기로 접안(우현/좌현). 외관·보는 자리 5곳(P2) · 화물창 모드: 유리 선체·덮개 들기·창 껍데기·칸 격자·베이 번호·창 고르기·안벽 쪽 단면(P3) · 탱크 모드(P4, 노트북): 평형수·연료유·경유·청수·전체 탱크 단추, 채운 탱크에 물·기름이 찬 모습(액면 = VesselCore 측심표와 같은 계산), 이름표 「B3 · 65% · 105 m³ · 108 t」·구분별 합계, VesselCore 적하 상태 읽기 + 보기용 막대(저장 안 함). 보기 동안 하역 장부는 쓰지 않음. VesselCore 0.13.0 이상 필요. 시험 128항목 PASS, 노트북 설치 앱 4c1604f 확인.' },
      { type:'완료', title:'7부두 VesselCore 보기 P5 다듬기 (11-28 노트북 Claude, 14aa3c9)', desc:'VesselCore 선박 보기를 열면 72·73번에 보이는 배의 IMO가 VesselCore에 있을 때 그 배로 자동 접안(평소 7부두 장면·하역은 그대로) · 흘수 눈금(선수·중앙·선미 양현) · 밤 조명(갑판등·거주구 창·항해등) · 계류줄 4개 · 「이 배로 입항/출항 보기」(VesselCore 배 모델로 시뮬레이션, 돌아가면 같은 배로 보기) · 탱크 눌러 정보 카드. 흘수는 설계 흘수(AIS 자료에 흘수 없음). 시험 147항목·7부두 회귀 31종 PASS, 노트북 설치 앱 확인.' },
      { type:'이슈', title:'다음: 7부두 VesselCore 보기 P6 — 3대 PC 설치 확인 (박사 확인 후)', desc:'집·사무실 PC 설치 앱 업데이트 후 JI YUN 16 접안·화물창·평형수 화면 확인(노트북은 확인 완료). 실제 배는 아직 저장된 적하 상태 0개 — VesselCore Ship Technical에서 저장하면 고르고에 바로 나옴. 적하 상태 흘수·트림은 본선 복원성 자료가 오면. 노트북 pier7-qa 1종은 변경 전부터 실패(느린 시험 그리기).' },
      { type:'이슈', title:'다음 할 일 (11-26 Codex → Claude 인계)', desc:'① 같은 seed·화물 수로 7부두 선적 처리량과 빈 셔틀 반복을 다시 재고 병목 개선 ② N8 검수: 두 선석·여러 회차·저장 복원·AIS 전환·실제 GPU 30분 이상 ③ AIS 접안 추정·이탈, 승선 중 출항 시 하선 안내를 현재 구현과 자료로 확인. 인원 대기·화물 장부·장비 예약·해치 관문은 회귀 확인에 포함.' },
      { type:'완료', title:'세계지도 장소 9곳 3D 모형 · 확대 이미지 (11-24 Codex, 5517a89)', desc:'한국 포함 세계지도 장소 9곳 모형에 외벽·지붕·길·정원·수변 디테일. 번호 핀이나 장소 목록에 마우스를 올리면 같은 모형의 확대 이미지. 실제 페이지 5종과 집 PC 설치 화면 확인.' },
      { type:'완료', title:'센텀 VesselCore 실행 · 7부두 입항/출항 보기 · 크레인 경로 재시도 (11-24 Codex, 7bc5855·7db1e60)', desc:'센텀스카이비즈 35층에서 Windows 설치본 VesselCore를 연다. 7부두에 입항 보기·출항 보기, 두 크레인 경로 재시도, 회차를 넘길 때 끝난 운송·빈 야드 예약 정리. 저장본 재생에서 양하·선적 226개씩과 다음 회차 양하 6개 확인.' },
      { type:'완료', title:'7부두 현장 인원·검수 화면 N7B (11-17 Codex, c8419ce)', desc:'포맨 2·안전관리자 1·입출항 도선사, 인원 카드와 가까이 보기, 검수 기록(최근 300건·누적·현 회차 합계), 담당 크레인 표시, 손상 표시·포맨 알림, 인원이 가까우면 장비 대기.' },
      { type:'완료', title:'부산 7부두 3D 하역 N1~N7 (11-13~15 Claude, 592ed9f~dd40a0e)', desc:'부산 지도 7부두 진입·3D 부두(공통 ZLFZ 선박 모형), 실측 배치도, 고르고 1인칭·전체 보기, AIS 접안 선박 세션(없으면 72·73번 선석 무작위), 걸어서 오르는 갱웨이, 크레인 2기·창내 화물·폰툰/유압 해치, 야드 1,350칸, 에이프런 리치스태커 중계, 터그·도선선 입출항, 신호수·검수원·계류 인원, 작업 속도 1~8배.' },
      { type:'완료', title:'해운대 도서관 열람실 · 새 버전 시작 실패 시 되돌리기 (11-11~13 Claude, 5827310~1df65cf)', desc:'열람실 화면 보기/책 보기·확대, 회차별 소설 올리기(형식 무관·자동 쪽 나누기), 데미안·삼국지·초한지 연재. 새 버전이 켜지지 않으면 마지막으로 동작한 버전으로 자동 복귀.' },
      { type:'완료', title:'GREAT WENWU 추가 · 선박 크기 복구 · 자동차로 선박 이동 · 열차 직행 · 입장 연출 통일 (11-11 Claude, 02852ed)', desc:'AIS Ship Tracker에 GREAT WENWU(Vanuatu · IMO 9196826 · MMSI 577740000)를 OCEAN ACE 카테고리로 추가(clavef/ais PR #15 — main 머지는 Matt 승인 대기) · 고르고 29척 반영(실시간 API에 잡히기 전엔 위치 미수신) · 대한민국 지도: 지나다니는 선박은 원래 크기, 정박·접안만 작게 · 부산: 선박 클릭 시 고르고가 자동차로 선박 쪽 도로까지 이동 → 이동 연출 → 브릿지 · 대한민국: 열차가 자동차 환승 없이 그대로 장소로 진입 · 선박 입장 연출을 부산·대한민국·세계 모든 장소 입장에 동일 적용. 새 검사 entry-fx-qa 포함 관련 검사 PASS(korea-qa·movement-qa는 변경 전에도 동일 실패). 이 PC 설치 앱 fbf0d7f→02852ed 업데이트 확인.' },
      { type:'완료', title:'SNC LOGIX 경영진 사무실 · MATT PARK 단상 자리 (11-11 Claude, fbf0d7f)', desc:'스카이비즈 35층보다 넓은 24×14m·벽 4.8m 경영진 방, 단상 책상에 MATT PARK(차콜 정장·조끼·버건디 타이·금 배지). 열린 일: patch-ui-qa 불안정(Windows rename 경합 추정), library-rooms-qa 기대값 갱신.' },
      { type:'완료', title:'선박 이동 연출 · 호버 상세 카드 · 부산↔세계 이동 · 접안 선박 표시 (11-10 Claude)', desc:'선박 클릭 시 배를 향해 다가가는 연출 뒤 브릿지 입장 · 장소/선박에 마우스를 올리면 번호·이름·설명·업무 종류 카드 · 부산 「세계 지도로」/세계 「부산 지도로」 버튼 · 대한민국 지도 접안 선박은 ⚓ 표지+큰 이름표(호버로 접안 항구) · 부산 지도 접안 선박 고르고 크기로 확대, 겹치는 크레인은 비켜 세움. 한국 NPC 이름도 원래대로 복원(스카이비즈 35층만 아인슈타인·뉴턴·뤄지).' },
      { type:'이슈', title:'박사 확인 대기 (11-07~10 누적)', desc:'① 설치 앱 업데이트 후 G50 「AppData」 창이 사라졌는지 ② Gemini 웹 로그인 1회(Antigravity 설치→로그인 — G51·3번 NPC 실응답 미확인) ③ 설치 앱에서 패치 1건 실사용(G52) ④ 해운대도서관에 넣을 소설 파일 경로(등록 대기) ⑤ 모스크바 본사 표기 HEAD OFFICE vs HEADQUARTERS ⑥ 양식 칸 채우기(G30)용 박사 양식 파일.' },
      { type:'이슈', title:'알려진 실패 검사 (환경/기존 문제)', desc:'models-qa·records-qa(이 PC git 푸시 시간)·korea-qa(안내원 표시 대기)·movement-qa(CDP) — 변경 전 기준 커밋에서도 동일 실패로 확인, 회귀 아님. 다른 PC 실제 실행·물리 GPU FPS는 Codex 항목 전부 미검증.' },
      { type:'완료', title:'선박 클릭 → 브릿지 내부 입장 (11-10 Codex, 0b4bed7)', desc:'부산·대한민국·세계 지도 선박 표지를 누르면 그 배의 조타실(12×8, 파노라마 선창·조타륜·항해 콘솔·레이더·해도 테이블)로 입장. 선박 목록에서 브릿지 입장/위치 보기. 3지도 실제 클릭·모바일 390px·28척 6선종 검사 PASS, 설치 앱 업데이트 후 AKADEMIK KAZANIN 브릿지 실화면 확인. 장비 화면은 공간 연출(실제 항해 데이터 아님).' },
      { type:'완료', title:'센텀 학교·스카이비즈 35층 통합 (11-10 Codex, 846224b)', desc:'기초과학/TOEIC → 센텀고등학교 위치의 「센텀초중고」, 통관·보세사·위험물산업기사·PANDA·MAGE → 「센텀스카이비즈 35층」(240㎡, 기본의 3.43배, 업무 스테이션 7개). 국내 AI NPC = 아인슈타인 GPT · 뉴턴 Claude · 뤄지 Gemini. 빈 장소 5곳 제거, 번호 부산14·전국10·세계9=33개 연속, 기존 ID는 alias로 보존(자료·대화·기억 유지). 선박 목적지 줄 추가(cff31cf).' },
      { type:'완료', title:'AIS 최신 28척·6개 선단 연동 (11-10 Codex, 4ae73b9)', desc:'AIS Ship Tracker 변경 반영 — 22척 MMSI 필터 제거, 운영 API 일반 20+교와 8 = 28척. BOSKALIS·NORTH LNG 등 신규 선단, IMO/MMSI/호출부호/기국 표시. 오래된 위치를 현재 운항으로 단정하지 않음. 설치 서버 실제 API 28척 확인(목적지는 미수신 0).' },
      { type:'완료', title:'해외 사무실 8곳·현지 NPC·지역 건축 (11-09 Codex, 7d9d122·87f84b0)', desc:'모스크바·블라디보스토크·런던·파펜드레흐트·무르만스크·상하이·도쿄·바르셀로나에 실제 업무 사무실과 독립 현지 안내원 8명, 각 지역 건축 양식 내부. 설치 앱 실화면 확인.' },
      { type:'완료', title:'세계 지도 연출·품질 일괄 (11-08 Codex)', desc:'NASA 지구 렌더러(d1656d6) · 국가 간 이동=지구 궤도 비행(fe5ba1e) · 귀여운 비행기+국가별 3D 미니어처(38e8470) · 국내 지도 화풍 통일·크렘린·일본식 건축(43e67e1). 박사가 「유아스럽다」 평가 후 무광·석재 톤으로 교정. 설치 앱 숨김 창 문제(Hidden 실행이 원인) 복구.' },
      { type:'완료', title:'G52+ 작업 배정 옵션 1·2·3 · 왼쪽 장소 목록 · 상단 한 줄 메뉴 (11-08 Claude, 4cc2479·f7a4091·c5ab2c8)', desc:'MATT PARK 작업 배정 3슬롯+「검수 하지 않음」. GPT 구현이 Windows에서 조용히 read-only로 떨어지던 문제 수정(windows.sandbox=unelevated, 쓰기 범위 밖 차단 실측). 왼쪽 장소 목록(부산→대한민국→국가 번호 연속·접기/펼치기)과 오른쪽 위 한 줄 메뉴.' },
      { type:'완료', title:'G50~G53 (11-07 Claude Sonnet 5.5) + Gemini 3번 NPC', desc:'G50 「AppData」 창 제거(네이티브 codex.exe 직접 실행) · G53 AIS 선박 운항/정박 크기 차등 · G51 Gemini 웹 로그인(공식 Antigravity CLI agy, 약관 동의) · G52 MATT PARK 단계별 AI×모델×생각깊이 배정(구현은 GPT·Gemini도 허용) · 모든 장소 NPC를 GPT·Claude·Gemini 3명(78명). 병행 Codex: 자료함 검색·정렬, 해운대도서관, 내부 유형별 인테리어, 구형 지구·번호 목록.' },
      { type:'완료', title:'G45~G49 (11-06~07 Claude)', desc:'G45 바다 클릭 이동 차단·실제 KTX 선로로만 열차 주행 · G46 「대한민국」 표기·세계 핀 9곳(비행기 변신 비행) · G47 이름표 클릭 비행 복구 · G49 SNC LOGIX 「패치 센터」(MATT PARK) — 요청→계획→승인→구현→검사→GPT 검수→배포→되돌리기.' },
      { type:'완료', title:'G44 (11-06) 안내원이 엑셀 원본을 직접 본다', desc:'엑셀 첨부를 칸 정보(값·수식·음영·글자색·병합·열 너비·숨김)와 엑셀처럼 그린 시트 화면 그림으로 함께 전달(엑셀 없는 PC도). 실제 Claude·GPT가 수식·색·병합·숨긴 열 6문항 모두 정답.' },
      { type:'계획', title:'G43 (설계) SNC LOGIX 패치 센터 · MATT PARK', desc:'서울 영등포구 선유로 130 에이스하이테크시티3차. 고르고 안에서 요청→계획→구현→검사→GPT 검수→박사 배포→되돌리기. 박사 결정 대기(구현 전).' },
      { type:'완료', title:'G42 (11-06) 첨부 때문에 대화가 막히는 악순환 해결', desc:'사무실 출입국 작업이 .xls 첨부를 못 읽어 계속 실패 → 못 읽는 첨부는 건너뛰고 이유 안내, 첨부 × 빼기, .xls를 엑셀 없이 직접 읽기(실제 파일 299칸 일치), 엑셀 음영 보기·칠하기(.xls 양식 포함), 엑셀 잠금 파일 동기화 제외. 실제 Claude·GPT 확인.' },
      { type:'완료', title:'G41 (11-06, 사무실 GPT) 3PC×2AI 공통 작업 규칙', desc:'어느 PC·AI든 같은 순서로 이어받고 배포하는 WORKFLOW.md·준비 스크립트.' },
      { type:'완료', title:'G40 (11-06) 안내원 파일 만들기 + Claude 생각 깊이', desc:'안내원이 엑셀(새로·첨부 양식 칸 채우기, 서식 유지)·워드·PPT·PDF를 만들어 자료함에 저장, 답 아래 열기 단추. 실제 Claude Opus·GPT로 양식 채우기+PPT+PDF 생성 후 엑셀로 열어 확인. Claude도 생각 깊이(낮음~최대) 선택.' },
      { type:'완료', title:'G39 (11-06) 늘 보이는 업데이트 단추', desc:'왼쪽 「⟳ 업데이트」 → 지금 버전·업데이트 확인·최신으로 업데이트. 동기화 창에 자동 동기화 설명.' },
      { type:'완료', title:'G38 (11-06) 스캔 PDF 인식 — poppler 없이', desc:'큰 스캔 PDF(여권 20명 7.4MB)를 Claude가 pdftoppm 없음으로 못 읽던 문제 → 고르고가 Windows 내장 기능으로 쪽 그림을 만들어 Claude·GPT에게 그림으로 읽게 함. 실제 20쪽 스캔 PDF로 이전 실패/새 방식 20명 전원 확인.' },
      { type:'완료', title:'G37 (11-06) 안내원 AI 모델 선택', desc:'안내원 창에서 모델 고르기 — Claude 구독: Opus 5.5(기본)·Sonnet 5.5·Haiku 5.5 / GPT: 계정 모델 목록 + 생각 깊이. 장소별 저장·모든 장소 적용, 답마다 쓴 모델 표시. 실제 계정으로 Opus·Sonnet·GPT-6-Astra 답 확인.' },
      { type:'완료', title:'G36 (11-06) 안내원에게 맡긴 일 정리 — 작업함·업무함', desc:'첫 요청으로 작업 제목 자동, 진행 상태(진행 중·검토 필요·보류·완료), 답을 「⭐ 결과로 저장」 → 그 장소 자료함에 .md 파일(3 PC 동기화). 대화창 작업함(검색·상태별), 지도 위 업무함(장소·상태·날짜별, 선박별, 이어서 맡기기 → 그 장소 건물·대화창으로). Claude 로그인 노트북 실기 재확인(실제 응답 4초).' },
      { type:'완료', title:'G35 (11-06) 선박 축소·위치 표지 + G34 미비분 보완 + Claude 로그인 수정', desc:'선박 모형 축소(부산 0.28·한반도 0.25·세계 가변), 모든 지도에 선단 색 위치 표지(장소 이름표 위, 누르면 그 배로)·지도 이동 시 즉시 표시. G34 검사 미완분 실제 실패 3건 정정(광안대교 끼임=실제 결함). 구름·부산 바다 물결·해안 거품. Claude 로그인: 예전 Claude Code 자동 업데이트·로그인 창 실행 방식 교체·실패 이유 표시.' },
      { type:'이슈', title:'사무실 PC Claude 로그인 실기 확인 대기', desc:'노트북에서는 재현 안 됨(정상). 사무실 PC에서 업데이트 후 「로그인」 → 안 되면 화면에 뜨는 이유 문구 확인.' },
      { type:'완료', title:'1차 빌드 — 부산 지도 + 에이전트 고르고', desc:'지형·오브젝트 1094개 생성, 업무 존 2곳(센텀 사무실 / 부산출입국·외국인청) 배치, 헤드리스 브라우저 실검증(콘솔 오류 0).' },
      { type:'완료', title:'Codex 항목4 BLOCK 3건 수정 (22bbe3a)', desc:'패널 입력 격리·초기화, ?at 스폰 검증, ?open ID 검증. tools/qa.html 시나리오 A–F 전부 통과, 기본 스폰→두 문 픽셀 BFS 도달.' },
      { type:'완료', title:'v1 스냅샷 고정 (fe91e36)', desc:'재설계 전후 비교용 — /claude/previews/agent-gorgo/v1/' },
      { type:'완료', title:'AGENT-GORGO-2 R1 Thesis → Codex R1 Antithesis BLOCK', desc:'지역 분할·중앙동 선행·두 대교 배경·v2 별도 URL은 PASS. 배율 계약·렌더 앞뒤 규칙·OSM 라이선스 범위·게이트 기준은 BLOCK.' },
      { type:'보류', title:'AGENT-GORGO-2 R2 Thesis (그래픽 재설계) — 보류', desc:'디렉터 지시로 현재 아기자기한 그림체 유지가 우선. R2(32px·3/4 시점·중앙동 동네맵)는 보류. internal/notes/2026-11-03-agent-gorgo-2-r2-thesis.md' },
      { type:'핵심', title:'부산 실측 지형으로 지도 전면 교체 + 진해 신항 CFS (a7e25b4)', desc:'OSM 실측 해안선·강·산림·시가지·간선도로·부산시 경계 → 300×214 타일(1칸≈140m). 진해 신항 서컨테이너부두(DGT)~해운대·송정. 업무 존 3곳: 센텀 사무실 / 중앙동 출입국청 / 신항 CFS(창원 진해). 광안대교=현수교·부산항대교=사장교, 부산↔경남 경계 점선, M키 부산 전도. 지도 데이터 © OpenStreetMap contributors(ODbL).' },
      { type:'이슈', title:'Codex 사후 검수 대기 — 실측 지형 교체', desc:'디렉터 우선 지시로 판정 전 구현. 검수 요청서 internal/notes/2026-11-03-agent-gorgo-director-override-real-terrain.md' },
      { type:'핵심', title:'기준 버전 전환 — GORGO EARTH 3D (레포 agent-gorgo-earth)', desc:'11-04 박사 선택. Three.js 3D 부산 실측 지형, Windows 설치형(로컬 서버 + Edge 앱 창), 3대 PC 자료 Git 동기화, AI 연결 창, 업무 카드(G10), 한반도 지도(G11). 11-05부터 Claude 전면 인수.' },
      { type:'완료', title:'G12 전국 ⇄ 부산 확대·축소 이음새 (9929144)', desc:'처음 화면 = 전국 지도. 부산에 들어가면 부산 상세 범위(부산 + 신항 CFS)로 확대 → 같은 구도로 부산 상세 지도. 되돌아가면 한반도로 축소.' },
      { type:'완료', title:'G13 센텀 스카이비즈에서 가만히 서서 시작 (811dcf7)', desc:'두 지도 모두 시작 위치 = 센텀 스카이비즈. 시작 카메라 비행 제거, 창 활성화 클릭은 걷기 무시.' },
      { type:'완료', title:'G14 핀 클릭 → 부산 자동차 · 전국 기차 (03682bc)', desc:'부산: OSM 도로망 다익스트라로 실제 도로를 따라 자동차 이동(2~6초). 전국: 주요 철도 축 모식도를 따라 기차 이동(3~8초), 지나갈 때 선로가 깔린다.' },
      { type:'완료', title:'G15 메뉴 지도 전환 버튼 + 전국 지도는 기차로만 (9974526)', desc:'「빠른 이동」 아래 ⇄ 전환 버튼(부산: 한반도 지도로 / 전국: 부산 상세 지도로). 전국 고르고 = 기관차 + 객차 2량(WASD 50km/s · 클릭 · 핀 모두 기차). 부산은 걷기 + 핀 자동차.' },
      { type:'완료', title:'G16 전국: 방향키 = 자동차 · 클릭 = 고속열차 (1f91c5e)', desc:'4량 고속열차(유선형 노즈·창문 띠·남색 줄무늬·팬터그래프·대차, 로고 없음)로 지도 클릭·핀·목록 이동. 방향키는 자동차. 차창 유리화.' },
      { type:'완료', title:'G17 전국 산업 장소 콘텐츠 중복 해소', desc:'이천=반도체·DRAM, 고리=전력·원자력, 울산=2차전지, 아산=디스플레이·OLED, 포항=철강·일관제철, 온산=철강·제련·아연 제련. Knowledgeverse ?area=&node= 딥링크.' },
      { type:'완료', title:'G18 중복 정리 — 온산 삭제 · 부산세관 링크 분리', desc:'철강·제련 유니버스는 포항제철소에서만. 부산세관의 통관 마스터/보세사 뷰어를 서로 다른 화면으로 분리. 모든 콘텐츠 주소 중복 검사 추가.' },
      { type:'완료', title:'G19 부산 콘텐츠는 그 장소에서만', desc:'전국 지도 부산 핀 = 곧장 부산 지도로(목록 없음). 부산 지도에 콘텐츠 장소 8곳(부산대·BIFC·영화의전당·콘서트홀 등, OSM 좌표) 추가, 도착해야 콘텐츠 창이 열림.' },
      { type:'완료', title:'G20 건물 내부(기본 로비) + 장소별 콘텐츠 고정', desc:'장소에 들어가면 고르고가 로비 안으로 — 키오스크 화면에 제목만, 자료함, 나가기 문. 포항에서는 철강·제련만(영역 메뉴 고정). 설명 문구 제거.' },
      { type:'완료', title:'G21·G22 Claude 구독 연결 + 계정 바꾸기 (b174322 배포)', desc:'공식 Claude Code 경유로 Claude 구독(Pro/Max) 분석 — API 요금 없음. AI 연결 칸에 로그인 계정 표시, 「계정 바꾸기」(ChatGPT=시크릿 창, Claude=이메일 미리 입력). 전체 검사 8/8 PASS 후 설치 앱 배포.' },
      { type:'완료', title:'설치 앱 배포 — codex 채널 9207504 (G10~G20)', desc:'전체 검사 8/8 PASS 후 설치 앱 채널을 최신으로 갱신. 새 PC는 기존 설치 ZIP(setup-2026.11.04-ai1)으로 설치하면 최신 앱을 받는다. 프로그램 안 AI 연결에서 로그인.' },
      { type:'완료', title:'G24·G25 독립 프로그램(.exe) 전환', desc:'Edge 창 대신 전용 데스크톱 프로그램(Electron) — 브라우저 계정·동기화·자동 로그인이 끼어들지 않고, 창을 닫으면 서버도 멈춘다. 첫 실행 설정을 프로그램 안에서.' },
      { type:'완료', title:'G26~28·31 상주 안내원 + 대화로 일 맡기기', desc:'건물 로비 데스크의 안내원에게 말을 걸면 대화창. 대화 1개 = 업무 카드(3대 PC 동기화), 파일 끌어놓기 첨부, 「기억하기」로 장소별 작업 노트 학습.' },
      { type:'핵심', title:'G32 안내원 2명 — 1번 GPT · 2번 Claude (로그인된 AI만 보임)', desc:'모든 업무 장소 로비에 1번 「도윤 · GPT」, 2번 「하랑 · Claude」. 이 PC에서 로그인된 AI의 안내원만 나타나고, 아무도 없으면 로그인 안내. 「오늘 넣은 자료 N건 첨부」·「자료함에서 첨부」로 넣어 둔 서류를 바로 맡긴다. 엑셀·워드·한글(doc/xls/hwp 포함)·PDF를 읽는다. 실측: 센텀 사무실에 넣은 ZHONG LING FA ZHAN 입항 서류 8건 → Claude 88초·GPT 58초에 선박 정보 표 + 서류 간 불일치(승객 수 1/NIL, 항차 02/001, 보건신고서 공란) 정리.' },
      { type:'완료', title:'G33 프로그램 안에서 새 버전 받기', desc:'새 버전이 올라오면 화면 위에 「새 버전이 나왔어요 (N건) · 업데이트」 단추 → 바뀐 내용 확인 → 「지금 업데이트」 → 프로그램이 잠깐 닫혔다가 자동으로 다시 켜진다(실측 2초). 켠 뒤 5초·30분마다 확인, 자료·대화·로그인 유지, 재설치 불필요.' },
    ],
    milestones: [
      { date:'2026-11-03', title:'프로젝트 #14 신설 — AGENT GORGO WORLD 부산편', desc:'디렉터 지시로 지도·캐릭터 미적 부분 먼저 구현. 업무 모듈은 순차 추가 예정.', isCore:true },
      { date:'2026-11-04', title:'기준 버전 GORGO EARTH 3D 채택 · 설치형 배포', desc:'Windows 설치 ZIP(private Release), 3대 PC 자료 동기화, AI 연결 창.', isCore:true },
      { date:'2026-11-05', title:'Claude 전면 인수 · 전국 기차 ⇄ 부산 확대 전환', desc:'G12~G15: 전국 지도 시작, 확대·축소 이음새, 센텀 시작, 부산 자동차·전국 기차, 메뉴 전환 버튼.', isCore:true },
      { date:'2026-11-05', title:'안내원에게 말 걸어 일 맡기기 — 1번 GPT · 2번 Claude', desc:'G26~G32: 로비 상주 안내원, AI 대화 작업, 엑셀·워드·한글·PDF 서류 읽기. 실제 입항 서류 8건으로 두 AI 모두 정상 동작 확인.', isCore:true },
      { date:'2026-11-07', title:'G50~G53 · Gemini 3번 NPC · MATT PARK 작업 배정', desc:'AppData 창 제거, 선박 크기 차등, Gemini 웹 로그인, 단계별 AI/모델 배정.', isCore:true },
      { date:'2026-11-08', title:'NASA 지구 · 궤도 비행 · 장소 목록 · 국내 화풍 통일', desc:'Codex 지구/비행/미니어처, Claude 장소 목록·상단 메뉴·작업 배정 옵션.', isCore:true },
      { date:'2026-11-10', title:'센텀 통합 · AIS 28척 · 선박 브릿지 · 해외 사무실 8곳', desc:'Codex 연속 배포(codex 28ec2b2). 이후 작업은 이 기준에서 이어받는다.', isCore:true },
      { date:'2026-11-11', title:'AIS 29척(GREAT WENWU) · 선박 자동차 이동 · 열차 직행 · 입장 연출 통일', desc:'Claude 배포(codex 02852ed): 부산 선박 클릭=자동차로 이동, 대한민국 열차 그대로 장소 진입, 모든 지도 장소 입장에 선박 이동 연출. SNC LOGIX 경영진 사무실(fbf0d7f).', isCore:true },
      { date:'2026-11-15', title:'부산 7부두 3D 하역 N1~N7', desc:'Claude(집 PC): 크레인 2기·창내 화물·해치 덮개·야드·에이프런 중계·터그/도선선 입출항·현장 인원(newton dd40a0e).', isCore:true },
      { date:'2026-11-17', title:'7부두 현장 인원·검수 화면 N7B', desc:'Codex: 포맨·안전관리자·도선사, 검수 기록, 손상 표시(codex c8419ce).', isCore:true },
      { date:'2026-11-24', title:'센텀 VesselCore 실행 · 7부두 입출항 보기 · 세계지도 장소 모형', desc:'Codex 배포(codex 5628b74). 11-26 Claude가 newton을 이 기준으로 맞추고 이어받음.', isCore:true }
    ]
  },
  {
    id: 'ai-question-logger',
    no: 15,
    name: 'AI 질문 기록기',
    subtitle: '내 PC 브라우저에서 AI 웹 서비스에 보낸 질문을 시각·카테고리·주제로 기록하고, 근무시간 외 사용을 표시하는 브라우저 확장',
    icon: 'shield',
    platform: '브라우저 확장 (Chrome · Edge, Manifest V3, 압축해제 로드) · 외부 전송 없음',
    status: 'in-progress',
    start: '2026-11-12',
    latest: '2026-11-13',
    progress: 80,
    summary: 'Claude·ChatGPT·Gemini 등 AI 웹 서비스에서 실제로 전송된 질문만 골라 날짜·시각(KST)·카테고리·주제(앞 80자)·사이트를 이 PC 브라우저 저장소에만 기록한다.\n'
           + '평일 08:30~18:00 밖(출근 전·퇴근 후·주말·고정 공휴일)에 쓰이면 화면 경고창·윈도우 알림·빨간 배지로 표시해 개인 AI 계정의 무단 사용을 알아챈다.\n'
           + '노트북에서 만들고 사무실 데스크탑 Chrome·Edge 양쪽에 설치. 바탕화면 「AI 질문 기록기」 바로가기로 전체 기록 화면을 바로 연다.',
    method: '콘텐츠 스크립트가 Enter·전송 버튼 뒤 0.7초 내 입력창이 비면 「전송됨」으로 판정(한글 IME 대응, 5초 중복 제거) → 키워드 점수제 로컬 분류(13개 카테고리) → Asia/Seoul 기준 근무시간 판정. 기록 화면에서 날짜·카테고리·검색 필터, CSV(엑셀 한글 BOM) 내보내기.',
    stack: ['JavaScript', 'Chrome Extension MV3', 'chrome.storage', 'Notifications API'],
    stackDetail: [
      { area: '전송 감지', tech: 'Content Script (Vanilla JS)', how: '입력창(textarea·contenteditable) 스냅샷과 전송 후 입력창 변화로 실제 전송만 기록. 사이트 구조가 바뀌면 선택자(COMPOSER_SEL/SEND_SEL)만 보정.' },
      { area: '시간 판정', tech: 'Intl.DateTimeFormat (Asia/Seoul)', how: 'PC 시간대와 무관하게 한국시간으로 근무시간·주말·고정 양력 공휴일 판정.' },
      { area: '저장·알림', tech: 'chrome.storage.local · chrome.notifications', how: '기록은 브라우저 안에만 저장(브라우저별 별도), 근무시간 외 사용 시 윈도우 알림 + 아이콘 배지 카운트.' }
    ],
    issues: [
      { type:'완료', title:'대시보드 질문 내역 화면', desc:'프로젝트 상단에서 CSV/JSON 가져오기, 날짜·사이트·카테고리·질문 검색, 근무시간 외 필터, 페이지 이동, CSV 저장. 가져온 기록은 현재 브라우저에 보관. 실제 기록기 자동 연결은 설치 PC에서 연결 코드 추가 후 확인 필요.' },
      { type:'완료', title:'사무실 데스크탑 Chrome·Edge 설치', desc:'두 브라우저에 압축해제 확장으로 로드, 소유자 번호(가림 표시용) 저장. 바탕화면 바로가기(Edge 기록 화면) 생성.' },
      { type:'완료', title:'Claude 웹 전송 감지 실사용 확인', desc:'Edge의 claude.ai에서 질문 전송 → 기록 화면에 표시 확인(2026-11-12).' },
      { type:'예정', title:'ChatGPT·Gemini 등 나머지 사이트 실사용 확인', desc:'대상 9개 사이트 중 Claude 외에는 아직 실제 전송으로 확인 전. 브라우저 내장 사이드 패널(Edge Copilot·Chrome Gemini 버튼)은 대상 아님.' }
    ],
    milestones: [
      { date:'2026-11-13', title:'대시보드 질문 내역 조회 구현', desc:'파일 가져오기와 검색·필터·CSV 저장 브라우저 검증 완료. 기존 확장용 읽기 연결 코드와 설치 도구 제공. 실제 확장 소스 부재로 설치 PC 자동 연결은 검증 전.', isCore:true },
      { date:'2026-11-12', title:'프로젝트 #15 신설 — AI 질문 기록기 v1.2.0', desc:'노트북 Claude 세션에서 제작 → 사무실 데스크탑 Chrome·Edge 설치, Claude 웹 기록 동작 확인.', isCore:true }
    ]
  },
  {
    id: 'maditeo',
    no: 16,
    name: '마디터 (Maditeo)',
    subtitle: '마디 단위로 비트를 만들고 곡으로 이어 붙이는 Windows용 음악 제작 앱',
    icon: 'music',
    platform: 'Windows 데스크탑 앱',
    status: 'in-progress',
    start: '2026-11-27',
    latest: '2026-11-28',
    summary: '가제 마디터. 마우스와 컴퓨터 키보드로 드럼과 음표를 찍고, 피아노·기타·808을 얹은 루프를 벌스와 훅으로 편곡하는 개인 작곡 도구다. 현재 아이디어와 설계를 정리하고 있다.',
    method: '다음 설계 단계는 Windows에서 4마디 입력, 악기 교체, 반복 재생과 WAV 출력을 검증할 기준을 정하는 것이다.',
    issues: [
      { type:'예정', title:'첫 실사용 버전 범위 확정', desc:'피아노 롤, 드럼·808 편집, 재생 중 악기 미리 듣기를 우선 검토한다. 저장한 곡을 다시 열어 같은 소리로 편집하고 WAV로 내보내는 흐름을 수용 기준에 포함한다.' },
      { type:'예정', title:'Windows 오디오 검증 계획', desc:'Tauri와 Web Audio를 출발점으로 SoundFont 재생, USB MIDI 입력 지연, 외부 샘플을 포함한 프로젝트 저장 방식을 검토한다.' }
    ],
    milestones: [
      { date:'2026-11-28', title:'프로젝트 #16 등록 · 데스크탑 인계', desc:'설계 문서와 다음 검증 항목을 비공개 저장소에서 이어갈 수 있도록 정리했다.', isCore:true },
      { date:'2026-11-27', title:'가제 마디터 · 초기 설계 기록', desc:'Windows용 개인 작곡 도구의 초기 제작 가능성과 MIDI·음원 확장 계획을 기록했다.' }
    ]
  },
  {
    id: 'vesselcore',
    no: 17,
    name: 'VesselCore',
    subtitle: '컨테이너 양적하 계획, 관계기관 서류, 선박 기술자료, AIS 추적을 한곳에서 여는 Windows 앱',
    icon: 'ship',
    platform: 'Windows x64 데스크탑 앱',
    status: 'in-progress',
    start: '2026-11-18',
    latest: '2026-12-30',
    link: 'https://gmpark-creator.github.io/vesselcore-releases/',
    summary: 'VesselCore 0.28.1을 Windows 설치본과 자동 업데이트 채널로 배포했다. CSP, Port Formalities, Ship Technical, AIS Ship Tracker, 입출항신고, Bridge View의 여섯 작업 화면을 제공한다. 0.28.1부터 선적항이 둘 이상인 플랜의 General Stowage Plan은 양하항이 같아도 선적항별로 색을 나눈다. 12-29에는 MAO GANG QUAN ZHOU(2,206 TEU)를 CSP에 넣었다 — 칸은 부산 검수업체 CASP DEF, 위치는 조선소 컨테이너 배치도, 스택 중량은 TCD로 만들고 검수업체 GSP·TCD 용량과 칸 단위로 맞췄으며, 018E 부산 PRE 플랜(915개)을 첫 분석 플랜으로 넣었고, 같은 날 검수업체 FINAL PLAN 메일의 출항 최종 플랜도 넣어 SOF 실측 흘수로 검증했다(입항 실측 + 부산 선적 89개 → 출항 예측 F 7.54/A 8.28, 실측 F 7.6/A 8.3). 이 배의 거주구 뒤 선미루 40′ 전용 bay와 검수업체 EDI의 선적항을 그리도록 고친 0.29.0은 노트북 설치를 마쳤고 공개 게시는 박사 확인 대기다. 12-21에는 YUAN RUI JI YUN 052E의 닝보 출항 플랜(333개)을 칸 단위로 옮기고, 부산 40HC 151개를 선미 끝단 4단 없이 갑판에 배치한 CSP 플랜(484개·959 TEU)을 만들어 모든 PC에 동기화했다(같은 날 만든 162개 버전은 대체). 12-23에는 부산 검수업체 베이플랜(PDF 31쪽·PRE.EDI 484개)을 점검해 부산 151개가 모두 맞게 들어간 것을 확인하고, 그 플랜을 그대로 가져와 12-21 계획안을 대체했다. 12-18에는 연구선 FEDOR KOVROV의 일반배치도를 판독해 Ship Technical에 제원·갑판 높이·선실 44명 배치·방 면적·3D 외형을 추가했다. 12-17에는 세관 승선신고서의 직책(선장 고정)·관계(3종 선택)·업체부호·우편번호 기본값과 방문대상자 이어 쓰기를 넣었고, 12-16에는 FENG HAI를 CSP와 Ship Technical에 추가했다. 입출항신고는 MCIQ 신고 화면 13장에 넣을 값과 출처를 배별로 정리하고, CSP 적재 플랜에서는 선수·선미 흘수를 예측한다.',
    method: '자료 건수는 2026-12-04 노트북 실사용 작업공간의 스냅샷이다. 시험용 자료는 집계에서 제외했다. 업무 원본과 인원 기록은 로컬 및 비공개 작업공간에서 관리한다.',
    inventory: [
      { area: 'CSP · 선박 정의와 플랜', detail: '선박 정의 3척·개정 7건(활성 1건), 저장 플랜 3건(CLL 기반 2건, BAPLIE 1.5 입력 스냅샷 1건). 선박 제원·베이/열/단·20′/40′ 슬롯·해치·거주구·스택 중량·적재 규칙과 개정 이력을 관리한다.' },
      { area: 'CSP · 흘수 예측', detail: '적재 플랜의 컨테이너 무게(VGM)와 bay LCG에 평형수(탱크별 %)·연료유·경유·윤활유·청수·상수를 더해 선수·선미 흘수, 트림, 배수량과 대략 범위를 계산한다. 본선 정수력표가 없으면 LBP·폭·설계 흘수·DWT로 근사하고, 실측 흘수로 경하중량과 무게 중심을 보정한다. 선택하면 GSP·통합 적재도에 예상 흘수를 표시한다. YUAN RUI JI YUN 051E 부산 290개 플랜으로 확인했다.' },
      { area: 'CSP · 입력과 출력', detail: 'BAPLIE EDI, CASP ASC·DEF, 일반배치도·STOWAGE/Bay Plan PDF·스캔, CLL Excel/CSV, 스택 중량표와 선박 사양을 읽는다. GSP·베이플랜·해치도·화물 목록과 SVG·PNG·PDF·DXF·CSV·JSON, 근거가 있는 EDI/ASC 교환 파일을 생성한다. 작업공간에서 CSP 원본·첨부 블롭 17개를 확인했다.' },
      { area: 'Ship Technical · 선박·도면', detail: '선박 6척, 도면 대장 25건. 일반배치도 6, 컨테이너 배치도 4, 용적도 4, 탱크 용량표 3, 선박 자료표 7, 기타 자료 1건이다. 도면·증서 대장이 참조하는 작업공간의 고유 보관 파일은 67개다.' },
      { area: 'Ship Technical · 증서·치수', detail: '증서·공식 확인서 등 대장 43건과 참고자료 5건. 등록·톤수·선급·안전구조/설비/무선·만재흘수선·ISM/ISPS·MLC·환경·위생·최소안전승무·장비 자료를 관리한다. 치수표에 주요 제원 16개와 장비·용량·문서 근거 등 추가 항목 70개를 기록했다.' },
      { area: 'Ship Technical · 탱크·3D', detail: '탱크 대장 5척에 탱크·구획 215기와 화물창 13개가 있다. 평형수, 연료유, 경유, 청수, 윤활유, 슬러지·빌지·오수와 기타 구획을 포함한다. 도면 연결 자료 2척과 GA 기반 외형 3D를 확인했다. GEO ENERGY에는 밀봉 담수 밸러스트·기타 탱크 10기, 항해·통신 장비와 추가 증서를 등록했다.' },
      { area: 'Ship Technical · 복원성·PSC', detail: '복원성·종강도 계산 모듈에 정수력·KN 곡선·경하중량·탱크 FSM·적하 상태·허용 전단력/모멘트 자료를 넣을 수 있다. 이 작업공간에는 실선 계산용 복원성 자료와 저장 적하 상태가 아직 없다. PSC 앱 화면은 대표선 1척의 4개 구역과 점검 사례를 표시한다. KR 2025년 1분기 PSC 보고서의 추출 항목 1,111건은 외부 업무자료로 관리한다.' },
      { area: 'Port Formalities · 관계기관', detail: '세관 내·외국인 승선신고서, 항만공사 부두출입증 신청 묶음, 출입국 선원명부 및 EDI 정정·삭제 신청서의 5개 유형을 지원한다. 여권·명부·PDF/사진에서 읽은 인원 후보, 항만·국적·직책·일자와 작업 이력을 관리하고 Excel·PDF·HWP를 만든다. 부두출입증 동의서 명단은 한글(HWP)과 PDF를 함께 저장한다. 원본 양식 폴더가 있는 PC의 원본 양식을 비공개 저장소로 다른 PC와 함께 써서 어느 PC에서나 같은 서식·업체부호·주소가 들어간다. 업체 정보는 「기본 (기존 양식)」 고정값과 이름을 붙여 저장한 값 중에서 고르고, 동의서 표지는 내 이름·서명(원본 그대로)과 다른 신청자 이름·서명 그림 중에서 고른다. 업체 정보·신청자·세관 방문대상자는 PC 간 동기화된다.' },
      { area: '입출항신고 · MCIQ 13화면', detail: 'MCIQ(PLISM 입출항민원신고)의 입출항보고 6장·선박보안정보 2장·선박평형수 3장·선박보건상태 2장을 캡처 화면 그대로 다시 그리고, 넣을 값을 칸 안에 적은 뒤 출처별 음영을 따로 칠한다. 칸을 누르면 근거·입력 방법이 열린다. 출처는 Ship Technical 증서·치수·탱크 대장, 선원명부, 신고업체 정보, 항차 입력, 본선 Pre-docs(Port of call·선용품·NIL·선원휴대품·체온 점검)이고 자료에 없는 값은 확인 필요로 남긴다. GEO ENERGY 예시본: 증서 48·선원명부 19·Pre-docs 7·신고업체 17 칸, 확인 필요 25 칸. Port of call로 선박보안정보 기항지 리스트(MCIQ 업로드 엑셀, 원본 양식과 같은 구조)를 만든다.' },
      { area: 'AIS Ship Tracker · 외부 데이터', detail: '온라인 All Fleets 화면을 앱에 불러와 일반·교와 선단의 위치와 항적을 조회한다. 위치 데이터는 연동 서비스에서 들어온다. Agent Gorgo 7부두는 VesselCore의 읽기 전용 CLI로 선체·상부 구조·화물창·탱크 모델을 받는다.' },
      { area: '저장·동기화', detail: '비공개 GitHub 작업공간에 CSP 선박 정의·개정과 저장 플랜, Ship Technical 도면·증서 원본과 치수·탱크 자료를 동기화한다. CSP 입력 원본·생성 산출물은 각 PC에서 보관한다. 관계기관 작업 기록은 별도 저장 단위를 쓰며 도면·증서 원본은 SHA-256으로 식별한다.' }
    ],
    stack: ['Electron', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Three.js', 'PDF.js', 'Tesseract.js', 'Playwright'],
    stackDetail: [
      { area: 'Windows 앱·UI', tech: 'Electron, Node.js, JavaScript, HTML5, CSS3, Lucide, Pretendard', how: 'Electron 44.10.2가 Windows 창·파일 대화상자·앱 IPC·AIS WebContentsView를 제공한다. JavaScript·HTML/CSS로 화면을 구성하고 Lucide 아이콘과 Pretendard 글꼴을 쓴다.' },
      { area: '선박·양적하 계산', tech: 'TypeScript, Node.js', how: 'TypeScript 5.9.3으로 EDI/ASC/DEF 파서, 선박 정의, 플랜 매칭·작업량·산출 엔진을 작성했다. 순수 코어와 Node 작업공간·서비스·CLI 계층으로 나뉜다.' },
      { area: 'PDF·도면·OCR', tech: 'PDF.js, Tesseract.js, WebAssembly, Canvas', how: 'pdfjs-dist로 PDF 글자층과 도면 선분을 읽고 페이지를 그린다. Tesseract.js의 내장 영문·OCR-B 모델로 스캔 증서, 탱크 번호, 여권 MRZ 등을 판독한다. OCR 후보는 원본과 대조한다.' },
      { area: '2D 도면·CAD·3D', tech: 'SVG, DXF, Three.js, WebGL, AutoCAD Core Console', how: '프로그램에서 평면·측면·해치·베이와 CAD 도면을 생성한다. Three.js 0.187.0으로 선체·상부 구조·컨테이너·탱크와 액면을 렌더링한다. DXF 재개방 검증에 AutoCAD Core Console을 사용한다.' },
      { area: 'Excel·PDF·HWP 양식', tech: 'fflate, PDF-Lib, @pdf-lib/fontkit, cfb, i18n-iso-countries, PowerShell, C#', how: 'Node 판독기로 XLSX·XLS/BIFF8·CSV를 읽고 ZIP/XML 양식을 채운다. PDF-Lib과 fontkit으로 PDF를 출력한다. cfb 및 PowerShell/C#의 Windows 구조적 저장소 도구로 HWP 양식을 처리하고 국가 코드 라이브러리로 국적 표기를 맞춘다.' },
      { area: '자료 추출·교차검증', tech: 'Python, PyMuPDF, openpyxl, Pillow, ezdxf', how: 'Python은 개발·자료 처리 도구로 사용했다. PyMuPDF로 도면·써티·PSC PDF를 추출하고 검증하며 openpyxl로 Excel을 대조·생성한다. Pillow는 GEO ENERGY 스캔 확대·확인, ezdxf는 DXF 검증에 썼다.' },
      { area: '저장과 계정 연동', tech: 'JSON, SHA-256, gzip, GitHub API, GitHub CLI', how: '파일 기반 작업공간의 정의·플랜·원본 및 기록을 버전 관리한다. GitHub CLI 로그인과 비공개 저장소의 GitHub API로 스냅샷과 내용 지문으로 식별한 원본을 동기화한다.' },
      { area: '빌드·설치·업데이트', tech: 'npm, tsc, esbuild, electron-builder, NSIS, electron-updater, GitHub Releases, GitHub Actions', how: 'tsc와 esbuild로 컴파일·번들링하고 electron-builder와 NSIS로 Windows x64 설치 파일을 만든다. electron-updater는 공개 릴리스의 latest.yml과 설치 파일을 사용한다. GitHub Actions가 검증한 고정 설치 링크도 갱신한다.' },
      { area: '테스트·개발 협업', tech: 'node:test, Playwright, Git, PowerShell, Codex, Claude', how: '파서·계산·동기화는 node:test, 설치본·원본 열기·3D·화면 조작은 Playwright로 검증한다. Codex와 Claude가 설계·구현·검수를 나눴고 Git 브랜치와 작업 인계 문서로 변경을 기록했다.' }
    ],
    issues: [
      { type:'완료', title:'MAO GANG QUAN ZHOU 023W 부산 선적 플랜 40′ 410개 (12-30 노트북, Claude)', desc:'블라디보스토크 출항 화물 264개를 옮기지 않고 부산 40′ 410개를 창내 332·갑판 78로 배치했다. 중국행 화물이 있는 BAY 02·10·30을 비워 중국 양하 때 부산 화물을 옮길 일이 없다. 부산 화물 무게는 적하 순중량 1,950 t의 평균에 공컨 3.8 t을 더한 개당 8.56 t이다. 공컨 무게·하이큐브·양하항은 가정이라 선적 목록을 받으면 교체한다.  크레인 2대의 예상 작업 시간이 같도록(각 약 11시간 반) 갑판 화물을 나눴고, 통합 적재도는 20피트와 40피트를 색으로 구분했다. 통합 적재도·GSP·Bay Plan·3D 그림을 바탕화면에 두었다.' },
      { type:'완료', title:'MAO GANG QUAN ZHOU 018E 부산 출항 최종 플랜 · 흘수 검증 (12-29 노트북, Claude)', desc:'가장 최근 카고 작업(018E 부산, 10-13 출항)의 검수업체 FINAL PLAN 메일 첨부(출항 EDI·ASC·베이플랜 26쪽·출항/선적 요약·해사검수 선적 순서표·손상 보고)를 새 CSP 정의로 다시 만들었다. 915개가 EDI·ASC·베이플랜 PDF·요약·순서표에서 모두 같고, PRE와 비교하면 같은 89칸 안에서 부산 선적 88개의 칸 배정이 바뀌었다. SOF 입항 실측(F 6.9/A 8.4)에 부산 선적 89개(1,211.8 t)를 얹은 출항 예측은 F 7.54/A 8.28로 실측(F 7.6/A 8.3)과 6 cm·2 cm 차이다. PRE 칸이었다면 F 7.47/A 8.34였다. 입항 평형수 등 약 9,150 t을 역산해 이 플랜 흘수 조건에 넣어 앱 도장도 F 7.51/A 8.31로 맞췄고, 모든 PC에 동기화했다. 바탕화면 폴더에 통합 적재도·GSP·Bay Plan·칸 변경·선적 순서·흘수 검증 그림이 있다.' },
      { type:'완료', title:'MAO GANG QUAN ZHOU CSP 분석 준비 · 0.29.0 (12-29 노트북, Claude)', desc:'부산 검수업체(해사공사) CASP DEF MGQZ.def로 칸을, 조선소 컨테이너 배치도(MST4257-050-21 Rev.1)로 LCG·높이·열 간격을, TCD로 스택 중량(창내 152.4 t, 갑판 20′ 65 t · 40′ 120 t)을 넣은 선박 정의를 만들었다. 20′ 2,082칸·40′ 1,090칸이며, 검수업체 GSP 빈 칸 격자 21장과 칸 단위로 같고 TCD 용량(창내 942 · 갑판 1,264 TEU)과 맞는다. DEF 해독 중 맨 위 단이 다음 레코드로 밀려 읽히던 규칙을 바로잡았다. 018E 부산 PRE(915개 · 1,736 TEU · 15,277 t)는 EDI·ASC·GSP 수량이 모두 같아 그대로 플랜으로 넣었고, 통합 적재도·GSP·Bay 상세·3D·흘수 예측이 열린다. 거주구 뒤 선미루 BAY 42(40′ 전용)가 그림에서 빠지던 문제와 검수업체 EDI 선적항·양하항 판독을 0.29.0에서 고쳤다(다른 배 그림은 바이트 단위로 그대로). 모든 PC에 동기화했고, 결과는 바탕화면 폴더에 있다. 0.29.0 공개 게시는 박사 확인 대기.' },
      { type:'이슈', title:'MAO GANG QUAN ZHOU · 확인 필요', desc:'BAY 35 창내 4칸은 배치도·TCD는 20′, 검수업체 DEF는 40′ 전용이라 DEF대로 두었다. bay별 스택 중량(Container Securing Manual), 거주구 형상(GA), 흘수 정밀 예측용 정수력표·경하중량이 필요하다. 같은 해독 보정으로 HRSD 등록 정의의 BAY 35 갑판 92단 8칸 누락 의심을 찾았다(미수정).' },
      { type:'완료', title:'FENG HAI 031W 부산 양하 플랜 · 통합 적재도 + GSP (12-28 노트북, Claude)', desc:'블라디보스토크 출항 SimpleStow Overall Bay Plan PDF의 칠한 칸 306개를 칸 번호로 읽고, 같은 항차 BAPLIE 153개와 대조했다(40′는 앞·뒤 칸에 두 번 그려져 153×2, 차이 0). 153개는 전부 40HC 공컨이며 합계 577.4 t다. 창내 BAY 10·14·18·22에 각 32개, 갑판 BAY 34에 25개가 실려 있다. VesselCore FENG HAI 정의에 연결한 부산 양하 플랜을 만들고 통합 적재도(우현 선체도 + GSP 한 장)·GSP·Bay Plan을 바탕화면에 두었다. 양하 전용 플랜이면 통합 적재도를 양하항 기준(당항 양하분 · 통과)으로 그리도록 고친 0.28.2는 빌드까지 마쳤고, 공개 게시는 박사 확인 대기다.' },
      { type:'완료', title:'YRJY 052E 부산 검수업체 베이플랜 점검 · 그대로 가져온 플랜 (12-23 노트북, Claude)', desc:'부산 검수업체가 보낸 베이플랜 PDF(31쪽)·general plan·PRE.EDI(BAPLIE, 484개)를 대조했다. 484칸의 번호·무게·양하항·형식이 모두 같다. 부산 151개는 전부 40HC·적·PEL이고 합계 1,625.3 t이며, 번호 체크 숫자·중복·칸 겹침·받침·스택 중량·단 수 점검에서 문제가 없다. 갑판 3단까지만 실렸고 선미 끝단 BAY 36에는 부산 화물이 없다. 12-21 계획안과 부산 149칸이 같고 2칸이 다르다(BAY 18 07열에 실제로는 닝보 화물). 닝보 8개 칸과 19개 무게는 FuHai 계획도와 다르게 실제 적재되었다. 앱의 EDI 가져오기로 플랜(484개·959 TEU·6,404.0 t)을 만들고 12-21 플랜에는 「대체됨」을 표시했다. 그림 PDF·화물 목록을 바탕화면에 정리했으며, 공유 저장소 왕복이 일치하고 설치본 화면 오류는 0이다.' },
      { type:'완료', title:'0.28.1 · General Stowage Plan 선적항별 색 (12-21 노트북, Claude)', desc:'선적항(POL)이 둘 이상인 플랜(예: 닝보 선적분 위에 부산 선적)은 양하항이 RUNJK로 같아도 GSP 칸 색을 선적항별로 나눈다. 베이플랜·통합 적재도와 같은 색이고(부산 주황·닝보 파랑), 칸 안 무게 숫자는 그대로다. 요약표는 「CNNGB → RUNJK」, 「KRPUS → RUNJK」처럼 선적항 → 양하항 줄로 나온다. 이미 만든 플랜도 열면 GSP를 다시 그린다. GSP 머리 줄 제목과 선명·항구 글자가 겹치던 것도 고쳤다. 자동 시험 256 중 251 통과·0 실패·5 건너뜀, 설치본 화면 확인 후 공개 채널에 게시했다.' },
      { type:'완료', title:'YRJY 052E 부산 151개 · 선미 끝단 4단 없음 (12-21 노트북, Claude)', desc:'부산 물량이 162개에서 151개로 줄었고, 선미 끝단 4단 적재를 피하라는 지시를 반영했다. 1차 버전에서 4단이던 BAY 36(거주구 뒤)의 88단 9개와 BAY 28 86단 맨 바깥 2개(좌우 대칭, 선미 트림 완화)를 뺐다. 결과는 484개·959 TEU·6,176.0 t(부산 02:12·06:30·10:10·14:30·18:11·22:30·28:28)이다. 갑판 4단은 닝보에서 이미 그렇게 실려 온 BAY 32뿐이다. 162개 버전은 지우지 않고 「대체됨」으로 표시했으며, 공유 저장소 왕복이 일치하고 설치본 화면 오류는 0이다.' },
      { type:'완료', title:'YRJY 052E 부산 선적 계획 — 닝보 플랜 + 부산 40HC 162 (12-21 노트북, Claude · 같은 날 151개 버전으로 대체)', desc:'닝보 출항 FuHai 베이플랜 PDF(2026-12-21)의 주황 칸·40′ 표시·무게를 읽어 333칸(20′ 9 · 40HC 324)을 옮겼다. bay별 개수는 원본 머리 합계와 모두 일치한다. 부산 40HC 162개는 051E 본선 확인 최종 플랜의 갑판 사용 방식(창내 HC 4단, 갑판 BAY 02 84단·06~28 86단·36 88단, BAY 04 미사용)대로 갑판에 배치했다. 이 기준에서 남는 칸이 정확히 162개다(02:12·06:30·10:10·14:30·18:11·22:30·28:30·36:9). 합계 495개·981 TEU·6,278.3 t, 스택 중량 초과 0, overstow 0. 앱 버전은 0.28.0 그대로이고 자료만 바꿨다. 복사본 시험 후 실제 반영했고, 공유 저장소 왕복이 일치하며 설치본 화면 오류는 0이다.' },
      { type:'완료', title:'CASP BAPLIE(SMDG20) 선적항·양하항 판독 — 0.29.0에서 해결', desc:'(12-29 해결: 0.29.0은 LOC+6·LOC+12가 없으면 LOC+9·LOC+11을 읽는다.) 예전 VesselCore 판독기는 BAPLIE 1.5의 LOC+6·LOC+12만 선적항·양하항으로 읽는다. 부산 검수업체(CASP) EDI는 SMDG20 형식(LOC+9·LOC+11)이라 앱에서 직접 열면 선적항·양하항이 비고, CLL 선적 작업 입력에도 쓸 수 없다. 052E 플랜은 같은 파일 값으로 보충했다. EDI 호출부호(BPCL9)가 정의(3E7730)와 달라 본선 확인이 필요하다. 복원성·고박·시야선은 본선 로딩 컴퓨터로 확인한다.' },
      { type:'완료', title:'FEDOR KOVROV(IMO 8912338) Ship Technical 추가 — 일반배치도 판독 (12-18 노트북, Claude)', desc:'바탕화면 일반배치도(UT705.1360060.003ВО 개정 3, 1:200, A0 벡터 1장)를 확대 판독해 등록하고 모든 PC에 동기화했다(앱 버전은 0.28.0 그대로, 자료만). 치수 12(LOA 81.90·LBP 76.20·B 18.00·D 7.10·흘수 4.97·용골 위 28.0·이중저 1.24 등)와 추가 항목 74: 갑판 높이 6단, 기관·스러스터, 탱크 이름·늑골 범위, 선실 28실 44명 배치, 방 면적(도면 표기 14개 + 1:200 벽 중심선 측정 — 병실 25.8/25.6 m²로 검증), 위생증명 부표용 면적 집계. 측면도·평면도 축척으로 3D 외형(부품 27) 작성. 복사본 시험·화면 6장 확인 후 실제 반영, 공유 저장소 왕복 일치.' },
      { type:'이슈', title:'FEDOR KOVROV · 본선 자료 필요', desc:'GA에는 탱크 용량이 없어 탱크 대장을 만들지 않았다 — 용적도·측심표 필요. 수선간장이 GA 76.20 m, 제원표 엑셀 77.10 m로 다르다(늑골 계산은 76.20). 복원성 책자·증서 사본·실선 사진(3D 색상)도 필요.' },
      { type:'완료', title:'0.28.0 · 세관 승선신고서 입력 규칙 (12-17 노트북, Claude)', desc:'Port Formalities 세관 내·외국인 승선신고서: 방문대상자 직책은 항상 선장(고정 칸), 관계는 선주관계자·선급검사관·대리점업무 중 선택(공통 + 인원별), 우편번호 48058·업체부호 030A0692는 원본 양식이 없는 PC에서도 채움(다른 업체 정보를 고르면 그 값 우선), 방문대상자 이름은 저장·PC 간 공유되고 다음에 열면 마지막 이름이 채워진다. 자동 시험 256 중 251 통과·0 실패·5 건너뜀, 원본 있는/없는 PC 화면 시험과 설치본 확인 후 공개 채널 게시.' },
      { type:'완료', title:'FENG HAI(IMO 1043762, FHAI) CSP·Ship Technical 추가 (12-16 노트북, Claude × Codex)', desc:'바탕화면 feng hai 자료 5종으로 추가하고 모든 PC에 동기화했다(앱 버전은 0.27.0 그대로, 자료만). CSP 선박 정의: 빈 베이플랜 칸 1,354개(갑판 738·창내 616)와 40′ 664칸이 배치도 용량표와 bay마다 일치, bay LCG·row TCG·tier VCG, 화물창 5개, 해치 묶음 8, 선미 거주구(BAY31–33 사이). Ship Technical: 등록 증서(2026-01-22 만료), 치수 48, 도면 3, 탱크 51기+화물창 5(2회 독립 판독 차이 0), 탱크 3D. Codex가 CSP 정의를 원본과 독립 대조해 BLOCK → 거주구 실측·BAY18 40′ LCG 불일치 기록 등 보정 후 반영. 공유 저장소 왕복 확인.' },
      { type:'이슈', title:'FENG HAI · 본선 자료 필요', desc:'허용 스택 중량표(배치도 2~6쪽은 적하 조건이라 한도가 아님 — 지금은 앱 공통 규칙의 ZLFZ 차용 후보), 갱신 등록증, 조선소 표기 확인(등록증 UNIVERSE / 제원표 GLOBAL SHIPBUILDING YANGZHOU), 해치 덮개 패널·냉동 소켓, 윗층 거주구 폭(GA). 원본 배치도의 40′ LCG 표는 BAY02·30이 갑판·창내 값이 바뀌어 있고 BAY18은 20′ 평균과 다름 — 정의는 평균을 씀.' },
      { type:'이슈', title:'입출항신고 · 자료에 없는 MCIQ 값', desc:'GEO ENERGY는 MCIQ 선박종류·운항선사 코드, 선장 선원수첩 번호, MMSI, P&I·보장증명서, 연료 탱크 용량, 평형수관리계획서 관련 응답이 받은 증서에 없어 확인 필요로 남아 있다. MCIQ 코드표를 받으면 코드 후보를 자동으로 붙일 수 있다.' },
      { type:'이슈', title:'실선 계산에 필요한 본선 자료', desc:'도식 3D, 탱크·장비·증서 정보까지 등록했다. 선박별 복원성·종강도 검증에는 승인 자료가 필요하다.' },
      { type:'이슈', title:'PSC 화면 적용 범위', desc:'대표선 한 척의 구역별 점검 참고 화면이 구현됐다. 선박별 검사 이력과 전체 점검표는 구현 범위에 추가할 단계다.' }
    ],
    milestones: [
      { date:'2026-12-30', title:'MAO GANG QUAN ZHOU 023W 부산 선적 플랜 40′ 410개', desc:'중국행 264개를 고정하고 부산 410개를 창내 332·갑판 78로 배치한 초안과 그림을 만들었다.' },
      { date:'2026-12-29', title:'MAO GANG QUAN ZHOU 018E 부산 출항 최종 플랜 · 흘수 검증', desc:'검수업체 출항 최종 자료를 새 정의로 다시 만들고, 입항 실측 흘수와 부산 선적분으로 출항 흘수를 예측해 실측과 6 cm 안으로 맞는 것을 확인했다.' },
      { date:'2026-12-29', title:'MAO GANG QUAN ZHOU CSP 분석 준비 · 0.29.0', desc:'검수업체 CASP DEF와 조선소 배치도·TCD로 2,206 TEU 선박 정의를 만들고, 018E 부산 PRE 플랜(915개)을 넣어 통합 적재도·GSP·3D·흘수 예측까지 열리게 했다. 선미루 40′ 전용 bay와 검수업체 EDI 선적항을 그리는 0.29.0은 노트북 설치, 게시 대기.' },
      { date:'2026-12-28', title:'FENG HAI 031W 부산 양하 플랜 · 통합 적재도 + GSP', desc:'SimpleStow 양하 플랜(153개 공컨)을 BAPLIE와 칸 단위로 대조해 그대로 VesselCore 플랜으로 만들고, 우현 선체도와 GSP를 겹친 통합 적재도를 바탕화면에 냈다. 양하 전용 플랜 표시를 고친 0.28.2는 빌드 완료, 게시 대기.' },
      { date:'2026-12-23', title:'YRJY 052E 부산 검수업체 베이플랜 점검 · 그대로 가져온 플랜', desc:'검수업체 베이플랜 PDF·PRE.EDI를 대조해 부산 151개(1,625.3 t)가 모두 맞게 들어간 것을 확인하고, 그 플랜을 VesselCore로 그대로 가져와 12-21 계획안을 대체한 뒤 모든 PC에 동기화했다.' },
      { date:'2026-12-21', title:'0.28.1 · General Stowage Plan 선적항별 색', desc:'선적항이 둘 이상인 플랜의 GSP를 양하항이 같아도 선적항별 색(베이플랜과 같은 색)으로 나누고, 요약표를 선적항 → 양하항 줄로 바꿔 공개 업데이트 채널에 게시했다.', isCore:true },
      { date:'2026-12-21', title:'YRJY 052E 부산 선적 계획 · 닝보 플랜 + 부산 40HC 151 (선미 4단 없음)', desc:'닝보 출항 베이플랜 PDF를 칸 단위로 전사하고, 051E 본선 확정 플랜의 갑판 사용 방식대로 부산 40HC를 배치했다. 물량이 162개에서 151개로 줄어 선미 끝단 BAY 36의 4단을 없앤 버전(484개·959 TEU)으로 교체하고 모든 PC에 동기화했다.' },
      { date:'2026-12-18', title:'FEDOR KOVROV 추가 · 일반배치도 판독 → Ship Technical', desc:'연구선 FEDOR KOVROV의 일반배치도에서 제원·갑판 높이·탱크 배치·선실 44명 배치·방 면적을 읽어 치수표와 3D 외형으로 등록하고 공유 저장소로 모든 PC에 동기화했다.' },
      { date:'2026-12-17', title:'0.28.0 · 세관 승선신고서 직책·관계·업체부호 규칙과 방문대상자 이어 쓰기', desc:'직책 선장 고정, 관계 3종 선택, 우편번호 48058·업체부호 030A0692 기본 채움, 방문대상자 마지막 이름 자동 채움을 넣어 공개 업데이트 채널에 게시했다.', isCore:true },
      { date:'2026-12-16', title:'FENG HAI 추가 · CSP 선박 정의 + Ship Technical (Claude × Codex)', desc:'빈 베이플랜·컨테이너 배치도·용적도·등록증·제원표로 1,354 TEU 선박 정의와 증서·치수·도면·탱크 대장을 만들고, Codex 독립 대조와 공유 저장소 왕복 확인을 거쳐 모든 PC에 동기화했다.' },
      { date:'2026-12-09', title:'0.21.0 · 원본 양식 PC 간 공유 · 업체 정보 · 표지 신청자', desc:'원본 양식 폴더가 없는 PC에서 업체부호·주소가 빠지고 서식·표지 이름·서명이 기본 양식으로 바뀌던 문제를 원본 양식 공유로 해결했다. 업체 정보는 기본(기존 양식) 고정값과 이름을 붙여 저장한 값 중에서 고르고, 동의서 표지는 내 이름·서명과 다른 신청자 중에서 고른다.', isCore:true },
      { date:'2026-12-09', title:'0.20.0 · 부두출입증 동의서 HWP+PDF · 기본 정보 저장', desc:'항만공사 부두출입증 동의서 명단을 한글과 PDF로 함께 저장한다. 한글 양식(기관 양식의 표를 비운 빈 양식)을 앱에 넣어 어느 PC에서나 한글 파일이 나오고, 원본 양식에 남아 있던 예시 인원 글자가 결과 파일에 섞이지 않게 했다. 주소 등 기본 정보와 세관 방문대상자를 저장해 골라 쓰며 PC 간 동기화된다.', isCore:true },
      { date:'2026-12-07', title:'0.19.1 · 입출항신고 화면을 MCIQ 캡처 그대로 재현', desc:'MCIQ 신고 화면 모양 그대로 값을 칸 안에 적고, 증서·신고업체·Port of call·항차 입력·확인 필요를 색 음영으로 구분한다.', isCore:true },
      { date:'2026-12-07', title:'0.19.0 · 다섯 번째 카테고리 「입출항신고」', desc:'MCIQ 신고 화면 13장의 항목별 기입값·출처를 GEO ENERGY 예시본으로 정리했다. 본선 Pre-docs와 Port of call을 읽어 해당 칸과 선박보안정보 기항지 엑셀을 채우고, 자료는 PC 간 동기화된다.', isCore:true },
      { date:'2026-12-07', title:'0.18.0 · CSP 흘수 예측(선수·선미)', desc:'적재 플랜에 흘수 예측 탭을 추가했다. 화물·평형수·연료·청수·상수로 선수·선미 흘수와 트림을 계산하고, 실측 흘수 보정과 GSP 표기를 지원한다. 자료는 PC 간 동기화된다.', isCore:true },
      { date:'2026-12-04', title:'0.15.4 배포 · 선박 외형 3D와 GEO ENERGY 자료', desc:'GA·명세표·실선 사진을 기반으로 선체와 선수 선교·시추탑 외형을 만들었다. 탱크·추가 증서 및 항해 장비를 증서 부속서와 대조해 비공개 작업공간에 등록했다.', isCore:true },
      { date:'2026-12-02', title:'0.15.3 · Ship Technical의 PSC 구역 보기', desc:'한국선급 보고서를 바탕으로 대표선의 브리지·구명설비·기관실·화물창 주변을 연결했다.' },
      { date:'2026-11-30', title:'AIS Ship Tracker · 전체 선단 화면 연결', desc:'온라인 선박 추적 화면을 VesselCore 시작 화면에 통합했다.' },
      { date:'2026-11-18', title:'CSP 코어와 Windows 단독 앱 시작', desc:'EDI/ASC/DEF 판독, Vessel Define, 적재 기록, 도면·CLI를 구현했다.' }
    ]
  },
  {
    id: 'dream-architect',
    no: 18,
    name: '꿈 공간 설계 게임',
    subtitle: '제작 중 · 꿈속에서 공간을 짓고, 휘고, 접고, 뒤집는 3D 게임',
    icon: 'box',
    platform: 'PC 브라우저 · 실시간 3D',
    status: 'in-progress',
    start: '2026-12-13',
    latest: '2026-12-13',
    link: '../previews/dream-architect/',
    summary: '기획을 정리하고 첫 3D 조작 데모를 만들었다. 캐릭터를 직접 움직이며 발판을 연결하고, 올라탄 교량을 접고, 통로를 휘어 그 위를 걸을 수 있다. 중력 방에서는 벽과 천장을 바닥으로 삼는다. 콘크리트 건축과 석고·목재 모형 두 미술 방향을 같은 장면에서 전환해 비교할 수 있다.',
    method: 'WASD로 이동하고 마우스 드래그로 시점을 바꾼다. B는 발판, F는 교량, C는 곡선 통로, G는 중력 방, 1·2는 미술 방향 전환이다.',
    stack: ['Three.js', 'JavaScript', 'WebGL', 'esbuild'],
    preview: {
      type: 'embed',
      height: 590,
      items: [{ url: '../previews/dream-architect/', label: '실시간 3D 설계 놀이터 · 마우스와 키보드' }]
    },
    issues: [
      { type:'예정', title:'기록관 방어 임무', desc:'준비 단계의 건축에 동료, 투사체 추격, 단서 회수와 탈출 조건을 결합한다.' },
      { type:'예정', title:'환경과 캐릭터 제작', desc:'게임 카메라에서 공간 변형이 읽히는지 확인하며 환경 디테일과 이동 애니메이션을 발전시킨다.' }
    ],
    milestones: [
      { date:'2026-12-13', title:'M1 · 3D 조작 데모', desc:'발판 통과, 교량 탑승과 상층 이동, 곡선 통로 완주, 벽·천장 중력 전환을 자동 검증했다.', isCore:true },
      { date:'2026-12-13', title:'설계 v0.3 · 미술 방향 비교', desc:'설계 토의와 여섯 장의 환경 시안으로 핵심 조작과 첫 기록관 임무를 정리했다.' }
    ]
  },
  {
    id: 'youtube-studio',
    no: 19,
    name: '유튜브 영상 제작 (가칭)',
    subtitle: '기획 중 · 박사가 아이디어·연출, Claude·Codex가 그래픽·이미지·영상 구현 — 구현 품질과 차별점이 핵심',
    icon: 'film',
    platform: '코드로 그리는 3D 영상(Three.js) → MP4 · 최종 렌더는 집 데스크탑',
    status: 'in-progress',
    start: '2026-12-16',
    latest: '2026-12-16',
    progress: 1,
    link: 'https://github.com/gmpark-creator/youtube-studio',
    summary: '에이전트 고르고와 별개인 새 프로젝트. 아이디어·이야기·캐릭터 설정·연출(각도·상황·장면)은 전부 박사가 정해서 주고, Claude·Codex는 그것을 그래픽·이미지·영상으로 구현한다. 구현이 책임질 것은 시각 이질감 없음, AI 특유의 스놉함 없음, 남이 같은 프롬프트로 따라 할 수 없는 화면, 캐릭터 일관성, 박사 연출의 정확한 재현이다. R1(고르고 후속 오해)·R2(새 IP 제안)는 범위를 잘못 잡아 기록만 남기고, R3에서 렌더러를 Blender로 합의했다(노트북 레이아웃·미리보기, 데스크탑 Cycles 최종). 차별점은 중간 프레임의 카메라·접촉·타이밍을 직접 지정하고 한 컷만 고칠 수 있다는 것, 같은 캐릭터가 모든 각도에서 같게 보이는 것, 직접 촬영한 질감과 고정된 재질·색 관리로 된 하우스 스타일이다. 첫 데모는 박사 연출 약 6초·두 컷을 1080p로 만들고 한 컷을 고쳐 본다.',
    method: '박사가 각도·상황·장면을 한 줄로 지시하면 샷 카드로 옮겨 장면을 고친다. 연출과 미리보기는 어느 PC에서든, 최종 렌더 기준본은 집 데스크탑(RTX 4060 Ti) 한 대에서 만든다.',
    stack: ['Three.js', 'JavaScript', 'WebGL', 'Playwright', 'ffmpeg'],
    issues: [
      { type:'완료', title:'화풍 후보 8종 데모 — 같은 10초 장면 (12-16, Claude 4종 × Codex 4종)', desc:'박사 요청: AI 영상 유튜버들처럼 AI스러운 느낌은 피하되 방향을 고를 수 있게 여러 화풍 후보를 10초 영상으로. 같은 장면(해질녘 거리, 걸어와 멈춰 가로등이 켜지는 걸 올려다보고 웃음)을 01 애니메이션 셀 · 02 3D 애니메이션 영화풍 · 03 고르고풍 파스텔 캐릭터 · 04 실사 근접(Claude) / 05 종이 디오라마 · 06 클레이 스톱모션 · 07 수채·펜 손그림 · 08 미니어처 틸트시프트(Codex)로 렌더. 생성형 영상 AI 없이 코드가 프레임마다 그리고 브라우저 내장 인코더로 MP4(1920×1080·24fps). 바탕화면 「AI 영상 화풍 후보 (2026-12-16)」에 MP4 8개·동시 재생 비교 페이지·정지 장면 모음·설명서.' },
      { type:'이슈', title:'박사 선택 대기', desc:'계속 보고 싶은 화풍 1~2개와 AI 같다고 느끼는 후보를 고르면, 그 방향으로 박사 연출 6초·두 컷 품질 데모(데스크탑·Blender 고화질)로 넘어간다.' },
    ],
    milestones: [
      { date:'2026-12-16', title:'화풍 후보 8종 데모', desc:'같은 10초 장면을 8가지 화풍으로 렌더해 바탕화면에 비교 페이지와 함께 정리. 공통 장면·뼈대로 휘는 인물·프레임 단위 렌더러·내장 H.264 MP4 묶기 도구는 Claude, 종이·클레이·수채·미니어처 화풍은 Codex.', isCore:true },
      { date:'2026-12-16', title:'회의 R3 · 구현 방향 합의', desc:'역할 확정(아이디어·연출=박사, 구현=Claude·Codex) 후 Claude 기획안 → Codex 반박(Three.js 화질 상한·생성형 영상 연출 불가·전 컷 4K 등 과장 지적) → 합의: Blender, 검증 가능한 품질 기준, 생성형 비교본과 나란히 봤을 때 차이를 지목하는 차별점 검증, 회색 애니매틱 승인, 첫 데모 6초 두 컷.', isCore:true },
      { date:'2026-12-16', title:'아이디어 회의 R2 (범위 초과로 보관)', desc:'박사 두 번째 정정으로 IP 후보는 쓰지 않음. 박사 정정(고르고와 무관한 새 프로젝트) 후 Claude 재정의 기획안(K1~K4) → Codex 반박·새 후보(그림자 손·소리 이사, 파일럿 쇼츠·본편 각 1개) → 회의록. 세계 규칙형(아이디어 재미·고유함 최강) vs 극단형(상황 폭 최강)의 선택을 화면 비교로 정하기로 함.', isCore:true },
      { date:'2026-12-16', title:'아이디어 회의 R1 (전제 오류로 일부 폐기)', desc:'유효하게 남은 것: 노트북·데스크탑 결론(품질 같음, 최종 렌더는 데스크탑 한 대), 교육자료 느낌의 원인(화면이 시청자에게 할 일을 안 남김), AI 느낌 배제 기준, 차별화 원리, 코드 렌더 제작 방식(24fps·폰트 고정 등), 역할 분담 방식.' }
    ]
  }
];
/* ▲▲▲  데이터 끝  ▲▲▲ */

// ===== 상태 / 타입 메타 (밝은 테마) =====
const STATUS = {
  'completed':   { label:'완성',    en:'Completed',   dot:'bg-emerald-500',
    badge:'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', bar:'from-emerald-500 to-teal-400' },
  'in-progress': { label:'진행 중', en:'In Progress', dot:'bg-amber-500',
    badge:'bg-amber-50 text-amber-700 ring-1 ring-amber-200',       bar:'from-amber-500 to-orange-400' },
  'paused':      { label:'보류',    en:'Paused',      dot:'bg-violet-500',
    badge:'bg-violet-50 text-violet-700 ring-1 ring-violet-200',    bar:'from-violet-500 to-fuchsia-400' },
  'archived':    { label:'실패로 폐기', en:'Archived', dot:'bg-slate-500',
    badge:'bg-slate-100 text-slate-700 ring-1 ring-slate-200', bar:'from-slate-500 to-slate-400' }
};
const ITYPE = {
  '완료': { cls:'bg-emerald-50 text-emerald-700 ring-emerald-200',       icon:'check-circle-2' },
  '이슈': { cls:'bg-rose-50 text-rose-700 ring-rose-200',                icon:'alert-circle' },        // amber → rose
  '보류': { cls:'bg-slate-100 text-slate-600 ring-slate-300',            icon:'pause-circle' },        // violet → slate
  '핵심': { cls:'bg-gradient-to-br from-fuchsia-100 via-pink-100 to-rose-100 text-fuchsia-700 ring-fuchsia-300', icon:'sparkles' }  // 신규
};

/* ===== 기술 스택 총집합 데이터 (메인 홈 하단 .stack-atlas) =====
   워크플로 stack-atlas 산출(사용 스택 정규화·분류 + 미사용 카탈로그·추천)을
   적대적 검증(critUsed/critUnused) 반영해 확정. 사용처(어느 프로젝트·영역)는
   dashboard.js가 PROJECTS의 stack[]+stackDetail[]에서 라이브 집계한다(aliases로 매칭). */
const STACK_ATLAS = {
  // USED — 카테고리(표시 순서) + 정규화된 기술(원본 표기는 aliases로)
  categories: [
    { key: 'lang',       label: '프로그래밍 언어' },
    { key: 'frontend',   label: '프론트엔드 프레임워크·UI' },
    { key: 'graphics3d', label: '3D·그래픽·WebGL' },
    { key: 'maps',       label: '지도·지리 GIS' },
    { key: 'state',      label: '상태관리' },
    { key: 'animation',  label: '애니메이션·모션' },
    { key: 'backend',    label: '백엔드·서버' },
    { key: 'aiml',       label: 'AI·ML·데이터' },
    { key: 'build',      label: '빌드·번들·패키지' },
    { key: 'testing',    label: '테스트·품질' },
    { key: 'devops',     label: '배포·인프라·CI/CD' },
    { key: 'assets',     label: '폰트·아이콘·자산' }
  ],
  techs: [
    { canonical: 'HTML5', category: 'lang', aliases: ['HTML5'], note: '웹 페이지 구조를 정의하는 마크업 언어. 정적 사이트·앱 화면의 골격을 작성한다.' },
    { canonical: 'CSS3', category: 'lang', aliases: ['CSS3 (custom vars + Grid)', 'CSS3 (custom vars)', 'CSS3 (Grid)'], note: '스타일시트 언어. 커스텀 변수와 Grid 레이아웃으로 디자인 토큰·반응형 화면을 구성한다.' },
    { canonical: 'JavaScript', category: 'lang', aliases: ['JavaScript', 'Vanilla JS'], note: '웹 표준 스크립트 언어. 프레임워크 없이 인터랙션·재생 로직·DOM 제어를 직접 구현한다.' },
    { canonical: 'TypeScript', category: 'lang', aliases: ['TypeScript', 'TypeScript 5', 'TypeScript 6'], note: '정적 타입을 더한 JavaScript 상위 언어. 데이터 스키마·컴포넌트를 타입 기반으로 안전하게 작성한다.' },
    { canonical: 'Python', category: 'lang', aliases: ['Python 3.12'], note: '범용 프로그래밍 언어. ML 백엔드 서버와 오디오 처리 파이프라인을 작성한다.' },
    { canonical: 'GLSL', category: 'lang', aliases: ['GLSL'], note: 'OpenGL 셰이딩 언어. WebGL 셰이더에서 셀셰이딩·노이즈·프레넬 등 픽셀 단위 렌더링을 작성한다.' },
    { canonical: 'React', category: 'frontend', aliases: ['React', 'React 18'], note: '컴포넌트 기반 UI 라이브러리. 화면 전체를 선언적 컴포넌트로 구성한다.' },
    { canonical: 'Next.js', category: 'frontend', aliases: ['Next.js'], note: 'React 기반 풀스택 프레임워크. 라우팅·SSR을 포함한 웹앱 골격을 구성한다.' },
    { canonical: 'Tailwind CSS', category: 'frontend', aliases: ['Tailwind CSS', 'Tailwind'], note: '유틸리티-퍼스트 CSS 프레임워크. 클래스 조합으로 레이아웃·스타일을 빠르게 구성한다.' },
    { canonical: 'Three.js', category: 'graphics3d', aliases: ['Three.js', 'Three.js (R3F)'], note: 'WebGL 기반 3D 렌더링 라이브러리. 우주·지도·캐릭터 등 실시간 3D 씬을 그린다.' },
    { canonical: 'WebGL', category: 'graphics3d', aliases: ['WebGL'], note: '브라우저 GPU 그래픽 API. Three.js·셰이더가 화면을 하드웨어 가속으로 렌더링한다.' },
    { canonical: 'HTML5 Canvas', category: 'graphics3d', aliases: ['HTML5 Canvas'], note: '2D 픽셀 드로잉 API. 경기장 트래킹·태극기/조석 텍스처 등을 직접 그린다.' },
    { canonical: '@react-three/fiber', category: 'graphics3d', aliases: ['@react-three/fiber'], note: 'Three.js를 React 컴포넌트로 선언하는 렌더러. 3D 씬을 JSX로 구성한다.' },
    { canonical: '@react-three/drei', category: 'graphics3d', aliases: ['@react-three/drei'], note: 'react-three-fiber 헬퍼 모음. OrbitControls·Billboard·Environment 등 3D 유틸을 제공한다.' },
    { canonical: 'earcut', category: 'graphics3d', aliases: ['earcut'], note: '폴리곤 삼각분할 라이브러리. GeoJSON 영역을 3D 메시로 변환할 때 사용한다.' },
    { canonical: 'troika-three-text', category: 'graphics3d', aliases: ['troika-three-text'], note: 'Three.js용 고품질 SDF 텍스트 렌더러. 3D 씬 안의 라벨·문자를 선명하게 표시한다.' },
    { canonical: 'Leaflet', category: 'maps', aliases: ['Leaflet'], note: '경량 인터랙티브 지도 라이브러리. 지도 위에 선박 마커를 실시간 렌더링한다.' },
    { canonical: 'd3-geo', category: 'maps', aliases: ['d3-geo'], note: '지리 투영·좌표 변환 라이브러리. GeoJSON을 화면 좌표(Mercator 등)로 투영한다.' },
    { canonical: 'Natural Earth', category: 'maps', aliases: ['Natural Earth'], note: '퍼블릭 도메인 세계 지리 데이터셋. 실제 대륙·국가 형상 GeoJSON을 제공한다.' },
    { canonical: 'southkorea-maps', category: 'maps', aliases: ['southkorea-maps'], note: '대한민국 행정구역 GeoJSON 데이터셋. 17개 광역시도 실 경계를 렌더링한다.' },
    { canonical: 'Zustand', category: 'state', aliases: ['Zustand'], note: '경량 전역 상태관리 라이브러리. 게임 엔진의 단일 Ground Truth 스토어를 구축한다.' },
    { canonical: 'framer-motion', category: 'animation', aliases: ['framer-motion'], note: 'React 모션 라이브러리. 패널 슬라이드·스프링 트랜지션 등 UI 애니메이션을 구현한다.' },
    { canonical: 'FastAPI', category: 'backend', aliases: ['FastAPI'], note: 'Python 비동기 웹 프레임워크. 업로드·추출 API 엔드포인트와 라우팅을 제공한다.' },
    { canonical: 'Demucs', category: 'aiml', aliases: ['Demucs'], note: '음원 분리 딥러닝 모델. 곡에서 보컬을 제거하고 반주 스템을 추출한다.' },
    { canonical: 'PyTorch CUDA', category: 'aiml', aliases: ['PyTorch CUDA'], note: 'GPU 가속 딥러닝 프레임워크. Demucs 모델을 CUDA로 실행해 음원을 분리한다.' },
    { canonical: 'EPTS 트래킹 데이터', category: 'aiml', aliases: ['EPTS 트래킹 데이터'], note: '선수·공의 시계열 위치 추적 데이터 표준. 2D 매치 시각화의 입력 데이터로 쓴다.' },
    { canonical: 'Vite', category: 'build', aliases: ['Vite'], note: '빠른 프론트엔드 빌드·개발 서버. 번들링과 핫리로드 개발 환경을 제공한다.' },
    { canonical: 'ES Modules (importmap)', category: 'build', aliases: ['ES Modules (importmap)'], note: '브라우저 네이티브 모듈 로딩. importmap으로 CDN의 Three.js 등을 빌드 없이 로드한다.' },
    { canonical: 'Node ESM 스크립트', category: 'build', aliases: ['Node ESM 스크립트'], note: 'Node.js ESM(.mjs) 스크립트. 외부 공식 소스에서 데이터를 수집·생성하는 파이프라인을 돌린다.' },
    { canonical: 'Playwright', category: 'testing', aliases: ['Playwright'], note: '헤드리스 브라우저 자동화·테스트 도구. 렌더 결과 스크린샷·콘솔 에러를 검증한다.' },
    { canonical: 'Vercel', category: 'devops', aliases: ['Vercel'], note: '프론트엔드 호스팅·배포 플랫폼. 웹앱을 노선별 버전으로 배포·운영한다.' },
    { canonical: 'GitHub Pages', category: 'devops', aliases: ['GitHub Pages'], note: '정적 사이트 호스팅 서비스. 단일 HTML/빌드 산출물을 무료로 배포한다.' },
    { canonical: 'Pretendard', category: 'assets', aliases: ['Pretendard'], note: '한글 웹폰트. 한국어·영문 병기 본문·타이틀 타이포그래피에 적용한다.' },
    { canonical: 'SVG', category: 'assets', aliases: ['SVG'], note: '벡터 그래픽 포맷. 히어로 일러스트·아이콘·필터 효과를 해상도 독립적으로 그린다.' },
    { canonical: 'lucide-react', category: 'assets', aliases: ['lucide-react'], note: 'React용 오픈소스 아이콘 세트. 대시보드 UI의 시각 요소 아이콘을 제공한다.' },
    { canonical: 'simple-icons', category: 'assets', aliases: ['simple-icons'], note: '브랜드 로고 SVG 아이콘 모음. 기업 앰블럼 배지 텍스처로 활용한다.' },
    { canonical: '@fontsource', category: 'assets', aliases: ['@fontsource'], note: 'npm 기반 셀프호스트 폰트 패키지. Google Fonts 대신 Inter 등을 self-host한다.' }
  ],
  // NOT YET USED — 미사용 기술 + 디렉터 분야별 추천 (적대적 검증 반영)
  unused: [
    { key: 'lang', label: '언어 (Programming Languages)', items: [
      { name: 'Rust', recommendation: '고성능 네이티브/WASM 계산. 3번 Solar의 케플러·N체 섭동 계산이나 8번 반도체의 대규모 노드 레이아웃·force-directed 연산을 Rust→wasm-bindgen으로 빼면 메인스레드 프레임드랍을 없앤다. 4번 INST의 오디오 DSP 전처리도 후보.', fitProjects: ['Solar System Simulator', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Go', recommendation: '동시성·실시간 데이터 수집 백엔드. 1번 AIS 실시간 위치 폴링/스트리밍 게이트웨이, 7번 Premarket의 FRED·ECOS·시세 멀티소스 수집기를 단일 바이너리로 상주. 현재 7번은 빌드타임 스크립트뿐이라 상시 수집 데몬으로 격상하기 좋다.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'SQL', recommendation: '구조화 데이터 영속화·집계. 1번 AIS 항적 이력, 7번 Premarket 시계열 시세, 2번 DDUIM 트래킹 프레임을 테이블로 적재하고 시간 윈도우 집계. 현재 전 프로젝트가 mock/static이라 DB 도입 시 1순위.', fitProjects: ['Polaris Market Intelligence', 'AIS Ship Tracker', 'DDUIM'] },
      { name: 'WGSL (WebGPU Shading Language)', recommendation: '차세대 GPU 셰이더. 3번 Solar의 GLSL 셰이더 자산을 WebGPU/WGSL로 포팅하면 compute shader로 입자(카이퍼·트로이 2400×2) 시뮬을 GPU에서 직접. 8번 대량 노드 인스턴싱에도 유리.', fitProjects: ['Solar System Simulator', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Pandas / NumPy (데이터 분석)', recommendation: '데이터 분석 스택. 7번 Premarket의 매크로·테마 상관 분석, 2번 DDUIM 트래킹 통계(스프린트·점유율)를 Pandas/NumPy로. 4번 INST가 이미 Python 3.12라 분석 노트북 라인을 같은 생태계로 통일 가능. (GLSL·Python 자체는 이미 사용 중)', fitProjects: ['Polaris Market Intelligence', 'DDUIM'] },
      { name: 'Swift / Kotlin', recommendation: '네이티브 모바일 앱. 1번 AIS를 현장 운영자용 iOS/Android 네이티브(백그라운드 위치·푸시)로, 3번 Solar를 ARKit/ARCore 천체 AR로. 웹 우선이면 React Native/Flutter가 더 현실적이라 보조 옵션.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'C++', recommendation: '초고성능 물리/렌더/DSP 코어. 단 3번 Solar는 importmap 단일 HTML 교육용이고 케플러를 이미 JS로 오차 0.22% 달성(WASM 불필요). 쓴다면 4번 INST의 DSP 병목(리샘플·STFT) 한정 PoC로 좁히되, PyTorch가 이미 C++ 커널을 쓰므로 torch.compile/ONNX 최적화가 먼저. (우선순위 최하)', fitProjects: ['INST Extractor'] },
      { name: 'C# / .NET', recommendation: '본격 게임/시뮬 확장 시 .NET·Unity 옵션이나 디렉터의 웹 릴레이 워크플로와 충돌해 적합도 낮음. 5번 PRESIDENT는 이미 Vite+React+Zustand 결정론 월루프(테스트 35/35)로 잘 도므로, C#보다 "엔진 로직을 순수 TS 모듈로 두고 Web Worker로 분리해 메인스레드 프레임 보호"가 같은 목표를 웹 안에서 달성하는 현실적 대안. (우선순위 최하)', fitProjects: ['2026 PRESIDENT KOREA'] }
    ]},
    { key: 'frontend', label: '프론트엔드 프레임워크·UI', items: [
      { name: 'Svelte / SvelteKit', recommendation: '가벼운 정적·콘텐츠 사이트. 6번 JP Global(현재 Vanilla JS)을 SvelteKit으로 재구축하면 번들이 작고 트랜지션 내장이라 디자인 톤 실험에 적합. 보일러플레이트가 적어 1인 워크플로에 효율적.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] },
      { name: 'Astro', recommendation: '콘텐츠 중심 정적 + Islands. 6번 JP Global과 이 대시보드 자체(보고서/포트폴리오)를 Astro로 만들면 기본 0-JS로 빠르고 필요한 위젯만 React island로. 8개 프로젝트 쇼케이스 허브에 이상적.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] },
      { name: 'shadcn/ui + Radix UI', recommendation: '접근성 갖춘 헤드리스 컴포넌트. 5·7·8번의 패널·다이얼로그·드로어·툴팁을 Radix 기반 shadcn으로 표준화하면 직접 만든 인터랙션 UI의 접근성·키보드 내비를 한 번에 확보. Tailwind를 이미 써 궁합 최상.', fitProjects: ['2026 PRESIDENT KOREA', 'Knowledgeverse (반도체 유니버스)', 'Polaris Market Intelligence'] },
      { name: 'Vue 3 / Nuxt', recommendation: '대안 SPA/SSR. 신규 대시보드형 프로젝트에서 React 비교 실험용. 7번 Premarket을 Nuxt SSR로 만들면 SEO·초기 로딩 개선. (React 자산이 많아 신규 라인 한정)', fitProjects: ['Polaris Market Intelligence'] },
      { name: 'Next.js App Router (RSC/SSR 본격)', recommendation: '1번 AIS는 이미 Next.js지만 단순 CSR 수준. App Router의 Server Components·Route Handler·streaming으로 선박 데이터 서버 패칭·SEO·엣지 캐싱까지 한 프레임워크로. 7번을 Next로 옮기면 수집 스크립트를 Route Handler로 흡수.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] }
    ]},
    { key: 'graphics3d', label: '3D·그래픽·WebGL/WebGPU', items: [
      { name: 'WebGPU (WebGPURenderer)', recommendation: 'Three.js 차세대 렌더 백엔드. 3번 Solar의 입자계(카이퍼·오르트·트로이)와 8번 반도체의 대량 노드/엣지를 compute shader로 가속. Three.js를 이미 써 WebGPURenderer 전환만으로 미래 대비.', fitProjects: ['Solar System Simulator', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Three.js 후처리 (postprocessing / EffectComposer)', recommendation: '후처리 파이프라인. 3·5·8번 3D 씬에 SMAA/FXAA 안티앨리어싱 + 톤매핑 + 절제된 약한 Bloom(임계값 가드)을 적용. 단 8번에서 Bloom 과다로 제거한 이력이 있으니 과다 글로우 금지 — 3번 Solar 태양/블랙홀 글로우를 통제된 후처리로 대체하는 수준.', fitProjects: ['Solar System Simulator', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Babylon.js', recommendation: '기능 풍부한 대안 3D 엔진. 5번 PRESIDENT의 3D 시네마틱이나 신규 인터랙티브 시뮬을 Babylon으로 시도하면 내장 GUI·물리·노드 머티리얼 에디터 활용. (Three.js 자산이 많아 신규 실험 한정)', fitProjects: ['2026 PRESIDENT KOREA'] },
      { name: 'PixiJS', recommendation: '고성능 2D WebGL 렌더러. 2번 DDUIM의 2D 매치 트래커(현재 Canvas 2D)를 PixiJS로 옮기면 선수22+공+잔상 다수를 WebGL 가속으로 25Hz 부드럽게·줌·히트맵. 1번 AIS 다중 마커에도.', fitProjects: ['DDUIM', 'AIS Ship Tracker'] },
      { name: 'Cesium / CesiumJS', recommendation: '사실적 3D 지구본 GIS. 1번 AIS를 진짜 3D 글로브(지형·해양·시간축)로, 8번 반도체 글로벌 공급망 지구를 실측 지구본으로. 위경도를 이미 다뤄 데이터 호환성 높음.', fitProjects: ['AIS Ship Tracker', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'deck.gl', recommendation: '대규모 지오데이터 GPU 시각화. 1번 AIS 수백~수천 척을 ScatterplotLayer/TripsLayer로, 8번 공급망 흐름을 ArcLayer로 그리면 수동 구현보다 성능·인터랙션 우수. MapLibre/Mapbox 위에 얹는 구조.', fitProjects: ['AIS Ship Tracker', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Blender', recommendation: '3D 에셋 제작 파이프라인. 3번 Solar의 탐사선 모델을 코드 프리미티브 대신 Blender→glTF로 만들면 디테일 비약. 5번 PRESIDENT 3D 카툰 시네마틱의 캐릭터·소품 제작에도 직결.', fitProjects: ['Solar System Simulator', '2026 PRESIDENT KOREA'] },
      { name: 'Spline', recommendation: '노코드 3D 디자인 툴. 6번 JP Global 히어로 3D 오브제나 이 대시보드 랜딩의 인터랙티브 3D 데코를 코드 없이 빠르게 임베드. 디자인 톤 실험 성격과 맞음.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] }
    ]},
    { key: 'dataviz', label: '데이터 시각화·차트', items: [
      { name: 'D3.js (full: scale·shape·force)', recommendation: '현재 d3-geo만 사용. 7번 Premarket 시세 라인·캔들·히트맵을 d3-scale/shape로, 8번 지식 그래프 평면 뷰를 d3-force로 그리면 풀 D3 역량 확보. 2번 DDUIM 궤적·점유율 차트에도.', fitProjects: ['Polaris Market Intelligence', 'Knowledgeverse (반도체 유니버스)', 'DDUIM'] },
      { name: 'ECharts', recommendation: '고밀도 인터랙티브 차트. 7번 Premarket의 매크로/테마 히트맵·캔들·줌·브러시를 즉시 풍부하게. 2번 DDUIM 선수별 통계 대시보드에도. mock UI를 실제 분석 대시보드로 끌어올리는 핵심.', fitProjects: ['Polaris Market Intelligence', 'DDUIM'] },
      { name: 'Recharts', recommendation: 'React 친화 선언형 차트. 7번 Premarket(React 18) 패널에 가장 빠르게 차트를 꽂는 옵션 — OvernightMacro·Theme Heatmap을 실데이터화. shadcn 차트 프리셋과 호환.', fitProjects: ['Polaris Market Intelligence'] },
      { name: 'visx (airbnb)', recommendation: 'D3 + React 저수준 빌딩블록. 7번·8번에서 완전 커스텀 차트/그래프가 필요할 때 D3 수학과 React 렌더를 깔끔히 결합. Recharts로 부족한 맞춤 시각화에 단계적 도입.', fitProjects: ['Polaris Market Intelligence', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Observable Plot', recommendation: '탐색적 분석용 간결 그래머. 7번 데이터 파이프라인 단계의 빠른 EDA·리포트 차트에 적합. 2번 DDUIM 트래킹 데이터 탐색에도 한 줄 차트로 유용.', fitProjects: ['Polaris Market Intelligence', 'DDUIM'] }
    ]},
    { key: 'maps', label: '지도·지리 GIS', items: [
      { name: 'MapLibre GL / Mapbox GL JS', recommendation: '벡터 타일 기반 GPU 지도. 1번 AIS의 Leaflet(래스터)을 MapLibre GL로 교체하면 부드러운 줌·회전·기울기·다크 베이스맵·실시간 선박 레이어. 오픈소스 MapLibre면 토큰 비용 0 — AIS 화면 격상 1순위.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'Turf.js', recommendation: '지오공간 연산. 1번 AIS에서 선박 간 거리·근접 경보(geofence)·항로 버퍼·교차 판정을 클라이언트에서. 위경도를 이미 다뤄 실시간 충돌/접근 알림 추가에 즉효.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'deck.gl + 지도 베이스', recommendation: '지도 위 대규모 데이터 레이어. 1번 AIS 선단 전체 항적(TripsLayer 애니메이션)과 밀집 마커를 MapLibre 베이스 위에 GPU로.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'OpenLayers', recommendation: '기능 방대한 오픈소스 지도 엔진. 1번 AIS에서 해상 차트(WMS/WMTS)·좌표계 변환·복잡 벡터 편집이 필요할 때 Leaflet 대안. 해도 오버레이가 중요하면 강점.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'Cesium 3D Tiles (글로브)', recommendation: '3D 지구본 GIS. 1번 AIS를 시간축 3D 글로브 항적 재생으로, 8번 공급망을 3D 지구 호(arc) 흐름으로, 5번 한반도 지도를 실측 지형 3D로.', fitProjects: ['AIS Ship Tracker', 'Knowledgeverse (반도체 유니버스)'] }
    ]},
    { key: 'state', label: '상태관리·데이터 패칭', items: [
      { name: 'TanStack Query (React Query)', recommendation: '서버 상태 캐싱·동기화. 1번 AIS 실시간 폴링, 7번 Premarket 시세/매크로 패칭에 도입하면 캐시·재시도·폴링·stale이 자동화. mock→실API 전환 시 1순위. (Zustand=클라이언트 상태, Query=서버 상태로 역할 분리)', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'Redux Toolkit', recommendation: '복잡한 결정론 상태·타임트래블. 5번 PRESIDENT 선거 시뮬 턴처럼 액션 로그·되돌리기·리플레이가 중요한 게임 엔진에 적합. 디버깅·추적성이 Zustand보다 강함.', fitProjects: ['2026 PRESIDENT KOREA'] },
      { name: 'XState', recommendation: '상태 머신·시나리오 제어. 5번 게임 페이즈(유세→투표→개표→취임)와 3번 Solar의 시네마틱/투어 시퀀스를 명시적 FSM으로 모델링하면 엣지케이스가 줄고 흐름이 견고.', fitProjects: ['2026 PRESIDENT KOREA', 'Solar System Simulator'] },
      { name: 'Jotai', recommendation: '원자 단위 상태관리. 5번이 Zustand 단일 스토어인데 지역·정책 파생 상태가 많아지면 Jotai 아톰으로 세분화해 리렌더 범위를 좁힘. 8번 선택/하이라이트 상태에도 가벼움.', fitProjects: ['2026 PRESIDENT KOREA', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'SWR', recommendation: '경량 데이터 패칭 훅. 7번·1번에서 TanStack Query까지 무겁다 싶을 때 stale-while-revalidate만 가볍게. Next.js(1번)와 같은 Vercel 생태계라 궁합 좋음.', fitProjects: ['Polaris Market Intelligence', 'AIS Ship Tracker'] }
    ]},
    { key: 'animation', label: '애니메이션·모션', items: [
      { name: 'GSAP', recommendation: '고성능 타임라인 애니메이션. 6번 JP Global 스크롤 연출(ScrollTrigger)과 5번 취임 시네마틱의 정교한 카메라/UI 시퀀스를 프레임 단위로. framer-motion이 못 잡는 복잡 타임라인을 보완.', fitProjects: ['Frontend & Tone Atelier (JP Global)', '2026 PRESIDENT KOREA'] },
      { name: 'Lottie', recommendation: 'AE 기반 벡터 애니메이션 재생. 6번 JP Global·이 대시보드의 마이크로 인터랙션/로딩/아이콘 모션을 디자이너 제작 그대로 가볍게. 3번 Solar 로딩 스피너 고급화에도.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] },
      { name: 'Motion One / Web Animations API', recommendation: '경량 네이티브 애니메이션. 6번 JP Global의 Vanilla JS 인터랙션을 의존성 거의 없이 부드럽게. framer-motion을 안 쓰는 바닐라 프로젝트의 표준 모션 도구.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] }
    ]},
    { key: 'backend', label: '백엔드·서버', items: [
      { name: 'Node.js + Express / Fastify', recommendation: '범용 JS 백엔드. 1번 AIS 데이터 프록시/캐시 API, 7번 Premarket 시세 집계 API를 가볍게. 현재 7번은 빌드타임 스크립트뿐이라 런타임 API가 생기면 실시간 갱신 가능.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'Hono', recommendation: '엣지 우선 초경량 웹 프레임워크. 1번·7번 데이터 API를 Cloudflare Workers/Vercel Edge에 배포하면 글로벌 저지연. 번들이 작아 서버리스에 이상적이며 Cloudflare Workers와 직결.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'NestJS', recommendation: '구조화된 TS 백엔드. AIS·Premarket·DDUIM 데이터 API를 하나의 모듈러 백엔드로 통합 운영할 때. DI·모듈·가드 구조라 1인 운영에도 유지보수성 높음.', fitProjects: ['Polaris Market Intelligence', 'AIS Ship Tracker'] },
      { name: 'Django / DRF', recommendation: '관리 기능 포함 풀 백엔드(Python). 4번 INST가 이미 Python — FastAPI 단일 엔드포인트를 넘어 사용자·작업 이력·결과 관리가 필요해지면 Django Admin 유용. 7번 분석 결과 영속화에도.', fitProjects: ['INST Extractor', 'Polaris Market Intelligence'] }
    ]},
    { key: 'aiml', label: 'AI·ML·데이터', items: [
      { name: 'OpenCV', recommendation: '컴퓨터 비전. 2번 DDUIM 보류의 핵심 이유가 트래킹 데이터 수급 — OpenCV로 경기 영상에서 선수/공을 직접 검출·추적(호모그래피 좌표 변환)하면 유료 EPTS 없이 자체 트래킹 파이프라인을 만들 수 있다. 보류 해제의 열쇠.', fitProjects: ['DDUIM'] },
      { name: 'Whisper (faster-whisper)', recommendation: '음성 인식(STT). 4번 INST에 보컬 분리 후 자동 가사 추출/자막을 추가하면 "반주 추출 + 가사 싱크"까지 한 툴로. 이미 Demucs·PyTorch CUDA를 써 GPU 자원 그대로 활용.', fitProjects: ['INST Extractor'] },
      { name: 'Hugging Face Transformers', recommendation: '사전학습 모델 허브. 7번 Premarket에 뉴스/공시 감성분석·요약 모델을 붙여 매크로 시그널에 텍스트 신호 추가. 4번 INST(Python)와 통합해 오디오·텍스트 모델 실험 라인으로.', fitProjects: ['Polaris Market Intelligence', 'INST Extractor'] },
      { name: 'TensorFlow.js / MediaPipe', recommendation: '브라우저 내 ML 추론. 2번 DDUIM에 MediaPipe pose/object detection으로 클라이언트 선수 추적, 5번 PRESIDENT에 간단 정책 예측 모델을 온디바이스로. 서버 없이 추론하는 경량 라인.', fitProjects: ['DDUIM', '2026 PRESIDENT KOREA'] },
      { name: 'ONNX Runtime (Web)', recommendation: '프레임워크 중립 모델 실행. 4번 INST 분리 모델이나 7번 예측 모델을 ONNX로 변환해 웹/엣지에서 일관 추론. PyTorch 모델을 배포 환경에 맞춰 최적화 실행하는 표준 런타임.', fitProjects: ['INST Extractor', 'Polaris Market Intelligence'] },
      { name: 'LangChain / Vercel AI SDK', recommendation: 'LLM 오케스트레이션. 8번 반도체에 "자연어로 노드/관계 질문→그래프 하이라이트"하는 RAG 비서를, 7번 Premarket에 매크로 자연어 브리핑을. 디렉터의 지식 시각화 컨셉과 LLM이 직결.', fitProjects: ['Knowledgeverse (반도체 유니버스)', 'Polaris Market Intelligence'] },
      { name: 'text-to-video (Runway / Sora / Veo)', recommendation: '실사풍 AI 영상 생성. 단 5번 취임 시네마틱은 의도적으로 "외부 AI 영상 대신 결정론·자산0·동적 Three.js 실시간 컷신"으로 설계(2026-05-31)됐으므로 핵심 라인 아님 — 보조 인서트 컷으로만. 더 적합한 확장은 그 PoC를 이벤트별(취임·위기·선거) Three.js 컷신 템플릿화 + (용량 이슈 시) Playwright headless로 MP4 프리렌더. 생성영상은 라이선스·결정성·동적 주입 한계.', fitProjects: ['2026 PRESIDENT KOREA'] }
    ]},
    { key: 'database', label: '데이터베이스·스토리지', items: [
      { name: 'PostgreSQL', recommendation: '관계형 주력 DB. 1번 AIS 항적, 7번 Premarket 시계열, 2번 DDUIM 트래킹 프레임의 영속 저장소. PostGIS 확장이면 AIS 지리 쿼리(반경/항로)까지 한 DB에서. 전 프로젝트가 무DB라 도입 1순위.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence', 'DDUIM'] },
      { name: 'SQLite / libSQL (Turso)', recommendation: '파일 기반 경량 DB. 4번 INST 작업 이력·캐시(어떤 파일을 어떤 모델로), 7번 로컬 시세 스냅샷에 적합. 집 데스크탑 상주 서버(INST)와 궁합 좋고 별도 DB 서버 불필요.', fitProjects: ['INST Extractor', 'Polaris Market Intelligence'] },
      { name: 'Supabase', recommendation: 'Postgres + Auth + Realtime + Storage BaaS. 1번 AIS 실시간 위치를 Realtime 채널로, 5번 PRESIDENT 멀티플레이/리더보드, 인증이 필요한 모든 프로젝트 백엔드를 한 번에. 1인 디렉터에게 가성비 최고.', fitProjects: ['AIS Ship Tracker', '2026 PRESIDENT KOREA'] },
      { name: 'DuckDB', recommendation: '분석용 임베디드 OLAP. 7번 Premarket 대량 시세/매크로 집계·조인을 인메모리로 초고속(브라우저용 DuckDB-Wasm도). 2번 DDUIM 트래킹 통계 집계에도 분석 엔진으로.', fitProjects: ['Polaris Market Intelligence', 'DDUIM'] },
      { name: 'Redis', recommendation: '인메모리 캐시·pub/sub. 1번 AIS 최신 위치 캐시와 실시간 fan-out, 7번 시세 캐시·레이트리밋에. 외부 API 호출을 줄이고 실시간 응답을 빠르게 하는 계층.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'Firebase', recommendation: '실시간 DB·인증·호스팅 BaaS(NoSQL). 단 디렉터 스택이 Postgres 친화·React/TS·정적호스팅이라 정합도는 Supabase가 더 높고 중복됨 — 클라우드 동기화가 실제 필요해질 때 Supabase 단일 선택 권장(2번 DDUIM은 보류, 5번 세이브/로드는 이미 로컬). 모바일 SDK가 강해 추후 네이티브 확장 시에만 고려.', fitProjects: ['2026 PRESIDENT KOREA'] }
    ]},
    { key: 'realtime', label: '실시간·통신', items: [
      { name: 'WebSocket', recommendation: '양방향 실시간 스트림. 1번 AIS 위치를 폴링 대신 WebSocket 푸시로 받으면 갱신 지연·트래픽이 크게 준다. 7번 프리마켓 실시간 틱에도 핵심. 현재 실시간이 폴링 추정이라 1순위 업그레이드.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'SSE (Server-Sent Events)', recommendation: '단방향 서버 푸시(경량). 7번 시세/매크로 업데이트나 4번 INST 처리 진행률 스트리밍처럼 서버→클라이언트 단방향이면 WebSocket보다 단순. HTTP 위라 프록시·배포가 쉬움.', fitProjects: ['Polaris Market Intelligence', 'INST Extractor'] },
      { name: 'Socket.IO', recommendation: '재연결·룸 포함 실시간 레이어. 5번 PRESIDENT 멀티플레이 룸이나 2번 DDUIM 재생 동기 관전(여러 명이 같은 타임라인)에. 끊김 복원·폴백 내장으로 운영 안정성 높음.', fitProjects: ['2026 PRESIDENT KOREA', 'DDUIM'] },
      { name: 'WebRTC', recommendation: 'P2P 미디어·데이터 채널. 2번 DDUIM 영상 분석용 라이브 영상 송수신이나 5번 저지연 멀티플레이 데이터 채널에. 서버 부하 없이 직접 연결이 필요한 시나리오.', fitProjects: ['DDUIM', '2026 PRESIDENT KOREA'] }
    ]},
    { key: 'mobile', label: '모바일·크로스플랫폼', items: [
      { name: 'React Native + Expo', recommendation: 'React 자산 재사용 네이티브 앱. 1번 AIS를 현장 운영자용 모바일(백그라운드 위치·푸시)로 내는 데 최적 — React/TS를 이미 써 학습비용 최저. Expo로 빌드·배포 간소화.', fitProjects: ['AIS Ship Tracker'] },
      { name: 'Capacitor / PWA', recommendation: '웹앱을 앱처럼 래핑. 기존 웹 자산(2번 DDUIM, 7번 Premarket, 이 대시보드)을 코드 거의 그대로 설치형 PWA/앱스토어 앱으로. 가장 적은 노력으로 모바일 배포를 얻는 현실적 1순위.', fitProjects: ['DDUIM', 'Polaris Market Intelligence'] },
      { name: 'Tauri', recommendation: '경량 데스크탑 앱(Rust+웹). 4번 INST 추출기를 로컬 GPU 서버 없이 설치형 데스크탑 앱으로 패키징(Electron보다 가볍고 빠름). 집 데스크탑 상주 구조를 일반 사용자용 앱으로 배포할 때.', fitProjects: ['INST Extractor'] },
      { name: 'Flutter', recommendation: '단일 코드 고성능 크로스플랫폼. 3번 Solar 모바일 천체 앱이나 5번 PRESIDENT 모바일 게임처럼 부드러운 커스텀 UI/애니메이션이 중요할 때. 웹과 별개 네이티브 라인을 팔 경우 후보.', fitProjects: ['Solar System Simulator', '2026 PRESIDENT KOREA'] }
    ]},
    { key: 'build', label: '빌드·번들·런타임·패키지', items: [
      { name: 'pnpm + 모노레포 workspace', recommendation: '디스크 효율·엄격한 의존성 + 워크스페이스. Vite/React 프로젝트가 다수(5·7·8)이고 공유 UI·타입이 생기면 pnpm workspace로 모노레포화해 중복 설치 제거·일괄 빌드. 멀티프로젝트 구조에 최적.', fitProjects: ['Knowledgeverse (반도체 유니버스)', 'Polaris Market Intelligence', '2026 PRESIDENT KOREA'] },
      { name: 'Vite (바닐라 프로젝트로 확대)', recommendation: '3번 Solar(importmap+CDN, 빌드 없음)·6번 JP Global(Vanilla, 빌드 없음)에 Vite를 도입해 CDN importmap 의존(런타임 외부호출)을 self-host 번들로 전환. 8번에서 @fontsource self-host로 런타임 외부호출 0을 만든 선례와 동일 방향.', fitProjects: ['Solar System Simulator', 'Frontend & Tone Atelier (JP Global)'] },
      { name: 'Bun', recommendation: '올인원 초고속 런타임·패키지매니저·번들러. 7번 Premarket의 Node ESM 데이터 스크립트를 Bun으로 돌리면 실행·설치가 크게 빨라지고 신규 백엔드(Hono 등) 런타임으로도. 1인 반복 속도 향상.', fitProjects: ['Polaris Market Intelligence'] },
      { name: 'Turborepo', recommendation: '모노레포 빌드 캐시·태스크 오케스트레이션. pnpm workspace와 함께 8개 프로젝트를 한 레포에서 증분 빌드·원격 캐시. 이 대시보드가 사실상 멀티프로젝트 허브이므로 빌드 파이프라인 통합에 직결.', fitProjects: ['Knowledgeverse (반도체 유니버스)', 'Polaris Market Intelligence'] },
      { name: 'Deno', recommendation: '보안·TS 네이티브 런타임. 7번 외부 API 수집 스크립트를 권한 명시적 Deno로 실행하면 안전성이 높고 의존성 관리가 간결. Deno Deploy 엣지 배포와도 연결.', fitProjects: ['Polaris Market Intelligence'] }
    ]},
    { key: 'testing', label: '테스트·품질', items: [
      { name: 'Vitest', recommendation: 'Vite 네이티브 단위 테스트. 5번 PRESIDENT의 Zustand 게임 엔진(민심·예산·위기 로직)과 3번 Solar 케플러 계산처럼 결정론 순수 함수에 단위 테스트를 붙이면 회귀 방지. Vite를 이미 써 설정이 거의 없음.', fitProjects: ['2026 PRESIDENT KOREA', 'Solar System Simulator'] },
      { name: 'Testing Library (React)', recommendation: '컴포넌트 동작 테스트. 7번·8번의 React 패널/인터랙션을 사용자 관점으로 테스트. Vitest와 결합해 UI 회귀를 잡는 표준 조합.', fitProjects: ['Polaris Market Intelligence', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'Storybook', recommendation: '컴포넌트 카탈로그·시각 문서. 6번 JP Global의 디자인 톤 실험과 8·7번 UI 컴포넌트를 격리 환경에서 variant·톤별로 비교. 디렉터의 "톤 실험" 성격과 정확히 맞고 시각 회귀 테스트로도 확장.', fitProjects: ['Frontend & Tone Atelier (JP Global)', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'ESLint + Prettier / Biome', recommendation: '정적 분석·포맷 표준화. 8개 프로젝트 코드 스타일 통일. 특히 Biome는 ESLint+Prettier를 단일 고속 도구로 대체해 1인 멀티프로젝트 유지보수 부담을 줄임. 6번 Vanilla JS·신규 프로젝트 품질 기준선.', fitProjects: ['Frontend & Tone Atelier (JP Global)'] }
    ]},
    { key: 'devops', label: '배포·인프라·CI/CD', items: [
      { name: 'GitHub Actions (CI/CD)', recommendation: '자동 빌드·테스트·배포. 가장 직접적 적용: ① 이 대시보드의 미리보기 빌드(dist→previews/) 자동 동기화 ② 7번 Premarket refresh-data.mjs(FRED·ECOS)를 일일 cron 자동 갱신 ③ lint·typecheck·build·Playwright 시각 회귀 게이트 + 자동 커밋·푸시. 디렉터의 "AI 릴레이 후 자동 커밋·푸시·배포" 루틴을 파이프라인화.', fitProjects: ['Polaris Market Intelligence', 'Solar System Simulator', 'DDUIM'] },
      { name: 'Docker', recommendation: '환경 재현·컨테이너 배포. 4번 INST의 Python 3.12 + PyTorch CUDA 환경을 Docker로 고정하면 다른 머신/서버에서도 동일 GPU 추론 재현. 신규 백엔드(Express/NestJS/Go) 표준 배포 단위로도.', fitProjects: ['INST Extractor'] },
      { name: 'Cloudflare Workers / Pages', recommendation: '엣지 서버리스 + 정적 호스팅. 1번·7번 데이터 프록시 API를 Workers로 글로벌 저지연 배포하고 Pages로 프론트 호스팅. Hono와 결합하면 비용 거의 0의 풀 엣지 스택.', fitProjects: ['AIS Ship Tracker', 'Polaris Market Intelligence'] },
      { name: 'Fly.io / Railway / Render', recommendation: '상시 컨테이너 호스팅. 4번 INST의 GPU 서버나 신규 Node/Python 백엔드를 집 데스크탑 의존 없이 클라우드 상주. WebSocket 같은 장기 연결 서버 호스팅에 GitHub Pages/Vercel보다 적합.', fitProjects: ['INST Extractor', 'AIS Ship Tracker'] },
      { name: 'Sentry', recommendation: '런타임 에러·성능 모니터링. 3번 Solar처럼 복잡한 셰이더/런타임의 TDZ·WebGL 에러(실제 디버깅 이력 있음)를 배포 환경에서 자동 수집. 1인 운영에서 사용자 측 오류를 놓치지 않게.', fitProjects: ['Solar System Simulator', '2026 PRESIDENT KOREA'] }
    ]},
    { key: 'gamedev', label: '게임엔진·인터랙티브', items: [
      { name: 'Phaser', recommendation: '2D 웹 게임 프레임워크. 5번 PRESIDENT의 미니게임(유세·토론 이벤트)이나 2번 DDUIM을 인터랙티브 전술 보드로 확장할 때. 입력·씬·물리·스프라이트 내장으로 Canvas 수작업보다 빠른 게임화.', fitProjects: ['2026 PRESIDENT KOREA', 'DDUIM'] },
      { name: 'Godot (웹 export)', recommendation: '오픈소스 게임엔진. 5번 PRESIDENT를 본격 정치 시뮬 게임으로 키울 때 씬·노드·GDScript로 로직을 구조화하고 HTML5로 export. 웹 배포 워크플로를 유지하며 게임 깊이 확보.', fitProjects: ['2026 PRESIDENT KOREA'] },
      { name: 'Rapier (물리엔진, Rust/WASM)', recommendation: '고성능 물리 시뮬. 5번 PRESIDENT 인터랙션이나 3번 Solar에 충돌/물리 효과를 추가할 때 R3F와 결합(@react-three/rapier). WASM 기반이라 성능이 좋고 Rust 도입과 시너지.', fitProjects: ['2026 PRESIDENT KOREA', 'Solar System Simulator'] }
    ]},
    { key: 'audio', label: '오디오', items: [
      { name: 'Web Audio API', recommendation: '브라우저 오디오 처리·분석. 4번 INST에 분리 결과를 브라우저에서 실시간 재생·믹싱·파형/스펙트럼 시각화로 결과 확인 UX 강화. 3번 Solar·5번 PRESIDENT의 인터랙션 사운드/앰비언트에도. (현재 4번 오디오 처리는 전부 서버측이라 브라우저 Web Audio는 미사용)', fitProjects: ['INST Extractor', 'Solar System Simulator', '2026 PRESIDENT KOREA'] },
      { name: 'Tone.js', recommendation: '음악적 오디오 프레임워크. 4번 INST에서 추출한 반주에 메트로놈·키/템포 조절·간단 시퀀싱을 얹어 "반주 활용" 기능으로. Web Audio 위 음악 추상화라 노래방/연습 도구로 발전 가능.', fitProjects: ['INST Extractor'] },
      { name: 'WaveSurfer.js', recommendation: '파형 시각화·구간 편집 UI. 4번 INST 결과물(보컬/반주 스템)의 파형을 그려 구간 재생·비교·트리밍 UI를 빠르게. 오디오 툴 UX를 즉각 끌어올리는 실용 라이브러리.', fitProjects: ['INST Extractor'] },
      { name: 'librosa (Python)', recommendation: '오디오 분석 라이브러리. 4번 INST(Python)에서 분리 전후 BPM·키·온셋·스펙트럼 분석으로 메타데이터를 풍부하게. Whisper 가사 추출과 결합하면 종합 음원 분석 백엔드가 된다.', fitProjects: ['INST Extractor'] }
    ]},
    { key: 'assets', label: '폰트·아이콘·자산', items: [
      { name: 'Iconify (15만+ 통합 아이콘)', recommendation: '여러 아이콘 세트를 단일 API로 온디맨드 로드. 8개 프로젝트가 제각각 아이콘 라이브러리를 쓰는 것을 Iconify로 통일해 번들·관리 부담을 줄임.', fitProjects: ['Polaris Market Intelligence', 'Knowledgeverse (반도체 유니버스)'] },
      { name: 'glTF 압축 (DRACO / KTX2)', recommendation: '3D 에셋 최적화 파이프라인. 8·3·5번에서 Blender로 만든 glTF 모델을 DRACO(지오메트리)·KTX2(텍스처)로 압축해 로딩 가속. 3D 프로젝트 다수라 자산 최적화 표준으로.', fitProjects: ['Knowledgeverse (반도체 유니버스)', 'Solar System Simulator'] },
      { name: 'Variable Fonts (Noto Sans KR 등)', recommendation: '가변 폰트 타이포 자산. 6번 JP Global의 한·일·영 다국어 톤 실험과 5번 UI에 굵기/폭을 동적 제어. Pretendard 외 가변폰트·서브셋팅으로 로딩과 표현력을 동시에.', fitProjects: ['Frontend & Tone Atelier (JP Global)', '2026 PRESIDENT KOREA'] }
    ]}
  ]
};

window.PROJECTS = PROJECTS;
window.STATUS = STATUS;
window.ITYPE = ITYPE;
window.STACK_ATLAS = STACK_ATLAS;
