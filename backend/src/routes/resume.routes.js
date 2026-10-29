import express from 'express';
import { uploadResumeFile, parseResume, getResumes, deleteResume, analyzeResume, improveResumeText, getResumeAnalysis } from '../controllers/resume.controller.js';
import { uploadResume } from '../middleware/upload.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.post('/upload', uploadResume.single('resume'), uploadResumeFile);
router.post('/parse', parseResume);
router.post('/analyze', analyzeResume);
router.post('/improve', improveResumeText);
router.get('/', getResumes);
router.get('/:id/analysis', getResumeAnalysis);
router.delete('/:id', deleteResume);

export default router;
