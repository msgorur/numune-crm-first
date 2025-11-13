import { Response } from 'express';
import { ApiResponse } from './types.js';

export const sendSuccess = <T>(res: Response, data: T, status = 200) => {
  const payload: ApiResponse<T> = { success: true, data, error: null };
  return res.status(status).json(payload);
};

export const sendError = (res: Response, message: string, status = 400) => {
  const payload: ApiResponse<null> = { success: false, data: null, error: message };
  return res.status(status).json(payload);
};

export const sendNotImplemented = (res: Response, feature: string) => {
  return sendError(res, `${feature} not implemented`, 501);
};
