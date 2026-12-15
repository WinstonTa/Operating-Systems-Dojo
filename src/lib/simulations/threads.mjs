// Scalar-state models for the thread and synchronization unit.
export const threadActions={
 'thread-models':[['n1','N:1 user threads'],['11','1:1 kernel threads'],['mn','M:N two carriers'],['block','A blocks in kernel'],['wake','A I/O completes'],['run','Run B'],['parallel','Attempt parallel execution']],
 'pthread-api':[['create','Create worker'],['join','Join worker'],['complete','Worker finishes with result'],['stack','Worker returns local stack pointer'],['read','Read result']],
 'critical-regions':[['unlocked','Unprotected counter'],['locked','Protect whole update'],['a','Advance A'],['b','Advance B']],
 'lock-implementations':[['split','Separate load/store'],['tas','Atomic test-and-set'],['sleep','Blocking mutex'],['a','A attempts acquisition'],['b','B attempts acquisition'],['release-a','A releases'],['release-b','B releases']],
 'condition-variables':[['predicate','Predicate-based wait'],['signal-only','Broken signal-only wait'],['wait','Parent waits/checks'],['finish','Worker sets done and signals'],['spurious','Simulate spurious wake'],['resume','Parent rechecks after wake']],
 'semaphore-counting':[['zero','Initialize 0'],['one','Initialize 1'],['two','Initialize 2'],['wait','Wait / P'],['post','Post / V']]
}
export const threadModels={
 'thread-models':{'Mapping':'N:1','Carriers':1,'A state':'ready','B state':'ready','B runs':0,'Result':'ready'},
 'pthread-api':{'Worker':'absent','Parent':'running','Result storage':'none','Result':'-','Joined':'no'},
 'critical-regions':{'Protection':'none','Counter':0,'Owner':'none','A stage':'ready','B stage':'ready','A local':0,'B local':0},
 'lock-implementations':{'Method':'split flag','Flag':0,'A state':'ready','B state':'ready','Wait queue':'','Spins':0},
 'condition-variables':{'Protocol':'predicate','Done':false,'Parent':'ready','Mutex':'free','Signals':0,'Result':'pending'},
 'semaphore-counting':{'Permits':0,'Waiting':0,'Completed waits':0,'Posts':0}
}
export function applyThreads(s,a){
 const m=s.model
 switch(s.id){
 case 'thread-models':
  if(['n1','11','mn'].includes(a)){Object.assign(m,threadModels[s.id],{Mapping:{n1:'N:1',11:'1:1',mn:'M:N'}[a],Carriers:a==='n1'?1:2});return 'Selected '+m.Mapping+' model.'}
  if(a==='block'){m['A state']='blocked';m['B state']=m.Carriers===1?'carrier blocked':'ready';return m.Carriers===1?'Only carrier is blocked.':'A blocked; B has another carrier.'}
  if(a==='wake'){m['A state']='ready';m['B state']='ready';return 'A I/O completed.'}
  if(a==='parallel'){m.Result=m.Carriers>=2&&m['A state']==='ready'&&m['B state']==='ready'?'A and B may run in parallel':'cannot run both in parallel';return m.Result+'.'}
  if(m['B state']!=='ready')return 'B cannot run while sole carrier is blocked.'
  m['B runs']++;return 'B executed one modeled slice.'
 case 'pthread-api':
  if(a==='create'){if(m.Worker!=='absent')return 'Reset before creating another worker.';m.Worker='ready';return 'Created joinable worker.'}
  if(a==='join'){if(m.Worker==='absent'||m.Joined==='yes')return 'No unjoined worker.';if(m.Worker==='done'){m.Joined='yes';m.Parent='running';return 'Join returned.'}m.Parent='waiting';return 'Parent blocked in join.'}
  if(a==='read'){if(m.Joined!=='yes')return 'Result not yet synchronized by join.';return m['Result storage']==='expired stack'?'Invalid dangling pointer: never dereference it.':'Caller observes result '+m.Result+'.'}
  if(m.Worker!=='ready')return 'No live worker to complete.'
  m.Worker='done';m['Result storage']=a==='stack'?'expired stack':'caller-owned object';m.Result=a==='stack'?'invalid':14;if(m.Parent==='waiting'){m.Parent='running';m.Joined='yes'}return 'Worker completed; '+(m.Joined==='yes'?'join returned.':'await join.')
 case 'critical-regions':{
  if(a==='unlocked'||a==='locked'){Object.assign(m,threadModels[s.id],{Protection:a==='locked'?'mutex':'none'});return 'Counter reset.'}
  const p=a.toUpperCase(),k=p+' stage',local=p+' local';
  if(m[k]==='ready'){if(m.Protection==='mutex'&&m.Owner!=='none'&&m.Owner!==p)return p+' waits; '+m.Owner+' owns mutex.';if(m.Protection==='mutex')m.Owner=p;m[local]=m.Counter;m[k]='loaded';return p+' loaded '+m[local]+'.'}
  if(m[k]==='loaded'){m[local]++;m[k]='added';return p+' added locally.'}
  if(m[k]==='added'){m.Counter=m[local];m[k]='done';if(m.Owner===p)m.Owner='none';return p+' stored '+m.Counter+' and released any owned lock.'}
  return p+' already completed.'
 }
 case 'lock-implementations':{
  if(['split','tas','sleep'].includes(a)){Object.assign(m,threadModels[s.id],{Method:{split:'split flag',tas:'test-and-set',sleep:'blocking mutex'}[a]});return 'Selected '+m.Method+'.'}
  const p=a.at(-1).toUpperCase(),key=p+' state',other=p==='A'?'B':'A';
  if(a.startsWith('release')){if(m[key]!=='inside')return 'Only an owner may release.';m[key]='ready';m.Flag=0;if(m.Method==='blocking mutex'&&m['Wait queue']){const next=m['Wait queue'][0];m['Wait queue']=m['Wait queue'].slice(1);m[next+' state']='inside';m.Flag=1;return 'Released and granted lock to '+next+'.'}return p+' released.'}
  if(m[key]==='inside'||m[key]==='queued')return p+' already '+m[key]+'.'
  if(m.Method==='split flag'&&m[key]==='observed free'){m.Flag=1;m[key]='inside';return m[other+' state']==='inside'?'Violation: both threads entered.':p+' stored flag and entered.'}
  if(m.Flag===0){if(m.Method==='split flag'){m[key]='observed free';return p+' loaded free flag; store has not happened.'}m.Flag=1;m[key]='inside';return p+' atomically acquired.'}
  if(m.Method==='blocking mutex'){m[key]='queued';m['Wait queue']+=p;return p+' sleeps in queue.'}
  m.Spins++;return p+' spins; flag held.'
 }
 case 'condition-variables':
  if(a==='predicate'||a==='signal-only'){Object.assign(m,threadModels[s.id],{Protocol:a==='predicate'?'predicate':'signal-only'});return 'Reset protocol.'}
  if(a==='finish'){if(m.Done)return 'Worker already completed.';m.Done=true;m.Signals++;if(m.Parent==='sleeping')m.Parent='woken';return 'Worker set done and signaled; '+m.Parent+'.'}
  if(a==='spurious'){if(m.Parent!=='sleeping')return 'No sleeping waiter.';m.Parent='woken';return 'Spurious wake; predicate unchanged.'}
  if(a==='resume'){if(m.Parent!=='woken')return 'No woken waiter to resume.';if(m.Protocol==='predicate'&&!m.Done){m.Parent='sleeping';m.Mutex='free';return 'Rechecked false predicate; atomically released lock and slept.'}m.Parent='complete';m.Result=m.Done?'safe completion':'incorrect early completion';return m.Result+'.'}
  if(m.Parent==='complete'||m.Parent==='sleeping'||m.Parent==='woken')return 'Parent already '+m.Parent+'.'
  if(m.Protocol==='predicate'&&m.Done){m.Parent='complete';m.Result='safe completion';return 'Done already true; no wait needed.'}
  m.Parent='sleeping';m.Mutex='free';return 'Wait atomically released mutex and slept.'
 case 'semaphore-counting':
  if(['zero','one','two'].includes(a)){Object.assign(m,threadModels[s.id],{Permits:{zero:0,one:1,two:2}[a]});return 'Initialized '+m.Permits+' permits.'}
  if(a==='wait'){if(m.Permits>0){m.Permits--;m['Completed waits']++;return 'Consumed a permit.'}m.Waiting++;return 'Caller blocked; no permits available.'}
  m.Posts++;if(m.Waiting>0){m.Waiting--;m['Completed waits']++;return 'Post satisfied one pending wait.'}m.Permits++;return 'Stored one permit.'
 }
 throw Error('Unknown thread scenario '+s.id)
}
