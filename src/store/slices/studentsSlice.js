import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { INITIAL_STUDENTS } from '../../data/seedData'
import { fetchStudentsApi, saveStudentApi } from '../../services/attendanceApi'

export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async (options = {}, { rejectWithValue }) => {
    try {
      return await fetchStudentsApi(options)
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch students')
    }
  },
)

export const createStudentAsync = createAsyncThunk(
  'students/createStudentAsync',
  async ({ student, simulateFailure = false }, { getState, rejectWithValue }) => {
    try {
      const normalizedId = student.id.trim().toUpperCase()
      const exists = getState().students.items.some((item) => item.id === normalizedId)
      if (exists) {
        return rejectWithValue(`Student ID ${normalizedId} is already registered.`)
      }
      return await saveStudentApi(student, { simulateFailure })
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to save student')
    }
  },
)

export const initialStudentsState = {
  items: INITIAL_STUDENTS,
  loading: false,
  saving: false,
  error: null,
  lastSyncedAt: null,
}

const studentsSlice = createSlice({
  name: 'students',
  initialState: initialStudentsState,
  reducers: {
    addStudent(state, action) {
      const payload = action.payload
      const normalizedId = String(payload.id).trim().toUpperCase()
      const exists = state.items.some((student) => student.id === normalizedId)
      if (exists) {
        state.error = `Student ID ${normalizedId} already exists.`
        return
      }
      state.items.push({
        id: normalizedId,
        name: String(payload.name).trim(),
        department: payload.department,
        semester: Number(payload.semester),
        section: payload.section,
        email: String(payload.email).trim().toLowerCase(),
      })
      state.error = null
    },
    updateStudent(state, action) {
      const { originalId, updates } = action.payload
      const targetId = originalId || updates.id
      const index = state.items.findIndex((student) => student.id === targetId)
      if (index === -1) {
        state.error = `Student ${targetId} was not found.`
        return
      }
      const nextId = updates.id ? String(updates.id).trim().toUpperCase() : targetId
      if (nextId !== targetId && state.items.some((student) => student.id === nextId)) {
        state.error = `Cannot rename to ${nextId}: another student already uses this ID.`
        return
      }
      state.items[index] = {
        ...state.items[index],
        ...updates,
        id: nextId,
        name: updates.name ? String(updates.name).trim() : state.items[index].name,
        semester: updates.semester ? Number(updates.semester) : state.items[index].semester,
        email: updates.email ? String(updates.email).trim().toLowerCase() : state.items[index].email,
      }
      state.error = null
    },
    deleteStudent(state, action) {
      const studentId = action.payload
      state.items = state.items.filter((student) => student.id !== studentId)
      state.error = null
    },
    resetStudentsToSeed(state) {
      state.items = INITIAL_STUDENTS
      state.error = null
      state.lastSyncedAt = new Date().toISOString()
    },
    clearStudentsError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.lastSyncedAt = new Date().toISOString()
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Unable to sync students.'
      })
      .addCase(createStudentAsync.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(createStudentAsync.fulfilled, (state, action) => {
        state.saving = false
        const exists = state.items.some((item) => item.id === action.payload.id)
        if (!exists) {
          state.items.push(action.payload)
        }
        state.lastSyncedAt = new Date().toISOString()
      })
      .addCase(createStudentAsync.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload || 'Unable to save student.'
      })
  },
})

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  resetStudentsToSeed,
  clearStudentsError,
} = studentsSlice.actions

export default studentsSlice.reducer
