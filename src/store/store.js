import { configureStore } from '@reduxjs/toolkit'
import { loadPersistedState } from '../utils/storage'
import { activityLoggerMiddleware } from './middleware/activityLoggerMiddleware'
import { persistenceMiddleware } from './middleware/persistenceMiddleware'
import attendanceReducer, { initialAttendanceState } from './slices/attendanceSlice'
import filtersReducer, { initialFiltersState } from './slices/filtersSlice'
import studentsReducer, { initialStudentsState } from './slices/studentsSlice'
import subjectsReducer, { initialSubjectsState } from './slices/subjectsSlice'

function buildHydratedPreloadedState() {
  const persisted = loadPersistedState()
  if (!persisted) {
    return undefined
  }
  return {
    students: {
      ...initialStudentsState,
      items: Array.isArray(persisted.students?.items)
        ? persisted.students.items
        : initialStudentsState.items,
      lastSyncedAt: persisted.students?.lastSyncedAt || null,
    },
    subjects: {
      ...initialSubjectsState,
      items: Array.isArray(persisted.subjects?.items)
        ? persisted.subjects.items
        : initialSubjectsState.items,
    },
    attendance: {
      ...initialAttendanceState,
      records: Array.isArray(persisted.attendance?.records)
        ? persisted.attendance.records
        : initialAttendanceState.records,
      lastSavedAt: persisted.attendance?.lastSavedAt || null,
    },
    filters: {
      ...initialFiltersState,
      ...(persisted.filters || {}),
    },
  }
}

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      students: studentsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer,
      subjects: subjectsReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(activityLoggerMiddleware, persistenceMiddleware),
  })
}

export const store = createAppStore(buildHydratedPreloadedState())
