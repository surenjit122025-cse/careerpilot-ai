import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { WebSocketProvider } from './context/WebSocketContext';
import RootLayout from './layouts/RootLayout';
import StudentLayout from './layouts/StudentLayout';
import RecruiterLayout from './layouts/RecruiterLayout';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import PlaceholderPage from './pages/PlaceholderPage';
import Onboarding from './pages/Onboarding';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import Dashboard from './pages/student/Dashboard';
import Resume from './pages/student/Resume';
import ResumeBuilder from './pages/student/ResumeBuilder';
import CareerRecommendations from './pages/student/CareerRecommendations';
import SkillGapAnalysis from './pages/student/SkillGapAnalysis';
import Roadmap from './pages/student/Roadmap';
import Assessments from './pages/student/Assessments';
import Projects from './pages/student/Projects';
import Jobs from './pages/student/Jobs';
import Applications from './pages/student/Applications';
import Interviews from './pages/student/Interviews';
import Assistant from './pages/student/Assistant';
import Notifications from './pages/student/Notifications';
import Analytics from './pages/student/Analytics';
import RecruiterDashboard from './pages/recruiter/Dashboard';
import RecruiterJobs from './pages/recruiter/Jobs';
import RecruiterJobCreate from './pages/recruiter/JobCreate';
import RecruiterCandidates from './pages/recruiter/Candidates';
import RecruiterCandidateDetail from './pages/recruiter/CandidateDetail';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCompaniesJobs from './pages/admin/CompaniesJobs';
import AdminTaxonomy from './pages/admin/Taxonomy';
import AdminAssessmentsProjects from './pages/admin/AssessmentsProjects';
import AdminModeration from './pages/admin/Moderation';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WebSocketProvider>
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
                  phase="Career Explorer"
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
          </Route>

          {/* Admin Governance Suite under AdminLayout */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="admin/dashboard" element={<AdminDashboard />} />
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/companies-jobs" element={<AdminCompaniesJobs />} />
            <Route path="admin/taxonomy" element={<AdminTaxonomy />} />
            <Route path="admin/assessments-projects" element={<AdminAssessmentsProjects />} />
            <Route path="admin/moderation" element={<AdminModeration />} />
          </Route>

          {/* Recruiter Portal Suite under RecruiterLayout */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['RECRUITER']}>
                <RecruiterLayout />
              </ProtectedRoute>
            }
          >
            <Route path="recruiter/dashboard" element={<RecruiterDashboard />} />
            <Route path="recruiter/jobs" element={<RecruiterJobs />} />
            <Route path="recruiter/jobs/create" element={<RecruiterJobCreate />} />
            <Route path="recruiter/jobs/edit/:id" element={<RecruiterJobCreate />} />
            <Route path="recruiter/candidates" element={<RecruiterCandidates />} />
            <Route path="recruiter/candidates/:id" element={<RecruiterCandidateDetail />} />
            <Route path="recruiter/company" element={<RecruiterDashboard />} />
          </Route>

          {/* Student Portal under StudentLayout (Sidebar Navigation) */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            {/* 1. Dashboard */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="notification" element={<Notifications />} />

            {/* 2. Resume */}
            <Route path="resume" element={<Resume />} />
            <Route path="resume-builder" element={<ResumeBuilder />} />

            {/* 3. Career Recommendations (Phase 8) */}
            <Route path="careers" element={<CareerRecommendations />} />
            <Route path="career" element={<CareerRecommendations />} />

            {/* 4. Skills (Phase 9 Skill Gap Analysis Engine) */}
            <Route path="skills" element={<SkillGapAnalysis />} />

            {/* 5. Roadmap (Phase 10 Personalized Learning Roadmap) */}
            <Route path="roadmap" element={<Roadmap />} />

            {/* 6. Skill Assessments (Phase 11 Skill Assessment Engine) */}
            <Route path="assessments" element={<Assessments />} />
            <Route path="assessment" element={<Assessments />} />

            {/* 7. Projects (Phase 12 AI Project Recommendation Engine) */}
            <Route path="projects" element={<Projects />} />
            <Route path="project" element={<Projects />} />

            {/* 8. Jobs (Phase 13 Semantic Job Board & AI Matching) */}
            <Route path="jobs" element={<Jobs />} />
            <Route path="job" element={<Jobs />} />

            {/* 9. Applications (Phase 14 Job Application Tracker & Pipeline) */}
            <Route path="applications" element={<Applications />} />
            <Route path="application" element={<Applications />} />

            {/* 10. Interviews (Phase 15 AI Mock Interview System) */}
            <Route path="interviews" element={<Interviews />} />
            <Route path="interview" element={<Interviews />} />

            {/* 11. AI Assistant (Phase 16 Personalized AI Career Assistant) */}
            <Route path="assistant" element={<Assistant />} />
            <Route path="ai-assistant" element={<Assistant />} />

            {/* 12. Analytics */}
            <Route path="analytics" element={<Analytics />} />

            {/* 13. Profile */}
            <Route path="profile" element={<ProfilePage />} />

            {/* 14. Settings */}
            <Route
              path="settings"
              element={
                <PlaceholderPage
                  title="Account & Security Settings"
                  phase="Account Settings"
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
        </WebSocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
