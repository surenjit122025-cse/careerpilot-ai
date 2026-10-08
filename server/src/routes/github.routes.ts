import { Router } from 'express';
import { getGithubStats } from '../controllers/github.controller';

const router = Router();

router.get('/:username', getGithubStats);

export default router;
