import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/authorization.middleware';

const router = Router();
const adminController = new AdminController();

// All routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('admin'));

/**
 * POST /api/admin/assign-role
 * Assign role to a user
 */
router.post('/assign-role', adminController.assignRole);

/**
 * POST /api/admin/revoke-role
 * Revoke role from a user
 */
router.post('/revoke-role', adminController.revokeRole);

/**
 * POST /api/admin/suspend
 * Suspend a user account
 */
router.post('/suspend', adminController.suspendAccount);

/**
 * POST /api/admin/reactivate
 * Reactivate a suspended account
 */
router.post('/reactivate', adminController.reactivateAccount);

export default router;
