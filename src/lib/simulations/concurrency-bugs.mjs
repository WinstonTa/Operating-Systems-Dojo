// Course case-study models, no actual database or kernel calls.
import {findCycle} from './deadlock.mjs'
const live={Mode:'deadlock',Rounds:0,'T0 activity':0,'T1 activity':0,'T0 completed':0,'T1 completed':0,Status:'both blocked'}
const bugs={Pattern:'check/use',Protected:false,Present:true,Checked:false,Initialized:false,Consumer:'ready',Result:'pending'}
const pg={Scenario:'ordinary wait','Delay (ms)':1000,'Elapsed (ms)':0,Checks:0,'T0 state':'waiting','T1 state':'holding','Cycle':false,Victim:'none',Result:'waiting'}
const dep={Edges:'[]','Dependency cycle':'none','IRQ context used':false,'IRQ enabled used':false,Warning:'none'}
export const bugModels={'liveness-failures':live,'concurrency-bug-patterns':bugs,'postgres-deadlock':pg,'linux-lockdep':dep}
export const bugActions={
 'liveness-failures':[['deadlock','Blocked cycle'],['livelock','Symmetric retries'],['starvation','Unfair admission'],['tick','Advance round'],['recover','Recover blocked victim'],['backoff','Stagger retry'],['fair','Fair admission']],
 'concurrency-bug-patterns':[['atomic-bad','Unprotected check/use'],['atomic-good','Protected check/use'],['order-bad','Ungated initialization'],['order-good','Gated initialization'],['check','Reader checks'],['clear','Writer clears'],['use','Consumer uses object'],['init','Publish initialized object']],
 'postgres-deadlock':[['ordinary','Ordinary wait'],['cycle','Two-transaction cycle'],['delay500','Delay 500 ms'],['delay1000','Delay 1000 ms'],['delay2000','Delay 2000 ms'],['tick','Advance 500 ms'],['release','Holder releases']],
 'linux-lockdep':[['ab','Observe A → B'],['bc','Observe B → C'],['ca','Observe C → A'],['ba','Observe B → A'],['aa','Observe recursive A → A'],['irq','Observe A in IRQ context'],['enabled','Observe A with IRQ enabled'],['clear','Clear history']]
}
export function applyBugs(s,a){
 const m=s.model
 switch(s.id){
 case 'liveness-failures':
  if(['deadlock','livelock','starvation'].includes(a)){Object.assign(m,live,{Mode:a,Status:{deadlock:'both blocked',livelock:'both retrying',starvation:'T0 repeatedly admitted'}[a]});return 'Selected '+a+'.'}
  if(a==='recover'||a==='backoff'||a==='fair'){
   const expected={recover:'deadlock',backoff:'livelock',fair:'starvation'}[a]
   if(m.Mode!==expected)return 'This action targets '+expected+', not '+m.Mode+'.'
   m.Mode='progress';m.Status=a==='recover'?'victim cleanup, survivor runnable':a==='backoff'?'staggered retries':'fair admission';return m.Status+'.'
  }
  m.Rounds++
  if(m.Mode==='deadlock')return 'Both blocked; no activity or completion.'
  if(m.Mode==='livelock'){m['T0 activity']++;m['T1 activity']++;return 'Both retry; neither finishes.'}
  if(m.Mode==='starvation'){m['T0 activity']++;m['T0 completed']++;return 'T0 served again; T1 skipped.'}
  m['T0 activity']++;m['T1 activity']++;m['T0 completed']++;m['T1 completed']++;return 'Illustrative progress under repaired policy.'
 case 'concurrency-bug-patterns':
  if(['atomic-bad','atomic-good','order-bad','order-good'].includes(a)){Object.assign(m,bugs,{Pattern:a.startsWith('atomic')?'check/use':'initialization',Protected:a.endsWith('good')});return 'Selected '+a+'.'}
  if(m.Pattern==='check/use'){
   if(a==='init')return 'Initialization action belongs to the other model.'
   if(a==='check'){if(m.Consumer!=='ready')return 'Reset or finish current reader.';m.Checked=m.Present;m.Consumer=m.Checked?'checked':'done';m.Result=m.Checked?'check passed':'nothing to use';return m.Result+'.'}
   if(a==='clear'){if(m.Protected&&m.Consumer==='checked')return 'Writer waits while reader holds common mutex.';m.Present=false;return 'Writer cleared the reference.'}
   if(m.Consumer!=='checked')return 'No successful pending check.'
   m.Consumer='done';m.Result=m.Present?'safe use':'atomicity violation: stale check';return m.Result+'.'
  }
  if(a==='check'||a==='clear')return 'Check/use action belongs to the other model.'
  if(a==='init'){m.Initialized=true;if(m.Consumer==='waiting')m.Consumer='ready';return 'Published readiness and notified waiter.'}
  if(m.Consumer==='done')return 'Reset before another use.'
  if(!m.Initialized&&m.Protected){m.Consumer='waiting';return 'Consumer waits for readiness.'}
  m.Consumer='done';m.Result=m.Initialized?'safe use':'order violation: not initialized';return m.Result+'.'
 case 'postgres-deadlock':
  if(a==='ordinary'||a==='cycle'){const delay=m['Delay (ms)'];Object.assign(m,pg,{'Delay (ms)':delay,Scenario:a==='cycle'?'deadlock cycle':'ordinary wait',Cycle:a==='cycle','T1 state':a==='cycle'?'waiting':'holding'});return 'Selected '+m.Scenario+'.'}
  if(a.startsWith('delay')){m['Delay (ms)']=Number(a.slice(5));m['Elapsed (ms)']=0;m.Checks=0;return 'Detector delay changed; illustrative wait clock restarted.'}
  if(a==='release'){if(m.Cycle)return 'Both transactions blocked; normal release unavailable.';if(m['T0 state']!=='waiting')return 'No remaining wait.';m['T1 state']='released';m['T0 state']='ready';m.Result='lock granted';return 'Ordinary holder released lock.'}
  if(m['T0 state']!=='waiting')return 'No remaining wait.'
  m['Elapsed (ms)']+=500
  if(m.Checks===0&&m['Elapsed (ms)']>=m['Delay (ms)']){
   m.Checks++
   if(m.Cycle){m.Victim='T1 (illustrative)';m['T1 state']='aborted';m['T0 state']='ready';m.Cycle=false;m.Result='deadlock detected; victim rollback';return m.Result+'.'}
   m.Result='checked: no cycle; still waiting';return m.Result+'.'
  }
  return 'Waiting; no new detector invocation in this toy wait episode.'
 case 'linux-lockdep':{
  if(a==='clear'){Object.assign(m,dep);return 'Cleared observed history.'}
  if(a==='irq')m['IRQ context used']=true
  else if(a==='enabled')m['IRQ enabled used']=true
  else{const edges=JSON.parse(m.Edges),edge=[a[0].toUpperCase(),a[1].toUpperCase()];if(!edges.some(e=>e[0]===edge[0]&&e[1]===edge[1]))edges.push(edge);m.Edges=JSON.stringify(edges)}
  const cycle=findCycle(JSON.parse(m.Edges));m['Dependency cycle']=cycle?cycle.join(' → '):'none'
  const warnings=[];if(cycle)warnings.push('potential inversion or recursion');if(m['IRQ context used']&&m['IRQ enabled used'])warnings.push('conflicting IRQ usage')
  m.Warning=warnings.join('; ')||'none';return 'Validator: '+m.Warning+'.'
 }
 }
 throw Error('Unknown concurrency bug scenario '+s.id)
}
