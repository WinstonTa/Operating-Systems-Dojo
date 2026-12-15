// Small deterministic storage models; no hardware calls.
const queue=[10,22,20,2,40,6,38],fmt=(n,d=3)=>n.toFixed(d),parse=JSON.parse,pack=JSON.stringify
const latency={RPM:7200,'Seek ms':9,'Request bytes':4096,'Rate MB/s':100,'Rotation ms':'4.167','Transfer ms':'0.041','Total ms':'13.208','Throughput MB/s':'0.310'}
const schedule={Policy:'FCFS',Head:20,Pending:queue.join(','),Path:'20',Served:'',Distance:0,'Seek ms':0,Direction:'up',Endpoint:49}
const flash={Pages:'IIII',Erases:0,Result:'not programmed'}
const ftl={Pages:pack(Array(12).fill('E')),Mapping:'{}','Host writes':0,'Flash programs':0,'Erases by block':'0,0,0',Amplification:'—'}
const nvme={Channels:2,Q0:0,Q1:0,Completed:0,Ticks:0,Turn:0}
const parity={A:5,B:9,C:12,P:0,Missing:'none',Recovered:'—','Physical IOs':0}
const risk={'Size TB':20,'Rate MB/s':150,'Error exponent':14,Hours:'37.04','Probability %':'79.81'}
export function diskOrder(policy,head,requests,endpoint=49){
 if(!['FCFS','SSF','LOOK','SCAN'].includes(policy)||!Number.isInteger(head)||head<0||!Array.isArray(requests)||!requests.every(x=>Number.isInteger(x)&&x>=0)||!Number.isInteger(endpoint)||endpoint<0)throw Error('Invalid workload')
 if(policy==='SCAN'&&Math.max(head,...requests)>endpoint)throw Error('Cylinder exceeds endpoint')
 const pending=[...requests],path=[];let pos=head
 if(policy==='FCFS')return pending.map(c=>({c,service:true}))
 if(policy==='SSF'){while(pending.length){let i=0;for(let j=1;j<pending.length;j++)if(Math.abs(pending[j]-pos)<Math.abs(pending[i]-pos))i=j;pos=pending.splice(i,1)[0];path.push({c:pos,service:true})}return path}
 const up=pending.filter(c=>c>=head).sort((a,b)=>a-b),down=pending.filter(c=>c<head).sort((a,b)=>b-a)
 for(const c of up)path.push({c,service:true})
 if(policy==='SCAN'&&down.length&&(up.at(-1)??head)!==endpoint)path.push({c:endpoint,service:false})
 for(const c of down)path.push({c,service:true})
 return path
}
function nextDisk(m){
 const remaining=m.Pending?m.Pending.split(',').map(Number):[];if(!remaining.length)return 'Queue complete.'
 let next
 if(m.Policy==='LOOK'||m.Policy==='SCAN'){
  if(m.Direction==='up'){const up=remaining.filter(c=>c>=m.Head).sort((a,b)=>a-b);if(up.length)next={c:up[0],service:true};else{m.Direction='down';if(m.Policy==='SCAN'&&m.Head!==m.Endpoint)next={c:m.Endpoint,service:false}}}
  if(!next)next={c:Math.max(...remaining),service:true}
 }else next=diskOrder(m.Policy,m.Head,remaining,m.Endpoint)[0]
 m.Distance+=Math.abs(next.c-m.Head);m['Seek ms']=m.Distance*6;m.Head=next.c;m.Path+=' → '+next.c+(next.service?'':' (boundary)')
 if(next.service){remaining.splice(remaining.indexOf(next.c),1);m.Pending=remaining.join(',');m.Served+=(m.Served?',':'')+next.c}
 return next.service?'Served '+next.c+'.':'Reached boundary.'
}
function updateFtl(m,pages,map){m.Pages=pack(pages);m.Mapping=pack(map);m.Amplification=m['Host writes']?fmt(m['Flash programs']/m['Host writes'],2):'—'}
export function raidStatus(level,failed){
 if(!['0','1','4','5','6','10'].includes(level)||!Array.isArray(failed)||new Set(failed).size!==failed.length||!failed.every(x=>Number.isInteger(x)&&x>=0&&x<4))throw Error('Invalid RAID configuration')
 const mirror=level==='1'||level==='10',lost=level==='0'?failed.length>0:mirror?([0,1].every(x=>failed.includes(x))||[2,3].every(x=>failed.includes(x))):failed.length>(level==='6'?2:1)
 return {capacity:level==='0'?16:mirror||level==='6'?8:12,availability:lost?'data unavailable':failed.length?'degraded, available':'available'}
}
export function raidLayout(level){raidStatus(level,[]);let logical=0;return Array.from({length:4},(_,row)=>{if(level==='1'||level==='10'){const a=logical++,b=logical++;return [String(a),String(a),String(b),String(b)]}const p=level==='4'?3:3-row,q=(p+3)%4;return Array.from({length:4},(_,d)=>level!=='0'&&d===p?'P':level==='6'&&d===q?'Q':String(logical++))})}
const raid={Level:'5',Failed:'',Capacity:12,Availability:'available',Layout:pack(raidLayout('5'))}
export function rebuildRisk(tb,rate,exponent){if(!Number.isFinite(tb)||tb<=0||!Number.isFinite(rate)||rate<=0||!Number.isInteger(exponent)||exponent<1||exponent>30)throw Error('Invalid rebuild inputs');return {hours:tb*1e6/rate/3600,probability:-Math.expm1(tb*8e12*Math.log1p(-(10**(-exponent))))}}
export const storageModels={'disk-latency':latency,'disk-arm-scheduling':schedule,'flash-operations':flash,'flash-ftl':ftl,'nvme-queues':nvme,'raid-layouts':raid,'raid-parity':parity,'storage-integrity':risk}
export const storageActions={
 'disk-latency':[['rpm7200','7200 RPM'],['rpm15000','15000 RPM'],['seek4','4 ms seek'],['seek9','9 ms seek'],['small','4 KiB request'],['large','1 MiB request']],
 'disk-arm-scheduling':[['fcfs','FCFS'],['ssf','SSF'],['look','Elevator / LOOK up'],['scan','SCAN up to 49'],['step','Serve next / sweep'],['finish','Finish queue']],
 'flash-operations':[['erase','Erase block'],...Array.from({length:4},(_,i)=>['p'+i,'Program page '+i]),['read','Read page 0']],
 'flash-ftl':[['a','Write A'],['b','Write B'],['c','Write C'],['d','Write D'],['trim','TRIM B'],['gc','Collect garbage']],
 'nvme-queues':[['one','One channel'],['two','Two channels'],['q0','Submit queue 0'],['q1','Submit queue 1'],['tick','Process one tick']],
 'raid-layouts':[['r0','RAID 0'],['r1','RAID 1 (paired)'],['r4','RAID 4'],['r5','RAID 5'],['r6','RAID 6'],['r10','RAID 10'],...Array.from({length:4},(_,i)=>['d'+i,'Toggle disk '+i+' failure'])],
 'raid-parity':[['fail-a','Lose A'],['fail-b','Lose B'],['fail-c','Lose C'],['recover','Reconstruct missing'],['restore','Restore missing word'],['small','Small write A=7'],['full','Full stripe write 7,9,12']],
 'storage-integrity':[['tb20','20 TB'],['tb2','2 TB'],['rate150','150 MB/s'],['rate300','300 MB/s'],['p14','p = 10^-14'],['p15','p = 10^-15']]
}
export function applyStorage(s,a){const m=s.model;switch(s.id){
 case 'disk-latency':{if(a.startsWith('rpm'))m.RPM=Number(a.slice(3));else if(a.startsWith('seek'))m['Seek ms']=Number(a.slice(4));else m['Request bytes']=a==='small'?4096:1048576;const rot=30000/m.RPM,trans=m['Request bytes']/(m['Rate MB/s']*1000),total=m['Seek ms']+rot+trans;m['Rotation ms']=fmt(rot);m['Transfer ms']=fmt(trans);m['Total ms']=fmt(total);m['Throughput MB/s']=fmt(m['Request bytes']/(total*1000));return 'Updated latency.'}
 case 'disk-arm-scheduling':if(['fcfs','ssf','look','scan'].includes(a)){Object.assign(m,schedule,{Policy:a.toUpperCase()});return 'Reset queue.'}if(a==='finish'){for(let i=0;i<queue.length+2&&m.Pending;i++)nextDisk(m);return 'Queue complete; '+m['Seek ms']+' ms.'}return nextDisk(m)
 case 'flash-operations':{if(a==='erase'){m.Pages='EEEE';m.Erases++;return 'Erased all pages.'}if(a==='read'){m.Result=m.Pages[0]==='V'?'read valid page':'page not programmed';return m.Result}const i=Number(a[1]);if(m.Pages[i]!=='E')return 'Rejected: page must be erased.';m.Pages=m.Pages.slice(0,i)+'V'+m.Pages.slice(i+1);return 'Programmed page '+i}
 case 'flash-ftl':{const pages=parse(m.Pages),map=parse(m.Mapping);if(a==='trim'){if(map.B===undefined)return 'B not mapped.';pages[map.B]='S';delete map.B;updateFtl(m,pages,map);return 'B unmapped, not erased.'}
 if(a==='gc'){const blocks=[0,1,2].map(b=>({b,stale:pages.slice(b*4,b*4+4).filter(x=>x==='S').length,live:pages.slice(b*4,b*4+4).filter(x=>x!=='S'&&x!=='E').length})).filter(x=>x.stale>0).sort((a,b)=>b.stale-a.stale||a.b-b.b);const v=blocks.find(({b,live})=>pages.filter((x,i)=>x==='E'&&Math.floor(i/4)!==b).length>=live);if(!v)return 'No reclaimable block with enough external free pages.';for(let i=v.b*4;i<v.b*4+4;i++){const label=pages[i];if(label==='S'||label==='E')continue;const target=pages.findIndex((x,j)=>x==='E'&&Math.floor(j/4)!==v.b);pages[target]=label;map[label]=target;m['Flash programs']++}for(let i=v.b*4;i<v.b*4+4;i++)pages[i]='E';const erases=m['Erases by block'].split(',').map(Number);erases[v.b]++;m['Erases by block']=erases.join(',');updateFtl(m,pages,map);return 'Reclaimed block '+v.b+'; copied '+v.live+' live pages.'}
 const label=a.toUpperCase(),target=pages.indexOf('E');if(target<0)return 'No erased page; collect garbage first.';if(map[label]!==undefined)pages[map[label]]='S';pages[target]=label;map[label]=target;m['Host writes']++;m['Flash programs']++;updateFtl(m,pages,map);return 'Mapped '+label+' to '+target}
 case 'nvme-queues':if(a==='one'||a==='two'){Object.assign(m,nvme,{Channels:a==='one'?1:2});return 'Reset channels.'}if(a==='q0'||a==='q1'){const k=a.toUpperCase();if(m[k]>=4)return 'Queue full.';m[k]++;return 'Submitted.'}m.Ticks++;if(m.Channels===2){for(const k of ['Q0','Q1'])if(m[k]){m[k]--;m.Completed++}}else{const k=m['Q'+m.Turn]?'Q'+m.Turn:m['Q'+(1-m.Turn)]?'Q'+(1-m.Turn):null;if(k){m[k]--;m.Completed++;m.Turn=1-Number(k[1])}}return 'Processed tick.'
 case 'raid-layouts':{if(a.startsWith('r')){m.Level=a.slice(1);m.Failed=''}else{const f=m.Failed?m.Failed.split(',').map(Number):[],d=Number(a[1]);m.Failed=(f.includes(d)?f.filter(x=>x!==d):[...f,d].sort()).join(',')}const result=raidStatus(m.Level,m.Failed?m.Failed.split(',').map(Number):[]);m.Capacity=result.capacity;m.Availability=result.availability;m.Layout=pack(raidLayout(m.Level));return m.Availability}
 case 'raid-parity':if(a.startsWith('fail')){if(m.Missing!=='none')return 'Restore first.';m.Missing=a.at(-1).toUpperCase();m.Recovered='—';return 'Word unavailable.'}if(a==='recover'){if(m.Missing==='none')return 'No missing word.';m.Recovered=['A','B','C','P'].filter(k=>k!==m.Missing).reduce((v,k)=>v^m[k],0);return 'Reconstructed '+m.Recovered}if(a==='restore'){if(m.Missing==='none'||m.Recovered==='—')return 'Reconstruct first.';m[m.Missing]=m.Recovered;m.Missing='none';return 'Restored.'}if(m.Missing!=='none')return 'Restore first.';if(a==='small'){m.P=m.P^m.A^7;m.A=7}else{m.A=7;m.B=9;m.C=12;m.P=m.A^m.B^m.C}m['Physical IOs']+=4;return a==='small'?'Two reads and two writes.':'Four writes.'
 case 'storage-integrity':{if(a.startsWith('tb'))m['Size TB']=Number(a.slice(2));else if(a.startsWith('rate'))m['Rate MB/s']=Number(a.slice(4));else m['Error exponent']=Number(a.slice(1));const x=rebuildRisk(m['Size TB'],m['Rate MB/s'],m['Error exponent']);m.Hours=fmt(x.hours,2);m['Probability %']=fmt(x.probability*100,2);return 'Recalculated model.'}
 }throw Error('Unknown storage scenario '+s.id)}
