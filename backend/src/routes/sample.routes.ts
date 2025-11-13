import { Router } from 'express';
import { sampleController } from '../controllers/sample.controller.js';

const router = Router();

router.get('/', (req, res) => sampleController.list(req, res));
router.post('/', (req, res) => sampleController.create(req, res));
router.get('/:id', (req, res) => sampleController.getById(req, res));
router.put('/:id', (req, res) => sampleController.update(req, res));
router.delete('/:id', (req, res) => sampleController.delete(req, res));

export default router;
