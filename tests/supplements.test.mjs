import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url)))
test('CLI guides are separate optional resources with original non-graded checks',()=>{
  const guides=read('cli-supplements'), lessons=read('lessons'), challenges=read('challenges'), curriculum=read('curriculum')
  assert.deepEqual(guides.map(g=>g.id),['unix-cli','ubuntu-cli'])
  for(const guide of guides){
    assert.ok(guide.source&&guide.intro&&guide.sections.length&&guide.checks.length)
    assert.ok(!lessons.some(l=>l.id===guide.id))
    assert.ok(!challenges.some(c=>c.lessonId===guide.id))
    assert.ok(!curriculum.groups.some(g=>g.lessonIds.includes(guide.id)))
    for(const section of guide.sections){assert.ok(section.title&&section.commands.length);assert.ok(section.commands.every(c=>c.command&&c.meaning));assert.equal(new Set(section.commands.map(c=>c.command)).size,section.commands.length)}
    assert.ok(guide.checks.every(c=>c.question&&c.answer))
  }
})
