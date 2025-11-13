import { Router } from 'express';
import { parameterController } from '../controllers/parameter.controller.js';

const router = Router();

router.get('/', (req, res) => parameterController.list(req, res));
router.post('/', (req, res) => parameterController.create(req, res));
router.get('/:id', (req, res) => parameterController.getById(req, res));
router.put('/:id', (req, res) => parameterController.update(req, res));
router.delete('/:id', (req, res) => parameterController.delete(req, res));

router.get('/:slug/options', (req, res) => parameterController.listOptions(req, res));
router.post('/:id/options', (req, res) => parameterController.createOption(req, res));
router.put('/options/:optionId', (req, res) => parameterController.updateOption(req, res));
router.delete('/options/:optionId', (req, res) => parameterController.deleteOption(req, res));

export default router;
