import { Request, Response } from 'express';
import { sendNotImplemented } from '../utils/helpers.js';

export class ParameterController {
  async list(req: Request, res: Response) {
    return sendNotImplemented(res, 'List parameters');
  }

  async create(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create parameter');
  }

  async getById(req: Request, res: Response) {
    return sendNotImplemented(res, 'Get parameter by id');
  }

  async update(req: Request, res: Response) {
    return sendNotImplemented(res, 'Update parameter');
  }

  async delete(req: Request, res: Response) {
    return sendNotImplemented(res, 'Delete parameter');
  }

  async listOptions(req: Request, res: Response) {
    return sendNotImplemented(res, 'List parameter options');
  }

  async createOption(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create parameter option');
  }

  async updateOption(req: Request, res: Response) {
    return sendNotImplemented(res, 'Update parameter option');
  }

  async deleteOption(req: Request, res: Response) {
    return sendNotImplemented(res, 'Delete parameter option');
  }
}

export const parameterController = new ParameterController();
