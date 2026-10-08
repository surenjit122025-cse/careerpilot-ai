import { Request, Response } from 'express';
import { fetchGithubStats } from '../services/github.service';

export const getGithubStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const username = req.params.username || 'demo-user';
        
        // Mock delay for realistic loading state
        setTimeout(async () => {
            const stats = await fetchGithubStats(username);
            res.json(stats);
        }, 1200);
    } catch (error) {
        console.error('GitHub fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
