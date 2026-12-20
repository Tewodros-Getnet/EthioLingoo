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

    // Calculate XP (base 10 XP per lesson)
    let earnedXP = isPassed ? 10 : 3; // 3 XP if failed

    // Bonus XP for perfect score
    if (score === 100) {
      earnedXP = 15;
    }

    // Check if first completion
    const existingProgress = await db
      .collection('lessonProgress')
      .where('profileId', '==', userId)
      .where('lessonId', '==', lessonId)
      .where('status', '==', 'completed')
      .limit(1)
      .get();

    const isFirstCompletion = existingProgress.empty && isPassed;

    // Batch write for atomic update
    const batch = db.batch();

    // 1. Create progress record
    const progressRef = db.collection('lessonProgress').doc();
    batch.set(progressRef, {
      progressId: progressRef.id,
      profileId: userId,
      lessonId,
      score,
      status: isPassed ? 'completed' : 'inProgress',
      completedAt: isPassed ? FieldValue.serverTimestamp() : null,
      attempts: 1, // Could track this better
      createdAt: FieldValue.serverTimestamp(),
    });

    // 2. Create XP transaction (only for first completion)
    if (isFirstCompletion) {
      const xpRef = db.collection('xpTransactions').doc();
      batch.set(xpRef, {
        transactionId: xpRef.id,
        profileId: userId,
        languageId: lessonData.languageId || 'unknown',
        amount: earnedXP,
        reason: 'lesson_completion',
        lessonId,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    // 3. Update or create streak
    const streakRef = db.collection('streaks').doc(userId);
    const streakDoc = await streakRef.get();
    
    const today = new Date().toISOString().split('T')[0];
    
    let newStreak = 1;
    if (streakDoc.exists) {
      const streakData = streakDoc.data()!;
      const lastQualifiedDate = streakData.lastQualifiedDate;
      
      if (lastQualifiedDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (lastQualifiedDate === yesterdayStr) {
          newStreak = (streakData.currentCount || 0) + 1; // Continue streak
        } else {
          newStreak = 1; // Reset streak
        }
        
        batch.set(streakRef, {
          profileId: userId,
          currentCount: newStreak,
          lastQualifiedDate: today,
          updatedAt: FieldValue.serverTimestamp(),
        }, { merge: true });
      } else {
        newStreak = streakData.currentCount || 1;
      }
    } else {
      batch.set(streakRef, {
        profileId: userId,
        currentCount: 1,
        lastQualifiedDate: today,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();

    return {
      passed: isPassed,
      score,
      xpEarned: isFirstCompletion ? earnedXP : 0,
      newStreak,
      isFirstCompletion,
      message: isPassed ? 'Lesson completed successfully!' : 'Keep practicing!'
    };
  }

  /**
   * Get user's progress for a specific lesson
   */
  async getLessonProgress(userId: string, lessonId: string) {
    const progressQuery = await db
      .collection('lessonProgress')
      .where('profileId', '==', userId)
      .where('lessonId', '==', lessonId)
      .orderBy('completedAt', 'desc')
      .limit(1)
      .get();

    if (progressQuery.empty) {
      return null;
    }

    return progressQuery.docs[0].data();
  }

  /**
   * Get user's total XP (sum of all XP transactions)
   */
  async getUserTotalXP(userId: string): Promise<number> {
    const xpQuery = await db
      .collection('xpTransactions')
      .where('profileId', '==', userId)
      .get();

    let totalXP = 0;
    xpQuery.docs.forEach(doc => {
      totalXP += doc.data().amount || 0;
    });

    return totalXP;
  }

  /**
   * Get user's current streak
   */
  async getUserStreak(userId: string): Promise<number> {
    const streakDoc = await db.collection('streaks').doc(userId).get();
    
    if (!streakDoc.exists) {
      return 0;
    }

    const streakData = streakDoc.data()!;
    const today = new Date().toISOString().split('T')[0];
    const lastQualifiedDate = streakData.lastQualifiedDate;

    // Check if streak is still valid (today or yesterday)
    if (lastQualifiedDate === today) {
      return streakData.currentCount || 0;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (lastQualifiedDate === yesterdayStr) {
      return streakData.currentCount || 0;
    }

    // Streak expired
    return 0;
  }
}
