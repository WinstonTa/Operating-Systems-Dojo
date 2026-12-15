import { useState } from 'react'
import guides from './data/cli-supplements.json'

export function CliSupplements(){
  const [selected,setSelected]=useState(guides[0].id)
  const [query,setQuery]=useState('')
  const guide=guides.find(g=>g.id===selected)??guides[0]
  const term=query.trim().toLowerCase()
  const sections=guide.sections.map(section=>({...section,commands:section.commands.filter(row=>(section.title+' '+row.command+' '+row.meaning).toLowerCase().includes(term))})).filter(section=>section.commands.length)
  return <div className="content resource-page">
    <div className="hero-heading"><div className="eyebrow">EXTRA MODULE · OPTIONAL</div><h1>Command-line supplements.</h1><p>Practical UNIX/Linux and Ubuntu Server reference guides. Optional learning only — not part of core review, exam coverage, or course progress.</p></div>
    <div className="sim-banner">These are explanatory command examples, not a live terminal. Practice on a disposable environment you control; verify destructive, privileged or remote commands before running them.</div>
    <div className="resource-links supplement-picker">{guides.map(g=><button key={g.id} className={selected===g.id?'primary':'outline'} aria-pressed={selected===g.id} onClick={()=>{setSelected(g.id);setQuery('')}}>{g.title}</button>)}</div>
    <section className="panel resource-section" aria-label={guide.title}><div className="panel-kicker">{guide.source}</div><h2>{guide.title}</h2><p>{guide.intro}</p>
      <label className="supplement-search">Search this guide<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try grep, processes, permissions..."/></label>
      {sections.map(section=><div key={section.title} className="resource-row"><h3>{section.title}</h3><dl className="command-list">{section.commands.map(row=><div key={row.command}><dt><code>{row.command}</code></dt><dd>{row.meaning}</dd></div>)}</dl></div>)}
      {!sections.length&&<p>No matching commands.</p>}
    </section>
    <section className="panel resource-section"><div className="panel-kicker">OPTIONAL SELF-CHECKS</div><h2>Check your command-line reasoning</h2>{guide.checks.map(check=><details key={guide.id+check.question} className="resource-row"><summary>{check.question}</summary><p>{check.answer}</p></details>)}<p className="fineprint">These self-checks are not graded and never change course progress.</p></section>
  </div>
}
