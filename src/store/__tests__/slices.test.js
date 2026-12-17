import { describe, expect, it } from 'vitest'
import studentsReducer, {
  addStudent,
  deleteStudent,
  updateStudent,
} from '../slices/studentsSlice'
import attendanceReducer, {
  markAttendance,
  markBulkAttendance,
  saveAttendanceBatch,
  updateAttendanceRecord,
} from '../slices/attendanceSlice'
import filtersReducer, {
  setLowAttendanceThreshold,
  setStudentFilter,
} from '../slices/filtersSlice'
import { createAppStore } from '../store'

describe('studentsSlice reducers', () => {
  it('adds, updates, and deletes student records', () => {
    const initial = {
      items: [],
      loading: false,
      saving: false,
      error: null,
      lastSyncedAt: null,
    }

    const afterAdd = studentsReducer(
      initial,
      addStudent({
        id: 'cs2024099',
        name: 'Kiran Rao',
        department: 'CSE',
        semester: 4,
        section: 'A',
        email: 'KIRAN.RAO@CAMPUS.EDU',
      }),
    )

    expect(afterAdd.items).toHaveLength(1)
    expect(afterAdd.items[0].id).toBe('CS2024099')
    expect(afterAdd.items[0].email).toBe('kiran.rao@campus.edu')

    const afterDuplicate = studentsReducer(
      afterAdd,
      addStudent({
        id: 'CS2024099',
        name: 'Duplicate',
        department: 'CSE',
        semester: 4,
        section: 'A',
        email: 'dup@campus.edu',
      }),
    )
    expect(afterDuplicate.items).toHaveLength(1)
    expect(afterDuplicate.error).toContain('already exists')

    const afterUpdate = studentsReducer(
      afterAdd,
      updateStudent({
        originalId: 'CS2024099',
        updates: { section: 'B', semester: 5 },
      }),
    )
    expect(afterUpdate.items[0].section).toBe('B')
    expect(afterUpdate.items[0].semester).toBe(5)

    const afterDelete = studentsReducer(afterUpdate, deleteStudent('CS2024099'))
    expect(afterDelete.items).toHaveLength(0)
  })
})

describe('attendanceSlice reducers and extraReducers', () => {
  it('prevents duplicate entries for same student, subject, and date', () => {
    const initial = {
      records: [],
      saving: false,
      error: null,
      syncStatus: 'idle',
      lastSavedAt: null,
    }

    const first = attendanceReducer(
      initial,
      markAttendance({
        studentId: 'CS2024001',
        subjectId: 'CS401',
        date: '2026-12-17',
        status: 'A',
      }),
    )
    expect(first.records).toHaveLength(1)
    expect(first.records[0].status).toBe('A')

    const second = attendanceReducer(
      first,
      markAttendance({
        studentId: 'CS2024001',
        subjectId: 'CS401',
        date: '2026-12-17',
        status: 'PL',
        remarks: 'Internship drive',
      }),
    )
    expect(second.records).toHaveLength(1)
    expect(second.records[0].status).toBe('PL')
    expect(second.records[0].remarks).toBe('Internship drive')
  })

  it('handles bulk marking and record updates cleanly', () => {
    const initial = {
      records: [],
      saving: false,
      error: null,
      syncStatus: 'idle',
      lastSavedAt: null,
    }

    const afterBulk = attendanceReducer(
      initial,
      markBulkAttendance({
        subjectId: 'CS401',
        date: '2026-12-17',
        entries: [
          { studentId: 'CS2024001', status: 'P' },
          { studentId: 'CS2024001', status: 'A' },
          { studentId: 'CS2024002', status: 'E' },
        ],
      }),
    )

    expect(afterBulk.records).toHaveLength(2)
    const updated = attendanceReducer(
      afterBulk,
      updateAttendanceRecord({
        id: '2026-12-17::CS401::CS2024002',
        status: 'L',
      }),
    )
    expect(updated.records.find((r) => r.studentId === 'CS2024002').status).toBe('L')
  })

  it('removes orphaned attendance records when a student is deleted via extraReducers', () => {
    const store = createAppStore({
      students: {
        items: [
          {
            id: 'S1',
            name: 'Student One',
            department: 'CSE',
            semester: 4,
            section: 'A',
            email: 's1@campus.edu',
          },
        ],
        loading: false,
        saving: false,
        error: null,
        lastSyncedAt: null,
      },
      attendance: {
        records: [
          {
            id: '2026-12-17::CS401::S1',
            studentId: 'S1',
            subjectId: 'CS401',
            date: '2026-12-17',
            status: 'P',
            remarks: '',
            updatedAt: '2026-12-17T09:00:00.000Z',
          },
        ],
        saving: false,
        error: null,
        syncStatus: 'idle',
        lastSavedAt: null,
      },
    })

    store.dispatch(deleteStudent('S1'))
    expect(store.getState().students.items).toHaveLength(0)
    expect(store.getState().attendance.records).toHaveLength(0)
  })

  it('tracks loading and rejected states for saveAttendanceBatch thunk', async () => {
    const store = createAppStore()
    const failedAction = await store.dispatch(
      saveAttendanceBatch({
        date: '2026-12-17',
        subjectId: 'CS401',
        entries: [{ studentId: 'CS2024001', status: 'P' }],
        simulateFailure: true,
      }),
    )

    expect(saveAttendanceBatch.rejected.match(failedAction)).toBe(true)
    expect(store.getState().attendance.saving).toBe(false)
    expect(store.getState().attendance.syncStatus).toBe('failed')
    expect(store.getState().attendance.error).toContain('rejected')
  })
})

describe('filtersSlice reducers', () => {
  it('updates student filters and clamps low attendance threshold', () => {
    const state1 = filtersReducer(
      undefined,
      setStudentFilter({ field: 'studentSearch', value: 'Aarav' }),
    )
    expect(state1.studentSearch).toBe('Aarav')

    const state2 = filtersReducer(state1, setLowAttendanceThreshold(140))
    expect(state2.lowAttendanceThreshold).toBe(100)

    const state3 = filtersReducer(state2, setLowAttendanceThreshold(45))
    expect(state3.lowAttendanceThreshold).toBe(45)
  })
})
