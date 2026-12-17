import { createSelector } from '@reduxjs/toolkit'
import { isAttendedStatus } from '../../constants/attendance'

export const selectStudents = (state) => state.students.items
export const selectStudentsMeta = (state) => state.students
export const selectAttendanceRecords = (state) => state.attendance.records
export const selectAttendanceMeta = (state) => state.attendance
export const selectSubjects = (state) => state.subjects.items
export const selectFilters = (state) => state.filters

function countStatusBreakdown(records) {
  let present = 0
  let absent = 0
  let late = 0
  let internship = 0
  let official = 0
  let attended = 0

  for (const record of records) {
    if (record.status === 'P') present += 1
    else if (record.status === 'A') absent += 1
    else if (record.status === 'L') late += 1
    else if (record.status === 'PL') internship += 1
    else if (record.status === 'E') official += 1

    if (isAttendedStatus(record.status)) {
      attended += 1
    }
  }

  const total = records.length
  const percentage = total > 0 ? Number(((attended / total) * 100).toFixed(1)) : 0

  return {
    total,
    present,
    absent,
    late,
    internship,
    official,
    attended,
    percentage,
  }
}

export const selectFilteredStudents = createSelector(
  [selectStudents, selectFilters],
  (students, filters) => {
    const query = filters.studentSearch.trim().toLowerCase()
    return students.filter((student) => {
      if (
        filters.studentDepartment !== 'ALL' &&
        student.department !== filters.studentDepartment
      ) {
        return false
      }
      if (
        filters.studentSemester !== 'ALL' &&
        Number(student.semester) !== Number(filters.studentSemester)
      ) {
        return false
      }
      if (filters.studentSection !== 'ALL' && student.section !== filters.studentSection) {
        return false
      }
      if (query) {
        const matchesId = student.id.toLowerCase().includes(query)
        const matchesName = student.name.toLowerCase().includes(query)
        if (!matchesId && !matchesName) {
          return false
        }
      }
      return true
    })
  },
)

export const selectSelectedRollCallSubject = createSelector(
  [selectSubjects, selectFilters],
  (subjects, filters) =>
    subjects.find((subject) => subject.id === filters.rollCallSubjectId) || null,
)

export const selectRollCallStudents = createSelector(
  [selectStudents, selectFilters, selectSelectedRollCallSubject],
  (students, filters, subject) => {
    return students.filter((student) => {
      const matchesSemester = Number(student.semester) === Number(filters.rollCallSemester)
      const matchesSection = student.section === filters.rollCallSection
      const matchesDepartment = subject ? student.department === subject.department : true
      return matchesSemester && matchesSection && matchesDepartment
    })
  },
)

export const selectRollCallStatusMap = createSelector(
  [selectAttendanceRecords, selectFilters],
  (records, filters) => {
    const map = {}
    for (const record of records) {
      if (
        record.date === filters.rollCallDate &&
        record.subjectId === filters.rollCallSubjectId
      ) {
        map[record.studentId] = record
      }
    }
    return map
  },
)

export const selectRollCallSummary = createSelector(
  [selectRollCallStudents, selectRollCallStatusMap],
  (registeredStudents, statusMap) => {
    let presentCount = 0
    let absentCount = 0
    let lateCount = 0
    let internshipCount = 0
    let officialCount = 0
    let markedCount = 0
    let attendedCount = 0

    for (const student of registeredStudents) {
      const record = statusMap[student.id]
      if (!record) {
        continue
      }
      markedCount += 1
      if (record.status === 'P') presentCount += 1
      else if (record.status === 'A') absentCount += 1
      else if (record.status === 'L') lateCount += 1
      else if (record.status === 'PL') internshipCount += 1
      else if (record.status === 'E') officialCount += 1

      if (isAttendedStatus(record.status)) {
        attendedCount += 1
      }
    }

    const totalStudents = registeredStudents.length
    const unmarkedCount = Math.max(0, totalStudents - markedCount)
    const attendanceRate =
      markedCount > 0 ? Number(((attendedCount / markedCount) * 100).toFixed(1)) : 0

    return {
      totalStudents,
      markedCount,
      unmarkedCount,
      presentCount,
      absentCount,
      lateCount,
      internshipCount,
      officialCount,
      attendedCount,
      attendanceRate,
    }
  },
)

export const selectOverallAttendanceStats = createSelector(
  [selectStudents, selectAttendanceRecords],
  (students, records) => {
    const breakdown = countStatusBreakdown(records)
    return {
      totalStudents: students.length,
      ...breakdown,
    }
  },
)

export const selectStudentAttendanceSummaries = createSelector(
  [selectStudents, selectAttendanceRecords, selectFilters],
  (students, records, filters) => {
    const threshold = Number(filters.lowAttendanceThreshold)
    const recordsByStudent = new Map()

    for (const record of records) {
      if (!recordsByStudent.has(record.studentId)) {
        recordsByStudent.set(record.studentId, [])
      }
      recordsByStudent.get(record.studentId).push(record)
    }

    return students.map((student) => {
      const studentRecords = recordsByStudent.get(student.id) || []
      const breakdown = countStatusBreakdown(studentRecords)
      return {
        student,
        ...breakdown,
        isBelowThreshold: breakdown.total > 0 && breakdown.percentage < threshold,
      }
    })
  },
)

