// Original deterministic CPU teaching models. State values are scalar; transitions replace, never mutate prior states.
const entry=(...pairs)=>pairs
export const cpuActions={
 'process-state':entry(['dispatch-a','Dispatch A'],['dispatch-b','Dispatch B'],['tick','Execute instruction'],['block','Block running process'],['wake-a','Complete A I/O'],['wake-b','Complete B I/O'],['preempt','Preempt running process']),
 'process-api-shell':entry(['fork','Fork child'],['redirect','Redirect child stdout'],['exec','Exec child image'],['wait','Parent waits'],['exit','Child exits'],['reap','Collect child status']),
 'limited-direct-execution':entry(['privileged','Try privileged instruction'],['syscall','Enter syscall'],['return','Return from trap'],['timer','Timer interrupt'],['switch','Switch context']),
 'cpu-scheduling':entry(['fcfs','FCFS'],['sjf','SJF'],['stcf','STCF'],['rr','Round robin'],['quantum1','Quantum 1'],['quantum2','Quantum 2'],['quantum4','Quantum 4'],['stagger','Stagger arrivals'],['simultaneous','All arrive together'],['tick','Run one tick'],['finish','Finish workload']),
 'priority-scheduling':entry(['tick','Run one tick'],['strict','Strict priority'],['aging','Enable aging']),
 'mlfq-scheduling':entry(['tick','Run one tick'],['add-b','Admit job B'],['block-a','A requests I/O'],['wake-a','A I/O completes'],['boost','Boost priorities'])
}
const initialSchedule={'Policy':'FCFS','Quantum':2,'Arrivals':'0,0,0','Time':0,'Remaining':'8,4,2','First run':'-,-,-','Completion':'-,-,-','Timeline':'','Running':'-','Slice used':0,'Mean turnaround':'pending','Mean response':'pending'}
export const cpuModels={
 'process-state':{'A state':'ready','B state':'ready','A PC':100,'B PC':500,'CPU':'idle','Saved context':'none'},
 'process-api-shell':{'Parent':'running','Child':'absent','Child PID':'-','Child image':'-','Child stdout':'-','Parent return':'-','Child return':'-','Exit status':'-'},
 'limited-direct-execution':{'Mode':'user','Current':'A','A saved PC':100,'B saved PC':500,'Entry':'none','Result':'ready'},
 'cpu-scheduling':initialSchedule,
 'priority-scheduling':{'Policy':'strict','Time':0,'L waiting':0,'L runs':0,'H runs':0,'L priority':0,'H priority':3,'Last run':'-'},
 'mlfq-scheduling':{'Time':0,'A queue':2,'B queue':'absent','A used':0,'B used':0,'A state':'ready','B state':'absent','Last run':'-','A runs':0,'B runs':0,'A remaining':12,'B remaining':5}
}
const split=v=>String(v).split(',').map(x=>x==='-'?null:Number(x))
const pack=a=>a.map(x=>x===null?'-':x).join(',')
const average=a=>(a.reduce((n,x)=>n+x,0)/a.length).toFixed(2)
function schedulerTick(m){
 const remaining=split(m.Remaining),arr=split(m.Arrivals),first=split(m['First run']),end=split(m.Completion),time=m.Time,names=['A','B','C'];
 if(remaining.every(n=>n===0))return 'All jobs finished.'
 const ready=[0,1,2].filter(i=>arr[i]<=time&&remaining[i]>0)
 const prev=names.indexOf(m.Running)
 let i=-1;
 if(ready.length){
  if(m.Policy==='FCFS'||m.Policy==='SJF'){
   i=ready.includes(prev)?prev:[...ready].sort((a,b)=>m.Policy==='FCFS'?arr[a]-arr[b]||a-b:remaining[a]-remaining[b]||arr[a]-arr[b]||a-b)[0]
  }else if(m.Policy==='STCF'){i=[...ready].sort((a,b)=>remaining[a]-remaining[b]||arr[a]-arr[b]||a-b)[0]}
  else if(ready.includes(prev)&&m['Slice used']<m.Quantum){i=prev}
  else {for(let j=1;j<=3;j++){const candidate=(prev+j+3)%3;if(ready.includes(candidate)){i=candidate;break}}}
 }
 if(i>=0){if(first[i]===null)first[i]=time;remaining[i]--;if(remaining[i]===0)end[i]=time+1}
 m['Slice used']=i<0?0:i===prev&&m['Slice used']<m.Quantum?m['Slice used']+1:1
 m.Running=i<0?'-':names[i];m.Time++;m.Timeline+=(m.Timeline?' ':'')+(i<0?'idle':names[i])
 m.Remaining=pack(remaining);m['First run']=pack(first);m.Completion=pack(end);
 if(first.every(x=>x!==null))m['Mean response']=average(first.map((x,j)=>x-arr[j]))
 if(end.every(x=>x!==null))m['Mean turnaround']=average(end.map((x,j)=>x-arr[j]))
 return 't='+time+': '+(i<0?'idle':names[i]+' ran')+'.'
}
function resetSchedule(m,changes){const settings={Policy:m.Policy,Quantum:m.Quantum,Arrivals:m.Arrivals,...changes};Object.assign(m,initialSchedule,settings)}
function boost(m){for(const p of ['A','B'])if(!['absent','done'].includes(m[p+' state'])){m[p+' queue']=2;m[p+' used']=0}}
export function applyCpu(s,a){
 const m=s.model
 switch(s.id){
 case 'process-state':{
  if(a.startsWith('dispatch-')){const p=a.at(-1).toUpperCase();if(m.CPU!=='idle'||m[p+' state']!=='ready')return 'Dispatch rejected: CPU must be idle and task ready.';m.CPU=p;m[p+' state']='running';return 'Restored '+p+' context.'}
  if(a.startsWith('wake-')){const p=a.at(-1).toUpperCase();if(m[p+' state']!=='blocked')return 'No pending I/O for '+p+'.';m[p+' state']='ready';return p+' is eligible, not yet dispatched.'}
  if(m.CPU==='idle')return 'No running process.'
  const p=m.CPU;if(a==='tick'){m[p+' PC']+=4;return p+' executed an instruction.'}
  m[p+' state']=a==='block'?'blocked':'ready';m['Saved context']=p+' PC '+m[p+' PC'];m.CPU='idle';return 'Saved '+p+' context; now '+m[p+' state']+'.'
 }
 case 'process-api-shell':
  if(a==='fork'){if(m.Child!=='absent')return 'One-child model: reset to fork again.';m.Child='ready';m['Child PID']=4101;m['Child image']='shell';m['Child stdout']='terminal';m['Parent return']=4101;m['Child return']=0;return 'Fork created child.'}
  if(a==='wait'){if(m.Child==='absent'||m.Child==='reaped')return 'No waitable child (ECHILD).';if(m.Child==='zombie'){m.Child='reaped';m.Parent='running';return 'Wait collected exit status.'}m.Parent='blocked';return 'Parent waits for child exit.'}
  if(a==='reap'){if(m.Child!=='zombie')return 'No exited child to reap.';m.Child='reaped';m.Parent='running';return 'Collected exit status.'}
  if(m.Child!=='ready')return 'No live child for this operation.'
  if(a==='redirect'){m['Child stdout']='report.txt';return 'Configured fd 1.'}
  if(a==='exec'){m['Child image']='report';return 'Replaced image, PID and stdout retained.'}
  m.Child='zombie';m['Exit status']=0;if(m.Parent==='blocked'){m.Child='reaped';m.Parent='running';return 'Child exited; pending wait returned and reaped it.'}return 'Child exited; status awaits collection.'
 case 'limited-direct-execution':
  if(a==='privileged'){m.Result=m.Mode==='user'?'denied':'kernel-only operation';return 'Privilege check: '+m.Result+'.'}
  if(a==='syscall'||a==='timer'){if(m.Mode!=='user')return 'Already in kernel; nested entry not modeled.';m.Mode='kernel';m.Entry=a;return 'Protected entry saved user state.'}
  if(m.Mode!=='kernel')return 'Must enter kernel first.'
  if(a==='switch'){m[m.Current+' saved PC']+=4;m.Current=m.Current==='A'?'B':'A';return 'Saved old and restored new context in kernel.'}
  m.Mode='user';m.Entry='none';return 'Return to '+m.Current+' user execution.'
 case 'cpu-scheduling':
  if(['fcfs','sjf','stcf','rr'].includes(a)){resetSchedule(m,{Policy:a.toUpperCase()});return 'Selected '+m.Policy+'; workload restarted.'}
  if(a.startsWith('quantum')){resetSchedule(m,{Quantum:Number(a.at(-1))});return 'Quantum set; workload restarted.'}
  if(a==='stagger'||a==='simultaneous'){resetSchedule(m,{Arrivals:a==='stagger'?'0,2,4':'0,0,0'});return 'Arrival scenario restarted.'}
  if(a==='finish'){let note='';for(let i=0;i<100&&m.Remaining!=='0,0,0';i++)note=schedulerTick(m);return 'Completed workload. '+note}
  return schedulerTick(m)
 case 'priority-scheduling':
  if(a==='strict'||a==='aging'){m.Policy=a;m['L priority']=a==='aging'?m['L waiting']:0;return 'Selected '+a+' policy.'}
  m.Time++;if(m.Policy==='aging'&&m['L priority']>=m['H priority']){m['L runs']++;m['L waiting']=0;m['L priority']=0;m['Last run']='L'}else{m['H runs']++;m['L waiting']++;m['L priority']=m.Policy==='aging'?m['L waiting']:0;m['Last run']='H'}return m['Last run']+' ran.'
 case 'mlfq-scheduling':
  if(a==='boost'){boost(m);return 'All admitted unfinished jobs boosted.'}
  if(a==='add-b'){if(m['B state']!=='absent')return 'B already admitted.';m['B queue']=2;m['B state']='ready';return 'B enters Q2.'}
  if(a==='block-a'){if(m['A state']!=='ready')return 'A is not runnable.';m['A state']='blocked';return 'A blocked; CPU allotment retained.'}
  if(a==='wake-a'){if(m['A state']!=='blocked')return 'A is not blocked.';m['A state']='ready';return 'A ready; CPU allotment retained.'}
  if(m.Time>0&&m.Time%8===0)boost(m)
  const ready=['A','B'].filter(p=>m[p+' state']==='ready').sort((a,b)=>m[b+' queue']-m[a+' queue']||(a===m['Last run']?1:b===m['Last run']?-1:a.localeCompare(b)))
  const p=ready[0];m.Time++;if(!p){m['Last run']='-';return 'Idle tick.'}
  m['Last run']=p;m[p+' runs']++;m[p+' remaining']--;m[p+' used']++;
  if(m[p+' remaining']===0){m[p+' state']='done';return p+' completed.'}
  if(m[p+' used']>=2){m[p+' queue']=Math.max(0,m[p+' queue']-1);m[p+' used']=0}
  return p+' ran; now Q'+m[p+' queue']+'.'
 }
 throw Error('Unknown CPU model '+s.id)
}
