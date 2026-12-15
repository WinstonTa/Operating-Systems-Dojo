import test from 'node:test'
import assert from 'node:assert/strict'
import {buildLessonProgress,summarizeExamProgress} from '../src/lib/lesson-progress.mjs'

const lessons=[{id:'a',challengeIds:['a1','a2']},{id:'b',challengeIds:['b1','b2']},{id:'c',challengeIds:['c1']},{id:'empty',challengeIds:[]}]
test('lesson statuses reflect passed checks, not visits',()=>{
  const progress=buildLessonProgress(lessons,['a1','a2','b1'])
  assert.deepEqual(progress.get('a'),{completed:2,total:2,status:'completed'})
  assert.deepEqual(progress.get('b'),{completed:1,total:2,status:'in-progress'})
  assert.deepEqual(progress.get('c'),{completed:0,total:1,status:'not-started'})
  assert.deepEqual(progress.get('empty'),{completed:0,total:0,status:'unassessed'})
})
test('empty progress, unknown and duplicate question IDs do not inflate completion',()=>{
  assert.equal(buildLessonProgress(lessons,[]).get('a').status,'not-started')
  const progress=buildLessonProgress([{id:'a',challengeIds:['a1','a1','a2']}],['a1','a1','unknown'])
  assert.deepEqual(progress.get('a'),{completed:1,total:2,status:'in-progress'})
})
test('exam summaries deduplicate links and exclude optional-only and unassessed lessons',()=>{
  const progress=buildLessonProgress(lessons,['a1','a2','b1','c1'])
  const units=[{status:'partial',lessonIds:['a','b','empty','unknown']},{status:'partial',lessonIds:['a']},{status:'optional',lessonIds:['a','c']},{status:'planned',lessonIds:[]}]
  assert.deepEqual(summarizeExamProgress(units,progress),{completed:1,total:2})
  assert.deepEqual(summarizeExamProgress([{status:'optional',lessonIds:['c']}],progress),{completed:0,total:0})
  assert.deepEqual(summarizeExamProgress([],progress),{completed:0,total:0})
  assert.deepEqual(summarizeExamProgress(units,buildLessonProgress(lessons,['a1','a2','b1','b2'])),{completed:2,total:2})
})
