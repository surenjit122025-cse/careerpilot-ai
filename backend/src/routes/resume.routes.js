import express from 'express';
import {
  uploadResumeFile,
  getResumes,
  getResumeById,
  deleteResume,
  parseResume,
  analyzeResume,
  improveResumeText,
  getResumeAnalysis,
  getResumeBuilder,
  saveResumeBuilder,
  tailorResumeDraft,
} from '../controllers/resume.controller.js';
import { handleResumeUpload } from '../middleware/upload.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// Enforce student authentication & role authorization on all resume routes
router.use(authenticate);
router.use(authorize('STUDENT'));

router.post('/upload', handleResumeUpload, uploadResumeFile);
router.get('/builder', getResumeBuilder);
router.post('/builder', saveResumeBuilder);
router.get('/', getResumes);
router.post('/analyze', analyzeResume);
router.post('/improve', improveResumeText);
router.post('/tailor', tailorResumeDraft);
router.post('/:id/analyze', analyzeResume);
router.get('/:id/analysis', getResumeAnalysis);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);
router.post('/parse', parseResume);

export default router;
