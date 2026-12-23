import { Request, Response, NextFunction } from 'express';
import { auth } from '../config/firebase';
import { AppError } from '../utils/AppError';

export interface AuthRequest extends Request {
  body: any;
  params: any;
  query: any;
  headers: any;
  user?: {
    uid: string;
    email?: string;
    emailVerified?: boolean;
  };
}

/**
 * Verify Firebase ID token from Authorization header
 */
export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }

    const token = authHeader.split('Bearer ')[1];
    
    const decodedToken = await auth.verifyIdToken(token);
    
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified
    };
    
    next();
  } catch (error: any) {
    if (error.code === 'auth/id-token-expired') {
      next(new AppError('Token expired', 401));
    } else if (error.code === 'auth/argument-error') {
      next(new AppError('Invalid token', 401));
    } else {
      next(new AppError('Authentication failed', 401));
    }
  }
};
