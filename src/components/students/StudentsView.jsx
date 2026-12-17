import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined'
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../../constants/attendance'
import {
  clearStudentsError,
  createStudentAsync,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from '../../store/slices/studentsSlice'
import {
  resetStudentFilters,
  setStudentFilter,
} from '../../store/slices/filtersSlice'
import {
  selectFilteredStudents,
  selectFilters,
  selectStudentAttendanceSummaries,
  selectStudentsMeta,
} from '../../store/selectors/attendanceSelectors'

const EMPTY_FORM = {
  id: '',
  name: '',
  department: 'CSE',
  semester: 4,
  section: 'A',
  email: '',
}

export default function StudentsView() {
  const dispatch = useDispatch()
  const filteredStudents = useSelector(selectFilteredStudents)
  const studentSummaries = useSelector(selectStudentAttendanceSummaries)
  const filters = useSelector(selectFilters)
  const studentsMeta = useSelector(selectStudentsMeta)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const summaryMap = useMemo(() => {
    const map = new Map()
    for (const item of studentSummaries) {
      map.set(item.student.id, item)
    }
    return map
  }, [studentSummaries])

  const openAddDialog = () => {
    setEditingId(null)
    setFormState(EMPTY_FORM)
    setFormError('')
    setDialogOpen(true)
  }

  const openEditDialog = (student) => {
    setEditingId(student.id)
    setFormState({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      section: student.section,
      email: student.email,
    })
    setFormError('')
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setFormError('')
  }

  const handleSubmitForm = async (event) => {
    event.preventDefault()
    const trimmedId = formState.id.trim().toUpperCase()
    const trimmedName = formState.name.trim()
    const trimmedEmail = formState.email.trim().toLowerCase()

    if (!trimmedId || !trimmedName || !trimmedEmail) {
      setFormError('Student ID, name, and email are required.')
      return
    }
    if (!trimmedEmail.includes('@')) {
      setFormError('Enter a valid institutional email address.')
      return
    }

    if (editingId) {
      dispatch(
        updateStudent({
          originalId: editingId,
          updates: {
            id: trimmedId,
            name: trimmedName,
            department: formState.department,
            semester: Number(formState.semester),
            section: formState.section,
            email: trimmedEmail,
          },
        }),
      )
      setDialogOpen(false)
      return
    }

    const action = await dispatch(
      createStudentAsync({
        student: {
          id: trimmedId,
          name: trimmedName,
          department: formState.department,
          semester: Number(formState.semester),
          section: formState.section,
          email: trimmedEmail,
        },
      }),
    )
    if (createStudentAsync.fulfilled.match(action)) {
      setDialogOpen(false)
    } else {
      setFormError(action.payload || 'Unable to register student.')
    }
  }

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      dispatch(deleteStudent(deleteTarget.id))
      setDeleteTarget(null)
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
              <Typography variant="h6">Student Registry</Typography>
              <Typography variant="body2" color="text.secondary">
                Add, edit, search, and filter student profiles across departments and semesters.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                startIcon={
                  studentsMeta.loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <SyncOutlinedIcon />
                  )
                }
                onClick={() => dispatch(fetchStudents())}
                disabled={studentsMeta.loading}
              >
                {studentsMeta.loading ? 'Syncing...' : 'Sync Registry'}
              </Button>
              <Button
                variant="contained"
                startIcon={<PersonAddAlt1OutlinedIcon />}
                onClick={openAddDialog}
              >
                Add Student
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by Student ID or Name..."
                value={filters.studentSearch}
                onChange={(event) =>
                  dispatch(
                    setStudentFilter({ field: 'studentSearch', value: event.target.value }),
                  )
                }
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.25 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Department</InputLabel>
                <Select
                  label="Department"
                  value={filters.studentDepartment}
                  onChange={(event) =>
                    dispatch(
                      setStudentFilter({
                        field: 'studentDepartment',
                        value: event.target.value,
                      }),
                    )
                  }
                >
                  <MenuItem value="ALL">All Departments</MenuItem>
                  {DEPARTMENTS.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2.25 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Semester</InputLabel>
                <Select
                  label="Semester"
                  value={filters.studentSemester}
                  onChange={(event) =>
                    dispatch(
                      setStudentFilter({
                        field: 'studentSemester',
                        value: event.target.value,
                      }),
                    )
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
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Section</InputLabel>
                <Select
                  label="Section"
                  value={filters.studentSection}
                  onChange={(event) =>
                    dispatch(
                      setStudentFilter({
                        field: 'studentSection',
                        value: event.target.value,
                      }),
                    )
                  }
                >
                  <MenuItem value="ALL">All Sections</MenuItem>
                  {SECTIONS.map((sec) => (
                    <MenuItem key={sec} value={sec}>
                      Section {sec}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 12, md: 1.5 }}>
              <Button
                fullWidth
                variant="text"
                size="small"
                startIcon={<FilterAltOffOutlinedIcon />}
                onClick={() => dispatch(resetStudentFilters())}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {studentsMeta.error ? (
        <Alert severity="error" onClose={() => dispatch(clearStudentsError())}>
          {studentsMeta.error}
        </Alert>
      ) : null}

      <Paper>
        <Box sx={{ px: 2.5, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle1">
            Students ({filteredStudents.length})
          </Typography>
          {studentsMeta.lastSyncedAt ? (
            <Typography variant="caption" color="text.secondary">
              Last synced: {new Date(studentsMeta.lastSyncedAt).toLocaleTimeString()}
            </Typography>
          ) : null}
        </Box>
        <Divider />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Attendance</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <Typography variant="body2" color="text.secondary">
                      No matching students found. Adjust your search or filter criteria.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => {
                  const summary = summaryMap.get(student.id)
                  const pct = summary?.percentage ?? 0
                  const hasRecords = (summary?.total ?? 0) > 0
                  const isLow = Boolean(summary?.isBelowThreshold)
                  return (
                    <TableRow key={student.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700} className="tabular-nums">
                          {student.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {student.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={student.department} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          Sem {student.semester} • Sec {student.section}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {student.email}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 165 }}>
                        {hasRecords ? (
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography
                                variant="body2"
                                fontWeight={700}
                                className="tabular-nums"
                                color={isLow ? 'error.main' : 'text.primary'}
                              >
                                {pct}%
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ({summary.attended}/{summary.total})
                              </Typography>
                              {isLow ? (
                                <Tooltip title={`Below ${filters.lowAttendanceThreshold}% threshold`}>
                                  <WarningAmberOutlinedIcon color="error" fontSize="small" />
                                </Tooltip>
                              ) : null}
                            </Stack>
                            <LinearProgress
                              variant="determinate"
                              value={pct}
                              color={isLow ? 'error' : 'success'}
                              sx={{ height: 5, borderRadius: 3 }}
                            />
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            No sessions yet
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit student">
                          <IconButton size="small" onClick={() => openEditDialog(student)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete student">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(student)}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmitForm}>
          <DialogTitle>
            {editingId ? `Edit Student (${editingId})` : 'Register New Student'}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.25} sx={{ pt: 0.5 }}>
              {formError ? <Alert severity="error">{formError}</Alert> : null}
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 5 }}>
                  <TextField
                    fullWidth
                    required
                    label="Student ID"
                    placeholder="e.g. CS2024008"
                    value={formState.id}
                    onChange={(event) =>
                      setFormState((prev) => ({ ...prev, id: event.target.value }))
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 7 }}>
                  <TextField
                    fullWidth
                    required
                    label="Full Name"
                    placeholder="e.g. Riya Deshpande"
                    value={formState.name}
                    onChange={(event) =>
                      setFormState((prev) => ({ ...prev, name: event.target.value }))
                    }
                  />
                </Grid>
              </Grid>

              <TextField
                fullWidth
                required
                type="email"
                label="Institutional Email"
                placeholder="name@campus.edu"
                value={formState.email}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, email: event.target.value }))
                }
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Department</InputLabel>
                    <Select
                      label="Department"
                      value={formState.department}
                      onChange={(event) =>
                        setFormState((prev) => ({
                          ...prev,
                          department: event.target.value,
                        }))
                      }
                    >
                      {DEPARTMENTS.map((dept) => (
                        <MenuItem key={dept} value={dept}>
                          {dept}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 6, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Semester</InputLabel>
                    <Select
                      label="Semester"
                      value={formState.semester}
                      onChange={(event) =>
                        setFormState((prev) => ({
                          ...prev,
                          semester: Number(event.target.value),
                        }))
                      }
                    >
                      {SEMESTERS.map((sem) => (
                        <MenuItem key={sem} value={sem}>
                          Sem {sem}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 6, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Section</InputLabel>
                    <Select
                      label="Section"
                      value={formState.section}
                      onChange={(event) =>
                        setFormState((prev) => ({
                          ...prev,
                          section: event.target.value,
                        }))
                      }
                    >
                      {SECTIONS.map((sec) => (
                        <MenuItem key={sec} value={sec}>
                          Section {sec}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseDialog} color="inherit">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={studentsMeta.saving}
            >
              {studentsMeta.saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Register Student'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Student Record?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Remove <strong>{deleteTarget?.name}</strong> ({deleteTarget?.id})? Their stored attendance history will also be cleaned up.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
