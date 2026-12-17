export const ATTENDANCE_STATUSES = {
  P: {
    code: 'P',
    label: 'Present',
    shortLabel: 'Present (P)',
    color: 'success',
    countsAsAttended: true,
  },
  A: {
    code: 'A',
    label: 'Absent',
    shortLabel: 'Absent (A)',
    color: 'error',
    countsAsAttended: false,
  },
  L: {
    code: 'L',
    label: 'Late',
    shortLabel: 'Late (L)',
    color: 'warning',
    countsAsAttended: true,
  },
  PL: {
    code: 'PL',
    label: 'Internship Placed',
    shortLabel: 'Internship (PL)',
    color: 'info',
    countsAsAttended: true,
  },
  E: {
    code: 'E',
    label: 'Official Engagement',
    shortLabel: 'Official (E)',
    color: 'secondary',
    countsAsAttended: true,
  },
}

export const ATTENDANCE_STATUS_LIST = Object.values(ATTENDANCE_STATUSES)

export const DEPARTMENTS = ['CSE', 'ECE', 'IT', 'ME']

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8]

export const SECTIONS = ['A', 'B', 'C']

export const DEFAULT_LOW_ATTENDANCE_THRESHOLD = 45

export const STORAGE_KEY = 'campusroll_attendance_state_v1'

export function buildAttendanceRecordId(date, subjectId, studentId) {
  return `${date}::${subjectId}::${studentId}`
}

export function isAttendedStatus(statusCode) {
  return Boolean(ATTENDANCE_STATUSES[statusCode]?.countsAsAttended)
}
