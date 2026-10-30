import express from 'express';
import {
  listJobs,
  getJobById,
  matchJob,
  getRecommendedJobs,
  createJob,
} from '../controllers/job.controller.js';
import {
  authenticate,
  authorize,
  optionalAuthenticate,
} from '../middleware/auth.middleware.js';

const router = express.Router();

// Public / student-enhanced routes
router.get('/', optionalAuthenticate, listJobs);
router.get('/recommended', authenticate, authorize('STUDENT'), getRecommendedJobs);
router.get('/:id', optionalAuthenticate, getJobById);

// Student on-demand matching
router.post('/:id/match', authenticate, authorize('STUDENT'), matchJob);

// Recruiter / Admin job creation
router.post('/', authenticate, authorize('RECRUITER', 'ADMIN'), createJob);

export default router;
