import { buildAttendanceRecordId, ATTENDANCE_STATUSES } from '../constants/attendance'
import { INITIAL_STUDENTS, INITIAL_SUBJECTS } from '../data/seedData'
import { loadPersistedState } from '../utils/storage'

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchStudentsApi({ simulateFailure = false } = {}) {
  await wait(280)
  if (simulateFailure) {
    throw new Error('Unable to reach student registry service. Please retry.')
  }
  const persisted = loadPersistedState()
  if (persisted?.students?.items?.length) {
    return persisted.students.items
  }
  return INITIAL_STUDENTS
}

export async function saveStudentApi(student, { simulateFailure = false } = {}) {
  await wait(220)
  if (simulateFailure) {
    throw new Error('Student sync failed due to a temporary server timeout.')
  }
  if (!student?.id?.trim() || !student?.name?.trim()) {
    throw new Error('Student ID and full name are required.')
  }
  if (!student?.email?.includes('@')) {
    throw new Error('Please provide a valid institutional email address.')
  }
  return {
    ...student,
    id: student.id.trim().toUpperCase(),
    name: student.name.trim(),
    email: student.email.trim().toLowerCase(),
    semester: Number(student.semester),
  }
}

export async function fetchSubjectsApi({ simulateFailure = false } = {}) {
  await wait(200)
  if (simulateFailure) {
    throw new Error('Unable to load subjects catalog.')
  }
  const persisted = loadPersistedState()
  if (persisted?.subjects?.items?.length) {
    return persisted.subjects.items
  }
  return INITIAL_SUBJECTS
}

export async function saveAttendanceBatchApi(
  { date, subjectId, entries, simulateFailure = false },
) {
  await wait(320)
  if (simulateFailure) {
    throw new Error('Attendance server rejected the batch request. Retry sync.')
  }
  if (!date || !subjectId) {
    throw new Error('Both date and subject are required to save attendance.')
  }
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('Mark at least one student before saving attendance.')
  }

  const seenStudentIds = new Set()
  const timestamp = new Date().toISOString()
  const normalizedRecords = []

  for (const entry of entries) {
    if (!entry.studentId || !ATTENDANCE_STATUSES[entry.status]) {
      throw new Error(`Invalid attendance entry for student ${entry.studentId || 'unknown'}.`)
    }
    if (seenStudentIds.has(entry.studentId)) {
      throw new Error(`Duplicate entry detected for student ${entry.studentId}.`)
    }
    seenStudentIds.add(entry.studentId)
    normalizedRecords.push({
      id: buildAttendanceRecordId(date, subjectId, entry.studentId),
      studentId: entry.studentId,
      subjectId,
      date,
      status: entry.status,
      remarks: entry.remarks ? String(entry.remarks).trim() : '',
      updatedAt: timestamp,
    })
  }

  return {
    date,
    subjectId,
    records: normalizedRecords,
    savedAt: timestamp,
  }
}
