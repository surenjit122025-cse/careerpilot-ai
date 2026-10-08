import { Router } from 'express';
import { getCareerTwin } from '../controllers/career.controller';

const router = Router();

router.get('/twin', getCareerTwin);

export default router;
