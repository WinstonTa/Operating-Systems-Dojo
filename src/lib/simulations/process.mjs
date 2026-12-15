export const processActions={
  'process-creation':[['fork','fork()'],['schedule-parent','Schedule parent'],['schedule-child','Schedule child']],
  'process-termination':[['fork','fork()'],['exit','Child exit(7)'],['wait','Parent wait()']],
  'program-execution':[['exec','execve(program-b)'],['reset-image','Load program A']]
}
export function applyProcess(s,action) {
  let note
  switch(action) {
    case 'fork':
      if(s.childPid!==null){note='A child already exists in this scenario.';break}
      s.childPid=3101;s.child='running';s.returnParent=3101;s.returnChild=0
      note='fork() created child PID 3101. Parent sees 3101; child sees 0. Scheduling remains unspecified.';break
    case 'schedule-parent':note=s.childPid===null?'First create a child.':'Parent resumed; no ordering guarantee relative to child.';break
    case 'schedule-child':note=s.childPid===null?'First create a child.':'Child resumed; scheduler order is not guaranteed.';break
    case 'exit':
      if(s.child!=='running'){note='Only a running child can terminate.';break}
      s.child='zombie';s.status=7;note='Child exited with status 7; the parent has not reaped its waitable child yet.';break
    case 'wait':
      if(s.child!=='zombie'){note='No terminated child to reap; a real wait may block.';break}
      s.child='reaped';note='Parent wait() obtained child exit status 7 and reaped it.';break
    case 'exec':s.image='program-b';note='execve() replaced the process image; PID 3100 did not change.';break
    case 'reset-image':s.image='program-a';note='For visualization, restored the original program image.';break
    default: throw Error('Unsupported process action '+action)
  }
  return note
}
