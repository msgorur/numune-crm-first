import { Router } from 'express';
import { seasonController } from '../controllers/season.controller.js';

const router = Router();

router.get('/', (req, res) => seasonController.list(req, res));

export default router;
