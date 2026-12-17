import { Box, Card, CardContent, Stack, Typography } from '@mui/material'

export default function SummaryStatCard({
  label,
  value,
  subtitle,
  icon,
  accentColor = '#1B3B6F',
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ letterSpacing: '0.03em', textTransform: 'uppercase' }}>
              {label}
            </Typography>
            <Typography
              variant="h5"
              className="tabular-nums"
              sx={{ mt: 0.5, fontWeight: 700, color: 'text.primary' }}
            >
              {value}
            </Typography>
            {subtitle ? (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.25, display: 'block' }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {icon ? (
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `${accentColor}14`,
                color: accentColor,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  )
}
