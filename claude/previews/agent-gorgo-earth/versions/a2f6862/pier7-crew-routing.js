// Personnel routes stay on land and outside equipment and stacked cargo.
// Failure to find a route means wait; never teleport through an obstacle.
export function routeCrew(start,goal,clear){
  const segment=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.6));for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
  if(segment(start,goal))return [goal];
  const step=2,origin={x:start.x,z:start.z},key=(x,z)=>x+','+z;
  const open=[{x:0,z:0,g:0,f:0}],seen=new Map([[key(0,0),{g:0,parent:null}]]),closed=new Set();
  const push=n=>{open.push(n);let i=open.length-1;while(i){const p=(i-1)>>1;if(open[p].f<=open[i].f)break;[open[p],open[i]]=[open[i],open[p]];i=p;}};
  const pop=()=>{const first=open[0],last=open.pop();if(open.length){open[0]=last;let i=0;for(;;){let j=i,l=i*2+1,r=l+1;if(l<open.length&&open[l].f<open[j].f)j=l;if(r<open.length&&open[r].f<open[j].f)j=r;if(j===i)break;[open[j],open[i]]=[open[i],open[j]];i=j;}}return first;};
  const point=n=>({x:origin.x+n.x*step,z:origin.z+n.z*step,y:goal.y});
  const h=n=>Math.hypot(point(n).x-goal.x,point(n).z-goal.z);
  for(let count=0;open.length&&count<1800;count++){
    const n=pop(),id=key(n.x,n.z);if(closed.has(id))continue;closed.add(id);
    const p=point(n);
    if(h(n)<3&&segment(p,goal)){const path=[goal,p];let at=seen.get(id).parent;while(at){path.push(point(at));at=seen.get(key(at.x,at.z)).parent;}path.reverse();return path;}
    for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const next={x:n.x+dx,z:n.z+dz},nid=key(next.x,next.z),q=point(next),g=n.g+step*Math.hypot(dx,dz);
      if(closed.has(nid)||Math.abs(q.x-start.x)>100||Math.abs(q.z-start.z)>160||!segment(p,q)||g>=(seen.get(nid)?.g??Infinity))continue;
      seen.set(nid,{g,parent:n});push({...next,g,f:g+h(next)});
    }
  }
  return null;
}
