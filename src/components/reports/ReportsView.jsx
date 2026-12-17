import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Slider,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import { ATTENDANCE_STATUS_LIST, SEMESTERS } from '../../constants/attendance'
import {
  deleteAttendanceRecord,
  updateAttendanceRecord,
} from '../../store/slices/attendanceSlice'
import {
  resetReportFilters,
  setLowAttendanceThreshold,
  setReportFilter,
} from '../../store/slices/filtersSlice'
import {
  selectBelowThresholdStudents,
  selectDailyReportRows,
  selectDateAttendanceSummaries,
  selectFilteredReportRecords,
  selectFilters,
  selectMonthlyReportRows,
  selectOverallAttendanceStats,
  selectStudentAttendanceSummaries,
  selectStudents,
  selectSubjectAttendanceSummaries,
  selectSubjects,
} from '../../store/selectors/attendanceSelectors'
import { downloadCsvFile } from '../../utils/csvExport'
import SummaryStatCard from '../common/SummaryStatCard'
import StatusChip from '../common/StatusChip'
import AttendanceCharts from './AttendanceCharts'

export default function ReportsView() {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)
  const students = useSelector(selectStudents)
  const subjects = useSelector(selectSubjects)
  const overall = useSelector(selectOverallAttendanceStats)
  const belowThreshold = useSelector(selectBelowThresholdStudents)
  const studentSummaries = useSelector(selectStudentAttendanceSummaries)
  const subjectSummaries = useSelector(selectSubjectAttendanceSummaries)
  const dateSummaries = useSelector(selectDateAttendanceSummaries)
  const filteredRecords = useSelector(selectFilteredReportRecords)
  const dailyRows = useSelector(selectDailyReportRows)
  const monthlyRows = useSelector(selectMonthlyReportRows)

  const [summaryTab, setSummaryTab] = useState('student')
  const [exportNotice, setExportNotice] = useState('')

  const handleExportSummaryCsv = () => {
    if (summaryTab === 'student') {
      const headers = [
        { key: 'studentId', label: 'Student ID' },
        { key: 'name', label: 'Student Name' },
        { key: 'department', label: 'Department' },
        { key: 'semester', label: 'Semester' },
        { key: 'section', label: 'Section' },
        { key: 'present', label: 'Present (P)' },
        { key: 'absent', label: 'Absent (A)' },
        { key: 'late', label: 'Late (L)' },
        { key: 'internship', label: 'Internship (PL)' },
        { key: 'official', label: 'Official (E)' },
        { key: 'total', label: 'Total Sessions' },
        { key: 'percentage', label: 'Attendance %' },
      ]
      const rows = studentSummaries.map((row) => ({
        studentId: row.student.id,
        name: row.student.name,
        department: row.student.department,
        semester: row.student.semester,
        section: row.student.section,
        present: row.present,
        absent: row.absent,
        late: row.late,
        internship: row.internship,
        official: row.official,
        total: row.total,
        percentage: `${row.percentage}%`,
      }))
      downloadCsvFile('student-attendance-summary.csv', headers, rows)
      setExportNotice(`Exported ${rows.length} student summaries to CSV.`)
      return
    }

    if (summaryTab === 'subject') {
      const headers = [
        { key: 'code', label: 'Subject Code' },
        { key: 'name', label: 'Subject Name' },
        { key: 'department', label: 'Department' },
        { key: 'semester', label: 'Semester' },
        { key: 'sessions', label: 'Sessions Held' },
        { key: 'present', label: 'Present (P)' },
        { key: 'absent', label: 'Absent (A)' },
        { key: 'late', label: 'Late (L)' },
        { key: 'internship', label: 'Internship (PL)' },
        { key: 'official', label: 'Official (E)' },
        { key: 'percentage', label: 'Attendance %' },
      ]
      const rows = subjectSummaries.map((row) => ({
        code: row.subject.code,
        name: row.subject.name,
        department: row.subject.department,
        semester: row.subject.semester,
        sessions: row.uniqueDates,
        present: row.present,
        absent: row.absent,
        late: row.late,
        internship: row.internship,
        official: row.official,
        percentage: `${row.percentage}%`,
      }))
      downloadCsvFile('subject-attendance-summary.csv', headers, rows)
      setExportNotice(`Exported ${rows.length} subject summaries to CSV.`)
      return
    }

    const headers = [
      { key: 'date', label: 'Date' },
      { key: 'subjectsCovered', label: 'Subjects Covered' },
      { key: 'total', label: 'Total Entries' },
      { key: 'present', label: 'Present (P)' },
      { key: 'absent', label: 'Absent (A)' },
      { key: 'late', label: 'Late (L)' },
      { key: 'internship', label: 'Internship (PL)' },
      { key: 'official', label: 'Official (E)' },
      { key: 'percentage', label: 'Daily Rate %' },
    ]
    const rows = dateSummaries.map((row) => ({
      date: row.date,
      subjectsCovered: row.subjectsCovered,
      total: row.total,
      present: row.present,
      absent: row.absent,
      late: row.late,
      internship: row.internship,
      official: row.official,
      percentage: `${row.percentage}%`,
    }))
    downloadCsvFile('date-attendance-summary.csv', headers, rows)
    setExportNotice(`Exported ${rows.length} date summaries to CSV.`)
  }

  const handleExportReportCsv = () => {
    if (filters.reportMode === 'daily') {
      const headers = [
        { key: 'date', label: 'Date' },
        { key: 'subjectId', label: 'Subject Code' },
        { key: 'subjectName', label: 'Subject Name' },
        { key: 'department', label: 'Department' },
        { key: 'semester', label: 'Semester' },
        { key: 'total', label: 'Marked' },
        { key: 'present', label: 'Present (P)' },
        { key: 'absent', label: 'Absent (A)' },
        { key: 'late', label: 'Late (L)' },
        { key: 'internship', label: 'Internship (PL)' },
        { key: 'official', label: 'Official (E)' },
        { key: 'percentage', label: 'Rate %' },
      ]
      const rows = dailyRows.map((row) => ({
        ...row,
        percentage: `${row.percentage}%`,
      }))
      downloadCsvFile(
        `daily-attendance-report-${filters.reportStartDate || 'all'}-to-${filters.reportEndDate || 'all'}.csv`,
        headers,
        rows,
      )
      setExportNotice(`Exported ${rows.length} daily report rows to CSV.`)
      return
    }

    const headers = [
      { key: 'month', label: 'Month' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'studentName', label: 'Student Name' },
      { key: 'department', label: 'Department' },
      { key: 'semester', label: 'Semester' },
      { key: 'section', label: 'Section' },
      { key: 'total', label: 'Classes' },
      { key: 'present', label: 'Present (P)' },
      { key: 'absent', label: 'Absent (A)' },
      { key: 'late', label: 'Late (L)' },
      { key: 'internship', label: 'Internship (PL)' },
      { key: 'official', label: 'Official (E)' },
      { key: 'percentage', label: 'Monthly %' },
    ]
    const rows = monthlyRows.map((row) => ({
      ...row,
      percentage: `${row.percentage}%`,
    }))
    downloadCsvFile(
      `monthly-attendance-report-${filters.reportMonth || 'all'}.csv`,
      headers,
      rows,
    )
    setExportNotice(`Exported ${rows.length} monthly report rows to CSV.`)
  }

  const handleExportEntriesCsv = () => {
    const headers = [
      { key: 'date', label: 'Date' },
      { key: 'studentId', label: 'Student ID' },
      { key: 'studentName', label: 'Student Name' },
      { key: 'subjectId', label: 'Subject Code' },
      { key: 'subjectName', label: 'Subject Name' },
      { key: 'status', label: 'Status' },
      { key: 'remarks', label: 'Remarks' },
    ]
    const rows = filteredRecords.map((record) => ({
      date: record.date,
      studentId: record.studentId,
      studentName: record.student?.name || record.studentId,
      subjectId: record.subjectId,
      subjectName: record.subject?.name || '',
      status: record.status,
      remarks: record.remarks || '',
    }))
    downloadCsvFile('attendance-entries-report.csv', headers, rows)
    setExportNotice(`Exported ${rows.length} detailed attendance entries to CSV.`)
  }

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Total Students"
            value={overall.totalStudents}
            subtitle={`${overall.total} total records`}
            icon={<GroupsOutlinedIcon />}
            accentColor="#1B3B6F"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Present Entries"
            value={overall.present}
            subtitle={`${overall.percentage}% overall rate`}
            icon={<CheckCircleOutlineIcon />}
            accentColor="#15803D"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Absent Entries"
            value={overall.absent}
            subtitle="Requires follow-up"
            icon={<CancelOutlinedIcon />}
            accentColor="#B91C1C"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Late Entries"
            value={overall.late}
            subtitle={`${overall.internship} PL • ${overall.official} Official`}
            icon={<AccessTimeOutlinedIcon />}
            accentColor="#B45309"
          />
        </Grid>
      </Grid>

      <AttendanceCharts
        studentSummaries={studentSummaries}
        subjectSummaries={subjectSummaries}
        overallStats={overall}
        threshold={filters.lowAttendanceThreshold}
      />

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <WarningAmberOutlinedIcon color={belowThreshold.length ? 'error' : 'success'} />
              <Box>
                <Typography variant="h6">
                  Low Attendance Watchlist (Below {filters.lowAttendanceThreshold}%)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Adjust the minimum attendance threshold to flag students who need academic advising.
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: { xs: '100%', md: 300 } }}>
              <Slider
                value={filters.lowAttendanceThreshold}
                min={10}
                max={95}
                step={5}
                valueLabelDisplay="auto"
                onChange={(_, val) => dispatch(setLowAttendanceThreshold(val))}
                sx={{ flex: 1 }}
              />
              <TextField
                size="small"
                type="number"
                label="Min %"
                value={filters.lowAttendanceThreshold}
                onChange={(event) => dispatch(setLowAttendanceThreshold(event.target.value))}
                slotProps={{ htmlInput: { min: 0, max: 100 } }}
                sx={{ width: 88 }}
              />
            </Stack>
          </Stack>

          {belowThreshold.length === 0 ? (
            <Alert severity="success" variant="outlined">
              All students with recorded sessions meet or exceed {filters.lowAttendanceThreshold}% attendance.
            </Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Department & Class</TableCell>
                    <TableCell>Attended / Total</TableCell>
                    <TableCell>Attendance %</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {belowThreshold.map((item) => (
                    <TableRow key={item.student.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {item.student.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" className="tabular-nums">
                          {item.student.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {item.student.department} • Sem {item.student.semester} Sec{' '}
                        {item.student.section}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {item.attended} / {item.total}
                      </TableCell>
                      <TableCell sx={{ minWidth: 160 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body2" fontWeight={700} color="error.main" className="tabular-nums">
                            {item.percentage}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={item.percentage}
                            color="error"
                            sx={{ flex: 1, height: 6, borderRadius: 3 }}
                          />
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color="error"
                          label={`${(filters.lowAttendanceThreshold - item.percentage).toFixed(1)}% short`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Paper>
        <Box sx={{ px: 2.5, pt: 2, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Typography variant="h6">Attendance Summaries</Typography>
            <Typography variant="caption" color="text.secondary">
              Memoized breakdowns grouped by student, subject, and session date.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
            <Tabs
              value={summaryTab}
              onChange={(_, val) => setSummaryTab(val)}
              textColor="primary"
              indicatorColor="primary"
            >
              <Tab value="student" label="By Student" />
              <Tab value="subject" label="By Subject" />
              <Tab value="date" label="By Date" />
            </Tabs>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DownloadOutlinedIcon />}
              onClick={handleExportSummaryCsv}
            >
              Export CSV
            </Button>
          </Stack>
        </Box>
        <Divider />

        {summaryTab === 'student' ? (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Student</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell align="right">P</TableCell>
                  <TableCell align="right">A</TableCell>
                  <TableCell align="right">L</TableCell>
                  <TableCell align="right">PL</TableCell>
                  <TableCell align="right">E</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="right">Rate %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {studentSummaries.map((row) => (
                  <TableRow key={row.student.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {row.student.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" className="tabular-nums">
                        {row.student.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {row.student.department} • S{row.student.semester}-{row.student.section}
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">{row.present}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.absent}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.late}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.internship}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.official}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.total}</TableCell>
                    <TableCell align="right">
                      <Chip
                        size="small"
                        label={`${row.percentage}%`}
                        color={row.isBelowThreshold ? 'error' : row.total > 0 ? 'success' : 'default'}
                        variant={row.total > 0 ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}

        {summaryTab === 'subject' ? (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Subject</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell align="right">Sessions</TableCell>
                  <TableCell align="right">P</TableCell>
                  <TableCell align="right">A</TableCell>
                  <TableCell align="right">L</TableCell>
                  <TableCell align="right">PL</TableCell>
                  <TableCell align="right">E</TableCell>
                  <TableCell align="right">Attendance %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {subjectSummaries.map((row) => (
                  <TableRow key={row.subject.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {row.subject.code} — {row.subject.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {row.subject.instructor}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {row.subject.department} • Sem {row.subject.semester}
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">{row.uniqueDates}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.present}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.absent}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.late}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.internship}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.official}</TableCell>
                    <TableCell align="right">
                      <Chip
                        size="small"
                        label={`${row.percentage}%`}
                        color={row.total > 0 ? 'primary' : 'default'}
                        variant={row.total > 0 ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}

        {summaryTab === 'date' ? (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Subjects</TableCell>
                  <TableCell align="right">Entries</TableCell>
                  <TableCell align="right">Present</TableCell>
                  <TableCell align="right">Absent</TableCell>
                  <TableCell align="right">Late</TableCell>
                  <TableCell align="right">PL / E</TableCell>
                  <TableCell align="right">Daily Rate %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dateSummaries.map((row) => (
                  <TableRow key={row.date} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} className="tabular-nums">
                        {row.date}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">{row.subjectsCovered}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.total}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.present}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.absent}</TableCell>
                    <TableCell align="right" className="tabular-nums">{row.late}</TableCell>
                    <TableCell align="right" className="tabular-nums">
                      {row.internship} / {row.official}
                    </TableCell>
                    <TableCell align="right">
                      <Chip size="small" label={`${row.percentage}%`} color="secondary" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}
      </Paper>

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={2}
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography variant="h6">Daily & Monthly Reports</Typography>
              <Typography variant="body2" color="text.secondary">
                Filter attendance reports by student, subject, semester, and date range.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <ToggleButtonGroup
                size="small"
                exclusive
                value={filters.reportMode}
                onChange={(_, mode) => {
                  if (mode) {
                    dispatch(setReportFilter({ reportMode: mode }))
                  }
                }}
              >
                <ToggleButton value="daily">Daily Report</ToggleButton>
                <ToggleButton value="monthly">Monthly Report</ToggleButton>
              </ToggleButtonGroup>
              <Button
                size="small"
                variant="contained"
                startIcon={<DownloadOutlinedIcon />}
                onClick={handleExportReportCsv}
                disabled={filters.reportMode === 'daily' ? dailyRows.length === 0 : monthlyRows.length === 0}
              >
                Export Report CSV
              </Button>
              <Button
                size="small"
                startIcon={<FilterAltOffOutlinedIcon />}
                onClick={() => dispatch(resetReportFilters())}
              >
                Reset
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Student</InputLabel>
                <Select
                  label="Student"
                  value={filters.reportStudentId}
                  onChange={(event) =>
                    dispatch(setReportFilter({ reportStudentId: event.target.value }))
                  }
                >
                  <MenuItem value="ALL">All Students</MenuItem>
                  {students.map((student) => (
                    <MenuItem key={student.id} value={student.id}>
                      {student.id} — {student.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Subject</InputLabel>
                <Select
                  label="Subject"
                  value={filters.reportSubjectId}
                  onChange={(event) =>
                    dispatch(setReportFilter({ reportSubjectId: event.target.value }))
                  }
                >
                  <MenuItem value="ALL">All Subjects</MenuItem>
                  {subjects.map((subject) => (
                    <MenuItem key={subject.id} value={subject.id}>
                      {subject.code} — {subject.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Semester</InputLabel>
                <Select
                  label="Semester"
                  value={filters.reportSemester}
                  onChange={(event) =>
                    dispatch(setReportFilter({ reportSemester: event.target.value }))
                  }
                >
                  <MenuItem value="ALL">All Semesters</MenuItem>
                  {SEMESTERS.map((sem) => (
                    <MenuItem key={sem} value={sem}>
                      Semester {sem}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {filters.reportMode === 'daily' ? (
              <>
                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="From Date"
                    value={filters.reportStartDate}
                    onChange={(event) =>
                      dispatch(setReportFilter({ reportStartDate: event.target.value }))
                    }
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="To Date"
                    value={filters.reportEndDate}
                    onChange={(event) =>
                      dispatch(setReportFilter({ reportEndDate: event.target.value }))
                    }
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
              </>
            ) : (
              <Grid size={{ xs: 12, sm: 8, md: 4 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="month"
                  label="Report Month"
                  value={filters.reportMonth}
                  onChange={(event) =>
                    dispatch(setReportFilter({ reportMonth: event.target.value }))
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            )}
          </Grid>

          {filters.reportMode === 'daily' ? (
            <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Dept / Sem</TableCell>
                    <TableCell align="right">Marked</TableCell>
                    <TableCell align="right">P</TableCell>
                    <TableCell align="right">A</TableCell>
                    <TableCell align="right">L</TableCell>
                    <TableCell align="right">PL</TableCell>
                    <TableCell align="right">E</TableCell>
                    <TableCell align="right">Rate %</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dailyRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No daily report records match the selected filters.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    dailyRows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell className="tabular-nums">{row.date}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {row.subjectId} — {row.subjectName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {row.department} • Sem {row.semester}
                        </TableCell>
                        <TableCell align="right" className="tabular-nums">{row.total}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.present}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.absent}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.late}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.internship}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.official}</TableCell>
                        <TableCell align="right">
                          <Chip size="small" label={`${row.percentage}%`} color="primary" />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Month</TableCell>
                    <TableCell>Student</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell align="right">Classes</TableCell>
                    <TableCell align="right">P</TableCell>
                    <TableCell align="right">A</TableCell>
                    <TableCell align="right">L</TableCell>
                    <TableCell align="right">PL</TableCell>
                    <TableCell align="right">E</TableCell>
                    <TableCell align="right">Monthly %</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {monthlyRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No monthly report records match the selected filters.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    monthlyRows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell className="tabular-nums">{row.month}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {row.studentName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" className="tabular-nums">
                            {row.studentId}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {row.department} • S{row.semester}-{row.section}
                        </TableCell>
                        <TableCell align="right" className="tabular-nums">{row.total}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.present}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.absent}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.late}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.internship}</TableCell>
                        <TableCell align="right" className="tabular-nums">{row.official}</TableCell>
                        <TableCell align="right">
                          <Chip
                            size="small"
                            label={`${row.percentage}%`}
                            color={row.isBelowThreshold ? 'error' : 'success'}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1 }}
            flexWrap="wrap"
            gap={1}
          >
            <Typography variant="subtitle2">
              Filtered Attendance Entries ({filteredRecords.length}) — Inline Edit Enabled
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DownloadOutlinedIcon />}
              onClick={handleExportEntriesCsv}
              disabled={filteredRecords.length === 0}
            >
              Export Entries CSV
            </Button>
          </Stack>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 340 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Student</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Update Status</TableCell>
                  <TableCell>Remarks</TableCell>
                  <TableCell align="right">Remove</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No attendance entries match the current filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => (
                    <TableRow key={record.id} hover>
                      <TableCell className="tabular-nums">{record.date}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {record.student?.name || record.studentId}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" className="tabular-nums">
                          {record.studentId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {record.subjectId} — {record.subject?.name || ''}
                      </TableCell>
                      <TableCell>
                        <StatusChip status={record.status} />
                      </TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          value={record.status}
                          onChange={(event) =>
                            dispatch(
                              updateAttendanceRecord({
                                id: record.id,
                                status: event.target.value,
                              }),
                            )
                          }
                          sx={{ minWidth: 150, fontSize: '0.8rem' }}
                        >
                          {ATTENDANCE_STATUS_LIST.map((item) => (
                            <MenuItem key={item.code} value={item.code}>
                              {item.shortLabel}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {record.remarks || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Delete entry">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => dispatch(deleteAttendanceRecord(record.id))}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(exportNotice)}
        autoHideDuration={3000}
        onClose={() => setExportNotice('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setExportNotice('')}
        >
          {exportNotice}
        </Alert>
      </Snackbar>
    </Stack>
  )
}
