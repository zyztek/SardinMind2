import { MaritimeDashboard } from '../MaritimeDashboard'
import { ThemeProvider } from '../ui/theme-provider'

export default function MaritimeDashboardExample() {
  return (
    <ThemeProvider defaultTheme="dark">
      <MaritimeDashboard />
    </ThemeProvider>
  )
}