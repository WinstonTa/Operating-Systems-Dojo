// Original finite-state models for classic concurrency problems. No actual thread execution.
const ids=[0,1,2,3,4]
export const classicActions={
 'bounded-buffer':[['produce','Produce next item'],['consume','Consume oldest item'],['bad','Incorrect lock-before-wait'],['good','Reset correct protocol']],
 'dining-philosophers':[['naive','Naive left-first'],['asym','P4 right-first'],['ordered','Ascending fork order'],['round','All attempt first fork'],...ids.map(i=>['p'+i,'Advance P'+i])],
 'readers-writers':[['reader-pref','Reader preference'],['writer-pref','Writer preference'],['read','Reader requests entry'],['leave','Reader exits'],['write','Writer requests entry'],['done','Writer releases']],
 'priority-inversion':[['request','H requests mutex'],['tick','Run scheduler tick'],['inherit','Enable priority inheritance'],['off','Disable inheritance']]
}
export const classicModels={
 'bounded-buffer':{'Capacity':3,'Queue':'','Empty':3,'Full':0,'Mutex':'free','Next item':1,'Producer':'ready','Consumer':'ready','Last removed':'-','Protocol':'correct'},
 'dining-philosophers':{'Policy':'naive','Fork owners':'-,-,-,-,-','Stages':'0,0,0,0,0','Meals':0,'Deadlock':'no'},
 'readers-writers':{'Policy':'reader preference','Readers':0,'Writer':'idle','Waiting readers':0,'Writes':0},
 'priority-inversion':{'Inheritance':'off','Owner':'L','H state':'ready','L work left':2,'L effective':1,'M ticks':0,'L ticks':0,'H ticks':0,'Time':0,'Last run':'-'}
}
function forkOrder(p,policy){const pair=[p,(p+1)%5];if(policy==='ordered')pair.sort((a,b)=>a-b);if(policy==='asym'&&p===4)pair.reverse();return pair}
function philosopher(m,p){
 const owners=m['Fork owners'].split(','),stages=m.Stages.split(',').map(Number),order=forkOrder(p,m.Policy);
 if(stages[p]===2){for(const f of order)owners[f]='-';stages[p]=0;m.Meals++}
 else {const f=order[stages[p]];if(owners[f]==='-'){owners[f]='P'+p;stages[p]++}}
 m['Fork owners']=owners.join(',');m.Stages=stages.join(',');
 m.Deadlock=stages.every((s,i)=>s===1&&owners[forkOrder(i,m.Policy)[1]]!=='-')?'yes':'no'
}
function grantWriter(m){if(m.Readers===0&&m.Writer==='waiting'){m.Writer='active';return true}return false}
export function applyClassic(s,a){
 const m=s.model
 switch(s.id){
 case 'bounded-buffer':{
  if(a==='good'){Object.assign(m,classicModels[s.id]);return 'Reset correct protocol.'}
  if(a==='bad'){m.Protocol='lock-before-wait';return 'Incorrect protocol selected; fill queue then attempt another write.'}
  if(m.Mutex!=='free')return 'Mutex held by blocked producer; no complementary action can progress. Reset.'
  const q=m.Queue?m.Queue.split(','):[];
  if(a==='produce'){if(q.length===m.Capacity){m.Producer='waiting for empty';if(m.Protocol==='lock-before-wait')m.Mutex='blocked producer';return 'No empty slot. '+(m.Mutex==='free'?'Producer waits without holding mutex.':'Producer waits while holding mutex; consumer cannot enter.')}
   q.push(String(m['Next item']++));m.Producer='ready';if(m.Consumer!=='ready')m.Consumer='ready to retry'
  }else{if(!q.length){m.Consumer='waiting for full';return 'No full slot; consumer waits without holding mutex.'}m['Last removed']=q.shift();m.Consumer='ready';if(m.Producer!=='ready')m.Producer='ready to retry'}
  m.Queue=q.join(',');m.Full=q.length;m.Empty=m.Capacity-m.Full;return 'Transaction committed; empty='+m.Empty+', full='+m.Full+'.'
 }
 case 'dining-philosophers':
  if(['naive','asym','ordered'].includes(a)){Object.assign(m,classicModels[s.id],{Policy:a});return 'Reset ring using '+a+' policy.'}
  if(a==='round'){for(const p of ids)if(m.Stages.split(',')[p]==='0')philosopher(m,p);return 'Each philosopher attempted first fork; deadlock='+m.Deadlock+'.'}
  philosopher(m,Number(a[1]));return 'Advanced P'+a[1]+' if next fork available; deadlock='+m.Deadlock+'.'
 case 'readers-writers':
  if(a.endsWith('-pref')){Object.assign(m,classicModels[s.id],{Policy:a==='reader-pref'?'reader preference':'writer preference'});return 'Reset admission policy.'}
  if(a==='read'){if(m.Writer==='active'||(m.Writer==='waiting'&&m.Policy==='writer preference')){m['Waiting readers']++;return 'Reader queued.'}m.Readers++;return 'Reader admitted.'}
  if(a==='leave'){if(!m.Readers)return 'No active reader.';m.Readers--;return grantWriter(m)?'Last reader left; writer admitted.':'Reader left.'}
  if(a==='write'){if(m.Writer!=='idle')return 'Toy model already has one writer request.';m.Writer='waiting';return grantWriter(m)?'Writer granted exclusive access.':'Writer waits for readers to drain.'}
  if(m.Writer!=='active')return 'No active writer to release.'
  m.Writer='idle';m.Writes++;m.Readers+=m['Waiting readers'];m['Waiting readers']=0;return 'Writer released; queued readers admitted.'
 case 'priority-inversion':
  if(a==='inherit'||a==='off'){m.Inheritance=a==='inherit'?'on':'off';m['L effective']=m.Inheritance==='on'&&m.Owner==='L'&&m['H state']==='blocked'?3:1;return 'Inheritance '+m.Inheritance+'.'}
  if(a==='request'){if(m['H state']==='blocked'||m.Owner==='H')return 'H already requested mutex.';if(m.Owner==='L'){m['H state']='blocked';if(m.Inheritance==='on')m['L effective']=3;return 'H blocked on L.'}m.Owner='H';m['H state']='ready';return 'H acquired free mutex.'}
  m.Time++;
  if(m['H state']==='ready'){m['H ticks']++;m['Last run']='H';if(m.Owner==='H'){m.Owner='free';m['H state']='done';return 'H finished protected work.'}return 'H ran; request lock to demonstrate inversion.'}
  if(m.Owner==='L'&&m['L effective']>2){m['L ticks']++;m['L work left']--;m['Last run']='L';if(!m['L work left']){m.Owner='H';m['H state']='ready';m['L effective']=1;return 'L released; H granted mutex, L priority restored.'}return 'L advanced at inherited priority.'}
  m['M ticks']++;m['Last run']='M';return 'M ran; L did not progress.'
 }
 throw Error('Unknown classic model '+s.id)
}
