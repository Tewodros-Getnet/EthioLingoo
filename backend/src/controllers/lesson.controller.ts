import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { LessonService } from '../services/lesson.service';
import { AppError } from '../utils/AppError';
import { z } from 'zod';

const completeLessonSchema = z.object({
  lessonId: z.string().min(1),
  score: z.number().min(0).max(100),
  timeSpent: z.number().min(0),
  answers: z.array(z.object({
    questionId: z.string(),
    correct: z.boolean()
  }))
});

export class LessonController {
  private lessonService: LessonService;

  constructor() {
    this.lessonService = new LessonService();
  }

  /**
   * Complete a lesson and calculate XP
   */
  completeLesson = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const validation = completeLessonSchema.safeParse(req.body);
      if (!validation.success) {
        throw new AppError('Invalid request data', 400);
      }

      const { lessonId, score, timeSpent, answers } = validation.data;

      const result = await this.lessonService.completeLesson({
        userId: req.user.uid,
        lessonId,
        score,
        timeSpent,
        answers: answers as Array<{ questionId: string; correct: boolean }>
      });

      res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user's lesson progress
   */
  getLessonProgress = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const { lessonId } = req.params;

      const progress = await this.lessonService.getLessonProgress(req.user.uid, lessonId);

      res.status(200).json({
        status: 'success',
        data: progress
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user's total XP
   */
  getUserStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const [totalXP, currentStreak] = await Promise.all([
        this.lessonService.getUserTotalXP(req.user.uid),
        this.lessonService.getUserStreak(req.user.uid)
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          totalXP,
          currentStreak
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
