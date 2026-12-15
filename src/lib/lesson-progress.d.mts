export type LessonProgress = {
  completed: number
  total: number
  status: 'unassessed' | 'completed' | 'in-progress' | 'not-started'
}
export function buildLessonProgress(lessons: readonly { id: string; challengeIds: readonly string[] }[], completedIds: Iterable<string>): Map<string, LessonProgress>
export function summarizeExamProgress(units: readonly { status: string; lessonIds: readonly string[] }[], progressByLesson: ReadonlyMap<string, LessonProgress>): { completed: number; total: number }
