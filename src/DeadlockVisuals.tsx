import type { Scenario } from './lib/simulator.mjs'
type Model=Scenario['model']
type Graph={allocation:number[][];requests:number[][];available:number[]}
type WorkStep={process:string;work:number[]}
const vector=(v:number[])=>'('+v.join(', ')+')'

export function BankersPanel({model}:{model:Model}){
  const allocation=JSON.parse(String(model.Allocation)) as number[][],max=JSON.parse(String(model.Max)) as number[][],need=JSON.parse(String(model.Need)) as number[][]
  const trace=JSON.parse(String(model['Work trace'])) as WorkStep[]
  return <section className="deadlock-visual" aria-label="Banker resource matrix">
    <div className="panel-kicker">COMMITTED RESOURCE STATE · A, B</div>
    <div className="deadlock-table-wrap"><table className="deadlock-table"><caption>Allocation, maximum and remaining need</caption><thead><tr><th scope="col">Process</th><th scope="col">Allocation</th><th scope="col">Max</th><th scope="col">Need</th></tr></thead><tbody>{allocation.map((row,i)=><tr key={i} className={i===Number(model.Process)?'selected-process':''}><th scope="row">P{i}</th><td>{vector(row)}</td><td>{vector(max[i])}</td><td>{vector(need[i])}</td></tr>)}</tbody></table></div>
    <div className="deadlock-metrics"><div><small>AVAILABLE</small><strong>{vector(String(model.Available).split(',').map(Number))}</strong></div><div><small>SELECTED REQUEST</small><strong>P{model.Process}: ({model['Request A']}, {model['Request B']})</strong></div></div>
    <p className="fineprint">Choose a process and cycle each request amount from 0 to 3. Submit to evaluate and grant only if safe.</p>
    <h3>Last evaluation: {String(model.Safety)}</h3><p>{String(model.Decision)}</p>
    {trace.length>0&&<><p className="fineprint">The trace is from the most recent evaluation, including a tentative state if a request was denied. It does not change the committed matrix above.</p><ol className="work-trace" aria-label="Safety work trace">{trace.map((step,i)=><li key={i}><b>{step.process==='start'?'Initial Work':step.process+' finishes'}</b><span>{vector(step.work)}</span></li>)}</ol><p><b>Finishing sequence:</b> {String(model['Safe sequence'])}</p></>}
  </section>
}

type Node={id:string;x:number;y:number;label:string;detail:string;kind:'process'|'resource'|'lock'}
type Edge={from:string;to:string;kind:'request'|'assignment'|'dependency';count?:number}
function Diagram({nodes,edges,label}:{nodes:Node[];edges:Edge[];label:string}){
  return <svg className="dependency-diagram" role="img" aria-label={label} viewBox="0 0 420 258">
    <defs>{['request','assignment','dependency'].map(kind=><marker key={kind} id={'dl-arrow-'+kind} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" className={'edge-fill '+kind}/></marker>)}</defs>
    {edges.map((edge,i)=>{const a=nodes.find(n=>n.id===edge.from)!,b=nodes.find(n=>n.id===edge.to)!;if(a.id===b.id)return <path key={i} className={'graph-edge '+edge.kind} d={`M ${a.x-18} ${a.y-24} C ${a.x-62} ${a.y-80}, ${a.x+62} ${a.y-80}, ${a.x+18} ${a.y-24}`} markerEnd={'url(#dl-arrow-'+edge.kind+')'}/>;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,offset=edges.some(e=>e.from===edge.to&&e.to===edge.from)?8:0;
      const x1=a.x+ux*36-uy*offset,y1=a.y+uy*31+ux*offset,x2=b.x-ux*39-uy*offset,y2=b.y-uy*33+ux*offset;
      return <g key={i}><line className={'graph-edge '+edge.kind} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={'url(#dl-arrow-'+edge.kind+')'}/>{edge.count&&edge.count>1?<text x={(x1+x2)/2+6} y={(y1+y2)/2-5} className="graph-edge-count">{edge.count}</text>:null}</g>})}
    {nodes.map(n=><g key={n.id} className={'graph-node '+n.kind}>{n.kind==='process'?<ellipse cx={n.x} cy={n.y} rx="35" ry="26"/>:<rect x={n.x-37} y={n.y-26} width="74" height="52" rx="9"/>}<text x={n.x} y={n.y-2} textAnchor="middle" className="node-label">{n.label}</text><text x={n.x} y={n.y+13} textAnchor="middle" className="node-detail">{n.detail}</text></g>)}
  </svg>
}

export function ResourceGraph({model}:{model:Model}){
 const graph=JSON.parse(String(model.Graph)) as Graph
 const nodes:Node[]=[...graph.allocation.map((_,i)=>({id:'P'+i,x:60+i*150,y:50,label:'P'+i,detail:'process',kind:'process' as const})),...graph.available.map((free,i)=>({id:'R'+i,x:135+i*150,y:205,label:i===0?'A':'B',detail:(free+graph.allocation.reduce((n,row)=>n+row[i],0))+' total',kind:'resource' as const}))]
 const edges:Edge[]=[]
 graph.allocation.forEach((row,i)=>row.forEach((count,j)=>{if(count)edges.push({from:'R'+j,to:'P'+i,kind:'assignment',count})}))
 graph.requests.forEach((row,i)=>row.forEach((count,j)=>{if(count)edges.push({from:'P'+i,to:'R'+j,kind:'request',count})}))
 return <section className="deadlock-visual" aria-label="Resource-allocation graph"><div className="panel-kicker">CURRENT REQUESTS AND ASSIGNMENTS</div><Diagram nodes={nodes} edges={edges} label="Processes and resource types with directed allocation and request edges"/><div className="graph-legend"><span className="legend-request">Dashed: request → resource</span><span className="legend-assignment">Solid: resource → owner</span></div><div className="deadlock-table-wrap"><table className="deadlock-table"><caption>Resource counts (A, B)</caption><thead><tr><th scope="col">Process</th><th scope="col">Allocated</th><th scope="col">Requested</th></tr></thead><tbody>{graph.allocation.map((row,i)=><tr key={i}><th scope="row">P{i}</th><td>{vector(row)}</td><td>{vector(graph.requests[i])}</td></tr>)}</tbody></table></div><p><b>Available:</b> {vector(graph.available)} · <b>Cycle:</b> {String(model.Cycle)==='none'?'none':String(model.Cycle).replaceAll('R0','A').replaceAll('R1','B')}</p><p><b>Detection:</b> {String(model.Detection)} · <b>Finishing sequence:</b> {String(model['Finishing sequence'])}</p></section>
}

export function LockdepGraph({model}:{model:Model}){
 const pairs=JSON.parse(String(model.Edges)) as string[][]
 const nodes:Node[]=[{id:'A',x:210,y:82,label:'A',detail:'lock class',kind:'lock'},{id:'B',x:85,y:200,label:'B',detail:'lock class',kind:'lock'},{id:'C',x:335,y:200,label:'C',detail:'lock class',kind:'lock'}]
 const edges:Edge[]=pairs.map(([from,to])=>({from,to,kind:'dependency'}))
 return <section className="deadlock-visual" aria-label="Lock-class dependency history"><div className="panel-kicker">HISTORICAL LOCK-CLASS EDGES</div><Diagram nodes={nodes} edges={edges} label="Observed lock-class order graph"/><p className="fineprint">An arrow represents a later acquisition while the source lock was held, not an actual process wait.</p><p><b>Warning:</b> {String(model.Warning)}</p><p><b>Dependency cycle:</b> {String(model['Dependency cycle'])}</p></section>
}
