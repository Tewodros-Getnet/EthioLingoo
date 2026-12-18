import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { config } from '../config/environment';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
    return;
  }

  // Unexpected errors
  console.error('❌ Unexpected error:', err);
  
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    ...(config.nodeEnv === 'development' && { 
      originalError: err.message,
      stack: err.stack 
    })
  });
};
