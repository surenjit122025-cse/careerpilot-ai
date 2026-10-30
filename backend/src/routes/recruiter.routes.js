import express from 'express';
import {
  getDashboard,
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getApplications,
  updateApplicationStatus,
  getRankedCandidates,
  getCandidateDetails,
  getCompany,
  updateCompany,
  updateProfile,
} from '../controllers/recruiter.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Strict RBAC: All recruiter routes require RECRUITER role
router.use(authenticate);
router.use(authorize('RECRUITER'));

// Dashboard
router.get('/dashboard', getDashboard);

// Job Management
router.get('/jobs', getJobs);
router.post('/jobs', createJob);
router.get('/jobs/:id', getJobById);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);

// Applications
router.get('/applications', getApplications);
router.put('/applications/:id/status', updateApplicationStatus);

// Fair, Job-Relevant Candidate Ranking
router.get('/candidates', getRankedCandidates);
router.get('/candidates/:id', getCandidateDetails);

// Company & Recruiter Profile
router.get('/company', getCompany);
router.put('/company', updateCompany);
router.put('/profile', updateProfile);

export default router;
