import { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../utils/types.js';

export const notFoundHandler = (req: Request, res: Response) => {
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: `Route ${req.originalUrl} not found`,
  };
  res.status(404).json(response);
};

export const errorHandler = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  const message = error instanceof Error ? error.message : 'Internal server error';
  const status = error instanceof Error && (error as any).status ? (error as any).status : 500;
  const response: ApiResponse<null> = {
    success: false,
    data: null,
    error: message,
  };
  if (process.env.NODE_ENV !== 'test') {
    console.error('Error handling request', { path: req.originalUrl, error });
  }
  res.status(status).json(response);
};
