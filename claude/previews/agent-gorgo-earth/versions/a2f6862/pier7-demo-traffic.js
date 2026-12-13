// 실제 AIS 접안 선박이 없을 때만 쓰는 자동 접안 시뮬레이션(실제 AIS 추정이 아니다).
// 72번·73번 선석에 PANDA/KYOWA 두 방문(고정 방문 ID)이 임의 조합으로 붙었다 떠난다.
// 같은 방문 ID를 계속 쓰므로 떠났다 돌아오면 I7이 보존한 같은 회차·A/B 화물 풀에서 작업을 이어 간다.
export const DEMO_STORAGE_KEY='gorgo.pier7.demo';
export const DEMO_BERTHS={72:{x:-14.4,z:-100,yaw:Math.PI},73:{x:105,z:14.4,yaw:Math.PI/2}};
export const DEMO_FLEETS={
  PANDA:{mmsi:'990000072',name:'PANDA SIM',fleet:'PANDA',visitId:'SIM-PANDA'},
  KYOWA:{mmsi:'990000073',name:'KYOWA SIM',fleet:'KYOWA',visitId:'SIM-KYOWA'}
};
// 경우의 수: 두 척이 동시에(선석 배치 2가지) / 한 척만(선단 2 × 선석 2). 가중치는 동시 접안을 조금 더 자주 둔다.
export const DEMO_COMBOS=[
  {id:'both-P72-K73',weight:3,berths:{72:'PANDA',73:'KYOWA'}},
  {id:'both-K72-P73',weight:3,berths:{72:'KYOWA',73:'PANDA'}},
  {id:'P72',weight:2,berths:{72:'PANDA'}},{id:'P73',weight:2,berths:{73:'PANDA'}},
  {id:'K72',weight:2,berths:{72:'KYOWA'}},{id:'K73',weight:2,berths:{73:'KYOWA'}}
];
export const demoSession=(fleet,berth)=>{const f=DEMO_FLEETS[fleet],b=DEMO_BERTHS[berth];
  return {mmsi:f.mmsi,identity:{mmsi:f.mmsi,name:f.name,imo:null,fleet,tracker:'demo'},visitId:f.visitId,simulated:true,
    berthState:'mooredInferred',observationState:'current',reason:'demo-simulation',berthId:berth,canBoard:true,operationsAllowed:true,occupiedByAvatar:false,cycleIndex:0,
    visualPose:{x:b.x,z:b.z,yaw:b.yaw,correctionM:0},reportedPose:{x:b.x,z:b.z}};};
export function createDemoTraffic({random=Math.random,now=()=>Date.now(),stayMs=[480000,1200000],gapMs=[20000,45000],savedVisits=()=>[]}={}){
  let plan=null,nextAt=0,last=null,sequence=0;
  const between=([a,b])=>a+Math.floor(random()*(b-a+1));
  function choose(){
    const candidates=DEMO_COMBOS.filter(c=>c.id!==last);
    const saved=sequence===0?savedVisits().filter(v=>[72,73].includes(v.berth)&&Object.values(DEMO_FLEETS).some(f=>f.visitId===v.visitId)):[];
    const matches=saved.length?candidates.filter(c=>saved.every(v=>DEMO_FLEETS[c.berths[v.berth]]?.visitId===v.visitId)):[];
    const pool=matches.length?matches:candidates,total=pool.reduce((n,c)=>n+c.weight,0);
    let r=random()*total;for(const c of pool){r-=c.weight;if(r<0)return c;}return pool.at(-1);
  }
  return {
    // live=true: 실제 AIS 접안 선박이 있다. 자동 선박은 즉시 모두 내보내고 실제 선박을 우선한다.
    tick({live=false}={}){const t=now();
      if(live){if(plan){plan=null;nextAt=t+between(gapMs);}return [];}
      if(plan&&t>=plan.endsAt){plan=null;nextAt=t+between(gapMs);}
      if(!plan&&t>=nextAt){const combo=choose();last=combo.id;sequence++;plan={combo:combo.id,endsAt:t+between(stayMs),sessions:Object.entries(combo.berths).map(([berth,fleet])=>demoSession(fleet,Number(berth)))};}
      return plan?plan.sessions.map(s=>({...s,identity:{...s.identity},visualPose:{...s.visualPose},reportedPose:{...s.reportedPose}})):[];},
    state:()=>({combo:plan?.combo||null,endsAt:plan?.endsAt||null,nextAt,sequence}),
    reset(){plan=null;nextAt=0;}
  };
}
