// Derive roadmap progress from existing passed question IDs; no second progress store.
export function buildLessonProgress(lessons, completedIds) {
  const passed = new Set(completedIds)
  return new Map(lessons.map(lesson => {
    const ids = [...new Set(lesson.challengeIds)]
    const completed = ids.filter(id => passed.has(id)).length
    const total = ids.length
    const status = total === 0 ? 'unassessed' : completed === total ? 'completed' : completed > 0 ? 'in-progress' : 'not-started'
    return [lesson.id, { completed, total, status }]
  }))
}

// Count each available core lesson only once, even if it appears in several topic rows.
// Optional-only links stay visible with progress, but do not count toward the exam summary.
export function summarizeExamProgress(units, progressByLesson) {
  const ids = new Set(units.filter(unit => unit.status !== 'optional').flatMap(unit => unit.lessonIds))
  const tracked = [...ids].map(id => progressByLesson.get(id)).filter(progress => progress && progress.total > 0)
  return {
    completed: tracked.filter(progress => progress.status === 'completed').length,
    total: tracked.length
  }
}
