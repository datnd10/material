export function subjectPath(subjectId, moduleId, lessonId) {
  const subject = '/subjects/' + encodeURIComponent(subjectId)
  if (!moduleId) return subject

  const module = subject + '/modules/' + encodeURIComponent(moduleId)
  return lessonId ? module + '/lessons/' + encodeURIComponent(lessonId) : module
}

