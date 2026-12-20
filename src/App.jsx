import { Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'
import { CvProvider } from '@/context/CvContext'
import { AnalysisProvider } from '@/context/AnalysisContext'
import AppLayout from '@/components/layout/AppLayout'
import LandingPage from '@/pages/LandingPage'
import DashboardPage from '@/pages/DashboardPage'
import UploadPage from '@/pages/UploadPage'
import AnalysisPage from '@/pages/AnalysisPage'
import AtsPage from '@/pages/AtsPage'
import JobMatchPage from '@/pages/JobMatchPage'
import SkillsPage from '@/pages/SkillsPage'
import DecisionPage from '@/pages/DecisionPage'
import HistoryPage from '@/pages/HistoryPage'
import SettingsPage from '@/pages/SettingsPage'

export default function App() {
  return (
    <ThemeProvider>
      <CvProvider>
        <AnalysisProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="upload" element={<UploadPage />} />
              <Route path="analysis" element={<AnalysisPage />} />
              <Route path="ats" element={<AtsPage />} />
              <Route path="job-match" element={<JobMatchPage />} />
              <Route path="skills" element={<SkillsPage />} />
              <Route path="decision" element={<DecisionPage />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnalysisProvider>
      </CvProvider>
    </ThemeProvider>
  )
}
