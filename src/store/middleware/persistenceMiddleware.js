import { savePersistedState } from '../../utils/storage'

const PERSISTED_PREFIXES = ['students/', 'attendance/', 'subjects/', 'filters/']

export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action)

  if (
    typeof action?.type === 'string' &&
    PERSISTED_PREFIXES.some((prefix) => action.type.startsWith(prefix)) &&
    !action.type.endsWith('/pending')
  ) {
    const state = storeApi.getState()
    savePersistedState({
      students: {
        items: state.students.items,
        lastSyncedAt: state.students.lastSyncedAt,
      },
      subjects: {
        items: state.subjects.items,
      },
      attendance: {
        records: state.attendance.records,
        lastSavedAt: state.attendance.lastSavedAt,
      },
      filters: {
        lowAttendanceThreshold: state.filters.lowAttendanceThreshold,
        rollCallSemester: state.filters.rollCallSemester,
        rollCallSection: state.filters.rollCallSection,
        rollCallSubjectId: state.filters.rollCallSubjectId,
      },
    })
  }

  return result
}
