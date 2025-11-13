import { NextFunction, Request, Response } from 'express';

export type ValidationFunction = (req: Request) => void | Promise<void>;

export const validate = (validationFn: ValidationFunction) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await validationFn(req);
      next();
    } catch (error) {
      next(error);
    }
  };
};
