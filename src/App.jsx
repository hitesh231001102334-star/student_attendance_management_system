import { CssBaseline, ThemeProvider } from '@mui/material'
import AppShell from './components/layout/AppShell'
import { theme } from './theme/theme'

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppShell />
    </ThemeProvider>
  )
}
