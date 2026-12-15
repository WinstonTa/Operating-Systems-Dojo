// Small original models for the introductory course unit. No real kernel or shell execution.
export const foundationModels = {
  "os-roles": {
    "Mode": "user",
    "CPU owner": "A",
    "A slices": 0,
    "B slices": 0,
    "Result": "Ready"
  },
  "os-history": {
    "Policy": "single job",
    "CPU": "idle",
    "A": "ready",
    "B": "ready",
    "Elapsed ticks": 0
  },
  "hardware-hierarchy": {
    "Cache": "empty",
    "Last access": "none",
    "Cost (ns)": 0,
    "CPU": "ready"
  },
  "os-abstractions": {
    "Active process": "A",
    "Saved A PC": 100,
    "Saved B PC": 500,
    "Pipe": "empty",
    "Reader": "waiting"
  },
  "syscall-boundary": {
    "Stage": 0,
    "Mode": "user",
    "Descriptor": "valid",
    "Return": "pending",
    "Operation": "read(fd, buf, 4)"
  },
  "os-structure": {
    "Design": "monolithic",
    "File service": "kernel",
    "Fault scope": "not tested"
  },
  "intro-concurrency": {
    "Shared counter": 0,
    "A stage": "ready",
    "B stage": "ready",
    "A local": 0,
    "B local": 0
  },
  "intro-persistence": {
    "Buffer": "empty",
    "Durable copy": "old",
    "Status": "ready"
  },
  "unix-design": {
    "Name a": "inode 7",
    "Name b": "absent",
    "Link count": 1,
    "Pipe output": "empty"
  }
}
export const foundationActions = {
  "os-roles": [
    [
      "run-a",
      "Run A for one slice"
    ],
    [
      "run-b",
      "Run B for one slice"
    ],
    [
      "user-io",
      "Attempt privileged I/O"
    ],
    [
      "request-io",
      "Request checked I/O"
    ]
  ],
  "os-history": [
    [
      "batch",
      "Single job policy"
    ],
    [
      "multi",
      "Multiprogramming policy"
    ],
    [
      "block-a",
      "A starts disk I/O"
    ],
    [
      "tick",
      "Advance CPU tick"
    ],
    [
      "complete",
      "A's I/O completes"
    ]
  ],
  "hardware-hierarchy": [
    [
      "miss",
      "Access uncached block"
    ],
    [
      "hit",
      "Access same block"
    ],
    [
      "poll",
      "Poll device"
    ],
    [
      "interrupt",
      "Wait for interrupt"
    ]
  ],
  "os-abstractions": [
    [
      "switch",
      "Switch process"
    ],
    [
      "send",
      "Write byte to pipe"
    ],
    [
      "receive",
      "Read pipe"
    ]
  ],
  "syscall-boundary": [
    [
      "next",
      "Advance read stage"
    ],
    [
      "bad",
      "Try invalid descriptor"
    ],
    [
      "valid",
      "Restore valid descriptor"
    ]
  ],
  "os-structure": [
    [
      "mono",
      "Monolithic"
    ],
    [
      "micro",
      "Microkernel"
    ],
    [
      "vm",
      "Virtual machine"
    ],
    [
      "layer",
      "Layered"
    ],
    [
      "exo",
      "Exokernel"
    ],
    [
      "fault",
      "File service fault"
    ]
  ],
  "intro-concurrency": [
    [
      "a",
      "Advance worker A"
    ],
    [
      "b",
      "Advance worker B"
    ],
    [
      "serial",
      "Run two serialized updates"
    ]
  ],
  "intro-persistence": [
    [
      "write",
      "Write new data"
    ],
    [
      "flush",
      "Flush modeled buffer"
    ],
    [
      "crash",
      "Simulate power failure"
    ]
  ],
  "unix-design": [
    [
      "link",
      "Create hard link b"
    ],
    [
      "unlink",
      "Unlink name a"
    ],
    [
      "pipe",
      "Send two lines through filter"
    ]
  ]
}
const stages=['Ready in user code','Call library wrapper','Prepare arguments','Set syscall number','Execute trap / syscall entry','Dispatch kernel handler','Validate descriptor and buffer','Obtain data or wait','Copy bytes to user buffer','Prepare return value','Return from trap','Resume user code']
export function applyFoundation(s,a){
  const m=s.model
  switch(s.id){
    case 'os-roles':
      if(a==='run-a'||a==='run-b'){const p=a==='run-a'?'A':'B';m['CPU owner']=p;m[p+' slices']++;return p+' owns this slice; other runnable work waits.'}
      if(a==='user-io'){m.Result='Denied: privileged operation';return 'User code cannot directly issue privileged device commands.'}
      m.Result='Checked request handled';return 'Kernel services the request after checking permissions; caller resumes in user mode.'
    case 'os-history':
      if(a==='batch'||a==='multi'){m.Policy=a==='batch'?'single job':'multiprogramming';return 'Selected '+m.Policy+'.'}
      if(a==='block-a'){m.A='blocked';m.CPU='idle';return 'A waits for disk I/O.'}
      if(a==='complete'){m.A='ready';return 'A is ready again after I/O completion.'}
      m['Elapsed ticks']++;m.CPU=m.A==='ready'?'A':m.Policy==='multiprogramming'?'B':'idle';return 'CPU executes '+m.CPU+' during this tick.'
    case 'hardware-hierarchy':
      if(a==='miss'||a==='hit'){const hit=a==='hit'&&m.Cache==='block';m.Cache='block';m['Last access']=hit?'cache hit':'storage miss';m['Cost (ns)']+=hit?1:10000000;return hit?'Illustrative cache hit: 1 ns.':'Illustrative disk seek: 10 ms; block now cached.'}
      m.CPU=a==='poll'?'busy checking':'available for other work';return a==='poll'?'CPU checks device repeatedly.':'Device can interrupt the CPU when ready.'
    case 'os-abstractions':
      if(a==='switch'){const p=m['Active process'];m['Saved '+p+' PC']+=4;m['Active process']=p==='A'?'B':'A';return 'Saved outgoing program counter and restored incoming context.'}
      if(a==='send'){if(m.Pipe!=='empty')return 'Toy one-byte pipe is full.';m.Pipe='X';m.Reader='ready';return 'Writer placed X into the modeled pipe.'}
      if(m.Pipe==='empty'){m.Reader='waiting';return 'No data; reader would wait while writer remains open.'}
      m.Pipe='empty';m.Reader='received X';return 'Reader consumed the byte.'
    case 'syscall-boundary':
      if(a==='bad'||a==='valid'){m.Stage=0;m.Mode='user';m.Descriptor=a==='bad'?'invalid':'valid';m.Return='pending';return 'Reset with '+m.Descriptor+' descriptor.'}
      if(m.Stage>=11)return 'Trace complete. Reset to repeat.'
      m.Stage++;if(m.Stage===4)m.Mode='kernel';if(m.Stage===6&&m.Descriptor==='invalid'){m.Return='-1 / EBADF';m.Stage=9;return 'Kernel rejected the descriptor; skip data work.'}
      if(m.Stage===9)m.Return='4 bytes';if(m.Stage===10)m.Mode='user';return stages[m.Stage]+'.'
    case 'os-structure':
      if(a!=='fault'){const d={mono:['monolithic','kernel'],micro:['microkernel','user server'],vm:['virtual machine','guest kernel'],layer:['layered','implementation-dependent'],exo:['exokernel','library OS']}[a];m.Design=d[0];m['File service']=d[1];m['Fault scope']='not tested';return 'Selected '+m.Design+' model.'}
      m['Fault scope']=m.Design==='monolithic'?'potential whole OS':m.Design==='microkernel'?'potential server isolation':m.Design==='virtual machine'?'potential guest isolation':'depends on placement';return 'Illustrative fault scope: '+m['Fault scope']+'.'
    case 'intro-concurrency':
      if(a==='serial'){m['Shared counter']+=2;m['A stage']=m['B stage']='done';return 'Two serialized increments completed.'}
      const p=a.toUpperCase(),stage=p+' stage',local=p+' local';
      if(m[stage]==='ready'){m[local]=m['Shared counter'];m[stage]='loaded';return p+' loaded '+m[local]+'.'}
      if(m[stage]==='loaded'){m[local]++;m[stage]='added';return p+' incremented its local register.'}
      if(m[stage]==='added'){m['Shared counter']=m[local];m[stage]='done';return p+' stored '+m[local]+'.'}
      return 'Worker finished; reset for a new interleaving.'
    case 'intro-persistence':
      if(a==='write'){m.Buffer='new';m.Status='buffered';return 'Write returned; data is in volatile buffer.'}
      if(a==='flush'){if(m.Buffer!=='empty'){m['Durable copy']=m.Buffer;m.Buffer='empty';m.Status='flushed';}return 'Modeled successful flush to persistent storage.'}
      m.Buffer='empty';m.Status='rebooted';return 'Power loss cleared volatile data; durable copy is '+m['Durable copy']+'.'
    case 'unix-design':
      if(a==='link'){if(m['Name a']==='absent'||m['Name b']!=='absent')return 'Cannot link: source absent or target exists.';m['Name b']='inode 7';m['Link count']++;return 'b names the same inode.'}
      if(a==='unlink'){if(m['Name a']==='absent')return 'a already absent.';m['Name a']='absent';m['Link count']--;return m['Link count']?'One name remains.':'No names remain in this simplified no-open-handles model.'}
      m['Pipe output']='keep';return 'Producer emitted keep/drop; filter passed keep to its standard output.'
  }
  throw Error('Unknown foundation model '+s.id)
}
