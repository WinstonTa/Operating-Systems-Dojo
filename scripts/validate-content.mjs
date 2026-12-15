import { readFileSync, existsSync } from 'node:fs'
import { validateCurriculum } from '../src/lib/curriculum.mjs'
import { availableActions } from '../src/lib/simulator.mjs'
const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)))
const result = validateCurriculum(read('curriculum'), read('lessons'), read('challenges'), availableActions, name => existsSync(new URL('../examples/' + name, import.meta.url)))
console.log('Validated curriculum:', result)
