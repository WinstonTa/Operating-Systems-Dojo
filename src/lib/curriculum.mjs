// Pure curriculum integrity checks; the manifest, not a hardcoded count, defines scope.
export function validateCurriculum(curriculum, lessons, challenges, actions, exampleExists = () => true) {
  const require = (condition, message) => { if (!condition) throw new Error(message) }
  const index = (items, label) => {
    require(Array.isArray(items), label + ' must be an array')
    const map = new Map()
    for (const item of items) {
      require(typeof item.id === 'string' && item.id.trim(), label + ': missing ID')
      require(!map.has(item.id), 'Duplicate ' + label + ' ID: ' + item.id)
      map.set(item.id, item)
    }
    return map
  }
  require(curriculum.schemaVersion === 1, 'Unsupported curriculum schema')
  const collections = index(curriculum.collections, 'collection')
  const sources = index(curriculum.sources, 'source')
  const groups = index(curriculum.groups, 'group')
  const lessonMap = index(lessons, 'lesson')
  const challengeMap = index(challenges, 'challenge')
  require(lessonMap.size > 0, 'Empty curriculum')
  for (const c of collections.values()) require(c.title && c.shortTitle && c.authors, 'Incomplete collection: ' + c.id)
  for (const s of sources.values()) {
    require(collections.has(s.collection), 'Unknown collection: ' + s.id)
    require(s.title && ((typeof s.url === 'string' && s.url.startsWith('https://')) || (s.url === null && s.access === 'course-only')), 'Invalid public source: ' + s.id)
  }
  const ordered = []
  for (const group of groups.values()) {
    require(group.title && Array.isArray(group.lessonIds) && group.lessonIds.length > 0, 'Empty group: ' + group.id)
    for (const id of group.lessonIds) {
      require(lessonMap.has(id) && !ordered.includes(id), 'Invalid or duplicate group lesson: ' + id)
      ordered.push(id)
    }
  }
  require(ordered.length === lessons.length, 'Manifest must cover every lesson')
  require(ordered.every((id, i) => id === lessons[i].id), 'Lesson order differs from manifest')
  for (const l of lessons) {
    for (const k of ['id','title','objective','concept','prediction','answer','example','lab']) require(typeof l[k] === 'string' && l[k].trim(), l.id + ': missing ' + k)
    require(Array.isArray(l.takeaways) && l.takeaways.length > 0, l.id + ': missing takeaways')
    require(Array.isArray(l.references) && l.references.length > 0, l.id + ': missing references')
    const seen = new Set()
    for (const ref of l.references) {
      require(sources.has(ref.sourceId) && !seen.has(ref.sourceId), l.id + ': invalid source ' + ref.sourceId)
      seen.add(ref.sourceId)
      require(Array.isArray(ref.locators) && ref.locators.length > 0 && ref.locators.every(x => typeof x === 'string' && x.trim()), l.id + ': invalid locators')
    }
    require(Array.isArray(l.challengeIds) && l.challengeIds.length >= 2 && new Set(l.challengeIds).size === l.challengeIds.length, l.id + ': invalid challenge list')
    for (const id of l.challengeIds) require(challengeMap.get(id)?.lessonId === l.id, l.id + ': invalid challenge ' + id)
    require(Object.hasOwn(actions, l.id) && Array.isArray(actions[l.id]) && actions[l.id].length > 0, l.id + ': missing simulator')
    if (l.sample) require(/^[a-zA-Z0-9_-]+\.c$/.test(l.sample) && exampleExists(l.sample), l.id + ': invalid C example')
  }
  for (const id of Object.keys(actions)) require(lessonMap.has(id), 'Orphan simulator: ' + id)
  for (const c of challenges) {
    require(lessonMap.get(c.lessonId)?.challengeIds.includes(c.id), 'Orphan challenge: ' + c.id)
    require(Array.isArray(c.options) && c.options.length >= 2 && new Set(c.options).size === c.options.length, 'Invalid options: ' + c.id)
    require(Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length, 'Invalid answer: ' + c.id)
    require(c.prompt && c.hint && c.explanation, 'Incomplete challenge: ' + c.id)
  }
  return { lessons: lessons.length, challenges: challenges.length, sources: sources.size, groups: groups.size }
}
