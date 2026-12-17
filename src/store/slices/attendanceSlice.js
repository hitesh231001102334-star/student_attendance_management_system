import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { ATTENDANCE_STATUSES, buildAttendanceRecordId } from '../../constants/attendance'
import { buildInitialAttendanceRecords } from '../../data/seedData'
import { saveAttendanceBatchApi } from '../../services/attendanceApi'
import { deleteStudent, updateStudent } from './studentsSlice'

export const saveAttendanceBatch = createAsyncThunk(
  'attendance/saveAttendanceBatch',
  async (payload, { rejectWithValue }) => {
    try {
      return await saveAttendanceBatchApi(payload)
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to save attendance records')
    }
  },
)

function upsertRecord(records, incoming) {
  const canonicalId = buildAttendanceRecordId(
    incoming.date,
    incoming.subjectId,
    incoming.studentId,
  )
  const existingIndex = records.findIndex(
    (record) =>
      record.id === canonicalId ||
      (record.studentId === incoming.studentId &&
        record.subjectId === incoming.subjectId &&
        record.date === incoming.date),
  )

  const normalized = {
    id: canonicalId,
    studentId: incoming.studentId,
    subjectId: incoming.subjectId,
    date: incoming.date,
    status: incoming.status,
    remarks: incoming.remarks || '',
    updatedAt: incoming.updatedAt || new Date().toISOString(),
  }

  if (existingIndex !== -1) {
    records[existingIndex] = normalized
  } else {
    records.push(normalized)
  }
}

export const initialAttendanceState = {
  records: buildInitialAttendanceRecords(),
  saving: false,
  error: null,
  syncStatus: 'idle',
  lastSavedAt: null,
}

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: initialAttendanceState,
  reducers: {
    markAttendance(state, action) {
      const { studentId, subjectId, date, status, remarks = '' } = action.payload
      if (!studentId || !subjectId || !date || !ATTENDANCE_STATUSES[status]) {
        state.error = 'Invalid attendance parameters.'
        return
      }
      upsertRecord(state.records, {
        studentId,
        subjectId,
        date,
        status,
        remarks,
      })
      state.error = null
      state.syncStatus = 'succeeded'
      state.lastSavedAt = new Date().toISOString()
    },
    markBulkAttendance(state, action) {
      const { subjectId, date, entries } = action.payload
      if (!subjectId || !date || !Array.isArray(entries)) {
        state.error = 'Subject, date, and attendance entries are required.'
        return
      }
      const seenStudents = new Set()
      for (const entry of entries) {
        if (!entry.studentId || !ATTENDANCE_STATUSES[entry.status]) {
          continue
        }
        if (seenStudents.has(entry.studentId)) {
          continue
        }
        seenStudents.add(entry.studentId)
        upsertRecord(state.records, {
          studentId: entry.studentId,
          subjectId,
          date,
          status: entry.status,
          remarks: entry.remarks || '',
        })
      }
      state.error = null
      state.syncStatus = 'succeeded'
      state.lastSavedAt = new Date().toISOString()
    },
    updateAttendanceRecord(state, action) {
      const { id, status, remarks } = action.payload
      const index = state.records.findIndex((record) => record.id === id)
      if (index === -1) {
        state.error = 'Attendance record not found.'
        return
      }
      if (status && !ATTENDANCE_STATUSES[status]) {
        state.error = `Unsupported status code: ${status}`
        return
      }
      state.records[index] = {
        ...state.records[index],
        status: status || state.records[index].status,
        remarks: remarks !== undefined ? remarks : state.records[index].remarks,
        updatedAt: new Date().toISOString(),
      }
      state.error = null
      state.lastSavedAt = new Date().toISOString()
    },
    deleteAttendanceRecord(state, action) {
      const id = action.payload
      state.records = state.records.filter((record) => record.id !== id)
      state.error = null
    },
    resetAttendanceToSeed(state) {
      state.records = buildInitialAttendanceRecords()
      state.error = null
      state.syncStatus = 'idle'
      state.lastSavedAt = null
    },
    clearAttendanceError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendanceBatch.pending, (state) => {
        state.saving = true
        state.syncStatus = 'loading'
        state.error = null
      })
      .addCase(saveAttendanceBatch.fulfilled, (state, action) => {
        state.saving = false
        state.syncStatus = 'succeeded'
        state.lastSavedAt = action.payload.savedAt
        for (const record of action.payload.records) {
          upsertRecord(state.records, record)
        }
      })
      .addCase(saveAttendanceBatch.rejected, (state, action) => {
        state.saving = false
        state.syncStatus = 'failed'
        state.error = action.payload || 'Failed to save attendance batch.'
      })
      .addCase(deleteStudent, (state, action) => {
        const deletedId = action.payload
        state.records = state.records.filter((record) => record.studentId !== deletedId)
      })
      .addCase(updateStudent, (state, action) => {
        const { originalId, updates } = action.payload
        const nextId = updates?.id ? String(updates.id).trim().toUpperCase() : null
        if (originalId && nextId && originalId !== nextId) {
          state.records = state.records.map((record) => {
            if (record.studentId !== originalId) {
              return record
            }
            return {
              ...record,
              studentId: nextId,
              id: buildAttendanceRecordId(record.date, record.subjectId, nextId),
            }
          })
        }
      })
  },
})

export const {
  markAttendance,
  markBulkAttendance,
  updateAttendanceRecord,
  deleteAttendanceRecord,
  resetAttendanceToSeed,
  clearAttendanceError,
} = attendanceSlice.actions

export default attendanceSlice.reducer
