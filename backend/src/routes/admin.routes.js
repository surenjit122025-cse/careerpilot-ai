import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import {
  getDashboardMetrics,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getRecruiters,
  verifyRecruiter,
  getCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
  getJobs,
  updateJobStatus,
  deleteJob,
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  getCareerRoles,
  createCareerRole,
  updateCareerRole,
  deleteCareerRole,
  getAssessments,
  invalidateAssessment,
  getProjects,
  createProjectTemplate,
  deleteProject,
  getModerationQueue,
  createModerationReport,
  resolveModerationItem,
} from '../controllers/admin.controller.js';

const router = Router();

// ============================================================================
// STRICT RBAC PROTECTION: ADMIN ROLE ONLY
// Any non-admin role (STUDENT, RECRUITER) will be rejected with 403 Forbidden
// Unauthenticated requests will be rejected with 401 Unauthorized
// ============================================================================
router.use(authenticate, authorize('ADMIN'));

// 1. Dashboard Metrics & Analytics
router.get('/dashboard', getDashboardMetrics);

// 2. Manage Users
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// 3. Manage Recruiters
router.get('/recruiters', getRecruiters);
router.put('/recruiters/:id/verify', verifyRecruiter);

// 4. Manage Companies
router.get('/companies', getCompanies);
router.post('/companies', createCompany);
router.put('/companies/:id', updateCompany);
router.delete('/companies/:id', deleteCompany);

// 5. Manage Jobs
router.get('/jobs', getJobs);
router.put('/jobs/:id/status', updateJobStatus);
router.delete('/jobs/:id', deleteJob);

// 6. Manage Skills Taxonomy
router.get('/skills', getSkills);
router.post('/skills', createSkill);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// 7. Manage Career Roles Taxonomy
router.get('/careers', getCareerRoles);
router.post('/careers', createCareerRole);
router.put('/careers/:id', updateCareerRole);
router.delete('/careers/:id', deleteCareerRole);

// 8. Manage Assessments
router.get('/assessments', getAssessments);
router.delete('/assessments/:id', invalidateAssessment);

// 9. Manage Projects
router.get('/projects', getProjects);
router.post('/projects', createProjectTemplate);
router.delete('/projects/:id', deleteProject);

// 10. Content Moderation
router.get('/moderation', getModerationQueue);
router.post('/moderation', createModerationReport);
router.put('/moderation/:id', resolveModerationItem);

export default router;
