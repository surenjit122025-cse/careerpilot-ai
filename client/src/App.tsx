import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TwinPage from './pages/TwinPage';
import SkillGapPage from './pages/SkillGapPage';
import MentorChat from './pages/MentorChat';
import RoadmapPage from './pages/RoadmapPage';
import ProjectPage from './pages/ProjectPage';
import ResumePage from './pages/ResumePage';
import InterviewPage from './pages/InterviewPage';
import GithubPage from './pages/GithubPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, loading } = useAuth();
  
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected Dashboard Routes */}
        <Route path="/app" element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="twin" element={<TwinPage />} />
          <Route path="skills" element={<SkillGapPage />} />
          <Route path="mentor" element={<MentorChat />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="projects" element={<ProjectPage />} />
          <Route path="resume" element={<ResumePage />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="github" element={<GithubPage />} />
          <Route path="admin" element={<AdminDashboardPage />} />
          {/* Add more routes later */}
        </Route>
      </Routes>
    </Router>
    </AuthProvider>
  );
}

export default App;
