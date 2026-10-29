import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import HomePage from './pages/HomePage';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<HomePage />} />
          
          {/* Public / Auth Routes */}
          <Route
            path="login"
            element={
              <PlaceholderPage
                title="Authentication & Sign In"
                phase="Phase 2 (Auth & Security)"
                description="JWT access/refresh tokens with Argon2 password hashing and secure HttpOnly cookie management."
              />
            }
          />
          <Route
            path="register"
            element={
              <PlaceholderPage
                title="Account Registration"
                phase="Phase 2 (Auth & Security)"
                description="Student and recruiter account creation with role-based access control (RBAC)."
              />
            }
          />
          <Route
            path="onboarding"
            element={
              <PlaceholderPage
                title="Student Onboarding Wizard"
                phase="Phase 2 (Profile Management)"
                description="Target role discovery, baseline skill selection, and academic history."
              />
            }
          />

          {/* Student Career Operating System Routes */}
          <Route
            path="dashboard"
            element={
              <PlaceholderPage
                title="Career Readiness Dashboard"
                phase="Phase 3 (Core Metrics)"
                description="Real-time calculated readiness score, career pathway health, and recommended actions."
              />
            }
          />
          <Route
            path="resume"
            element={
              <PlaceholderPage
                title="AI Resume Analyzer"
                phase="Phase 3 (Resume Engine)"
                description="PDF layout-aware text extraction, ATS score breakdown, and missing keyword discovery."
              />
            }
          />
          <Route
            path="careers"
            element={
              <PlaceholderPage
                title="Career Discovery & Roles"
                phase="Phase 4 (Career Intelligence)"
                description="Explore 10+ standard tech career profiles, required skills, and market demand indices."
              />
            }
          />
          <Route
            path="skills"
            element={
              <PlaceholderPage
                title="Skill Inventory & Gap Matrix"
                phase="Phase 3 (Skills Taxonomy)"
                description="Interactive radar chart comparing possessed skills against target role benchmarks."
              />
            }
          />
          <Route
            path="roadmap"
            element={
              <PlaceholderPage
                title="Personalized Learning Roadmap"
                phase="Phase 4 (Roadmap Engine)"
                description="LLM-generated step-by-step milestone timeline to close identified skill gaps."
              />
            }
          />
          <Route
            path="projects"
            element={
              <PlaceholderPage
                title="Project Recommendations"
                phase="Phase 4 (Project Engine)"
                description="Practical capstone and gap-closing project blueprints with milestone specifications."
              />
            }
          />
          <Route
            path="jobs"
            element={
              <PlaceholderPage
                title="Semantic Job Board"
                phase="Phase 6 (Matching Engine)"
                description="Vector similarity matching between student skill profiles and job requisitions."
              />
            }
          />
          <Route
            path="applications"
            element={
              <PlaceholderPage
                title="Application Tracking Kanban"
                phase="Phase 6 (Pipeline)"
                description="Track application stages from submission to technical screening and offer."
              />
            }
          />
          <Route
            path="interviews"
            element={
              <PlaceholderPage
                title="AI Mock Interview Arena"
                phase="Phase 7 (Interviews & Voice)"
                description="Role-specific question generation, speech transcription, and rubric-based grading."
              />
            }
          />
          <Route
            path="assistant"
            element={
              <PlaceholderPage
                title="AI Career Assistant"
                phase="Phase 7 (Conversational AI)"
                description="Conversational career mentor for salary negotiation, career pivot advice, and interview tips."
              />
            }
          />
          <Route
            path="analytics"
            element={
              <PlaceholderPage
                title="Career Analytics"
                phase="Phase 5 (Assessments & Analytics)"
                description="Growth trends, assessment progress, and skill verification trajectory."
              />
            }
          />
          <Route
            path="profile"
            element={
              <PlaceholderPage
                title="User Profile & Portfolio"
                phase="Phase 2 (Profile Management)"
                description="Manage personal credentials, GitHub/LinkedIn links, and academic records."
              />
            }
          />
          <Route
            path="settings"
            element={
              <PlaceholderPage
                title="Account Settings & Privacy"
                phase="Phase 2 (Security)"
                description="Notification preferences, security settings, and data privacy controls."
              />
            }
          />

          {/* Recruiter Routes */}
          <Route
            path="recruiter/dashboard"
            element={
              <PlaceholderPage
                title="Recruiter Portal Dashboard"
                phase="Phase 6 (Recruiter System)"
                description="Candidate match discovery, job requisition posting, and talent pipeline management."
              />
            }
          />
          <Route
            path="recruiter/jobs"
            element={
              <PlaceholderPage
                title="Job Requisition Management"
                phase="Phase 6 (Recruiter System)"
                description="Create and publish new job postings with required skill weighting."
              />
            }
          />

          {/* Admin Routes */}
          <Route
            path="admin/dashboard"
            element={
              <PlaceholderPage
                title="System Administration & Taxonomy"
                phase="Phase 7 (Admin & Audit)"
                description="Curate canonical skill ontology, benchmark role definitions, and system metrics."
              />
            }
          />

          {/* Catch-all route */}
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page Not Found"
                phase="Phase 1 Foundation"
                description="The requested route does not exist in the CareerPilot AI operating system."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
