import { buildAttendanceRecordId } from '../constants/attendance'

export function formatLocalDate(dateObj = new Date()) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getMonthStartDate(dateObj = new Date()) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}-01`
}

export function getCurrentYearMonth(dateObj = new Date()) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function getOffsetDate(daysBack) {
  const target = new Date()
  target.setDate(target.getDate() - daysBack)
  return formatLocalDate(target)
}

export const INITIAL_SUBJECTS = [
  {
    id: 'CS401',
    code: 'CS401',
    name: 'Data Structures & Algorithms',
    department: 'CSE',
    semester: 4,
    instructor: 'Dr. Meera Kulkarni',
  },
  {
    id: 'CS402',
    code: 'CS402',
    name: 'Operating Systems',
    department: 'CSE',
    semester: 4,
    instructor: 'Prof. Arvind Nair',
  },
  {
    id: 'CS601',
    code: 'CS601',
    name: 'Distributed Computing',
    department: 'CSE',
    semester: 6,
    instructor: 'Dr. Siddharth Rao',
  },
  {
    id: 'EC401',
    code: 'EC401',
    name: 'Digital Signal Processing',
    department: 'ECE',
    semester: 4,
    instructor: 'Prof. Kavita Iyer',
  },
  {
    id: 'IT601',
    code: 'IT601',
    name: 'Cloud Architecture & DevOps',
    department: 'IT',
    semester: 6,
    instructor: 'Prof. Rohan Deshmukh',
  },
  {
    id: 'ME401',
    code: 'ME401',
    name: 'Applied Thermodynamics',
    department: 'ME',
    semester: 4,
    instructor: 'Dr. Vikram Joshi',
  },
]

export const INITIAL_STUDENTS = [
  {
    id: 'CS2024001',
    name: 'Aarav Sharma',
    department: 'CSE',
    semester: 4,
    section: 'A',
    email: 'aarav.sharma@campus.edu',
  },
  {
    id: 'CS2024002',
    name: 'Ananya Verma',
    department: 'CSE',
    semester: 4,
    section: 'A',
    email: 'ananya.verma@campus.edu',
  },
  {
    id: 'CS2024003',
    name: 'Rohan Malhotra',
    department: 'CSE',
    semester: 4,
    section: 'A',
    email: 'rohan.malhotra@campus.edu',
  },
  {
    id: 'CS2024004',
    name: 'Priya Menon',
    department: 'CSE',
    semester: 4,
    section: 'A',
    email: 'priya.menon@campus.edu',
  },
  {
    id: 'CS2024005',
    name: 'Kabir Chatterjee',
    department: 'CSE',
    semester: 4,
    section: 'A',
    email: 'kabir.chatterjee@campus.edu',
  },
  {
    id: 'CS2024006',
    name: 'Sneha Patel',
    department: 'CSE',
    semester: 4,
    section: 'B',
    email: 'sneha.patel@campus.edu',
  },
  {
    id: 'CS2024007',
    name: 'Devansh Gupta',
    department: 'CSE',
    semester: 4,
    section: 'B',
    email: 'devansh.gupta@campus.edu',
  },
  {
    id: 'CS2023011',
    name: 'Ishita Sen',
    department: 'CSE',
    semester: 6,
    section: 'A',
    email: 'ishita.sen@campus.edu',
  },
  {
    id: 'CS2023012',
    name: 'Nikhil Bansal',
    department: 'CSE',
    semester: 6,
    section: 'A',
    email: 'nikhil.bansal@campus.edu',
  },
  {
    id: 'EC2024001',
    name: 'Tanvi Joshi',
    department: 'ECE',
    semester: 4,
    section: 'A',
    email: 'tanvi.joshi@campus.edu',
  },
  {
    id: 'EC2024002',
    name: 'Yashvardhan Rao',
    department: 'ECE',
    semester: 4,
    section: 'A',
    email: 'yash.rao@campus.edu',
  },
  {
    id: 'IT2023001',
    name: 'Meghna Krishnan',
    department: 'IT',
    semester: 6,
    section: 'A',
    email: 'meghna.krishnan@campus.edu',
  },
  {
    id: 'ME2024001',
    name: 'Aditya Kulkarni',
    department: 'ME',
    semester: 4,
    section: 'A',
    email: 'aditya.kulkarni@campus.edu',
  },
]

function createSeedRecord(date, subjectId, studentId, status, remarks = '') {
  return {
    id: buildAttendanceRecordId(date, subjectId, studentId),
    studentId,
    subjectId,
    date,
    status,
    remarks,
    updatedAt: `${date}T10:30:00.000Z`,
  }
}

export function buildInitialAttendanceRecords() {
  const today = getOffsetDate(0)
  const day1 = getOffsetDate(1)
  const day2 = getOffsetDate(2)
  const day3 = getOffsetDate(3)
  const day5 = getOffsetDate(5)

  return [
    createSeedRecord(today, 'CS401', 'CS2024001', 'P'),
    createSeedRecord(today, 'CS401', 'CS2024002', 'P'),
    createSeedRecord(today, 'CS401', 'CS2024003', 'A'),
    createSeedRecord(today, 'CS401', 'CS2024004', 'L', 'Arrived 10 mins late'),
    createSeedRecord(today, 'CS401', 'CS2024005', 'PL', 'Off-campus summer internship'),

    createSeedRecord(day1, 'CS401', 'CS2024001', 'P'),
    createSeedRecord(day1, 'CS401', 'CS2024002', 'E', 'Inter-college hackathon'),
    createSeedRecord(day1, 'CS401', 'CS2024003', 'A'),
    createSeedRecord(day1, 'CS401', 'CS2024004', 'P'),
    createSeedRecord(day1, 'CS401', 'CS2024005', 'PL'),

    createSeedRecord(day2, 'CS401', 'CS2024001', 'P'),
    createSeedRecord(day2, 'CS401', 'CS2024002', 'P'),
    createSeedRecord(day2, 'CS401', 'CS2024003', 'A'),
    createSeedRecord(day2, 'CS401', 'CS2024004', 'A'),
    createSeedRecord(day2, 'CS401', 'CS2024005', 'P'),

    createSeedRecord(day3, 'CS402', 'CS2024001', 'P'),
    createSeedRecord(day3, 'CS402', 'CS2024002', 'L'),
    createSeedRecord(day3, 'CS402', 'CS2024003', 'A'),
    createSeedRecord(day3, 'CS402', 'CS2024004', 'P'),
    createSeedRecord(day3, 'CS402', 'CS2024005', 'A'),

    createSeedRecord(day5, 'CS402', 'CS2024001', 'P'),
    createSeedRecord(day5, 'CS402', 'CS2024002', 'P'),
    createSeedRecord(day5, 'CS402', 'CS2024003', 'P'),
    createSeedRecord(day5, 'CS402', 'CS2024004', 'E', 'IEEE student chapter duty'),
    createSeedRecord(day5, 'CS402', 'CS2024005', 'A'),

    createSeedRecord(day1, 'CS401', 'CS2024006', 'P'),
    createSeedRecord(day1, 'CS401', 'CS2024007', 'A'),
    createSeedRecord(day2, 'CS401', 'CS2024006', 'P'),
    createSeedRecord(day2, 'CS401', 'CS2024007', 'A'),
    createSeedRecord(day3, 'CS402', 'CS2024006', 'L'),
    createSeedRecord(day3, 'CS402', 'CS2024007', 'A'),

    createSeedRecord(day1, 'CS601', 'CS2023011', 'PL', 'Placement drive'),
    createSeedRecord(day1, 'CS601', 'CS2023012', 'P'),
    createSeedRecord(day2, 'CS601', 'CS2023011', 'P'),
    createSeedRecord(day2, 'CS601', 'CS2023012', 'P'),

    createSeedRecord(day1, 'EC401', 'EC2024001', 'P'),
    createSeedRecord(day1, 'EC401', 'EC2024002', 'A'),
    createSeedRecord(day2, 'EC401', 'EC2024001', 'P'),
    createSeedRecord(day2, 'EC401', 'EC2024002', 'A'),
    createSeedRecord(day3, 'EC401', 'EC2024001', 'E'),
    createSeedRecord(day3, 'EC401', 'EC2024002', 'P'),

    createSeedRecord(day2, 'IT601', 'IT2023001', 'P'),
    createSeedRecord(day3, 'IT601', 'IT2023001', 'PL'),

    createSeedRecord(day2, 'ME401', 'ME2024001', 'P'),
    createSeedRecord(day3, 'ME401', 'ME2024001', 'L'),
  ]
}
