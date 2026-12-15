// Deterministic teaching models; not Linux kernel execution.
import { memoryModels, memoryActions, applyMemory } from './simulations/memory.mjs'
import { filesystemModels, filesystemActions, applyFilesystem } from './simulations/filesystem.mjs'
import { processActions, applyProcess } from './simulations/process.mjs'
import { ipcActions, applyIpc } from './simulations/ipc.mjs'

import { foundationModels, foundationActions, applyFoundation } from './simulations/foundations.mjs'

import { cpuModels, cpuActions, applyCpu } from './simulations/cpu.mjs'

import { threadModels, threadActions, applyThreads } from './simulations/threads.mjs'

import { classicModels, classicActions, applyClassic } from './simulations/classic.mjs'

import { deadlockModels, deadlockActions, applyDeadlock } from './simulations/deadlock.mjs'

import { bugModels, bugActions, applyBugs } from './simulations/concurrency-bugs.mjs'

import { ioModels, ioActions, applyIo } from './simulations/io.mjs'

import { storageModels, storageActions, applyStorage } from './simulations/storage.mjs'

import { crashModels, crashActions, applyCrash } from './simulations/crash-storage.mjs'

const domains = [
  { models: crashModels, actions: crashActions, apply: applyCrash },
  { models: storageModels, actions: storageActions, apply: applyStorage },
  { models: ioModels, actions: ioActions, apply: applyIo },
  { models: bugModels, actions: bugActions, apply: applyBugs },
  { models: deadlockModels, actions: deadlockActions, apply: applyDeadlock },
  { models: classicModels, actions: classicActions, apply: applyClassic },
  { models: threadModels, actions: threadActions, apply: applyThreads },
  { models: cpuModels, actions: cpuActions, apply: applyCpu },
  { models: foundationModels, actions: foundationActions, apply: applyFoundation },
  { models: memoryModels, actions: memoryActions, apply: applyMemory },
  { models: filesystemModels, actions: filesystemActions, apply: applyFilesystem },
  { models: {}, actions: processActions, apply: applyProcess },
  { models: {}, actions: ipcActions, apply: applyIpc },
]
const registry = new Map()
for (const domain of domains) {
  for (const id of Object.keys(domain.actions)) {
    if (registry.has(id)) throw Error('Duplicate scenario: '+id)
    registry.set(id, domain)
  }
}
export const availableActions = Object.fromEntries([...registry].map(([id, domain])=>[id,domain.actions[id]]))
export function createScenario(id) {
  if (!Object.hasOwn(availableActions, id)) throw Error('Unknown scenario: '+id)
  return {id, step:0, pid:3100, childPid:null, image:'program-a', parent:'running', child:'not-created', returnParent:null, returnChild:null, status:null, semaphore:0, blocked:false, shared:false, sharedValue:0, readerValue:null, initialized:false, size:0, mapped:false, nameExists:false, model:{...(registry.get(id).models[id]||{})}, log:['Scenario reset. Select an action to observe the state.']}
}

export function transition(state, action) {
  const domain = registry.get(state.id)
  if (!domain || !domain.actions[state.id].some(([id])=>id===action)) throw Error('Unsupported action '+action+' for '+state.id)
  const s={...state,model:{...state.model},log:[...state.log],step:state.step+1}
  const note=domain.apply(s,action)
  s.log=[...s.log.slice(-7),note]
  return s
}
