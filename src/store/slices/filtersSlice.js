import { createSlice } from '@reduxjs/toolkit'
import { DEFAULT_LOW_ATTENDANCE_THRESHOLD } from '../../constants/attendance'
import {
  formatLocalDate,
  getCurrentYearMonth,
  getMonthStartDate,
} from '../../data/seedData'

export const initialFiltersState = {
  studentSearch: '',
  studentDepartment: 'ALL',
  studentSemester: 'ALL',
  studentSection: 'ALL',
  rollCallDate: formatLocalDate(),
  rollCallSubjectId: 'CS401',
  rollCallSemester: 4,
  rollCallSection: 'A',
  lowAttendanceThreshold: DEFAULT_LOW_ATTENDANCE_THRESHOLD,
  reportMode: 'daily',
  reportStudentId: 'ALL',
  reportSubjectId: 'ALL',
  reportSemester: 'ALL',
  reportStartDate: getMonthStartDate(),
  reportEndDate: formatLocalDate(),
  reportMonth: getCurrentYearMonth(),
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState: initialFiltersState,
  reducers: {
    setStudentFilter(state, action) {
      const { field, value } = action.payload
      if (field in state) {
        state[field] = value
      }
    },
    resetStudentFilters(state) {
      state.studentSearch = ''
      state.studentDepartment = 'ALL'
      state.studentSemester = 'ALL'
      state.studentSection = 'ALL'
    },
    setRollCallFilter(state, action) {
      Object.assign(state, action.payload)
    },
    setLowAttendanceThreshold(state, action) {
      const numeric = Number(action.payload)
      if (!Number.isNaN(numeric)) {
        state.lowAttendanceThreshold = Math.min(100, Math.max(0, numeric))
      }
    },
    setReportFilter(state, action) {
      Object.assign(state, action.payload)
    },
    resetReportFilters(state) {
      state.reportMode = 'daily'
      state.reportStudentId = 'ALL'
      state.reportSubjectId = 'ALL'
      state.reportSemester = 'ALL'
      state.reportStartDate = getMonthStartDate()
      state.reportEndDate = formatLocalDate()
      state.reportMonth = getCurrentYearMonth()
    },
  },
})

export const {
  setStudentFilter,
  resetStudentFilters,
  setRollCallFilter,
  setLowAttendanceThreshold,
  setReportFilter,
  resetReportFilters,
} = filtersSlice.actions

export default filtersSlice.reducer
