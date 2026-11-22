import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.middleware.js';
import { sendSuccess, sendError } from '../utils/response.js';
import * as linkedinService from '../services/linkedinService.js';

const router = Router();

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

/**
 * POST /api/linkedin/upload-pdf
 * Parses an official LinkedIn "Save to PDF" export file into 100% real structured data
 */
router.post('/upload-pdf', authenticate, memoryUpload.single('file'), async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return sendError(res, 'Please upload an official LinkedIn PDF export file.', 'VALIDATION_ERROR', 400);
    }

    const data = await linkedinService.parseLinkedInPdf(req.file.buffer);
    return sendSuccess(res, 'Official LinkedIn PDF parsed successfully with 100% real data', data, 200);
  } catch (error) {
    if (error.statusCode === 400) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
});

/**
 * POST /api/linkedin/parse-url
 * Parses LinkedIn profile URL and returns structured extracted fields
 */
router.post('/parse-url', authenticate, async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      return sendError(res, 'A valid LinkedIn profile URL or handle is required.', 'VALIDATION_ERROR', 400);
    }

    const data = await linkedinService.parseLinkedInUrl(url);
    return sendSuccess(res, 'LinkedIn profile parsed successfully', data, 200);
  } catch (error) {
    if (error.statusCode === 400) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
});

/**
 * POST /api/linkedin/parse-text
 * Parses raw text or exported PDF resume text from LinkedIn
 */
router.post('/parse-text', authenticate, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return sendError(res, 'Profile text is required.', 'VALIDATION_ERROR', 400);
    }

    const data = await linkedinService.parseLinkedInText(text);
    return sendSuccess(res, 'LinkedIn profile text parsed successfully', data, 200);
  } catch (error) {
    if (error.statusCode === 400) {
      return sendError(res, error.message, 'VALIDATION_ERROR', 400);
    }
    next(error);
  }
});

/**
 * POST /api/linkedin/sync-profile
 * Commits parsed LinkedIn profile data directly into the user's database records
 */
router.post('/sync-profile', authenticate, async (req, res, next) => {
  try {
    const { profileData } = req.body;
    if (!profileData || typeof profileData !== 'object') {
      return sendError(res, 'Profile data payload is required.', 'VALIDATION_ERROR', 400);
    }

    const result = await linkedinService.syncLinkedInToProfile(req.user.id, profileData);
    return sendSuccess(res, result.message, result, 200);
  } catch (error) {
    next(error);
  }
});

export default router;
