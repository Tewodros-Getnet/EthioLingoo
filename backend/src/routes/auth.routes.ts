import { Router } from 'express';

const router = Router();

/**
 * Auth routes - Firebase handles authentication
 * Mobile app uses Firebase Auth SDK directly
 * This file is a placeholder for custom auth logic if needed
 */

// Health check for auth service
router.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    service: 'authentication',
    provider: 'Firebase Auth'
  });
});

export default router;
