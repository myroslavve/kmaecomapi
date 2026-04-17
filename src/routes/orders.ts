import express, { Router } from 'express';

import * as OrdersController from '../controllers/ordersController';
import { auth } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { validate } from '../middleware/validate';
import { UserRole } from '../generated/prisma/enums';
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from '../schemas/orders.schema';

const router = Router();
const jsonParser = express.json();

router.get('/', auth, OrdersController.getOrdersList);
router.get('/:id', auth, OrdersController.getOrderById);
router.post(
  '/',
  [auth, jsonParser, validate(createOrderSchema)],
  OrdersController.createOrder,
);
router.patch(
  '/:id',
  [
    auth,
    requireRole(UserRole.ADMIN),
    jsonParser,
    validate(updateOrderStatusSchema),
  ],
  OrdersController.updateOrderStatus,
);

export default router;
