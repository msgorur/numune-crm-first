import { Request, Response } from 'express';
import { sendNotImplemented } from '../utils/helpers.js';

export class SeasonController {
  async list(req: Request, res: Response) {
    return sendNotImplemented(res, 'List seasons');
  }
}

export const seasonController = new SeasonController();