export const selectBelowThresholdStudents = createSelector(
  [selectStudentAttendanceSummaries],
  (summaries) =>
    summaries
      .filter((summary) => summary.isBelowThreshold)
      .sort((a, b) => a.percentage - b.percentage),
)

export const selectSubjectAttendanceSummaries = createSelector(
  [selectSubjects, selectAttendanceRecords],
  (subjects, records) => {
    const recordsBySubject = new Map()
    for (const record of records) {
      if (!recordsBySubject.has(record.subjectId)) {
        recordsBySubject.set(record.subjectId, [])
      }
      recordsBySubject.get(record.subjectId).push(record)
    }

    return subjects.map((subject) => {
      const subjectRecords = recordsBySubject.get(subject.id) || []
      const breakdown = countStatusBreakdown(subjectRecords)
      const uniqueDates = new Set(subjectRecords.map((item) => item.date)).size
      return {
        subject,
        uniqueDates,
        ...breakdown,
      }
    })
  },
)

export const selectDateAttendanceSummaries = createSelector(
  [selectAttendanceRecords],
  (records) => {
    const recordsByDate = new Map()
    for (const record of records) {
      if (!recordsByDate.has(record.date)) {
        recordsByDate.set(record.date, [])
      }
      recordsByDate.get(record.date).push(record)
    }

    return Array.from(recordsByDate.entries())
      .map(([date, dateRecords]) => ({
        date,
        subjectsCovered: new Set(dateRecords.map((item) => item.subjectId)).size,
        ...countStatusBreakdown(dateRecords),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
)

export const selectFilteredReportRecords = createSelector(
  [selectAttendanceRecords, selectStudents, selectSubjects, selectFilters],
  (records, students, subjects, filters) => {
    const studentMap = new Map(students.map((s) => [s.id, s]))
    const subjectMap = new Map(subjects.map((sub) => [sub.id, sub]))

    return records
      .filter((record) => {
        if (filters.reportStudentId !== 'ALL' && record.studentId !== filters.reportStudentId) {
          return false
        }
        if (filters.reportSubjectId !== 'ALL' && record.subjectId !== filters.reportSubjectId) {
          return false
        }
        const student = studentMap.get(record.studentId)
        const subject = subjectMap.get(record.subjectId)
        if (filters.reportSemester !== 'ALL') {
          const targetSem = Number(filters.reportSemester)
          const matchesSem =
            (student && Number(student.semester) === targetSem) ||
            (subject && Number(subject.semester) === targetSem)
          if (!matchesSem) {
            return false
          }
        }
        if (filters.reportMode === 'monthly') {
          if (filters.reportMonth && !record.date.startsWith(filters.reportMonth)) {
            return false
          }
        } else {
          if (filters.reportStartDate && record.date < filters.reportStartDate) {
            return false
          }
          if (filters.reportEndDate && record.date > filters.reportEndDate) {
            return false
          }
        }
        return true
      })
      .map((record) => ({
        ...record,
        student: studentMap.get(record.studentId) || null,
        subject: subjectMap.get(record.subjectId) || null,
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
)

export const selectDailyReportRows = createSelector(
  [selectFilteredReportRecords],
  (filteredRecords) => {
    const groups = new Map()
    for (const record of filteredRecords) {
      const key = `${record.date}::${record.subjectId}`
      if (!groups.has(key)) {
        groups.set(key, {
          id: key,
          date: record.date,
          subjectId: record.subjectId,
          subjectName: record.subject?.name || record.subjectId,
          department: record.subject?.department || '-',
          semester: record.subject?.semester || '-',
          records: [],
        })
      }
      groups.get(key).records.push(record)
    }

    return Array.from(groups.values())
      .map((group) => ({
        ...group,
        ...countStatusBreakdown(group.records),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
)

export const selectMonthlyReportRows = createSelector(
  [selectFilteredReportRecords, selectFilters],
  (filteredRecords, filters) => {
    const threshold = Number(filters.lowAttendanceThreshold)
    const groups = new Map()

    for (const record of filteredRecords) {
      const month = record.date.slice(0, 7)
      const key = `${month}::${record.studentId}`
      if (!groups.has(key)) {
        groups.set(key, {
          id: key,
          month,
          studentId: record.studentId,
          studentName: record.student?.name || record.studentId,
          department: record.student?.department || '-',
          semester: record.student?.semester || '-',
          section: record.student?.section || '-',
          records: [],
        })
      }
      groups.get(key).records.push(record)
    }

    return Array.from(groups.values())
      .map((group) => {
        const breakdown = countStatusBreakdown(group.records)
        return {
          ...group,
          ...breakdown,
          isBelowThreshold: breakdown.total > 0 && breakdown.percentage < threshold,
        }
      })
      .sort((a, b) => a.percentage - b.percentage)
  },
)
