import { NextFunction, Request, Response } from 'express';
import {
  CreateParameterInput,
  CreateParameterOptionInput,
  UpdateParameterInput,
  UpdateParameterOptionInput,
  parameterService,
} from '../services/parameter.service.js';
import { sendSuccess } from '../utils/helpers.js';
import { HttpError } from '../utils/errors.js';

const parseId = (value: string | undefined, label: string): number => {
  if (!value) {
    throw new HttpError(400, `${label} is required`);
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `${label} must be a positive integer`);
  }
  return parsed;
};

const validateParameterPayload = (body: Record<string, unknown>, isUpdate = false) => {
  const payload: UpdateParameterInput | CreateParameterInput = {};

  if (!isUpdate || typeof body.name !== 'undefined') {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      throw new HttpError(400, 'name is required and must be a non-empty string');
    }
    payload.name = body.name.trim();
  }

  if (!isUpdate || typeof body.slug !== 'undefined') {
    if (typeof body.slug !== 'string' || body.slug.trim().length === 0) {
      throw new HttpError(400, 'slug is required and must be a non-empty string');
    }
    payload.slug = body.slug.trim();
  }

  if (!isUpdate || typeof body.is_multi !== 'undefined') {
    if (typeof body.is_multi !== 'boolean') {
      throw new HttpError(400, 'is_multi must be a boolean');
    }
    payload.is_multi = body.is_multi;
  }

  if (!isUpdate || typeof body.is_required !== 'undefined') {
    if (typeof body.is_required !== 'boolean') {
      throw new HttpError(400, 'is_required must be a boolean');
    }
    payload.is_required = body.is_required;
  }

  if (typeof body.sort_order !== 'undefined') {
    const sortOrder = Number(body.sort_order);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      throw new HttpError(400, 'sort_order must be a non-negative integer');
    }
    payload.sort_order = sortOrder;
  }

  if (typeof body.is_active !== 'undefined') {
    if (typeof body.is_active !== 'boolean') {
      throw new HttpError(400, 'is_active must be a boolean');
    }
    payload.is_active = body.is_active;
  }

  return payload;
};

const validateOptionPayload = (
  body: Record<string, unknown>,
  { isUpdate = false }: { isUpdate?: boolean } = {}
) => {
  const payload: UpdateParameterOptionInput | CreateParameterOptionInput = {};

  if (!isUpdate || typeof body.value !== 'undefined') {
    if (typeof body.value !== 'string' || body.value.trim().length === 0) {
      throw new HttpError(400, 'value is required and must be a non-empty string');
    }
    payload.value = body.value.trim();
  }

  if (typeof body.sort_order !== 'undefined') {
    const sortOrder = Number(body.sort_order);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      throw new HttpError(400, 'sort_order must be a non-negative integer');
    }
    payload.sort_order = sortOrder;
  }

  if (typeof body.is_active !== 'undefined') {
    if (typeof body.is_active !== 'boolean') {
      throw new HttpError(400, 'is_active must be a boolean');
    }
    payload.is_active = body.is_active;
  }

  return payload;
};

export class ParameterController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const parameters = await parameterService.getAllParameters();
      return sendSuccess(res, parameters);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = validateParameterPayload(req.body);
      const parameter = await parameterService.createParameter(payload as CreateParameterInput);
      return sendSuccess(res, parameter, 201);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const parameter = await parameterService.getParameter(id);
      return sendSuccess(res, parameter);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const payload = validateParameterPayload(req.body, true);
      const parameter = await parameterService.updateParameter(id, payload);
      return sendSuccess(res, parameter);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const parameter = await parameterService.deleteParameter(id);
      return sendSuccess(res, parameter);
    } catch (error) {
      next(error);
    }
  }

  async listOptions(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const options = await parameterService.getOptions(id);
      return sendSuccess(res, options);
    } catch (error) {
      next(error);
    }
  }

  async listOptionsBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      if (!slug || slug.trim().length === 0) {
        throw new HttpError(400, 'slug is required');
      }
      const options = await parameterService.getOptionsBySlug(slug.trim());
      return sendSuccess(res, options);
    } catch (error) {
      next(error);
    }
  }

  async createOption(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const payload = validateOptionPayload(req.body);
      const option = await parameterService.createOption(
        id,
        payload as CreateParameterOptionInput
      );
      return sendSuccess(res, option, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateOption(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const optionId = parseId(req.params.optionId, 'Option id');
      const payload = validateOptionPayload(req.body, { isUpdate: true });
      const option = await parameterService.updateOption(id, optionId, payload);
      return sendSuccess(res, option);
    } catch (error) {
      next(error);
    }
  }

  async deleteOption(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id, 'Parameter id');
      const optionId = parseId(req.params.optionId, 'Option id');
      const option = await parameterService.deleteOption(id, optionId);
      return sendSuccess(res, option);
    } catch (error) {
      next(error);
    }
  }
}

export const parameterController = new ParameterController();
