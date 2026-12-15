import exams from './data/exam-roadmap.json'
import lessons from './data/lessons.json'

export function ExamRoadmap({onLesson}:{onLesson:(id:string)=>void}){
  return <div className="content resource-page">
    <div className="hero-heading"><div className="eyebrow">CECS 326 · FALL 2026</div><h1>Exam review roadmap.</h1><p>Use the three instructor reading lists to navigate available lessons and identify material still awaiting ingestion.</p></div>
    <div className="sim-banner">A roadmap, not an official answer key. Partial means introductory or existing review material is available; planned means no dedicated lesson yet. The sheets state there is no required textbook this term; OSTEP is a free reference. Existing TLPI lessons are related practice, not newly inferred assigned readings. Original handouts remain with your course.</div>
    {exams.map(exam=><section key={exam.id} className="panel resource-section" aria-label={exam.title}><div className="panel-kicker">{exam.source}</div><h2>{exam.title} — {exam.subtitle}</h2><details><summary>Assigned reading inventory</summary><ul className="ref-list">{exam.readings.map(reading=><li key={reading.title}>{reading.url?<a href={reading.url} target="_blank" rel="noreferrer">{reading.title}</a>:<>{reading.title} <span className="fineprint">(course copy)</span></>}</li>)}</ul><p className="fineprint">An assigned title is not proof its full content has been imported. Links are transcribed from the supplied reference sheets, not independently availability-checked.</p><h3>Chapter and section links from the sheet</h3><div className="resource-links">{exam.chapterLinks.map(link=><a className="outline small" href={link.url} key={link.url} target="_blank" rel="noreferrer">{link.title}</a>)}</div></details>
      {exam.units.map(unit=><div className="resource-row" key={unit.title}><div className="resource-row-head"><h3>{unit.title}</h3><span className={'coverage '+unit.status}>{unit.status==='partial'?'Partial coverage':unit.status==='optional'?'Optional reading':'Planned'}</span></div><p>{unit.note}</p><div className="resource-links">{unit.lessonIds.map(id=><button key={id} className="outline small" onClick={()=>onLesson(id)}>{lessons.find(l=>l.id===id)?.title??id}</button>)}</div></div>)}
    </section>)}
  </div>
}
