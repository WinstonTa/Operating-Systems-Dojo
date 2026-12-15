import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = name => JSON.parse(readFileSync(new URL('../src/data/'+name+'.json', import.meta.url)))
test('exam roadmap has distinct exams, honest coverage labels and valid lesson links',()=>{
  const exams=read('exam-roadmap'), lessons=read('lessons')
  assert.deepEqual(exams.map(e=>e.id),['exam-1','exam-2','exam-3'])
  for(const e of exams){assert.ok(e.source&&e.readings.length&&e.units.length);for(const unit of e.units){assert.ok(unit.note);assert.ok(['partial','planned','optional'].includes(unit.status));assert.equal(unit.status==='planned',unit.lessonIds.length===0);assert.equal(new Set(unit.lessonIds).size,unit.lessonIds.length);assert.ok(unit.lessonIds.every(id=>lessons.some(l=>l.id===id)))}}
})

test('reading links retain HTTPS or course-only status',()=>{for(const exam of read('exam-roadmap')){assert.ok(exam.chapterLinks.length>0);assert.ok(exam.chapterLinks.every(x=>x.title&&x.url.startsWith('https://')));assert.ok(exam.readings.every(x=>x.title&&(x.url===null||x.url.startsWith('https://'))))}})


test('exam 1 Batch 2 rows link the new CPU and concurrency lessons',()=>{
  const exam=read('exam-roadmap')[0], ids=new Set(exam.units.flatMap(u=>u.lessonIds))
  for(const id of ['process-state','process-api-shell','limited-direct-execution','cpu-scheduling','priority-scheduling','mlfq-scheduling','thread-models','pthread-api','critical-regions','lock-implementations','condition-variables','semaphore-counting','bounded-buffer','dining-philosophers','readers-writers','priority-inversion']) assert.ok(ids.has(id),id)
  assert.equal(exam.units.find(u=>u.title==='CPU scheduling').status,'partial')
})

test('Exam 2 links all Batch 3 lessons without claiming full exam coverage',()=>{const exam=read('exam-roadmap')[1];const ids=new Set(exam.units.flatMap(u=>u.lessonIds));for(const id of ['deadlock-resources','deadlock-graphs','deadlock-recovery','bankers-algorithm','deadlock-prevention','liveness-failures','concurrency-bug-patterns','postgres-deadlock','linux-lockdep'])assert.ok(ids.has(id),id);assert.ok(exam.units.every(u=>u.status==='partial'||u.status==='planned'||u.status==='optional'))})

test('Exam 3 links every Batch 4 lesson and retains file-system reading scope',()=>{const exam=read('exam-roadmap')[2],ids=new Set(exam.units.flatMap(u=>u.lessonIds));for(const group of read('curriculum').groups.filter(g=>['io-systems','storage-devices','crash-storage'].includes(g.id)))for(const id of group.lessonIds)assert.ok(ids.has(id),id);assert.equal(exam.units.find(u=>u.title==='Optional Fast File System reading').status,'optional')})
