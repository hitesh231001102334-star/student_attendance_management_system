import { Chip } from '@mui/material'
import { ATTENDANCE_STATUSES } from '../../constants/attendance'

export default function StatusChip({ status, size = 'small' }) {
  const meta = ATTENDANCE_STATUSES[status]
  if (!meta) {
    return <Chip label="Unmarked" size={size} variant="outlined" />
  }
  return (
    <Chip
      label={meta.shortLabel}
      color={meta.color}
      size={size}
      variant="filled"
      sx={{ fontWeight: 600 }}
    />
  )
}
