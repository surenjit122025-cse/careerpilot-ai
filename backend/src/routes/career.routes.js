import { Router } from 'express';
import { getCareers, getCareerById } from '../controllers/career.controller.js';
import { validatePagination, validateCareerId } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', validatePagination, getCareers);
router.get('/:id', validateCareerId, getCareerById);

export default router;
