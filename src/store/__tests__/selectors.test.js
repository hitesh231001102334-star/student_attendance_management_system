import { describe, expect, it } from 'vitest'
import {
  selectBelowThresholdStudents,
  selectDailyReportRows,
  selectFilteredStudents,
  selectMonthlyReportRows,
  selectRollCallStudents,
  selectRollCallSummary,
  selectStudentAttendanceSummaries,
  selectSubjectAttendanceSummaries,
} from '../selectors/attendanceSelectors'
import { initialFiltersState } from '../slices/filtersSlice'

const sampleState = {
  students: {
    items: [
      {
        id: 'S1',
        name: 'Aarav Sharma',
        department: 'CSE',
        semester: 4,
        section: 'A',
        email: 'aarav@campus.edu',
      },
      {
        id: 'S2',
        name: 'Rohan Das',
        department: 'CSE',
        semester: 4,
        section: 'A',
        email: 'rohan@campus.edu',
      },
      {
        id: 'S3',
        name: 'Meera Nair',
        department: 'ECE',
        semester: 4,
        section: 'B',
        email: 'meera@campus.edu',
      },
    ],
  },
  subjects: {
    items: [
      {
        id: 'CS401',
        code: 'CS401',
        name: 'Data Structures',
        department: 'CSE',
        semester: 4,
        instructor: 'Dr. Kulkarni',
      },
    ],
  },
  attendance: {
    records: [
      { id: '2026-12-15::CS401::S1', studentId: 'S1', subjectId: 'CS401', date: '2026-12-15', status: 'P' },
      { id: '2026-12-16::CS401::S1', studentId: 'S1', subjectId: 'CS401', date: '2026-12-16', status: 'PL' },
      { id: '2026-12-17::CS401::S1', studentId: 'S1', subjectId: 'CS401', date: '2026-12-17', status: 'E' },
      { id: '2026-12-15::CS401::S2', studentId: 'S2', subjectId: 'CS401', date: '2026-12-15', status: 'A' },
      { id: '2026-12-16::CS401::S2', studentId: 'S2', subjectId: 'CS401', date: '2026-12-16', status: 'A' },
      { id: '2026-12-17::CS401::S2', studentId: 'S2', subjectId: 'CS401', date: '2026-12-17', status: 'L' },
    ],
  },
  filters: {
    ...initialFiltersState,
    rollCallDate: '2026-12-17',
    rollCallSubjectId: 'CS401',
    rollCallSemester: 4,
    rollCallSection: 'A',
    lowAttendanceThreshold: 45,
    reportMode: 'daily',
    reportStartDate: '2026-12-01',
    reportEndDate: '2026-12-31',
    reportMonth: '2026-12',
  },
}

describe('memoized attendance selectors', () => {
  it('filters students by search text, department, semester, and section', () => {
    const filtered = selectFilteredStudents({
      ...sampleState,
      filters: {
        ...sampleState.filters,
        studentSearch: 'rohan',
        studentDepartment: 'CSE',
      },
    })
    expect(filtered).toHaveLength(1)
    expect(filtered[0].id).toBe('S2')
  })

  it('calculates student percentages and flags students below threshold', () => {
    const summaries = selectStudentAttendanceSummaries(sampleState)
    const s1 = summaries.find((item) => item.student.id === 'S1')
    const s2 = summaries.find((item) => item.student.id === 'S2')

    expect(s1.percentage).toBe(100)
    expect(s1.isBelowThreshold).toBe(false)

    expect(s2.percentage).toBe(33.3)
    expect(s2.isBelowThreshold).toBe(true)

    const flagged = selectBelowThresholdStudents(sampleState)
    expect(flagged.map((item) => item.student.id)).toEqual(['S2'])
  })

  it('computes roll call class roster and session totals accurately', () => {
    const roster = selectRollCallStudents(sampleState)
    expect(roster.map((s) => s.id)).toEqual(['S1', 'S2'])

    const summary = selectRollCallSummary(sampleState)
    expect(summary.totalStudents).toBe(2)
    expect(summary.officialCount).toBe(1)
    expect(summary.lateCount).toBe(1)
    expect(summary.presentCount).toBe(0)
    expect(summary.absentCount).toBe(0)
    expect(summary.attendanceRate).toBe(100)
  })

  it('aggregates subject summaries and daily/monthly reports', () => {
    const subjectSummaries = selectSubjectAttendanceSummaries(sampleState)
    expect(subjectSummaries[0].total).toBe(6)
    expect(subjectSummaries[0].uniqueDates).toBe(3)
    expect(subjectSummaries[0].percentage).toBe(66.7)

    const dailyRows = selectDailyReportRows(sampleState)
    expect(dailyRows).toHaveLength(3)

    const monthlyRows = selectMonthlyReportRows({
      ...sampleState,
      filters: { ...sampleState.filters, reportMode: 'monthly' },
    })
    expect(monthlyRows).toHaveLength(2)
    expect(monthlyRows[0].studentId).toBe('S2')
  })

  it('memoizes selector outputs across unrelated state references', () => {
    const first = selectStudentAttendanceSummaries(sampleState)
    const second = selectStudentAttendanceSummaries(sampleState)
    expect(first).toBe(second)
  })
})
