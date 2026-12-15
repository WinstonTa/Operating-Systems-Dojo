// Deterministic teaching models; no device access.
const dev={Status:'ready',Data:'empty',Command:'none',Completed:0}
const dma={Mode:'DMA',Transferred:0,'CPU operations':1,Interrupts:0,'Mapped range':'0–3','Rejected requests':0}
const irq={Boundary:'precise','Saved PC':3,'Earlier committed':true,'Later committed':false,'PC state known':true,Phase:'idle',Result:'pending'}
const stack={Mode:'kernel',Layer:'user-space I/O',Kernel:'healthy',Service:'healthy',Result:'pending'}
const buffer={Buffered:0,Capacity:2,Queue:'',Active:'none',Completed:'',Rejected:0}
const ring={Submission:0,Completion:0,Submitted:0,Reaped:0,Capacity:2}
const clock={Monotonic:0,Realtime:0,'Monotonic timeout':false,'Realtime timeout':false,'Epoch32':2147483647,'Epoch64':2147483647}
export const ioModels={'io-devices':dev,'io-dma':dma,'precise-interrupts':irq,'io-stack':stack,'io-buffering':buffer,'io-user-space':ring,'io-clocks':clock}
export const ioActions={
 'io-devices':[['status','Read status'],['stage','Stage data'],['command','Issue command'],['complete','Device completes']],
 'io-dma':[['poll','Polling PIO'],['interrupt','Interrupt PIO'],['dma','DMA'],['tick','Transfer one unit'],['outside','Test unmapped DMA address']],
 'precise-interrupts':[['precise','Precise boundary'],['imprecise','Imprecise boundary'],['enter','Enter ISR'],['ack','Acknowledge interrupt'],['defer','Run deferred work'],['restart','Resume execution']],
 'io-stack':[['kernel','Kernel-mode driver'],['user','User-space driver'],['advance','Advance request'],['fault','Simulate driver fault']],
 'io-buffering':[['fill','Fill buffer slot'],['drain','Drain buffer slot'],['a','Submit print job A'],['b','Submit print job B'],['start','Start next job'],['finish','Finish active job']],
 'io-user-space':[['submit','Submit operation'],['process','Process one submission'],['reap','Reap completion']],
 'io-clocks':[['tick','Advance one second'],['back','Move wall clock back 10 s'],['forward','Move wall clock forward 10 s'],['epoch','Advance epoch counter']]
}
export function applyIo(s,a){
 const m=s.model
 switch(s.id){
 case 'io-devices':
  if(a==='status')return 'Controller is '+m.Status+'.'
  if(a==='stage'){if(m.Status==='busy')return 'Rejected: busy.';m.Data='word';return 'Data staged.'}
  if(a==='command'){if(m.Status!=='ready'||m.Data==='empty')return 'Rejected: controller not ready or no data.';m.Status='busy';m.Command='write';return 'Device started.'}
  if(m.Status!=='busy')return 'No command pending.';m.Status='ready';m.Command='none';m.Data='empty';m.Completed++;return 'Device completed.'
 case 'io-dma':
  if(['poll','interrupt','dma'].includes(a)){Object.assign(m,dma,{Mode:{poll:'polling PIO',interrupt:'interrupt PIO',dma:'DMA'}[a],'CPU operations':a==='dma'?1:0});return 'Selected '+m.Mode+'.'}
  if(a==='outside'){if(m.Mode!=='DMA')return 'DMA test requires DMA mode.';m['Rejected requests']++;return 'IOMMU rejects an address outside 0–3.'}
  if(m.Transferred===4)return 'Transfer already complete.'
  m.Transferred++;if(m.Mode==='DMA'){if(m.Transferred===4){m.Interrupts++;m['CPU operations']++}}else{m['CPU operations']+=2;if(m.Mode==='interrupt PIO')m.Interrupts++}
  return 'Transferred '+m.Transferred+' / 4 units.'
 case 'precise-interrupts':
  if(a==='precise'||a==='imprecise'){Object.assign(m,irq,{Boundary:a,'Later committed':a==='imprecise','PC state known':a==='precise'});return 'Selected '+a+' boundary.'}
  if(a==='enter'&&m.Phase==='idle'){m.Phase='ISR';return 'Entered interrupt handler.'}
  if(a==='ack'&&m.Phase==='ISR'){m.Phase='acknowledged';return 'Acknowledged and scheduled deferred work.'}
  if(a==='defer'&&m.Phase==='acknowledged'){m.Phase='deferred done';return 'Deferred work completed.'}
  if(a==='restart'&&m.Phase==='deferred done'){m.Result=m['Earlier committed']&&!m['Later committed']&&m['PC state known']?'safe restart':'restart not guaranteed';m.Phase='done';return m.Result+'.'}
  return 'Action out of order.'
 case 'io-stack':{
  if(a==='kernel'||a==='user'){Object.assign(m,stack,{Mode:a});return 'Driver runs in '+a+' mode.'}
  if(m.Kernel!=='healthy'||m.Service!=='healthy')return 'Reset failed service.'
  const layers=['user-space I/O','device-independent I/O','driver','interrupt handler','complete']
  if(a==='fault'){if(m.Layer!=='driver')return 'Advance to driver first.';m.Service='failed';if(m.Mode==='kernel')m.Kernel='failed';m.Result=m.Mode==='kernel'?'system-wide failure':'isolated service failure';return m.Result+'.'}
  const i=layers.indexOf(m.Layer);if(i<layers.length-1)m.Layer=layers[i+1];return 'At '+m.Layer+'.'
 }
 case 'io-buffering':
  if(a==='fill'){if(m.Buffered===m.Capacity){m.Rejected++;return 'Buffer full; producer waits.'}m.Buffered++;return 'Buffered one item.'}
  if(a==='drain'){if(!m.Buffered)return 'Buffer empty.';m.Buffered--;return 'Drained one item.'}
  if(a==='a'||a==='b'){m.Queue+=(m.Queue?',':'')+a.toUpperCase();return 'Job queued.'}
  if(a==='start'){if(m.Active!=='none'||!m.Queue)return 'Printer busy or queue empty.';const q=m.Queue.split(',');m.Active=q.shift();m.Queue=q.join(',');return 'Started '+m.Active+'.'}
  if(m.Active==='none')return 'No active job.';m.Completed+=(m.Completed?',':'')+m.Active;m.Active='none';return 'Job finished.'
 case 'io-user-space':
  if(a==='submit'){if(m.Submission===m.Capacity)return 'Submission ring full.';m.Submission++;m.Submitted++;return 'Submitted.'}
  if(a==='process'){if(!m.Submission||m.Completion===m.Capacity)return 'No work or completion ring full.';m.Submission--;m.Completion++;return 'Completion published.'}
  if(!m.Completion)return 'No completion ready.';m.Completion--;m.Reaped++;return 'Completion reaped.'
 case 'io-clocks':
  if(a==='epoch'){m.Epoch32=(m.Epoch32+1)|0;m.Epoch64++;return 'Advanced both modeled epoch counters.'}
  if(a==='tick'){m.Monotonic++;m.Realtime++}else m.Realtime+=a==='back'?-10:10
  m['Monotonic timeout']=m.Monotonic>=5;m['Realtime timeout']=m.Realtime>=5;return 'Compared elapsed deadlines.'
 }
 throw Error('Unknown I/O model '+s.id)
}
