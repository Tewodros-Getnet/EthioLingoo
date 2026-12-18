import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ContentService } from '../services/content.service';
import { AppError } from '../utils/AppError';

export class ContentController {
  private contentService: ContentService;

  constructor() {
    this.contentService = new ContentService();
  }

  /**
   * Submit content for review (Content Managers)
   */
  submitForReview = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const { contentType, contentId } = req.body;

      if (!contentType || !contentId) {
        throw new AppError('contentType and contentId are required', 400);
      }

      await this.contentService.submitForReview(contentId, contentType, req.user.uid);

      res.status(200).json({
        status: 'success',
        message: 'Content submitted for review'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Approve content (Admins only)
   */
  approveContent = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const { contentType, contentId } = req.body;

      if (!contentType || !contentId) {
        throw new AppError('contentType and contentId are required', 400);
      }

      await this.contentService.approveContent(contentId, contentType, req.user.uid);

      res.status(200).json({
        status: 'success',
        message: 'Content approved successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reject content (Admins only)
   */
  rejectContent = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const { contentType, contentId, rejectionReason } = req.body;

      if (!contentType || !contentId || !rejectionReason) {
        throw new AppError('contentType, contentId, and rejectionReason are required', 400);
      }

      await this.contentService.rejectContent(contentId, contentType, req.user.uid, rejectionReason);

      res.status(200).json({
        status: 'success',
        message: 'Content rejected'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get pending content for review
   */
  getPendingContent = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { contentType } = req.query;

      const pendingContent = await this.contentService.getPendingContent(contentType as string);

      res.status(200).json({
        status: 'success',
        data: pendingContent
      });
    } catch (error) {
      next(error);
    }
  };
}
