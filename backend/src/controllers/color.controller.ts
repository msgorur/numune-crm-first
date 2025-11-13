import { Request, Response } from 'express';
import { sendNotImplemented } from '../utils/helpers.js';

export class ColorController {
  async list(req: Request, res: Response) {
    return sendNotImplemented(res, 'List colors');
  }

  async create(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create color');
  }

  async update(req: Request, res: Response) {
    return sendNotImplemented(res, 'Update color');
  }

  async delete(req: Request, res: Response) {
    return sendNotImplemented(res, 'Delete color');
  }
}

export const colorController = new ColorController();
