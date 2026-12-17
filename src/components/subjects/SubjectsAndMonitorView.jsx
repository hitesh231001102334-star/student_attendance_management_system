import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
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
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined'
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined'
import TerminalOutlinedIcon from '@mui/icons-material/TerminalOutlined'
import { DEPARTMENTS, SEMESTERS } from '../../constants/attendance'
import {
  clearActivityLogs,
  getActivityLogs,
  subscribeActivityLogs,
} from '../../store/middleware/activityLoggerMiddleware'
import { resetAttendanceToSeed } from '../../store/slices/attendanceSlice'
import { resetReportFilters, resetStudentFilters } from '../../store/slices/filtersSlice'
import { resetStudentsToSeed } from '../../store/slices/studentsSlice'
import {
  addSubject,
  clearSubjectsError,
  deleteSubject,
  resetSubjectsToSeed,
} from '../../store/slices/subjectsSlice'
import { selectSubjects } from '../../store/selectors/attendanceSelectors'
import { clearPersistedState } from '../../utils/storage'

const EMPTY_SUBJECT = {
  code: '',
  name: '',
  department: 'CSE',
  semester: 4,
  instructor: '',
}

export default function SubjectsAndMonitorView() {
  const dispatch = useDispatch()
  const subjects = useSelector(selectSubjects)
  const subjectsError = useSelector((state) => state.subjects.error)
  const [logs, setLogs] = useState(() => getActivityLogs())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formState, setFormState] = useState(EMPTY_SUBJECT)

  useEffect(() => {
    return subscribeActivityLogs((nextLogs) => {
      setLogs([...nextLogs])
    })
  }, [])

  const handleAddSubject = (event) => {
    event.preventDefault()
    if (!formState.code.trim() || !formState.name.trim()) {
      return
    }
    dispatch(addSubject(formState))
    setFormState(EMPTY_SUBJECT)
    setDialogOpen(false)
  }

  const handleResetAllData = () => {
    clearPersistedState()
    dispatch(resetStudentsToSeed())
    dispatch(resetSubjectsToSeed())
    dispatch(resetAttendanceToSeed())
    dispatch(resetStudentFilters())
    dispatch(resetReportFilters())
  }

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Subjects Catalog</Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage courses linked to departments and semesters for attendance roll calls.
                </Typography>
              </Box>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddOutlinedIcon />}
                onClick={() => setDialogOpen(true)}
              >
                Add Subject
              </Button>
            </Stack>

            {subjectsError ? (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => dispatch(clearSubjectsError())}
              >
                {subjectsError}
              </Alert>
            ) : null}

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    <TableCell>Course Name</TableCell>
                    <TableCell>Dept / Sem</TableCell>
                    <TableCell>Instructor</TableCell>
                    <TableCell align="right">Remove</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjects.map((subject) => (
                    <TableRow key={subject.id} hover>
                      <TableCell>
                        <Chip size="small" label={subject.code} color="primary" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {subject.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {subject.department} • Sem {subject.semester}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {subject.instructor}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Delete subject">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => dispatch(deleteSubject(subject.id))}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <Stack spacing={2.5}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <TerminalOutlinedIcon color="primary" fontSize="small" />
                  <Typography variant="h6">Redux Middleware Monitor</Typography>
                </Stack>
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<CleaningServicesOutlinedIcon />}
                  onClick={clearActivityLogs}
                >
                  Clear
                </Button>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Live stream of dispatched actions captured by the Redux activity logger and persistence middleware.
              </Typography>

              <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto', bgcolor: '#F8FAFC' }}>
                {logs.length === 0 ? (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      Dispatch actions (mark attendance, filter, add student) to inspect middleware events.
                    </Typography>
                  </Box>
                ) : (
                  <List dense disablePadding>
                    {logs.map((entry, idx) => (
                      <Box key={entry.id}>
                        <ListItem sx={{ py: 1, px: 1.75 }}>
                          <ListItemText
                            primary={
                              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                <Chip
                                  size="small"
                                  label={entry.status.toUpperCase()}
                                  color={
                                    entry.status === 'error'
                                      ? 'error'
                                      : entry.status === 'pending'
                                        ? 'warning'
                                        : 'success'
                                  }
                                  sx={{ height: 20, fontSize: '0.65rem' }}
                                />
                                <Typography variant="caption" fontWeight={700} className="tabular-nums">
                                  {entry.type}
                                </Typography>
                              </Stack>
                            }
                            secondary={
                              <Typography variant="caption" color="text.secondary">
                                {entry.timestamp} ({entry.durationMs}ms) — {entry.summary}
                              </Typography>
                            }
                          />
                        </ListItem>
                        {idx < logs.length - 1 ? <Divider /> : null}
                      </Box>
                    ))}
                  </List>
                )}
              </Paper>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Box>
                  <Typography variant="subtitle1">Persisted Browser Storage</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Changes automatically persist to localStorage across page refreshes.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="warning"
                  size="small"
                  startIcon={<RestartAltOutlinedIcon />}
                  onClick={handleResetAllData}
                >
                  Reset Demo Data
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleAddSubject}>
          <DialogTitle>Add New Subject</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <TextField
                fullWidth
                required
                label="Subject Code"
                placeholder="e.g. CS502"
                value={formState.code}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, code: event.target.value }))
                }
              />
              <TextField
                fullWidth
                required
                label="Subject Name"
                placeholder="e.g. Database Management Systems"
                value={formState.name}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, name: event.target.value }))
                }
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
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
                <Grid size={{ xs: 6 }}>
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
              </Grid>
              <TextField
                fullWidth
                label="Instructor Name"
                placeholder="e.g. Prof. N. Subramanian"
                value={formState.instructor}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, instructor: event.target.value }))
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Add Subject
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Grid>
  )
}
