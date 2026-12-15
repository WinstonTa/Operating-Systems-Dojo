import { useMemo } from 'react'
import { CheckCircle2, Circle, Clock3 } from 'lucide-react'
import exams from './data/exam-roadmap.json'
import lessons from './data/lessons.json'
import { buildLessonProgress, summarizeExamProgress, type LessonProgress } from './lib/lesson-progress.mjs'

const statusLabels: Record<LessonProgress['status'],string> = {
  completed:'Completed',
  'in-progress':'In progress',
  'not-started':'Not started',
  unassessed:'No graded checks'
}
const unassessed: LessonProgress = {completed:0,total:0,status:'unassessed'}

export function ExamRoadmap({onLesson,completedIds}:{onLesson:(id:string)=>void;completedIds:readonly string[]}){
  const progressByLesson=useMemo(()=>buildLessonProgress(lessons,completedIds),[completedIds])
  return <div className="content resource-page">
    <div className="hero-heading"><div className="eyebrow">CECS 326 · FALL 2026</div><h1>Exam review roadmap.</h1><p>Use the three instructor reading lists to navigate available lessons and identify material still awaiting ingestion.</p></div>
    <div className="sim-banner">A roadmap, not an official answer key. Partial means introductory or existing review material is available; planned means no dedicated lesson yet. The sheets state there is no required textbook this term; OSTEP is a free reference. Existing TLPI lessons are related practice, not newly inferred assigned readings. Original handouts remain with your course.</div>
    <div className="roadmap-progress-legend"><div><CheckCircle2 size={16} aria-hidden="true" className="legend-complete"/> Completed</div><div><Clock3 size={16} aria-hidden="true" className="legend-in-progress"/> In progress</div><div><Circle size={16} aria-hidden="true"/> Not started</div><p>Complete all of a lesson's graded checks to earn a checkmark. Exam totals count unique linked lessons with graded checks, excluding optional-only lessons. Your progress is saved in this browser.</p></div>
    {exams.map(exam=>{
      const summary=summarizeExamProgress(exam.units,progressByLesson)
      return <section key={exam.id} className="panel resource-section" aria-label={exam.title}><div className="panel-kicker">{exam.source}</div><h2>{exam.title} — {exam.subtitle}</h2>
      <div className="exam-progress-summary"><div className="exam-progress-heading"><b>Your lesson progress</b><span>{summary.completed} / {summary.total} completed</span></div>{summary.total>0?<progress aria-label={exam.title+' completed lessons'} value={summary.completed} max={summary.total}/>:<p className="fineprint">No graded core lessons linked yet.</p>}</div>
      <details><summary>Assigned reading inventory</summary><ul className="ref-list">{exam.readings.map(reading=><li key={reading.title}>{reading.url?<a href={reading.url} target="_blank" rel="noreferrer">{reading.title}</a>:<>{reading.title} <span className="fineprint">(course copy)</span></>}</li>)}</ul><p className="fineprint">An assigned title is not proof its full content has been imported. Links are transcribed from the supplied reference sheets, not independently availability-checked.</p><h3>Chapter and section links from the sheet</h3><div className="resource-links">{exam.chapterLinks.map(link=><a className="outline small" href={link.url} key={link.url} target="_blank" rel="noreferrer">{link.title}</a>)}</div></details>
      {exam.units.map(unit=><div className="resource-row" key={unit.title}><div className="resource-row-head"><h3>{unit.title}</h3><span className={'coverage '+unit.status}>{unit.status==='partial'?'Partial coverage':unit.status==='optional'?'Optional reading':'Planned'}</span></div><p>{unit.note}</p><div className="resource-links">{unit.lessonIds.map(id=>{
        const progress=progressByLesson.get(id)??unassessed
        const Icon=progress.status==='completed'?CheckCircle2:progress.status==='in-progress'?Clock3:Circle
        return <button key={id} data-lesson-id={id} data-progress-status={progress.status} className={'outline small roadmap-lesson '+progress.status} onClick={()=>onLesson(id)}><Icon size={18} aria-hidden="true"/><span className="roadmap-lesson-copy"><span>{lessons.find(l=>l.id===id)?.title??id}</span><small>{statusLabels[progress.status]}{progress.total>0?' · '+progress.completed+'/'+progress.total+' checks':''}</small></span></button>
      })}</div></div>)}
    </section>})}
  </div>
}
