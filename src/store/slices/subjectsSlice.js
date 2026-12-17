import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { INITIAL_SUBJECTS } from '../../data/seedData'
import { fetchSubjectsApi } from '../../services/attendanceApi'

export const fetchSubjects = createAsyncThunk(
  'subjects/fetchSubjects',
  async (options = {}, { rejectWithValue }) => {
    try {
      return await fetchSubjectsApi(options)
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load subjects')
    }
  },
)

export const initialSubjectsState = {
  items: INITIAL_SUBJECTS,
  loading: false,
  error: null,
}

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: initialSubjectsState,
  reducers: {
    addSubject(state, action) {
      const payload = action.payload
      const code = String(payload.code).trim().toUpperCase()
      const duplicate = state.items.some((subject) => subject.code === code)
      if (duplicate) {
        state.error = `Subject code ${code} already exists.`
        return
      }
      state.items.push({
        id: code,
        code,
        name: String(payload.name).trim(),
        department: payload.department,
        semester: Number(payload.semester),
        instructor: String(payload.instructor || 'Faculty Assigned').trim(),
      })
      state.error = null
    },
    updateSubject(state, action) {
      const { id, updates } = action.payload
      const index = state.items.findIndex((subject) => subject.id === id)
      if (index === -1) {
        return
      }
      state.items[index] = {
        ...state.items[index],
        ...updates,
        semester: updates.semester ? Number(updates.semester) : state.items[index].semester,
      }
      state.error = null
    },
    deleteSubject(state, action) {
      const id = action.payload
      state.items = state.items.filter((subject) => subject.id !== id)
      state.error = null
    },
    resetSubjectsToSeed(state) {
      state.items = INITIAL_SUBJECTS
      state.error = null
    },
    clearSubjectsError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Unable to load subjects.'
      })
  },
})

export const {
  addSubject,
  updateSubject,
  deleteSubject,
  resetSubjectsToSeed,
  clearSubjectsError,
} = subjectsSlice.actions

export default subjectsSlice.reducer
