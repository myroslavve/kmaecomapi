import { Router } from 'express';

import authRoutes from './auth';
import productsRoutes from './products';
import usersRoutes from './users';
import ordersRoutes from './orders';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productsRoutes);
router.use('/users', usersRoutes);
router.use('/orders', ordersRoutes);

export default router;
