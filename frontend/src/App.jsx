import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { WebSocketProvider } from './context/WebSocketContext';
import RootLayout from './layouts/RootLayout';
import StudentLayout from './layouts/StudentLayout';
import RecruiterLayout from './layouts/RecruiterLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

const HomePage = lazy(() => import('./pages/HomePage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const NotFound = lazy(() => import('./pages/NotFound'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const CareersCatalog = lazy(() => import('./pages/catalog/CareersCatalog'));
const SkillsCatalog = lazy(() => import('./pages/catalog/SkillsCatalog'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PublicPortfolio = lazy(() => import('./pages/PublicPortfolio'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const Dashboard = lazy(() => import('./pages/student/Dashboard'));
const Resume = lazy(() => import('./pages/student/Resume'));
const ResumeBuilder = lazy(() => import('./pages/student/ResumeBuilder'));
const CareerRecommendations = lazy(() => import('./pages/student/CareerRecommendations'));
const SkillGapAnalysis = lazy(() => import('./pages/student/SkillGapAnalysis'));
const Roadmap = lazy(() => import('./pages/student/Roadmap'));
const Assessments = lazy(() => import('./pages/student/Assessments'));
const Projects = lazy(() => import('./pages/student/Projects'));
const Jobs = lazy(() => import('./pages/student/Jobs'));
const Applications = lazy(() => import('./pages/student/Applications'));
const Interviews = lazy(() => import('./pages/student/Interviews'));
const Assistant = lazy(() => import('./pages/student/Assistant'));
const Notifications = lazy(() => import('./pages/student/Notifications'));
const Analytics = lazy(() => import('./pages/student/Analytics'));
const RecruiterDashboard = lazy(() => import('./pages/recruiter/Dashboard'));
const RecruiterJobs = lazy(() => import('./pages/recruiter/Jobs'));
const RecruiterJobCreate = lazy(() => import('./pages/recruiter/JobCreate'));
const RecruiterCandidates = lazy(() => import('./pages/recruiter/Candidates'));
const RecruiterCandidateDetail = lazy(() => import('./pages/recruiter/CandidateDetail'));
const RecruiterCompany = lazy(() => import('./pages/recruiter/CompanyProfile'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const AdminCompaniesJobs = lazy(() => import('./pages/admin/CompaniesJobs'));
const AdminTaxonomy = lazy(() => import('./pages/admin/Taxonomy'));
const AdminAssessmentsProjects = lazy(() => import('./pages/admin/AssessmentsProjects'));
const AdminModeration = lazy(() => import('./pages/admin/Moderation'));

function RouteLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin" />
        <span>Loading module...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <WebSocketProvider>
            <BrowserRouter>
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                {/* Standalone Shareable Public Student Portfolio */}
                <Route path="/portfolio/:id" element={<PublicPortfolio />} />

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

                  {/* Public Taxonomy Explorers */}
                  <Route path="catalog/careers" element={<CareersCatalog />} />
                  <Route path="catalog/skills" element={<SkillsCatalog />} />
                  <Route path="privacy" element={<LegalPage type="privacy" />} />
                  <Route path="terms" element={<LegalPage type="terms" />} />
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
            <Route path="recruiter/company" element={<RecruiterCompany />} />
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
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
            </Suspense>
          </BrowserRouter>
        </WebSocketProvider>
      </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}
