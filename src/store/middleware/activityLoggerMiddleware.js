const MAX_LOG_ENTRIES = 60
let activityLogs = []
const listeners = new Set()

function notifyListeners() {
  for (const listener of listeners) {
    listener(activityLogs)
  }
}

export function getActivityLogs() {
  return activityLogs
}

export function clearActivityLogs() {
  activityLogs = []
  notifyListeners()
}

export function subscribeActivityLogs(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function summarizeAction(action) {
  const { type, payload } = action
  if (type === 'attendance/saveAttendanceBatch/fulfilled') {
    return `Synced ${payload?.records?.length || 0} attendance entries for ${payload?.subjectId}`
  }
  if (type === 'attendance/saveAttendanceBatch/rejected') {
    return `Batch save failed: ${payload || 'Unknown error'}`
  }
  if (type === 'attendance/markAttendance') {
    return `${payload.studentId} marked ${payload.status} in ${payload.subjectId} (${payload.date})`
  }
  if (type === 'attendance/markBulkAttendance') {
    return `Bulk marked ${payload.entries?.length || 0} students for ${payload.subjectId}`
  }
  if (type === 'students/addStudent' || type === 'students/createStudentAsync/fulfilled') {
    const target = payload?.id || ''
    return `Registered student ${target}`
  }
  if (type === 'students/updateStudent') {
    return `Updated student ${payload.originalId || payload.updates?.id}`
  }
  if (type === 'students/deleteStudent') {
    return `Removed student ${payload}`
  }
  if (type === 'subjects/addSubject') {
    return `Added subject ${payload.code} (${payload.name})`
  }
  if (type === 'filters/setLowAttendanceThreshold') {
    return `Updated low-attendance threshold to ${payload}%`
  }
  return type
}

export const activityLoggerMiddleware = () => (next) => (action) => {
  const startedAt = Date.now()
  const result = next(action)
  const durationMs = Date.now() - startedAt

  if (typeof action?.type === 'string') {
    const isRejected = action.type.endsWith('/rejected')
    const isPending = action.type.endsWith('/pending')
    const entry = {
      id: `${startedAt}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date(startedAt).toLocaleTimeString(),
      type: action.type,
      status: isRejected ? 'error' : isPending ? 'pending' : 'ok',
      summary: summarizeAction(action),
      durationMs,
    }

    activityLogs = [entry, ...activityLogs].slice(0, MAX_LOG_ENTRIES)
    notifyListeners()

    if (typeof window !== 'undefined' && import.meta?.env?.DEV) {
      console.info(`[Redux] ${action.type} (${durationMs}ms)`, action.payload ?? '')
    }
  }

  return result
}
