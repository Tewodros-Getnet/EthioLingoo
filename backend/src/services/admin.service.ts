import { db, auth } from '../config/firebase';
import { AppError } from '../utils/AppError';
import { FieldValue } from 'firebase-admin/firestore';
import { UserRole } from '../middleware/authorization.middleware';

export class AdminService {
  /**
   * Assign role to user
   */
  async assignRole(userId: string, role: UserRole) {
    const validRoles: UserRole[] = ['learner', 'content_manager', 'admin'];
    
    if (!validRoles.includes(role)) {
      throw new AppError('Invalid role', 400);
    }

    // Verify user exists
    try {
      await auth.getUser(userId);
    } catch (error) {
      throw new AppError('User not found', 404);
    }

    await db.collection('adminRoles').doc(userId).set({
      userId,
      role,
      assignedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  }

  /**
   * Revoke role (revert to default learner)
   */
  async revokeRole(userId: string) {
    await db.collection('adminRoles').doc(userId).delete();
  }

  /**
   * Suspend user account
   */
  async suspendAccount(userId: string, reason: string) {
    // Disable Firebase Auth
    await auth.updateUser(userId, { disabled: true });

    // Update Firestore user document
    await db.collection('users').doc(userId).update({
      accountStatus: 'suspended',
      suspendedAt: FieldValue.serverTimestamp(),
      suspensionReason: reason
    });
  }

  /**
   * Reactivate suspended account
   */
  async reactivateAccount(userId: string) {
    // Enable Firebase Auth
    await auth.updateUser(userId, { disabled: false });

    // Update Firestore user document
    await db.collection('users').doc(userId).update({
      accountStatus: 'active',
      reactivatedAt: FieldValue.serverTimestamp(),
      suspensionReason: FieldValue.delete()
    });
  }
}
