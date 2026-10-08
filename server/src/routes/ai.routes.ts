import { Router } from 'express';
import multer from 'multer';
import { getSkillGap, mentorChat, generateRoadmap, generateProject, analyzeResume, startInterview, evaluateInterview } from '../controllers/ai.controller';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// In a real app, you would add an auth middleware here
router.get('/skill-gap', getSkillGap);
router.post('/mentor/chat', mentorChat);

// Phase 3 endpoints
router.post('/roadmap', generateRoadmap);
router.post('/project', generateProject);
router.post('/resume', upload.single('resume'), analyzeResume);

// Phase 4 endpoints
router.post('/interview/start', startInterview);
router.post('/interview/evaluate', evaluateInterview);

export default router;
