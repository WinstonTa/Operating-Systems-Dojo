import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { validateCurriculum } from '../src/lib/curriculum.mjs'
import { availableActions } from '../src/lib/simulator.mjs'
const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)))
const fixture = () => [read('curriculum'), read('lessons'), read('challenges'), availableActions]
const validate = args => validateCurriculum(...args, name => existsSync(new URL('../examples/' + name, import.meta.url)))
test('manifest covers all lessons, references, checks, examples and simulations', () => {
  const args = fixture()
  assert.equal(validate(args).lessons, args[0].groups.flatMap(g => g.lessonIds).length)
})
test('chapter numbers can overlap and a lesson can cite multiple sources', () => {
  const args = fixture()
  args[0].sources.push({...args[0].sources[0], id: 'tlpi-test', collection: 'tlpi'})
  args[1][0].references.push({sourceId: 'tlpi-test', locators: ['p. 3']})
  assert.doesNotThrow(() => validate(args))
})
test('missing, duplicate or misordered lessons are rejected', () => {
  let args = fixture(); args[0].groups[0].lessonIds.pop()
  assert.throws(() => validate(args), /cover every lesson/)
  args = fixture(); args[0].groups[0].lessonIds.push(args[1][0].id)
  assert.throws(() => validate(args), /duplicate group lesson/)
  args = fixture(); args[1].reverse()
  assert.throws(() => validate(args), /order differs/)
})
test('invalid provenance and orphan questions are rejected', () => {
  let args = fixture(); args[1][0].references[0].sourceId = 'missing'
  assert.throws(() => validate(args), /invalid source/)
  args = fixture(); args[2].push({...args[2][0], id: 'orphan'})
  assert.throws(() => validate(args), /Orphan challenge/)
})
test('missing simulator, invalid answer and missing example are rejected', () => {
  let args = fixture(); args[3] = {...args[3]}; delete args[3][args[1][0].id]
  assert.throws(() => validate(args), /missing simulator/)
  args = fixture(); args[2][0].answer = -1
  assert.throws(() => validate(args), /Invalid answer/)
  args = fixture(); args[1][0].sample = 'missing.c'
  assert.throws(() => validate(args), /invalid C example/)
})

test('course-only source needs an explicit access marker and null URL',()=>{const args=fixture();const source=args[0].sources.find(s=>s.id==='cecs326-intro');assert.doesNotThrow(()=>validate(args));delete source.access;assert.throws(()=>validate(args),/Invalid public source/)})
