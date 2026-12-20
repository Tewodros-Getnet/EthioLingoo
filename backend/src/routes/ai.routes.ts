import { Router, Response } from 'express';
import { aiContentGenerator } from '../services/ai-content-generator.service';
import { aiTranslationChecker } from '../services/ai-translation-checker.service';
import { aiTextToSpeech } from '../services/ai-text-to-speech.service';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/authorization.middleware';
import { z } from 'zod';

const router = Router();

// ============================================
// AI Content Generation Routes
// ============================================

/**
 * POST /api/ai/generate-lesson
 * Generate a complete lesson using AI
 * Access: content_manager, admin
 */
const generateLessonSchema = z.object({
  languageId: z.string().min(1),
  levelId: z.string().min(1),
  unitId: z.string().min(1),
  lessonNumber: z.number().int().positive(),
  topic: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
});

router.post(
  '/generate-lesson',
  authenticate,
  requireRole('content_manager', 'admin'),
  async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = generateLessonSchema.parse(req.body);

      const generatedLesson = await aiContentGenerator.generateLesson(validatedData);

      res.status(200).json({
        success: true,
        data: generatedLesson,
        message: 'Lesson generated successfully',
      });
    } catch (error: any) {
      console.error('Generate Lesson Error:', error);
      
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate lesson',
      });
    }
  }
);

/**
 * POST /api/ai/improve-exercise
 * Improve an exercise based on feedback
 * Access: content_manager, admin
 */
const improveExerciseSchema = z.object({
  exerciseText: z.string().min(1),
  feedback: z.string().min(1),
});

router.post(
  '/improve-exercise',
  authenticate,
  requireRole('content_manager', 'admin'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { exerciseText, feedback } = improveExerciseSchema.parse(req.body);

      const improvedText = await aiContentGenerator.improveExercise(exerciseText, feedback);

      res.status(200).json({
        success: true,
        data: { improvedText },
        message: 'Exercise improved successfully',
      });
    } catch (error: any) {
      console.error('Improve Exercise Error:', error);
      
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to improve exercise',
      });
    }
  }
);

// ============================================
// AI Translation Checker Routes
// ============================================

/**
 * POST /api/ai/check-translation
 * Check if a translation is correct using AI
 * Access: authenticated learners
 */
const checkTranslationSchema = z.object({
  userAnswer: z.string().min(1),
  correctAnswer: z.string().min(1),
  sourceLanguage: z.string().min(1),
  targetLanguage: z.string().min(1),
  questionContext: z.string().optional(),
});

router.post(
  '/check-translation',
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = checkTranslationSchema.parse(req.body);

      const result = await aiTranslationChecker.checkTranslation(validatedData);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('Check Translation Error:', error);
      
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to check translation',
      });
    }
  }
);

// ============================================
// AI Text-to-Speech Routes
// ============================================

/**
 * POST /api/ai/generate-speech
 * Generate speech audio from text
 * Access: content_manager, admin
 */
const generateSpeechSchema = z.object({
  text: z.string().min(1),
  languageCode: z.string().min(2).max(5),
  voiceGender: z.enum(['MALE', 'FEMALE', 'NEUTRAL']).optional(),
  speakingRate: z.number().min(0.5).max(2.0).optional(),
});

router.post(
  '/generate-speech',
  authenticate,
  requireRole('content_manager', 'admin'),
  async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = generateSpeechSchema.parse(req.body);

      const result = await aiTextToSpeech.generateSpeech(validatedData);

      res.status(200).json({
        success: true,
        data: result,
        message: 'Speech audio generated successfully',
      });
    } catch (error: any) {
      console.error('Generate Speech Error:', error);
      
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate speech',
      });
    }
  }
);

/**
 * POST /api/ai/generate-speech-batch
 * Generate speech for multiple texts
 * Access: content_manager, admin
 */
const generateBatchSpeechSchema = z.object({
  texts: z.array(
    z.object({
      id: z.string(),
      text: z.string().min(1),
      languageCode: z.string().min(2).max(5),
    })
  ).min(1).max(50), // Limit batch size
});

router.post(
  '/generate-speech-batch',
  authenticate,
  requireRole('content_manager', 'admin'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { texts } = generateBatchSpeechSchema.parse(req.body);

      const results = await aiTextToSpeech.generateBatchSpeech(texts);

      res.status(200).json({
        success: true,
        data: results,
        message: `Generated speech for ${Object.keys(results).length}/${texts.length} texts`,
      });
    } catch (error: any) {
      console.error('Generate Batch Speech Error:', error);
      
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate batch speech',
      });
    }
  }
);

/**
 * DELETE /api/ai/speech/:audioUrl
 * Delete generated audio file
 * Access: content_manager, admin
 */
router.delete(
  '/speech',
  authenticate,
  requireRole('content_manager', 'admin'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { audioUrl } = req.body;

      if (!audioUrl) {
        res.status(400).json({
          success: false,
          error: 'Audio URL is required',
        });
        return;
      }

      await aiTextToSpeech.deleteAudio(audioUrl);

      res.status(200).json({
        success: true,
        message: 'Audio deleted successfully',
      });
    } catch (error: any) {
      console.error('Delete Audio Error:', error);

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete audio',
      });
    }
  }
);

export default router;
