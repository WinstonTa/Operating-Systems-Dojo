// One-append persistence models. Each action represents an atomic durable write.
const raw={Data:false,Inode:false,Bitmap:false,Crashed:false,Consistency:'consistent',Contents:'old file',Result:'ready'}
const journal={Payload:0,Committed:false,'Home data':false,'Home inode':false,'Home bitmap':false,Crashed:false,Reclaimed:false,Result:'ready'}
const modes={Mode:'ordered',Payload:false,Committed:false,'Home data':false,'Home metadata':false,Crashed:false,Result:'ready','Data writes':0}
function inspect(m){m.Consistency=m.Inode===m.Bitmap?'consistent':m.Inode?'pointer to free block':'allocated but unreferenced';m.Contents=m.Inode?(m.Data?'new append':'stale or missing append'):'old file'}
export const crashModels={'crash-consistency':raw,'journal-recovery':journal,'journal-modes':modes}
export const crashActions={
 'crash-consistency':[['data','Persist data'],['inode','Persist inode'],['bitmap','Persist bitmap'],['crash','Crash'],['fsck','Run fsck']],
 'journal-recovery':[['payload','Persist next journal payload block'],['commit','Persist commit record'],['data','Checkpoint data'],['inode','Checkpoint inode'],['bitmap','Checkpoint bitmap'],['crash','Crash'],['recover','Recover / replay'],['reclaim','Reclaim log']],
 'journal-modes':[['full','Data journaling'],['ordered','Ordered metadata'],['writeback','Metadata writeback'],['stage','Persist journal payload'],['data','Persist home data'],['commit','Commit journal'],['checkpoint','Checkpoint committed transaction'],['crash','Crash'],['recover','Recover']]
}
export function applyCrash(s,a){const m=s.model;switch(s.id){
 case 'crash-consistency':
 if(a==='crash'){m.Crashed=true;inspect(m);return 'Crash: '+m.Consistency+'; '+m.Contents}
 if(a==='fsck'){if(!m.Crashed)return 'Crash first; offline checker only.';m.Bitmap=m.Inode;m.Crashed=false;inspect(m);return 'Metadata repaired; '+m.Contents}
 if(m.Crashed)return 'Recover first.'
 m[a[0].toUpperCase()+a.slice(1)]=true;inspect(m);return 'Persisted '+a
 case 'journal-recovery':
 if(a==='crash'){m.Crashed=true;return 'Lost volatile state; durable blocks retained.'}
 if(a==='recover'){if(!m.Crashed)return 'No crash to recover.';if(m.Committed&&!m.Reclaimed){m['Home data']=m['Home inode']=m['Home bitmap']=true;m.Result='replayed committed append'}else if(!m.Committed){m.Payload=0;m.Result='discarded incomplete transaction'}else m.Result='already checkpointed';m.Crashed=false;return m.Result}
 if(m.Crashed)return 'Recover first.'
 if(m.Reclaimed)return 'Transaction complete; reset for another.'
 if(a==='payload'){if(m.Committed||m.Payload===3)return 'Payload already complete.';m.Payload++;return 'Persisted payload block '+m.Payload}
 if(a==='commit'){if(m.Payload!==3)return 'Reject commit: payload not durable.';m.Committed=true;return 'Commit durable.'}
 if(a==='reclaim'){if(!m.Committed||!m['Home data']||!m['Home inode']||!m['Home bitmap'])return 'Reject reclaim: home writes incomplete.';m.Reclaimed=true;return 'Log reclaimed.'}
 if(!m.Committed)return 'Reject checkpoint before commit.'
 m['Home '+a]=true;return 'Checkpointed '+a
 case 'journal-modes':
 if(['full','ordered','writeback'].includes(a)){Object.assign(m,modes,{Mode:a});return 'Selected '+a}
 if(a==='crash'){m.Crashed=true;return 'Crash.'}
 if(a==='recover'){if(!m.Crashed)return 'No crash.';if(m.Committed){m['Home metadata']=true;if(m.Mode==='full'&&!m['Home data']){m['Home data']=true;m['Data writes']++}m.Result=m['Home data']?'new append recovered':'metadata consistent; stale data'}else {m.Payload=false;m.Result='uncommitted metadata ignored'}m.Crashed=false;return m.Result}
 if(m.Crashed)return 'Recover first.'
 if(a==='stage'){if(m.Payload)return 'Payload already durable.';m.Payload=true;if(m.Mode==='full')m['Data writes']++;return 'Journal payload durable.'}
 if(a==='data'){if(m.Mode==='full'&&!m.Committed)return 'Full journal mode waits for commit before home data.';if(!m['Home data']){m['Home data']=true;m['Data writes']++}return 'Home data durable.'}
 if(a==='commit'){if(!m.Payload||(m.Mode==='ordered'&&!m['Home data']))return 'Reject commit: ordering prerequisite missing.';m.Committed=true;return 'Committed.'}
 if(!m.Committed)return 'Reject checkpoint before commit.';m['Home metadata']=true;if(m.Mode==='full'&&!m['Home data']){m['Home data']=true;m['Data writes']++}return 'Checkpoint durable.'
 }throw Error('Unknown crash model '+s.id)}
