import { Router } from 'express';
import { ContentController } from '../controllers/content.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/authorization.middleware';

const router = Router();
const contentController = new ContentController();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/content/submit
 * Submit content for admin review (Content Managers only)
 */
router.post('/submit', requireRole('content_manager', 'admin'), contentController.submitForReview);

/**
 * POST /api/content/approve
 * Approve pending content (Admins only)
 */
router.post('/approve', requireRole('admin'), contentController.approveContent);

/**
 * POST /api/content/reject
 * Reject pending content (Admins only)
 */
router.post('/reject', requireRole('admin'), contentController.rejectContent);

/**
 * GET /api/content/pending
 * Get all pending content for review (Admins and Content Managers)
 */
router.get('/pending', requireRole('content_manager', 'admin'), contentController.getPendingContent);

export default router;
