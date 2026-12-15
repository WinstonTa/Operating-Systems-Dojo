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
