import { Router } from 'express';
import { parameterController } from '../controllers/parameter.controller.js';

const router = Router();

router.get('/', (req, res, next) => parameterController.list(req, res, next));
router.get('/slug/:slug/options', (req, res, next) =>
  parameterController.listOptionsBySlug(req, res, next)
);
router.get('/:id', (req, res, next) => parameterController.getById(req, res, next));
router.post('/', (req, res, next) => parameterController.create(req, res, next));
router.put('/:id', (req, res, next) => parameterController.update(req, res, next));
router.delete('/:id', (req, res, next) => parameterController.delete(req, res, next));

router.get('/:id/options', (req, res, next) => parameterController.listOptions(req, res, next));
router.post('/:id/options', (req, res, next) => parameterController.createOption(req, res, next));
router.put('/:id/options/:optionId', (req, res, next) =>
  parameterController.updateOption(req, res, next)
);
router.delete('/:id/options/:optionId', (req, res, next) =>
  parameterController.deleteOption(req, res, next)
);

export default router;
