import { Router } from 'express';
import productRoutes from './product.routes.js';
import parameterRoutes from './parameter.routes.js';
import seasonRoutes from './season.routes.js';
import colorRoutes from './color.routes.js';
import sampleRoutes from './sample.routes.js';

const router = Router();

router.use('/products', productRoutes);
router.use('/parameters', parameterRoutes);
router.use('/seasons', seasonRoutes);
router.use('/colors', colorRoutes);
router.use('/samples', sampleRoutes);

export default router;
