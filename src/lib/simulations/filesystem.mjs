export const filesystemModels = {
  'files-directories': {'Open descriptors':'none', 'Shared file offset':0, 'Last read':'—', 'File bytes':'abcdefgh'},
  'file-system-implementation': {'Inode':'free', 'Data block':'free', 'Directory entry':'none', 'Last read':'—'},
  'fast-file-system': {'Placement':'scattered', 'Illustrative seek distance':72, 'Notes':'Classic rotational disk model'}
}

export const filesystemActions = {
  'files-directories':[['fd-open','open() file'],['fd-read','read(fd 3, 4)'],['fd-dup','dup(3) → fd 4'],['fd-read-dup','read(fd 4, 4)']],
  'file-system-implementation':[['fs-inode','Allocate inode'],['fs-block','Allocate data block'],['fs-link','Add directory entry'],['fs-read','Read linked file']],
  'fast-file-system':[['ffs-local','Group related blocks'],['ffs-scattered','Scatter blocks']]
}

export function applyFilesystem(s,action) {
  const m=s.model
  switch(s.id) {
    case 'files-directories':
      if(action==='fd-open'){m['Open descriptors']='3';m['Shared file offset']=0;m['Last read']='—';return 'open() created fd 3 with open-file offset 0.'}
      if(action==='fd-read'||action==='fd-read-dup'){
        const fd=action==='fd-read'?'3':'4'
        if(!String(m['Open descriptors']).split(',').includes(fd))return 'File descriptor '+fd+' is not open. Open or duplicate it first.'
        const old=Number(m['Shared file offset']);m['Last read']=String(m['File bytes']).slice(old,old+4)||'(EOF)';m['Shared file offset']=Math.min(8,old+4)
        return 'read(fd '+fd+') returned '+m['Last read']+'; both descriptors share the resulting offset '+m['Shared file offset']+'.'
      }
      if(action==='fd-dup'){if(m['Open descriptors']==='none')return 'Call open() first.';m['Open descriptors']='3,4';return 'dup(3) created fd 4 referring to the same open-file description and offset.'}
      break
    case 'file-system-implementation':
      if(action==='fs-inode'){m['Inode']='allocated #7';return 'Allocated inode 7 for an example file.'}
      if(action==='fs-block'){if(m['Inode']==='free')return 'Allocate the inode first.';m['Data block']='allocated #42';return 'The inode now points to data block 42.'}
      if(action==='fs-link'){if(m['Data block']==='free')return 'Allocate the data block first.';m['Directory entry']='notes.txt → inode 7';return 'Directory lookup can now resolve notes.txt to inode 7.'}
      if(action==='fs-read'){if(m['Directory entry']==='none')return 'Create the directory entry before the path can be opened.';m['Last read']='Hello';return 'Resolved notes.txt → inode 7 → block 42 and read its file bytes.'}
      break
    case 'fast-file-system':
      if(action==='ffs-local'){m['Placement']='same cylinder group';m['Illustrative seek distance']=8;return 'Related inode and data blocks grouped together, reducing illustrative rotating-disk seek distance.'}
      if(action==='ffs-scattered'){m['Placement']='scattered';m['Illustrative seek distance']=72;return 'Scattered physical placement increases illustrative mechanical seek distance.'}
      break
  }
  throw Error('Unsupported action '+action+' for '+s.id)
}
