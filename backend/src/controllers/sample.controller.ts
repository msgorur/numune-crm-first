import { Request, Response } from 'express';
import { sendNotImplemented } from '../utils/helpers.js';

export class SampleController {
  async list(req: Request, res: Response) {
    return sendNotImplemented(res, 'List samples');
  }

  async create(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create sample');
  }

  async getById(req: Request, res: Response) {
    return sendNotImplemented(res, 'Get sample');
  }

  async update(req: Request, res: Response) {
    return sendNotImplemented(res, 'Update sample');
  }

  async delete(req: Request, res: Response) {
    return sendNotImplemented(res, 'Delete sample');
  }
}

export const sampleController = new SampleController();
