import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * User routes - placeholder for future endpoints
 * Examples: profile updates, stats, leaderboard, etc.
 */

router.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    service: 'user',
    message: 'User endpoints coming soon'
  });
});

export default router;
