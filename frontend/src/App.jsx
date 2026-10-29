import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RootLayout from './layouts/RootLayout';
import StudentLayout from './layouts/StudentLayout';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import PlaceholderPage from './pages/PlaceholderPage';
import Onboarding from './pages/Onboarding';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/student/Dashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public / Landing Page Routes under RootLayout */}
          <Route element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />

            {/* Onboarding Wizard (Distraction-free Full Screen Experience) */}
            <Route
              path="onboarding"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <Onboarding />
                </ProtectedRoute>
              }
            />

            {/* Public Taxonomy Explorer Fallbacks */}
            <Route
              path="catalog/careers"
              element={
                <PlaceholderPage
                  title="Career Roles Catalog"
                  phase="Phase 2 Taxonomy"
                  description="Explore canonical tech roles with demanded skills, salary ranges, and market demand index."
                />
              }
            />
            <Route
              path="catalog/skills"
              element={
                <PlaceholderPage
                  title="Skills Taxonomy Catalog"
                  phase="Phase 2 Taxonomy"
                  description="Search through canonical technical skills categorized by language, framework, cloud, and AI."
                />
              }
            />

            {/* Recruiter Routes */}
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

            {/* Admin Routes */}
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
          </Route>

          {/* SaaS Student Suite under StudentLayout (Sidebar Navigation) */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            {/* 1. Dashboard */}
            <Route path="dashboard" element={<Dashboard />} />

            {/* 2. Resume */}
            <Route
              path="resume"
              element={
                <PlaceholderPage
                  title="AI Resume Analyzer & Parser"
                  phase="Phase 6 (Resume Engine)"
                  description="Upload your resume to extract technical competencies, calculate ATS keyword match, and identify formatting gaps."
                />
              }
            />

            {/* 3. Career */}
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

            {/* 4. Skills */}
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

            {/* 5. Roadmap */}
            <Route
              path="roadmap"
              element={
                <PlaceholderPage
                  title="Personalized Learning Roadmap"
                  phase="Phase 7 (Roadmap Engine)"
                  description="LLM-generated step-by-step milestones to close your identified skill gaps."
                />
              }
            />

            {/* 6. Projects */}
            <Route
              path="projects"
              element={
                <PlaceholderPage
                  title="Recommended Project Blueprints"
                  phase="Phase 7 (Projects)"
                  description="Curated project blueprints designed to demonstrate mastery of demanded industry skills."
                />
              }
            />

            {/* 7. Jobs */}
            <Route
              path="jobs"
              element={
                <PlaceholderPage
                  title="Semantic Job Matching Board"
                  phase="Phase 8 (Job Board)"
                  description="Discover career opportunities ranked by semantic skill match percentage and compensation."
                />
              }
            />

            {/* 8. Applications */}
            <Route
              path="applications"
              element={
                <PlaceholderPage
                  title="Application Pipeline Tracker"
                  phase="Phase 8 (Pipeline)"
                  description="Track your active job applications across screening, interview, and offer stages."
                />
              }
            />

            {/* 9. Interviews */}
            <Route
              path="interviews"
              element={
                <PlaceholderPage
                  title="AI Mock Interview Arena"
                  phase="Phase 9 (Interview Practice)"
                  description="Practice real-time technical and behavioral interviews with instant AI rubric evaluation."
                />
              }
            />

            {/* 10. AI Assistant */}
            <Route
              path="assistant"
              element={
                <PlaceholderPage
                  title="AI Career Assistant"
                  phase="Phase 9 (Career Mentor)"
                  description="Interactive conversational mentor for career strategy and interview prep."
                />
              }
            />

            {/* 11. Analytics */}
            <Route
              path="analytics"
              element={
                <PlaceholderPage
                  title="Comprehensive Career Analytics"
                  phase="Phase 10 (Analytics)"
                  description="Growth trajectory, assessment trends, and skill verification tracking."
                />
              }
            />

            {/* 12. Profile */}
            <Route path="profile" element={<ProfilePage />} />

            {/* 13. Settings */}
            <Route
              path="settings"
              element={
                <PlaceholderPage
                  title="Account & Security Settings"
                  phase="Phase 3 (Settings)"
                  description="Password update, security tokens, session management, and notification preferences."
                />
              }
            />
          </Route>

          {/* Catch-all 404 Route */}
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page Not Found"
                phase="CareerPilot AI"
                description="The page you requested does not exist."
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
