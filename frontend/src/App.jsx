import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RootLayout from './layouts/RootLayout';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />

            {/* Public Authentication Routes */}
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />

            {/* Public Taxonomy & Exploration Routes */}
            <Route
              path="careers"
              element={
                <PlaceholderPage
                  title="Career Roles & Benchmarks"
                  phase="Phase 2 Implemented / Phase 4 Visualizer"
                  description="Explore canonical tech roles with demanded skills, salary ranges, and market demand index."
                />
              }
            />
            <Route
              path="skills"
              element={
                <PlaceholderPage
                  title="Skills Taxonomy Catalog"
                  phase="Phase 2 Implemented / Phase 4 Visualizer"
                  description="Search through canonical technical skills categorized by language, framework, cloud, and AI."
                />
              }
            />

            {/* Student Protected Routes (Requires STUDENT Role) */}
            <Route
              path="onboarding"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Student Onboarding Wizard"
                    phase="Phase 4 (Profile Onboarding)"
                    description="Select target career role, baseline skills, and academic qualifications."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Career Readiness Dashboard"
                    phase="Phase 4 (Student Dashboard)"
                    description="Personalized career readiness index, skill match progress, and immediate next steps."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="resume"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="AI Resume Analyzer"
                    phase="Phase 4 (Resume Engine)"
                    description="Upload your resume to extract technical keywords and calculate ATS match scores."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="roadmap"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Personalized Learning Roadmap"
                    phase="Phase 5 (Roadmap Engine)"
                    description="LLM-generated step-by-step milestones to close your identified skill gaps."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="projects"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Recommended Projects"
                    phase="Phase 5 (Projects)"
                    description="Curated project blueprints designed to demonstrate mastery of required skills."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="jobs"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'RECRUITER']}>
                  <PlaceholderPage
                    title="Semantic Job Matching"
                    phase="Phase 6 (Job Board)"
                    description="Discover career opportunities ranked by semantic skill match percentage."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="applications"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Application Tracking Board"
                    phase="Phase 6 (Pipeline)"
                    description="Track your active job applications across screening, interview, and offer stages."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="interviews"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="AI Mock Interview Arena"
                    phase="Phase 7 (Interview Practice)"
                    description="Practice real-time technical and behavioral interviews with instant AI rubric evaluation."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="assistant"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="AI Career Assistant"
                    phase="Phase 7 (Career Mentor)"
                    description="Interactive conversational mentor for career strategy and interview prep."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="analytics"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <PlaceholderPage
                    title="Career Analytics"
                    phase="Phase 5 (Analytics)"
                    description="Growth trajectory, assessment trends, and skill verification tracking."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'RECRUITER', 'ADMIN']}>
                  <PlaceholderPage
                    title="User Profile Settings"
                    phase="Phase 3 (User Profile)"
                    description="Manage account details, email notifications, and portfolio credentials."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'RECRUITER', 'ADMIN']}>
                  <PlaceholderPage
                    title="Account & Privacy Settings"
                    phase="Phase 3 (Settings)"
                    description="Password update, security tokens, and session management."
                  />
                </ProtectedRoute>
              }
            />

            {/* Recruiter Protected Routes (Requires RECRUITER Role) */}
            <Route
              path="recruiter/dashboard"
              element={
                <ProtectedRoute allowedRoles={['RECRUITER']}>
                  <PlaceholderPage
                    title="Recruiter Portal Dashboard"
                    phase="Phase 6 (Recruiter Hub)"
                    description="Candidate pipeline, match distribution, and company job openings."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="recruiter/jobs"
              element={
                <ProtectedRoute allowedRoles={['RECRUITER']}>
                  <PlaceholderPage
                    title="Manage Job Requisitions"
                    phase="Phase 6 (Job Postings)"
                    description="Create new requisitions and view match-ranked student candidates."
                  />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes (Requires ADMIN Role) */}
            <Route
              path="admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PlaceholderPage
                    title="System Administration"
                    phase="Phase 7 (Admin)"
                    description="Manage platform users, curate canonical skills, and monitor infrastructure."
                  />
                </ProtectedRoute>
              }
            />

            {/* Catch-all 404 Route */}
            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Page Not Found"
                  phase="Phase 1 Foundation"
                  description="The page you requested does not exist in CareerPilot AI."
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
