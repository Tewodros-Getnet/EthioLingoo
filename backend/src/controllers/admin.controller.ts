import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AdminService } from '../services/admin.service';
import { AppError } from '../utils/AppError';
import { UserRole } from '../middleware/authorization.middleware';

export class AdminController {
  private adminService: AdminService;

  constructor() {
    this.adminService = new AdminService();
  }

  /**
   * Assign role to user
   */
  assignRole = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, role } = req.body;

      if (!userId || !role) {
        throw new AppError('userId and role are required', 400);
      }

      await this.adminService.assignRole(userId, role as UserRole);

      res.status(200).json({
        status: 'success',
        message: `Role ${role} assigned to user ${userId}`
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Revoke role from user
   */
  revokeRole = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.body;

      if (!userId) {
        throw new AppError('userId is required', 400);
      }

      await this.adminService.revokeRole(userId);

      res.status(200).json({
        status: 'success',
        message: `Role revoked from user ${userId}`
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Suspend user account
   */
  suspendAccount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, reason } = req.body;

      if (!userId || !reason) {
        throw new AppError('userId and reason are required', 400);
      }

      await this.adminService.suspendAccount(userId, reason);

      res.status(200).json({
        status: 'success',
        message: `Account ${userId} suspended`
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reactivate suspended account
   */
  reactivateAccount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.body;

      if (!userId) {
        throw new AppError('userId is required', 400);
      }

      await this.adminService.reactivateAccount(userId);

      res.status(200).json({
        status: 'success',
        message: `Account ${userId} reactivated`
      });
    } catch (error) {
      next(error);
    }
  };
}
