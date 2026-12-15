export const ipcActions={
  'sysv-semaphores':[['wait-sem','semop(-1)'],['post-sem','semop(+1)'],['reset-sem','Reset semaphore']],
  'sysv-shared-memory':[['attach','shmat() attach'],['write','Writer sets value +1'],['read','Reader observes'],['detach','shmdt() detach']],
  'posix-semaphores':[['wait-sem','sem_wait()'],['post-sem','sem_post()'],['reset-sem','Reset semaphore']],
  'posix-shared-memory':[['open','shm_open()'],['size','ftruncate(4096)'],['map','mmap()'],['write','Write +1'],['unlink','shm_unlink()']]
}
export function applyIpc(s,action) {
  let note
  switch(action) {
    case 'wait-sem':
      if(s.semaphore>0){s.semaphore--;s.blocked=false;note='Decrement succeeded atomically; semaphore decreased by one.'}
      else{s.blocked=true;note='Semaphore is zero. The simulated consumer blocks; count cannot go negative.'}
      break
    case 'post-sem':
      if(s.blocked){s.blocked=false;note='Producer posted +1; a waiting consumer immediately acquired the token. Count stays 0.'}
      else{s.semaphore++;note='Posted +1. Semaphore count increased.'}
      break
    case 'reset-sem':s.semaphore=0;s.blocked=false;note='Semaphore initialized to 0; blocked queue cleared.';break
    case 'attach':s.shared=true;note='Writer and reader attached to the same shared bytes; mappings may use different virtual addresses.';break
    case 'detach':s.shared=false;note='Simulated processes detached their shared mappings.';break
    case 'read':
      if(!s.shared){note='Attach the shared segment before reading.';break}
      s.readerValue=s.sharedValue;note='Reader observed shared value '+s.readerValue+'. This demo assumes properly synchronized access.';break
    case 'open':s.nameExists=true;note='Created/opened a named POSIX shared memory object. Initial size: 0 bytes.';break
    case 'size':if(!s.nameExists){note='Call shm_open() first.';break}s.size=4096;note='ftruncate() set backing size to 4096 bytes.';break
    case 'map':if(!s.nameExists||!s.size){note='Open and size the object before mapping.';break}s.mapped=true;note='Mapped 4096 bytes with MAP_SHARED.';break
    case 'unlink':s.nameExists=false;note='Removed the name; an existing mapping remains valid until munmap().' ;break
    case 'write':
      if(s.id==='posix-shared-memory'?!s.mapped:!s.shared){note='Create and map/attach shared memory first.';break}
      s.sharedValue++;note='Writer stored '+s.sharedValue+' in shared memory.';break
    default: throw Error('Unsupported IPC action '+action)
  }
  return note
}
