import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import DoneAllOutlinedIcon from '@mui/icons-material/DoneAllOutlined'
import {
  ATTENDANCE_STATUS_LIST,
  SECTIONS,
  SEMESTERS,
  buildAttendanceRecordId,
} from '../../constants/attendance'
import {
  clearAttendanceError,
  markAttendance,
  markBulkAttendance,
  saveAttendanceBatch,
} from '../../store/slices/attendanceSlice'
import { setRollCallFilter } from '../../store/slices/filtersSlice'
import {
  selectAttendanceMeta,
  selectFilters,
  selectRollCallStatusMap,
  selectRollCallStudents,
  selectRollCallSummary,
  selectSelectedRollCallSubject,
  selectSubjects,
} from '../../store/selectors/attendanceSelectors'
import SummaryStatCard from '../common/SummaryStatCard'
import StatusChip from '../common/StatusChip'

export default function RollCallView() {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)
  const subjects = useSelector(selectSubjects)
  const selectedSubject = useSelector(selectSelectedRollCallSubject)
  const students = useSelector(selectRollCallStudents)
  const statusMap = useSelector(selectRollCallStatusMap)
  const summary = useSelector(selectRollCallSummary)
  const attendanceMeta = useSelector(selectAttendanceMeta)

  const [draftRemarks, setDraftRemarks] = useState({})
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  const getRemarkValue = (studentId) => {
    const key = buildAttendanceRecordId(
      filters.rollCallDate,
      filters.rollCallSubjectId,
      studentId,
    )
    if (key in draftRemarks) {
      return draftRemarks[key]
    }
    return statusMap[studentId]?.remarks || ''
  }

  const handleSubjectChange = (subjectId) => {
    const subject = subjects.find((item) => item.id === subjectId)
    if (subject) {
      dispatch(
        setRollCallFilter({
          rollCallSubjectId: subjectId,
          rollCallSemester: subject.semester,
        }),
      )
    } else {
      dispatch(setRollCallFilter({ rollCallSubjectId: subjectId }))
    }
  }

  const handleStatusSelect = (studentId, nextStatus) => {
    if (!nextStatus) {
      return
    }
    dispatch(
      markAttendance({
        studentId,
        subjectId: filters.rollCallSubjectId,
        date: filters.rollCallDate,
        status: nextStatus,
        remarks: getRemarkValue(studentId),
      }),
    )
  }

  const handleRemarkBlur = (studentId) => {
    const currentStatus = statusMap[studentId]?.status
    if (!currentStatus) {
      return
    }
    dispatch(
      markAttendance({
        studentId,
        subjectId: filters.rollCallSubjectId,
        date: filters.rollCallDate,
        status: currentStatus,
        remarks: getRemarkValue(studentId),
      }),
    )
  }

  const handleMarkAllPresent = () => {
    dispatch(
      markBulkAttendance({
        subjectId: filters.rollCallSubjectId,
        date: filters.rollCallDate,
        entries: students.map((student) => ({
          studentId: student.id,
          status: 'P',
          remarks: getRemarkValue(student.id),
        })),
      }),
    )
    setSnackbar({
      open: true,
      message: `Marked all ${students.length} registered students as Present (P).`,
      severity: 'info',
    })
  }

  const handleSaveBatch = async () => {
    const entries = students
      .map((student) => {
        const status = statusMap[student.id]?.status
        if (!status) {
          return null
        }
        return {
          studentId: student.id,
          status,
          remarks: getRemarkValue(student.id),
        }
      })
      .filter(Boolean)

    const resultAction = await dispatch(
      saveAttendanceBatch({
        date: filters.rollCallDate,
        subjectId: filters.rollCallSubjectId,
        entries,
        simulateFailure,
      }),
    )

    if (saveAttendanceBatch.fulfilled.match(resultAction)) {
      setSnackbar({
        open: true,
        message: `Saved ${resultAction.payload.records.length} attendance records for ${filters.rollCallSubjectId}.`,
        severity: 'success',
      })
    }
  }

  return (
    <Stack spacing={3}>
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
              <Typography variant="h6">Daily Class Roll Call</Typography>
              <Typography variant="body2" color="text.secondary">
                Select a session date, subject, semester, and section to record or update student attendance.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={simulateFailure}
                    onChange={(event) => setSimulateFailure(event.target.checked)}
                    color="warning"
                  />
                }
                label={
                  <Typography variant="caption" color="text.secondary">
                    Simulate API Error
                  </Typography>
                }
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<DoneAllOutlinedIcon />}
                onClick={handleMarkAllPresent}
                disabled={students.length === 0 || attendanceMeta.saving}
              >
                Mark All Present
              </Button>
              <Button
                variant="contained"
                startIcon={
                  attendanceMeta.saving ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <SaveOutlinedIcon />
                  )
                }
                onClick={handleSaveBatch}
                disabled={students.length === 0 || attendanceMeta.saving}
              >
                {attendanceMeta.saving ? 'Saving...' : 'Save Session'}
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Session Date"
                value={filters.rollCallDate}
                onChange={(event) =>
                  dispatch(setRollCallFilter({ rollCallDate: event.target.value }))
                }
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Subject</InputLabel>
                <Select
                  label="Subject"
                  value={filters.rollCallSubjectId}
                  onChange={(event) => handleSubjectChange(event.target.value)}
                >
                  {subjects.map((subject) => (
                    <MenuItem key={subject.id} value={subject.id}>
                      {subject.code} — {subject.name} ({subject.department})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 2.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Semester</InputLabel>
                <Select
                  label="Semester"
                  value={filters.rollCallSemester}
                  onChange={(event) =>
                    dispatch(
                      setRollCallFilter({ rollCallSemester: Number(event.target.value) }),
                    )
                  }
                >
                  {SEMESTERS.map((sem) => (
                    <MenuItem key={sem} value={sem}>
                      Semester {sem}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 2.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Section</InputLabel>
                <Select
                  label="Section"
                  value={filters.rollCallSection}
                  onChange={(event) =>
                    dispatch(setRollCallFilter({ rollCallSection: event.target.value }))
                  }
                >
                  {SECTIONS.map((section) => (
                    <MenuItem key={section} value={section}>
                      Section {section}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {selectedSubject ? (
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}
            >
              <Typography variant="caption" color="text.secondary">
                Active Class:
              </Typography>
              <Chip
                size="small"
                label={`${selectedSubject.department} • Sem ${filters.rollCallSemester} • Sec ${filters.rollCallSection}`}
                color="primary"
                variant="outlined"
              />
              <Chip
                size="small"
                label={`Instructor: ${selectedSubject.instructor}`}
                variant="outlined"
              />
              <Chip
                size="small"
                label={`Internship (PL): ${summary.internshipCount}`}
                color="info"
                variant="outlined"
              />
              <Chip
                size="small"
                label={`Official (E): ${summary.officialCount}`}
                color="secondary"
                variant="outlined"
              />
              {summary.unmarkedCount > 0 ? (
                <Chip
                  size="small"
                  label={`${summary.unmarkedCount} unmarked`}
                  color="warning"
                  variant="outlined"
                />
              ) : null}
            </Stack>
          ) : null}
        </CardContent>
      </Card>

      {attendanceMeta.error ? (
        <Alert
          severity="error"
          onClose={() => dispatch(clearAttendanceError())}
        >
          {attendanceMeta.error}
        </Alert>
      ) : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Total Students"
            value={summary.totalStudents}
            subtitle={`${summary.markedCount} marked today`}
            icon={<GroupsOutlinedIcon />}
            accentColor="#1B3B6F"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Present Students"
            value={summary.presentCount}
            subtitle={`${summary.attendanceRate}% effective rate`}
            icon={<CheckCircleOutlineIcon />}
            accentColor="#15803D"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Absent Students"
            value={summary.absentCount}
            subtitle="Unexcused absences"
            icon={<CancelOutlinedIcon />}
            accentColor="#B91C1C"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <SummaryStatCard
            label="Late Students"
            value={summary.lateCount}
            subtitle={`${summary.internshipCount} PL • ${summary.officialCount} Official`}
            icon={<AccessTimeOutlinedIcon />}
            accentColor="#B45309"
          />
        </Grid>
      </Grid>

      <Paper>
        <Box sx={{ px: 2.5, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="subtitle1">
            Registered Class Roster ({students.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Duplicate entries for the same student, subject, and date are automatically prevented.
          </Typography>
        </Box>
        <Divider />
        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Student ID</TableCell>
                <TableCell>Current Status</TableCell>
                <TableCell>Mark Attendance</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    <Typography variant="body2" color="text.secondary">
                      No students registered for {selectedSubject?.department || 'this department'} Semester{' '}
                      {filters.rollCallSemester} Section {filters.rollCallSection}. Try changing the semester, section, or subject, or register students in the Students tab.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student) => {
                  const currentStatus = statusMap[student.id]?.status || ''
                  const remarkKey = buildAttendanceRecordId(
                    filters.rollCallDate,
                    filters.rollCallSubjectId,
                    student.id,
                  )
                  return (
                    <TableRow key={student.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 34,
                              height: 34,
                              fontSize: '0.8rem',
                              bgcolor: 'primary.main',
                            }}
                          >
                            {student.name
                              .split(' ')
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join('')}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {student.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {student.email}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" className="tabular-nums" fontWeight={600}>
                          {student.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip status={currentStatus} />
                      </TableCell>
                      <TableCell>
                        <ToggleButtonGroup
                          size="small"
                          exclusive
                          value={currentStatus}
                          onChange={(_, nextValue) => handleStatusSelect(student.id, nextValue)}
                          aria-label={`Attendance status for ${student.name}`}
                        >
                          {ATTENDANCE_STATUS_LIST.map((item) => (
                            <ToggleButton
                              key={item.code}
                              value={item.code}
                              color={item.color}
                              sx={{ px: 1.25, py: 0.5, fontWeight: 700, fontSize: '0.75rem' }}
                            >
                              <Tooltip title={item.label} arrow>
                                <span>{item.code}</span>
                              </Tooltip>
                            </ToggleButton>
                          ))}
                        </ToggleButtonGroup>
                      </TableCell>
                      <TableCell sx={{ minWidth: 190 }}>
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Optional note..."
                          value={getRemarkValue(student.id)}
                          onChange={(event) =>
                            setDraftRemarks((prev) => ({
                              ...prev,
                              [remarkKey]: event.target.value,
                            }))
                          }
                          onBlur={() => handleRemarkBlur(student.id)}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  )
}
