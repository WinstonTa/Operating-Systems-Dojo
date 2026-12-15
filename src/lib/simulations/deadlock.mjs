// Original deterministic reusable-resource models. Matrices are encoded as JSON
// strings at the UI boundary to preserve the simulator's scalar-state contract.
const copy=x=>JSON.parse(JSON.stringify(x))
const fits=(a,b)=>a.every((v,i)=>v<=b[i])
const plus=(a,b)=>a.map((v,i)=>v+b[i])
const minus=(a,b)=>a.map((v,i)=>v-b[i])
const names=n=>Array.from({length:n},(_,i)=>'P'+i)
function validate(allocation,demands,available){
 if(!Array.isArray(available)||!available.length||!Array.isArray(allocation)||!allocation.length||!Array.isArray(demands)||demands.length!==allocation.length)throw Error('Invalid resource dimensions')
 for(const row of [available,...allocation,...demands])if(!Array.isArray(row)||row.length!==available.length||!row.every(v=>Number.isSafeInteger(v)&&v>=0))throw Error('Invalid resource vector')
}
export function finishSequence(allocation,demands,available,{detection=false}={}){
 validate(allocation,demands,available)
 let work=[...available],done=allocation.map(row=>detection&&row.every(v=>v===0)),order=[],trace=[{process:'start',work:[...work]}]
 while(true){
  const i=demands.findIndex((row,i)=>!done[i]&&fits(row,work))
  if(i<0)break
  work=plus(work,allocation[i]);done[i]=true;order.push(i);trace.push({process:'P'+i,work:[...work]})
 }
 return {safe:done.every(Boolean),order,stuck:done.flatMap((d,i)=>d?[]:[i]),work,trace}
}
export function bankerRequest(allocation,max,available,p,request){
 validate(allocation,max,available)
 if(!max.every((row,i)=>fits(allocation[i],row)))throw Error('Allocation exceeds maximum')
 if(!Number.isInteger(p)||p<0||p>=allocation.length||!Array.isArray(request)||request.length!==available.length||!request.every(v=>Number.isSafeInteger(v)&&v>=0))throw Error('Invalid request')
 const need=max.map((row,i)=>minus(row,allocation[i]))
 const unchanged={allocation:copy(allocation),available:[...available]}
 if(!fits(request,need[p]))return {...unchanged,granted:false,reason:'Exceeds remaining claim',check:null}
 if(!fits(request,available))return {...unchanged,granted:false,reason:'Insufficient available resources',check:null}
 const tentative=copy(allocation);tentative[p]=plus(tentative[p],request)
 const free=minus(available,request),check=finishSequence(tentative,max.map((row,i)=>minus(row,tentative[i])),free)
 return check.safe?{allocation:tentative,available:free,granted:true,reason:'Safe grant',check}:{...unchanged,granted:false,reason:'Unsafe tentative grant; rolled back',check}
}
export function findCycle(edges){
 const adjacent=new Map()
 for(const [from,to] of edges){if(!adjacent.has(from))adjacent.set(from,[]);adjacent.get(from).push(to)}
 const active=new Set(),done=new Set(),path=[]
 function visit(n){
  if(active.has(n))return [...path.slice(path.indexOf(n)),n]
  if(done.has(n))return null
  active.add(n);path.push(n)
  for(const next of adjacent.get(n)||[]){const result=visit(next);if(result)return result}
  path.pop();active.delete(n);done.add(n);return null
 }
 for(const n of adjacent.keys()){const result=visit(n);if(result)return result}
 return null
}
const baseGraph={allocation:[[1,0],[0,1],[0,0]],requests:[[0,1],[1,0],[0,0]],available:[0,0]}
function graphData(m){return JSON.parse(m.Graph)}
function graphEdges(g){
 const edges=[]
 g.allocation.forEach((row,i)=>row.forEach((v,j)=>{if(v)edges.push(['R'+j,'P'+i])}))
 g.requests.forEach((row,i)=>row.forEach((v,j)=>{if(v)edges.push(['P'+i,'R'+j])}))
 return edges
}
function setGraph(m,g){m.Graph=JSON.stringify(g);const cycle=findCycle(graphEdges(g));m.Cycle=cycle?cycle.join(' → '):'none';m.Available=g.available.join(', ');m['Detection']='not run';m['Finishing sequence']='—'}
function setBank(m,alloc,max,available){m.Allocation=JSON.stringify(alloc);m.Max=JSON.stringify(max);m.Need=JSON.stringify(max.map((row,i)=>minus(row,alloc[i])));m.Available=available.join(',');}
function showCheck(m,check){m.Safety=check.safe?'safe':'unsafe';m['Safe sequence']=check.order.map(i=>'P'+i).join(' → ')||'none';m['Work trace']=JSON.stringify(check.trace);m['Unfinished']=check.stuck.map(i=>'P'+i).join(', ')||'none'}
const bankAlloc=[[1,0],[2,1],[1,1]],bankMax=[[3,2],[3,2],[2,2]],bankAvail=[1,1]
const bankInitial={'Process':0,'Request A':1,'Request B':1,'Allocation':JSON.stringify(bankAlloc),'Max':JSON.stringify(bankMax),'Need':JSON.stringify(bankMax.map((row,i)=>minus(row,bankAlloc[i]))),'Available':'1,1','Safety':'not checked','Safe sequence':'—','Work trace':'[]','Unfinished':'—','Decision':'none'}
const graphInitial={Graph:JSON.stringify(baseGraph),Cycle:'R0 → P0 → R1 → P1 → R0',Available:'0, 0',Detection:'not run','Finishing sequence':'—'}
const recoveryInitial={'T0 holds':'A','T1 holds':'B','T0 state':'ready','T1 state':'ready','Checkpoint':'no','Detected':'no','Recovery':'none'}
const preventionInitial={Policy:'naive','A owner':'free','B owner':'free','T0 state':'ready','T1 state':'ready','Completed':0,'Retries':0}
export const deadlockActions={
 'deadlock-resources':[['build','Build circular wait'],['share','Remove mutual exclusion'],['reserve','Remove hold-and-wait'],['preempt','Allow safe preemption'],['order','Remove circular wait'],['restore','Restore all conditions']],
 'deadlock-graphs':[['single','Single-instance cycle'],['multi','Add independent B owner'],['detect','Run detection'],['release','P2 finishes and releases B']],
 'deadlock-recovery':[['checkpoint','Save T1 checkpoint'],['wait','Both request other resource'],['detect','Detect cycle'],['ignore','Ostrich approach'],['preempt','Try unsafe preemption'],['rollback','Roll back T1'],['abort','Abort T1'],['finish','Finish T0']],
 'bankers-algorithm':[['p0','Select P0'],['p1','Select P1'],['p2','Select P2'],['a','Cycle A request 0–3'],['b','Cycle B request 0–3'],['check','Check current safety'],['submit','Submit request']],
 'deadlock-prevention':[['naive','Naive reverse order'],['ordered','Global A before B'],['reserve','All-at-once reservation'],['retry','Release on conflict'],['t0','Advance T0'],['t1','Advance T1']]
}
export const deadlockModels={
 'deadlock-resources':{'Mutual exclusion':true,'Hold and wait':true,'No preemption':true,'Circular wait':true,'Circular attempt':false,'Result':'no cycle attempted'},
 'deadlock-graphs':graphInitial,
 'deadlock-recovery':recoveryInitial,
 'bankers-algorithm':bankInitial,
 'deadlock-prevention':preventionInitial
}
export function applyDeadlock(s,a){
 const m=s.model
 switch(s.id){
 case 'deadlock-resources':{
  const conditions=['Mutual exclusion','Hold and wait','No preemption','Circular wait']
  if(a==='restore')for(const k of conditions)m[k]=true
  else if(a==='build')m['Circular attempt']=true
  else m[{share:conditions[0],reserve:conditions[1],preempt:conditions[2],order:conditions[3]}[a]]=false
  m.Result=!m['Circular attempt']?'no cycle attempted':conditions.every(k=>m[k])?'deadlocked in toy scenario':'cycle cannot persist under selected policy'
  return m.Result+'.'
 }
 case 'deadlock-graphs':{
  if(a==='single'||a==='multi'){const g=copy(baseGraph);if(a==='multi')g.allocation[2][1]=1;setGraph(m,g);return 'Selected '+a+' instance scenario.'}
  const g=graphData(m)
  if(a==='release'){if(!g.allocation[2][1])return 'P2 has no B to release.';g.available[1]+=g.allocation[2][1];g.allocation[2][1]=0;setGraph(m,g);return 'Independent P2 released B.'}
  const result=finishSequence(g.allocation,g.requests,g.available,{detection:true})
  m.Detection=result.stuck.length?'stuck: '+result.stuck.map(i=>'P'+i).join(', '):'no resource-holding deadlock'
  m['Finishing sequence']=result.order.map(i=>'P'+i).join(' → ')||'none'
  return m.Detection+'.'
 }
 case 'deadlock-recovery':
  if(a==='checkpoint'){if(m['T1 state']!=='ready')return 'Checkpoint must precede the blocked transaction in this model.';m.Checkpoint='yes';return 'Saved recoverable state.'}
  if(a==='wait'){if(m['T0 state']!=='ready'||m['T1 state']!=='ready')return 'Reset to rebuild both requests.';m['T0 state']='blocked';m['T1 state']='blocked';m.Detected='no';return 'Both wait for each other.'}
  if(a==='detect'){m.Detected=m['T0 state']==='blocked'&&m['T1 state']==='blocked'?'yes':'no';return 'Deadlock detected: '+m.Detected+'.'}
  if(a==='ignore'){m.Recovery='no intervention';return 'Ignoring the cycle does not resolve it.'}
  if(a==='preempt'){m.Recovery='rejected: unsafe';return 'Cannot safely steal a held mutex.'}
  if(a==='finish'){if(m['T0 state']!=='ready to finish')return 'T0 has not obtained both resources.';m['T0 state']='done';m['T0 holds']='none';return 'T0 finished and released both.'}
  if(m['T1 state']!=='blocked'||m['T0 state']!=='blocked')return 'Build a deadlock first.'
  if(a==='rollback'&&m.Checkpoint!=='yes')return 'Rollback rejected: no checkpoint.'
  m['T1 state']=a==='rollback'?'rolled back':'aborted';m['T1 holds']='none';m['T0 state']='ready to finish';m['T0 holds']='A+B';m.Detected='no';m.Recovery=a;return 'Victim cleaned up; T0 can finish.'
 case 'bankers-algorithm':{
  if(/^p[012]$/.test(a)){m.Process=Number(a[1]);return 'Selected P'+m.Process+'.'}
  if(a==='a'||a==='b'){const key='Request '+a.toUpperCase();m[key]=(m[key]+1)%4;return key+' = '+m[key]+'.'}
  const alloc=JSON.parse(m.Allocation),max=JSON.parse(m.Max),available=m.Available.split(',').map(Number)
  if(a==='check'){showCheck(m,finishSequence(alloc,max.map((row,i)=>minus(row,alloc[i])),available));m.Decision='checked current state';return 'Current state is '+m.Safety+'.'}
  const result=bankerRequest(alloc,max,available,m.Process,[m['Request A'],m['Request B']])
  setBank(m,result.allocation,max,result.available)
  m.Decision=result.reason
  if(result.check)showCheck(m,result.check)
  else {m.Safety='not evaluated';m['Safe sequence']='—';m['Work trace']='[]';m.Unfinished='—'}
  return result.reason+(result.check?' (safety of tentative state: '+m.Safety+')':'')+'.'
 }
 case 'deadlock-prevention':{
  if(['naive','ordered','reserve','retry'].includes(a)){Object.assign(m,preventionInitial,{Policy:a});return 'Selected '+a+'.'}
  const p=a.toUpperCase(),k=p+' state',first=p==='T0'||m.Policy==='ordered'?'A':'B',second=first==='A'?'B':'A',f=first+' owner',q=second+' owner'
  if(m[k]==='done')return p+' is done.'
  if(m[k]==='both'){m[f]='free';m[q]='free';m[k]='done';m.Completed++;return p+' finished and released both.'}
  if(m.Policy==='reserve'){if(m[f]==='free'&&m[q]==='free'){m[f]=p;m[q]=p;m[k]='both';return 'Reserved entire set.'}return 'Wait without holding anything.'}
  if(m[f]!==p){if(m[f]!=='free'){m[k]='waiting first';return p+' waits for '+first+'.'}m[f]=p;m[k]='holds '+first;return p+' acquired '+first+'.'}
  if(m[q]==='free'){m[q]=p;m[k]='both';return p+' acquired both.'}
  if(m.Policy==='retry'){m[f]='free';m[k]='ready';m.Retries++;return p+' released and will retry.'}
  m[k]='waiting second';return p+' waits for '+second+'.'
 }
 }
 throw Error('Unknown deadlock model '+s.id)
}
