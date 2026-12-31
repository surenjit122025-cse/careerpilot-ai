import { Router } from 'express';
import healthRoutes from './health.routes.js';
import skillRoutes from './skill.routes.js';
import careerRoutes from './career.routes.js';
import authRoutes from './auth.routes.js';
import profileRoutes from './profile.routes.js';
import resumeRoutes from './resume.routes.js';
import roadmapRoutes from './roadmap.routes.js';
import assessmentRoutes from './assessment.routes.js';
import projectRoutes from './project.routes.js';
import jobRoutes from './job.routes.js';
import applicationRoutes from './application.routes.js';
import interviewRoutes from './interview.routes.js';
import assistantRoutes from './assistant.routes.js';
import recruiterRoutes from './recruiter.routes.js';
import adminRoutes from './admin.routes.js';
import notificationRoutes from './notification.routes.js';
import analyticsRoutes from './analytics.routes.js';
import { openApiSpec, renderApiDocsHtml, docsClientScript } from '../docs/openApiSpec.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { testLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/skills', skillRoutes);
router.use('/career', careerRoutes);
router.use('/careers', careerRoutes);
router.use('/resume', resumeRoutes);
router.use('/roadmap', roadmapRoutes);
router.use('/roadmaps', roadmapRoutes);
router.use('/assessment', assessmentRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/projects', projectRoutes);
router.use('/project', projectRoutes);
router.use('/jobs', jobRoutes);
router.use('/job', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/application', applicationRoutes);
router.use('/interviews', interviewRoutes);
router.use('/interview', interviewRoutes);
router.use('/assistant', assistantRoutes);
router.use('/ai/assistant', assistantRoutes);
router.use('/recruiter', recruiterRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/notification', notificationRoutes);
router.use('/analytics', analyticsRoutes);

// Interactive OpenAPI Documentation
router.get('/openapi.json', (req, res) => {
  res.status(200).json(openApiSpec);
});
router.get('/docs/app.js', (req, res) => {
  res.type('application/javascript').status(200).send(docsClientScript);
});
router.get('/docs', (req, res) => {
  res.type('text/html').status(200).send(renderApiDocsHtml());
});

if (process.env.NODE_ENV !== 'production') {
  // Test endpoints to verify RBAC and Protected routes
  router.get('/protected-test', authenticate, (req, res) => {
    sendSuccess(res, 'Access granted to protected route', { user: req.user });
  });

  router.get('/recruiter-only', authenticate, authorize('RECRUITER'), (req, res) => {
    sendSuccess(res, 'Access granted to recruiter-only route', { user: req.user });
  });

  router.get('/admin-only', authenticate, authorize('ADMIN'), (req, res) => {
    sendSuccess(res, 'Access granted to admin-only route', { user: req.user });
  });

  // Rate limiting security test endpoint (triggers 429 when max is exceeded)
  router.get('/rate-limit-test', testLimiter, (req, res) => {
    sendSuccess(res, 'Request within rate limit', { timestamp: new Date().toISOString() });
  });

  // Server error handling test endpoint (triggers 500 through global errorHandler)
  router.get('/error-test', (req, res, next) => {
    const err = new Error('Simulated internal server error');
    err.statusCode = 500;
    err.errorCode = 'INTERNAL_SERVER_ERROR';
    next(err);
  });
}

export default router;
