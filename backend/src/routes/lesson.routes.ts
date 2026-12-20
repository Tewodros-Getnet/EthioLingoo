import { Router } from 'express';
import { LessonController } from '../controllers/lesson.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireActiveAccount } from '../middleware/authorization.middleware';

const router = Router();
const lessonController = new LessonController();

// All routes require authentication and active account
router.use(authenticate);
router.use(requireActiveAccount);

/**
 * POST /api/lessons/check-answer
 * Check a single answer using AI (for translate/fill_blank exercises)
 */
router.post('/check-answer', lessonController.checkAnswer);

/**
 * POST /api/lessons/complete
 * Complete a lesson and calculate XP, streaks
 */
router.post('/complete', lessonController.completeLesson);

/**
 * GET /api/lessons/:lessonId/progress
 * Get user's progress for a specific lesson
 */
router.get('/:lessonId/progress', lessonController.getLessonProgress);

/**
 * GET /api/lessons/user/stats
 * Get user's total XP and current streak
 */
router.get('/user/stats', lessonController.getUserStats);

export default router;
