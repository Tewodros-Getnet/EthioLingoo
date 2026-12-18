import { Response, NextFunction } from 'express';
import { db } from '../config/firebase';
import { AppError } from '../utils/AppError';
import { AuthRequest } from './auth.middleware';

export type UserRole = 'learner' | 'content_manager' | 'admin';

/**
 * Check if user has required role
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      // Check adminRoles collection
      const roleDoc = await db.collection('adminRoles').doc(req.user.uid).get();
      
      if (!roleDoc.exists) {
        // Default role is learner
        if (!allowedRoles.includes('learner')) {
          throw new AppError('Insufficient permissions', 403);
        }
        next();
        return;
      }

      const userRole = roleDoc.data()?.role as UserRole;
      
      if (!allowedRoles.includes(userRole)) {
        throw new AppError('Insufficient permissions', 403);
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if user account is active
 */
export const requireActiveAccount = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const userDoc = await db.collection('users').doc(req.user.uid).get();
    
    if (!userDoc.exists) {
      throw new AppError('User not found', 404);
    }

    const userData = userDoc.data();
    
    if (userData?.accountStatus === 'suspended') {
      throw new AppError('Account is suspended', 403);
    }
    
    next();
  } catch (error) {
    next(error);
  }
};
