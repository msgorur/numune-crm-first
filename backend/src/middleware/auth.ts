import { NextFunction, Request, Response } from 'express';

export const authMiddleware = (_req: Request, _res: Response, next: NextFunction) => {
  // Authentication will be implemented in future steps
  next();
};
