import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Public
import Landing   from './pages/Landing'
import Login     from './pages/Login'
import Register  from './pages/Register'

// Shared
import Profile   from './pages/Profile'

// Candidate
import CandidateDashboard from './pages/candidate/CandidateDashboard'
import BrowseJobs         from './pages/candidate/BrowseJobs'
import SavedJobs          from './pages/candidate/SavedJobs'
import MyApplications     from './pages/candidate/MyApplications'
import UploadCV           from './pages/candidate/UploadCV'
import CVBuilder          from './pages/candidate/CVBuilder'
import CVAnalysis         from './pages/candidate/CVAnalysis'
import Courses            from './pages/candidate/Courses'
import CoverLetter        from './pages/candidate/CoverLetter'
import SkillGap           from './pages/candidate/SkillGap'
import InterviewPrep      from './pages/candidate/InterviewPrep'
import JobMatch           from './pages/candidate/JobMatch'
import LearningPath       from './pages/candidate/LearningPath'

// Recruiter
import RecruiterDashboard   from './pages/recruiter/RecruiterDashboard'
import MyJobs               from './pages/recruiter/MyJobs'
import PostJob              from './pages/recruiter/PostJob'
import JobApplicants        from './pages/recruiter/JobApplicants'
import CompanyProfile       from './pages/recruiter/CompanyProfile'
import RecruiterAnalytics   from './pages/recruiter/RecruiterAnalytics'

// Admin
import AdminOverview   from './pages/admin/AdminOverview'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminApprovals  from './pages/admin/AdminApprovals'
import AdminAnalytics  from './pages/admin/AdminAnalytics'
import AdminActivity   from './pages/admin/AdminActivity'

function ProtectedRoute({ children, role }) {
  const { user, token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return children
}

function AdminRoute({ children }) {
  const { user, token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function HomeRedirect() {
  const { user, token } = useAuth()
  if (!token) return <Landing />
  if (user?.role === 'admin')     return <Navigate to="/admin" replace />
  if (user?.role === 'recruiter') return <Navigate to="/recruiter-dashboard" replace />
  return <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<HomeRedirect />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Shared */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* ── Candidate ── */}
        <Route path="/dashboard"     element={<ProtectedRoute role="candidate"><CandidateDashboard /></ProtectedRoute>} />
        <Route path="/jobs"          element={<ProtectedRoute role="candidate"><BrowseJobs /></ProtectedRoute>} />
        <Route path="/saved-jobs"    element={<ProtectedRoute role="candidate"><SavedJobs /></ProtectedRoute>} />
        <Route path="/applications"  element={<ProtectedRoute role="candidate"><MyApplications /></ProtectedRoute>} />
        <Route path="/upload-cv"     element={<ProtectedRoute role="candidate"><UploadCV /></ProtectedRoute>} />
        <Route path="/cv-builder"    element={<ProtectedRoute role="candidate"><CVBuilder /></ProtectedRoute>} />
        <Route path="/cv-analysis"   element={<ProtectedRoute role="candidate"><CVAnalysis /></ProtectedRoute>} />
        <Route path="/courses"       element={<ProtectedRoute role="candidate"><Courses /></ProtectedRoute>} />
        <Route path="/cover-letter"  element={<ProtectedRoute role="candidate"><CoverLetter /></ProtectedRoute>} />
        <Route path="/skill-gap"     element={<ProtectedRoute role="candidate"><SkillGap /></ProtectedRoute>} />
        <Route path="/interview-prep"element={<ProtectedRoute role="candidate"><InterviewPrep /></ProtectedRoute>} />
        <Route path="/job-match"     element={<ProtectedRoute role="candidate"><JobMatch /></ProtectedRoute>} />
        <Route path="/learning-path" element={<ProtectedRoute role="candidate"><LearningPath /></ProtectedRoute>} />

        {/* ── Recruiter ── */}
        <Route path="/recruiter-dashboard" element={<ProtectedRoute role="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
        <Route path="/my-jobs"             element={<ProtectedRoute role="recruiter"><MyJobs /></ProtectedRoute>} />
        <Route path="/post-job"            element={<ProtectedRoute role="recruiter"><PostJob /></ProtectedRoute>} />
        <Route path="/applicants/:jobId"   element={<ProtectedRoute role="recruiter"><JobApplicants /></ProtectedRoute>} />
        <Route path="/company-profile"     element={<ProtectedRoute role="recruiter"><CompanyProfile /></ProtectedRoute>} />
        <Route path="/recruiter-analytics" element={<ProtectedRoute role="recruiter"><RecruiterAnalytics /></ProtectedRoute>} />

        {/* ── Admin ── */}
        <Route path="/admin"           element={<AdminRoute><AdminOverview /></AdminRoute>} />
        <Route path="/admin/users"     element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="/admin/approve"   element={<AdminRoute><AdminApprovals /></AdminRoute>} />
        <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
        <Route path="/admin/activity"  element={<AdminRoute><AdminActivity /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
