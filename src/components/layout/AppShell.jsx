import { useState } from 'react'
import { useSelector } from 'react-redux'
import {
  AppBar,
  Badge,
  Box,
  Chip,
  Container,
  Stack,
  Tab,
  Tabs,
  Toolbar,
  Typography,
} from '@mui/material'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import {
  selectAttendanceMeta,
  selectBelowThresholdStudents,
  selectFilters,
  selectStudents,
} from '../../store/selectors/attendanceSelectors'
import RollCallView from '../attendance/RollCallView'
import StudentsView from '../students/StudentsView'
import ReportsView from '../reports/ReportsView'
import SubjectsAndMonitorView from '../subjects/SubjectsAndMonitorView'

export default function AppShell() {
  const [activeTab, setActiveTab] = useState(0)
  const students = useSelector(selectStudents)
  const belowThreshold = useSelector(selectBelowThresholdStudents)
  const filters = useSelector(selectFilters)
  const attendanceMeta = useSelector(selectAttendanceMeta)

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        sx={{
          border: 'none',
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: 64, gap: 2 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <SchoolOutlinedIcon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ lineHeight: 1.15, fontSize: '1.05rem' }}>
                  CampusRoll
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Student Attendance Management System
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: 'none', sm: 'flex' } }}>
              <Chip
                size="small"
                label={`${students.length} Students`}
                variant="outlined"
              />
              {belowThreshold.length > 0 ? (
                <Chip
                  size="small"
                  color="error"
                  variant="outlined"
                  label={`${belowThreshold.length} Below ${filters.lowAttendanceThreshold}%`}
                  onClick={() => setActiveTab(2)}
                />
              ) : null}
              <Chip
                size="small"
                color={attendanceMeta.syncStatus === 'failed' ? 'error' : 'success'}
                variant="outlined"
                label={
                  attendanceMeta.saving
                    ? 'Syncing...'
                    : attendanceMeta.lastSavedAt
                      ? 'Synced'
                      : 'Ready'
                }
              />
            </Stack>
          </Toolbar>

          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ minHeight: 44 }}
          >
            <Tab
              icon={<FactCheckOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label="Roll Call"
            />
            <Tab
              icon={<PeopleAltOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Students (${students.length})`}
            />
            <Tab
              icon={
                <Badge
                  color="error"
                  badgeContent={belowThreshold.length}
                  invisible={belowThreshold.length === 0}
                >
                  <AssessmentOutlinedIcon fontSize="small" />
                </Badge>
              }
              iconPosition="start"
              label="Reports & Summaries"
            />
            <Tab
              icon={<MenuBookOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label="Subjects & Monitor"
            />
          </Tabs>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        {activeTab === 0 ? <RollCallView /> : null}
        {activeTab === 1 ? <StudentsView /> : null}
        {activeTab === 2 ? <ReportsView /> : null}
        {activeTab === 3 ? <SubjectsAndMonitorView /> : null}
      </Container>
    </Box>
  )
}
