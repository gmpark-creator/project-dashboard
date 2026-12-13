// D2 v1 simulation inference. AIS is not a confirmed mooring/cargo report.
export const AIS_RULES={maxAge:600000,future:60000,maxSpeed:.5,headingError:15,normalMin:-5,normalMax:35,
  alongMargin:10,endClearance:5,centreOffset:14.4,maxCorrection:90,reportGap:30000,dwell:60000,exitCount:3,exitDwell:120000};
const finite=Number.isFinite,angle=(a,b)=>Math.abs(((a-b+540)%360)-180),copy=v=>JSON.parse(JSON.stringify(v));
export function createAisEngine(plan,{saved=null}={}) {
  const R=AIS_RULES,a=plan.frame.gridBearingDeg*Math.PI/180,lat0=plan.frame.origin.lat,lon0=plan.frame.origin.lon;
  const mx=111320*Math.cos(35.1215*Math.PI/180),my=110950;
  const toScene=(lat,lng)=>{const e=(lng-lon0)*mx,n=(lat-lat0)*my;return {x:e*Math.cos(a)-n*Math.sin(a),z:-e*Math.sin(a)-n*Math.cos(a)};};
  const toGeo=(x,z)=>({lat:lat0+(-x*Math.sin(a)-z*Math.cos(a))/my,lng:lon0+(x*Math.cos(a)-z*Math.sin(a))/mx});
  const sessions=new Map();let lastPoll=0;
  function evaluate(s,now,source={}) {
    if(!['PANDA','KYOWA'].includes(s.fleet))return {kind:'excluded'};
    if(!finite(s.lat)||!finite(s.lng)||Math.abs(s.lat)>90||Math.abs(s.lng)>180)return {kind:'missing',current:false,reason:'position-unavailable'};
    const p=toScene(s.lat,s.lng),maxAge=finite(s.freshnessMaxAgeMs)&&s.freshnessMaxAgeMs>0?Math.min(R.maxAge,s.freshnessMaxAgeMs):R.maxAge;
    const ageOK=t=>finite(t)&&t>0&&now-t<=maxAge&&t-now<=R.future;
    const current=!source.stale&&source.trackerStatus!=='stale'&&source.trackerStatus!=='unavailable'&&!s.unavailable&&s.freshness==='live'&&ageOK(s.updatedAt)&&(s.collectedAt==null||ageOK(s.collectedAt));
    const reportedPose={...p,lat:s.lat,lng:s.lng,headingDeg:finite(s.headingDeg)&&s.headingDeg>=0&&s.headingDeg<360?s.headingDeg:null,speedKnots:finite(s.speedKnots)?s.speedKnots:null,updatedAt:s.updatedAt??null,collectedAt:s.collectedAt??null};
    const nearby=p.x>-250&&p.x<650&&p.z>-550&&p.z<250;
    if(!current)return {kind:'lastKnown',current:false,nearby,reportedPose,reason:'not-fresh-live'};
    if(!nearby)return {kind:'outside',current:true,nearby:false,reportedPose,reason:'outside-area',exitEvidence:true};
    const validHeading=reportedPose.headingDeg!==null,validSpeed=finite(s.speedKnots)&&s.speedKnots>=0;
    if(!validHeading||!validSpeed||s.speedKnots>R.maxSpeed)return {kind:'nearby',current:true,nearby:true,reportedPose,reason:!validHeading?'heading-unavailable':!validSpeed?'speed-unavailable':'moving',exitEvidence:validSpeed&&s.speedKnots>R.maxSpeed};
    const candidates=[],heading=(s.headingDeg-plan.frame.gridBearingDeg+360)%360;
    for(const b of plan.berths){
      const west=b.edge==='west',off=west?-p.x:p.z,t=west?-p.z:p.x,limits=[b.from,b.to].map(q=>west?-q[1]:q[0]).sort((u,v)=>u-v),dirs=west?[0,180]:[90,270];
      const aligned=dirs.reduce((best,h)=>angle(heading,h)<angle(heading,best)?h:best,dirs[0]);
      if(off<R.normalMin||off>R.normalMax||t<limits[0]-R.alongMargin||t>limits[1]+R.alongMargin||angle(heading,aligned)>R.headingError)continue;
      if(limits[1]-limits[0]<166.3){candidates.push({berthId:b.no,reason:'common-model-does-not-fit'});continue;}
      const along=Math.max(limits[0]+83.15,Math.min(limits[1]-83.15,t)),x=west?-14.4:along,z=west?-along:14.4,correction=Math.hypot(x-p.x,z-p.z);
      if(correction>R.maxCorrection){candidates.push({berthId:b.no,reason:'excessive-visual-correction'});continue;}
      candidates.push({berthId:b.no,x,z,headingScene:aligned,yaw:Math.PI-aligned*Math.PI/180,sideSign:west?(aligned===0?-1:1):(aligned===90?1:-1),correctionM:correction});
    }
    if(candidates.length!==1||candidates[0].reason)return {kind:candidates.length?'berthCandidate':'nearby',current:true,nearby:true,reportedPose,candidates,
      reason:candidates.length>1?'ambiguous-berth':candidates[0]?.reason||'not-aligned-to-berth',exitEvidence:true};
    return {kind:'eligible',current:true,nearby:true,reportedPose,candidate:candidates[0],reason:'history-required'};
  }
  function restore(value){
    if(!value||value.version!==1||!Array.isArray(value.sessions)||value.sessions.length>128)throw Error('Invalid Pier 7 AIS state');
    const used=new Set();
    for(const raw of value.sessions){
      if(!/^\d{9}$/.test(raw.mmsi)||!raw.identity||!['PANDA','KYOWA'].includes(raw.identity.fleet)||typeof raw.identity.name!=='string'||raw.identity.name.length>60||sessions.has(raw.mmsi))throw Error('Invalid vessel state');
      if(raw.visitId!==null&&(typeof raw.visitId!=='string'||!new RegExp('^'+raw.mmsi+':\\d{1,16}$').test(raw.visitId)))throw Error('Invalid visit');
      if(!['outside','nearby','berthCandidate','stabilizing','mooredInferred','departurePending','occupiedHold'].includes(raw.berthState)||![raw.lastReportAt,raw.closedReportAt,raw.cycleIndex].every(v=>finite(v)&&v>=0))throw Error('Invalid vessel history');
      if(raw.visualPose){const p=raw.visualPose;if(![72,73].includes(p.berthId)||![p.x,p.z,p.yaw].every(finite)||![-1,1].includes(p.sideSign)||used.has(p.berthId))throw Error('Invalid berth reservation');
        if(!raw.visitId||!finite(p.correctionM)||p.correctionM<0||p.correctionM>90||!(p.berthId===72?[0,180]:[90,270]).includes(p.headingScene)||Math.abs(p.yaw-(Math.PI-p.headingScene*Math.PI/180))>1e-6)throw Error('Invalid orientation');
        if(p.berthId===72&&(Math.abs(p.x+14.4)>.001||p.z> -83.15||p.z< -116.85)||p.berthId===73&&(Math.abs(p.z-14.4)>.001||p.x<83.15||p.x>116.85))throw Error('Invalid mooring pose');used.add(p.berthId);}
      const s=copy(raw);s.occupiedByAvatar=false;s.observationState='lastKnown';s.operationsAllowed=false;s.canBoard=false;s.requiresRefresh=true;
      if(s.berthState==='occupiedHold')s.berthState='departurePending';sessions.set(s.mmsi,s);
    }
  }
  if(saved)restore(saved);
  function retire(s){s.closedReportAt=Math.max(s.closedReportAt||0,s.lastReportAt||0);s.requiresNewApproach=true;s.visualPose=null;s.berthId=null;s.visitId=null;s.stability=null;s.departure=null;s.departureConfirmed=false;s.berthState='outside';s.canBoard=false;s.operationsAllowed=false;}
  function setOccupied(mmsi,visitId,occupied){const s=sessions.get(mmsi);if(!s||s.visitId!==visitId||occupied&&!s.canBoard&&!s.occupiedByAvatar)throw Error('Vessel is not available for boarding');
    s.occupiedByAvatar=occupied;if(!occupied&&s.departureConfirmed)retire(s);return copy(s);}
  function ingest(envelope,now=Date.now()){
    const ships=Array.isArray(envelope?.ships)?envelope.ships:[],seen=new Set();lastPoll=now;
    // Existing berth owners retain priority; a new claim is independent of source array order.
    const owners=new Map([...sessions.values()].filter(s=>s.visualPose).map(s=>[s.visualPose.berthId,s.mmsi]));
    const rows=[...ships].sort((u,v)=>Number(sessions.has(String(v.mmsi)))-Number(sessions.has(String(u.mmsi)))||String(u.mmsi).localeCompare(String(v.mmsi)));
    for(const row of rows){const id=String(row.mmsi);if(!/^\d{9}$/.test(id)||seen.has(id)||!['PANDA','KYOWA'].includes(row.fleet))continue;seen.add(id);
      const tracker=envelope.trackers?.[row.tracker],e=evaluate(row,now,{stale:envelope.stale||envelope.snapshot,trackerStatus:tracker?.status});
      let s=sessions.get(id);if(!s){if(e.kind==='outside'||e.kind==='excluded'||sessions.size>=128)continue;
        s={mmsi:id,identity:{},visitId:null,berthState:'outside',visualPose:null,berthId:null,occupiedByAvatar:false,closedReportAt:0,lastReportAt:0,cycleIndex:0};sessions.set(id,s);}
      s.identity={mmsi:id,name:String(row.name||id).slice(0,60),imo:typeof row.imo==='string'?row.imo.slice(0,20):null,fleet:row.fleet,tracker:row.tracker||null};
      s.observationState=e.current?'current':e.kind==='missing'?'missing':'lastKnown';s.reason=e.reason;s.requiresRefresh=false;s.lastSeenAt=now;s.missingEvidence=null;
      s.candidateBerths=e.candidate?[e.candidate.berthId]:(e.candidates||[]).map(c=>c.berthId);
      const outOfOrder=finite(row.updatedAt)&&row.updatedAt<s.lastReportAt;
      if(!outOfOrder&&e.reportedPose)s.reportedPose=e.reportedPose;
      s.canBoard=false;s.operationsAllowed=false;
      if(!e.current||outOfOrder){if(!s.visualPose)s.stability=null;continue;}
      const distinct=row.updatedAt>s.lastReportAt;
      if(distinct)s.lastReportAt=row.updatedAt;
      if(!s.visitId&&e.nearby&&row.updatedAt>s.closedReportAt&&(!s.requiresNewApproach||e.kind==='eligible')){s.visitId=id+':'+row.updatedAt;s.cycleIndex=0;s.requiresNewApproach=false;}
      if(s.visualPose){
        const same=e.kind==='eligible'&&e.candidate.berthId===s.visualPose.berthId&&e.candidate.headingScene===s.visualPose.headingScene;
        if(same){s.departure=null;s.departureConfirmed=false;s.berthState='mooredInferred';s.canBoard=true;s.reason='moored-inferred';}
        else if(e.exitEvidence){if(!s.departure)s.departure={since:now,count:0,lastAt:0};
          if(distinct&&row.updatedAt>s.departure.lastAt){s.departure.count++;s.departure.lastAt=row.updatedAt;}
          s.departureConfirmed=s.departure.count>=R.exitCount&&now-s.departure.since>=R.exitDwell;
          s.berthState=s.occupiedByAvatar?'occupiedHold':'departurePending';
          if(s.departureConfirmed&&!s.occupiedByAvatar){owners.delete(s.visualPose.berthId);retire(s);}
        }
        // Current, repeated moored evidence permits operations; the scene still requires I4 access.ready before any work starts.
        s.operationsAllowed=s.berthState==='mooredInferred'&&!s.departure;continue;
      }
      if(e.kind==='eligible'&&s.visitId){const c=e.candidate,key=c.berthId+':'+c.headingScene;
        if(!s.stability||s.stability.key!==key)s.stability={key,since:now,firstAt:row.updatedAt,lastAt:row.updatedAt,count:1};
        else if(row.updatedAt-s.stability.lastAt>=R.reportGap){s.stability.count++;s.stability.lastAt=row.updatedAt;}
        s.berthState='stabilizing';
        if(s.stability.count>=2&&now-s.stability.since>=R.dwell){
          if(owners.has(c.berthId)&&owners.get(c.berthId)!==id){s.reason='berth-occupied';s.berthState='berthCandidate';}
          else {s.visualPose=copy(c);s.berthId=c.berthId;s.berthState='mooredInferred';s.canBoard=true;s.operationsAllowed=true;s.reason='moored-inferred';owners.set(c.berthId,id);}
        }
      }else{s.stability=null;s.berthState=e.kind==='outside'?'outside':e.kind==='berthCandidate'?'berthCandidate':'nearby';
        if(e.kind==='outside'&&s.visitId){if(!s.departure)s.departure={since:now,count:0,lastAt:0};if(distinct){s.departure.count++;s.departure.lastAt=row.updatedAt;}if(s.departure.count>=3&&now-s.departure.since>=R.exitDwell)retire(s);}}
    }
    for(const s of sessions.values())if(!seen.has(s.mmsi)){
      s.canBoard=false;s.operationsAllowed=false;s.observationState='lastKnown';s.reason='source-missing';
      const tracker=envelope.trackers?.[s.identity.tracker],poll=tracker?.fetchedAt;
      if(!envelope.stale&&tracker?.status==='current'&&finite(poll)){
        if(!s.missingEvidence)s.missingEvidence={since:now,count:0,lastPoll:0};
        if(poll>s.missingEvidence.lastPoll){s.missingEvidence.count++;s.missingEvidence.lastPoll=poll;}
        if(s.missingEvidence.count>=2&&now-s.missingEvidence.since>=R.exitDwell){s.observationState='removed';s.departureConfirmed=true;
          if(s.occupiedByAvatar)s.berthState='occupiedHold';else retire(s);}
      }
    }
    return list();
  }
  function list(){return [...sessions.values()].map(copy);}
  return {evaluate,toScene,toGeo,ingest,setOccupied,list,save:()=>({version:1,lastPoll,sessions:list()})};
}
