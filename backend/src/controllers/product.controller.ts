import { Request, Response } from 'express';
import { sendNotImplemented } from '../utils/helpers.js';

export class ProductController {
  async list(req: Request, res: Response) {
    return sendNotImplemented(res, 'List products');
  }

  async getById(req: Request, res: Response) {
    return sendNotImplemented(res, 'Get product');
  }

  async create(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create product');
  }

  async createSeason(req: Request, res: Response) {
    return sendNotImplemented(res, 'Create product season');
  }
}

export const productController = new ProductController();
