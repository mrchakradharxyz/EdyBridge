import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Layout from './components/layout/Layout'

// Pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ResumePage from './pages/ResumePage'
import CareerPage from './pages/CareerPage'
import SkillGapPage from './pages/SkillGapPage'
import JobsPage from './pages/JobsPage'
import InterviewPage from './pages/InterviewPage'
import CodingPage from './pages/CodingPage'
import CoursesPage from './pages/CoursesPage'
import RoadmapPage from './pages/RoadmapPage'
import MentorPage from './pages/MentorPage'
import PlacementPage from './pages/PlacementPage'
import ProfilePage from './pages/ProfilePage'
import PortfolioPage from './pages/PortfolioPage'
import HigherStudiesPage from './pages/HigherStudiesPage'
import SoftSkillsPage from './pages/SoftSkillsPage'
// import AdminPage from './pages/AdminPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore()
  return user?.role === 'admin' ? <>{children}</> : <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="resume" element={<ResumePage />} />
          <Route path="career" element={<CareerPage />} />
          <Route path="skill-gap" element={<SkillGapPage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="coding" element={<CodingPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="mentor" element={<MentorPage />} />
          <Route path="placement" element={<PlacementPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="higher-studies" element={<HigherStudiesPage />} />
          <Route path="soft-skills" element={<SoftSkillsPage />} />
          {/* <Route path="admin" element={<AdminRoute><AdminPage /></AdminRoute>} /> */}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}