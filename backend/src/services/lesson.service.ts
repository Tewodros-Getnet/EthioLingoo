import { db } from '../config/firebase';
import { AppError } from '../utils/AppError';
import { FieldValue } from 'firebase-admin/firestore';

interface CompleteLessonData {
  userId: string;
  lessonId: string;
  score: number;
  timeSpent: number;
  answers: Array<{ questionId: string; correct: boolean }>;
}

export class LessonService {
  /**
   * Complete lesson and update user progress, XP, and streak
   */
  async completeLesson(data: CompleteLessonData) {
    const { userId, lessonId, score, timeSpent, answers } = data;

    // Get lesson data
    const lessonDoc = await db.collection('lessons').doc(lessonId).get();
    if (!lessonDoc.exists) {
      throw new AppError('Lesson not found', 404);
    }

    const lessonData = lessonDoc.data()!;
    const isPassed = score >= 60; // Passing threshold

    // Calculate XP
    const baseXP = lessonData.xpReward || 10;
    let earnedXP = isPassed ? baseXP : Math.floor(baseXP * 0.3); // 30% XP if failed

    // Bonus XP for perfect score
    if (score === 100) {
      earnedXP = Math.floor(earnedXP * 1.5);
    }

    // Check if first completion
    const existingProgress = await db
      .collection('userProgress')
      .where('userId', '==', userId)
      .where('lessonId', '==', lessonId)
      .limit(1)
      .get();

    const isFirstCompletion = existingProgress.empty;

    // Batch write for atomic update
    const batch = db.batch();

    // 1. Create/update progress record
    const progressRef = db.collection('userProgress').doc();
    batch.set(progressRef, {
      userId,
      lessonId,
      unitId: lessonData.unitId,
      levelId: lessonData.levelId,
      languageId: lessonData.languageId,
      status: isPassed ? 'completed' : 'failed',
      score,
      answers,
      timeSpent,
      xpEarned: earnedXP,
      completedAt: FieldValue.serverTimestamp(),
      isFirstCompletion
    });

    // 2. Update user stats
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      throw new AppError('User not found', 404);
    }

    const userData = userDoc.data()!;
    const today = new Date().toISOString().split('T')[0];
    const lastActivityDate = userData.lastActivityDate;
    
    // Calculate streak
    let newStreak = userData.currentStreak || 0;
    if (lastActivityDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (lastActivityDate === yesterdayStr) {
        newStreak += 1; // Continue streak
      } else {
        newStreak = 1; // Reset streak
      }
    }

    const longestStreak = Math.max(userData.longestStreak || 0, newStreak);

    batch.update(userRef, {
      totalXP: FieldValue.increment(earnedXP),
      currentStreak: newStreak,
      longestStreak,
      lastActivityDate: today,
      updatedAt: FieldValue.serverTimestamp(),
      ...(isPassed && isFirstCompletion && {
        lessonsCompleted: FieldValue.increment(1)
      })
    });

    // 3. If passed and first completion, unlock next lesson
    if (isPassed && isFirstCompletion) {
      const nextLessonQuery = await db
        .collection('lessons')
        .where('unitId', '==', lessonData.unitId)
        .where('orderIndex', '==', lessonData.orderIndex + 1)
        .limit(1)
        .get();

      if (!nextLessonQuery.empty) {
        const nextLessonId = nextLessonQuery.docs[0].id;
        const unlockedRef = db.collection('unlockedContent').doc();
        batch.set(unlockedRef, {
          userId,
          contentId: nextLessonId,
          contentType: 'lesson',
          unlockedAt: FieldValue.serverTimestamp()
        });
      }
    }

    await batch.commit();

    return {
      passed: isPassed,
      score,
      xpEarned: earnedXP,
      newStreak,
      message: isPassed ? 'Lesson completed successfully!' : 'Keep practicing!'
    };
  }

  /**
   * Get user's progress for a specific lesson
   */
  async getLessonProgress(userId: string, lessonId: string) {
    const progressQuery = await db
      .collection('userProgress')
      .where('userId', '==', userId)
      .where('lessonId', '==', lessonId)
      .orderBy('completedAt', 'desc')
      .limit(1)
      .get();

    if (progressQuery.empty) {
      return null;
    }

    return progressQuery.docs[0].data();
  }
}
