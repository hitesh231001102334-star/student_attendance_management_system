import { describe, expect, it } from 'vitest'
import { formatCsvContent, sanitizeCsvFilename } from '../../utils/csvExport'

describe('formatCsvContent', () => {
  it('formats headers and rows into RFC-4180 CSV with proper escaping', () => {
    const headers = [
      { key: 'studentId', label: 'Student ID' },
      { key: 'name', label: 'Student Name' },
      { key: 'percentage', label: 'Attendance %' },
      { key: 'remarks', label: 'Remarks' },
    ]
    const rows = [
      {
        studentId: 'CS2024001',
        name: 'Sharma, Aarav',
        percentage: '92.5%',
        remarks: 'Approved "Official" duty',
      },
      {
        studentId: 'CS2024003',
        name: 'Rohan Malhotra',
        percentage: '20%',
        remarks: '',
      },
    ]

    const csv = formatCsvContent(headers, rows)
    const lines = csv.split('\r\n')

    expect(lines).toHaveLength(3)
    expect(lines[0]).toBe('Student ID,Student Name,Attendance %,Remarks')
    expect(lines[1]).toBe('CS2024001,"Sharma, Aarav",92.5%,"Approved ""Official"" duty"')
    expect(lines[2]).toBe('CS2024003,Rohan Malhotra,20%,')
  })

  it('sanitizes filenames and ensures .csv extension', () => {
    expect(sanitizeCsvFilename('daily:report/2026')).toBe('daily-report-2026.csv')
    expect(sanitizeCsvFilename('monthly-report.csv')).toBe('monthly-report.csv')
  })
})
