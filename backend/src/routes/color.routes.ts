import { Router } from 'express';
import { colorController } from '../controllers/color.controller.js';

const router = Router();

router.get('/', (req, res) => colorController.list(req, res));
router.post('/', (req, res) => colorController.create(req, res));
router.put('/:id', (req, res) => colorController.update(req, res));
router.delete('/:id', (req, res) => colorController.delete(req, res));

export default router;
