import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material'

export default function AttendanceCharts({
  studentSummaries,
  subjectSummaries,
  overallStats,
  threshold,
}) {
  const theme = useTheme()
  const [hoveredSegment, setHoveredSegment] = useState(null)

  const activeStudents = studentSummaries.filter((item) => item.total > 0)
  const chartHeight = 220
  const plotTop = 16
  const plotBottom = 180
  const plotHeight = plotBottom - plotTop
  const thresholdY = plotBottom - (Math.min(100, Math.max(0, threshold)) / 100) * plotHeight

  const segments = [
    {
      key: 'P',
      label: 'Present (P)',
      count: overallStats.present,
      color: theme.palette.success.main,
    },
    {
      key: 'A',
      label: 'Absent (A)',
      count: overallStats.absent,
      color: theme.palette.error.main,
    },
    {
      key: 'L',
      label: 'Late (L)',
      count: overallStats.late,
      color: theme.palette.warning.main,
    },
    {
      key: 'PL',
      label: 'Internship (PL)',
      count: overallStats.internship,
      color: theme.palette.info.main,
    },
    {
      key: 'E',
      label: 'Official (E)',
      count: overallStats.official,
      color: theme.palette.secondary.main,
    },
  ]

  const totalEntries = overallStats.total || 0
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const donutSegments = segments.reduce(
    (acc, seg) => {
      const ratio = totalEntries > 0 ? seg.count / totalEntries : 0
      const dashLength = ratio * circumference
      const nextItem = {
        ...seg,
        pct: totalEntries > 0 ? ((seg.count / totalEntries) * 100).toFixed(1) : '0.0',
        dashLength,
        dashOffset: -acc.offset,
      }
      return {
        offset: acc.offset + dashLength,
        items: [...acc.items, nextItem],
      }
    },
    { offset: 0, items: [] },
  ).items

  const activeHover =
    donutSegments.find((item) => item.key === hoveredSegment) || null

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6">Student Attendance Percentages</Typography>
                <Typography variant="caption" color="text.secondary">
                  Individual attendance % compared against the {threshold}% minimum threshold
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  size="small"
                  label={`>= 75%`}
                  sx={{ bgcolor: `${theme.palette.success.main}1A`, color: theme.palette.success.dark }}
                />
                <Chip
                  size="small"
                  label={`${threshold}%-74%`}
                  sx={{ bgcolor: `${theme.palette.primary.main}1A`, color: theme.palette.primary.main }}
                />
                <Chip
                  size="small"
                  label={`< ${threshold}%`}
                  sx={{ bgcolor: `${theme.palette.error.main}1A`, color: theme.palette.error.main }}
                />
              </Stack>
            </Stack>

            {activeStudents.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No attendance sessions recorded yet to chart.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ width: '100%', overflowX: 'auto' }}>
                <Box sx={{ minWidth: Math.max(460, activeStudents.length * 48) }}>
                  <svg
                    viewBox={`0 0 ${Math.max(480, activeStudents.length * 52)} ${chartHeight}`}
                    width="100%"
                    height={chartHeight}
                    role="img"
                    aria-label="Student attendance percentage bar chart"
                  >
                    {[0, 25, 50, 75, 100].map((tick) => {
                      const y = plotBottom - (tick / 100) * plotHeight
                      return (
                        <g key={tick}>
                          <line
                            x1={38}
                            x2={Math.max(468, activeStudents.length * 52 - 12)}
                            y1={y}
                            y2={y}
                            stroke={theme.palette.divider}
                            strokeWidth={1}
                          />
                          <text
                            x={32}
                            y={y + 4}
                            textAnchor="end"
                            fontSize={10}
                            fill={theme.palette.text.secondary}
                          >
                            {tick}%
                          </text>
                        </g>
                      )
                    })}

                    <line
                      x1={38}
                      x2={Math.max(468, activeStudents.length * 52 - 12)}
                      y1={thresholdY}
                      y2={thresholdY}
                      stroke={theme.palette.error.main}
                      strokeWidth={1.5}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={Math.max(466, activeStudents.length * 52 - 14)}
                      y={Math.max(12, thresholdY - 5)}
                      textAnchor="end"
                      fontSize={10}
                      fontWeight={700}
                      fill={theme.palette.error.main}
                    >
                      Min {threshold}%
                    </text>

                    {activeStudents.map((item, idx) => {
                      const totalWidth = Math.max(480, activeStudents.length * 52) - 56
                      const slotWidth = totalWidth / activeStudents.length
                      const barWidth = Math.min(28, Math.max(16, slotWidth * 0.56))
                      const x = 44 + idx * slotWidth + (slotWidth - barWidth) / 2
                      const barHeight = (item.percentage / 100) * plotHeight
                      const y = plotBottom - barHeight
                      const barColor = item.isBelowThreshold
                        ? theme.palette.error.main
                        : item.percentage >= 75
                          ? theme.palette.success.main
                          : theme.palette.primary.main

                      const shortName = item.student.name.split(' ')[0]

                      return (
                        <Tooltip
                          key={item.student.id}
                          arrow
                          title={`${item.student.name} (${item.student.id}): ${item.percentage}% (${item.attended}/${item.total} attended)`}
                        >
                          <g style={{ cursor: 'pointer' }}>
                            <rect
                              x={x}
                              y={y}
                              width={barWidth}
                              height={Math.max(2, barHeight)}
                              rx={4}
                              fill={barColor}
                            />
                            <text
                              x={x + barWidth / 2}
                              y={Math.max(12, y - 5)}
                              textAnchor="middle"
                              fontSize={10}
                              fontWeight={600}
                              fill={theme.palette.text.primary}
                            >
                              {Math.round(item.percentage)}%
                            </text>
                            <text
                              x={x + barWidth / 2}
                              y={plotBottom + 14}
                              textAnchor="middle"
                              fontSize={10}
                              fill={theme.palette.text.secondary}
                            >
                              {shortName}
                            </text>
                            <text
                              x={x + barWidth / 2}
                              y={plotBottom + 26}
                              textAnchor="middle"
                              fontSize={9}
                              fill={theme.palette.text.secondary}
                            >
                              {item.student.id.slice(-3)}
                            </text>
                          </g>
                        </Tooltip>
                      )
                    })}
                  </svg>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <Stack spacing={2.5} sx={{ height: '100%' }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>
                Attendance Status Breakdown
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Distribution across all {totalEntries} recorded entries
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems="center">
                <Box sx={{ position: 'relative', width: 148, height: 148, flexShrink: 0 }}>
                  <svg width={148} height={148} viewBox="0 0 148 148">
                    <circle
                      cx={74}
                      cy={74}
                      r={radius}
                      fill="none"
                      stroke={theme.palette.divider}
                      strokeWidth={18}
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.key}
                        cx={74}
                        cy={74}
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={hoveredSegment === seg.key ? 22 : 18}
                        strokeDasharray={`${seg.dashLength} ${circumference}`}
                        strokeDashoffset={seg.dashOffset}
                        transform="rotate(-90 74 74)"
                        style={{ transition: 'stroke-width 0.15s ease', cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredSegment(seg.key)}
                        onMouseLeave={() => setHoveredSegment(null)}
                      />
                    ))}
                  </svg>
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <Typography variant="h6" className="tabular-nums" fontWeight={700}>
                      {activeHover ? `${activeHover.pct}%` : `${overallStats.percentage}%`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {activeHover ? activeHover.key : 'Effective'}
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={1} sx={{ flex: 1, width: '100%' }}>
                  {donutSegments.map((seg) => (
                    <Stack
                      key={seg.key}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      onMouseEnter={() => setHoveredSegment(seg.key)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      sx={{
                        px: 1,
                        py: 0.4,
                        borderRadius: 1,
                        cursor: 'pointer',
                        bgcolor: hoveredSegment === seg.key ? 'action.hover' : 'transparent',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            bgcolor: seg.color,
                          }}
                        />
                        <Typography variant="body2">{seg.label}</Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight={600} className="tabular-nums">
                        {seg.count} ({seg.pct}%)
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ flex: 1 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>
                Subject Attendance Rates
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Percentage of attended sessions per course
              </Typography>

              <Stack spacing={1.5}>
                {subjectSummaries.map((item) => {
                  const barColor =
                    item.total === 0
                      ? theme.palette.grey[400]
                      : item.percentage < threshold
                        ? theme.palette.error.main
                        : item.percentage >= 75
                          ? theme.palette.success.main
                          : theme.palette.primary.main

                  return (
                    <Tooltip
                      key={item.subject.id}
                      arrow
                      title={`${item.subject.name}: ${item.attended}/${item.total} attended across ${item.uniqueDates} sessions`}
                    >
                      <Box>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {item.subject.code} — {item.subject.name}
                          </Typography>
                          <Typography variant="body2" fontWeight={700} className="tabular-nums">
                            {item.total > 0 ? `${item.percentage}%` : 'No data'}
                          </Typography>
                        </Stack>
                        <Box
                          sx={{
                            width: '100%',
                            height: 8,
                            borderRadius: 4,
                            bgcolor: '#E2E8F0',
                            overflow: 'hidden',
                          }}
                        >
                          <Box
                            sx={{
                              width: `${item.percentage}%`,
                              height: '100%',
                              borderRadius: 4,
                              bgcolor: barColor,
                              transition: 'width 0.25s ease',
                            }}
                          />
                        </Box>
                      </Box>
                    </Tooltip>
                  )
                })}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>
    </Grid>
  )
}
