import express from 'express';
import {
  uploadResumeFile,
  getResumes,
  getResumeById,
  deleteResume,
  parseResume,
} from '../controllers/resume.controller.js';
import { handleResumeUpload } from '../middleware/upload.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Enforce student authentication & role authorization on all resume routes
router.use(authenticate);
router.use(authorize('STUDENT'));

router.post('/upload', handleResumeUpload, uploadResumeFile);
router.get('/', getResumes);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);
router.post('/parse', parseResume);

export default router;
