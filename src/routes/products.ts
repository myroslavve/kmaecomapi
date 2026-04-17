import express, { Router } from 'express';

import * as ProductsController from '../controllers/productsController';
import { auth, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { validate } from '../middleware/validate';
import { UserRole } from '../generated/prisma/enums';
import {
  createProductSchema,
  updateProductSchema,
} from '../schemas/products.schema';

const router = Router();
const jsonParser = express.json();

router.get('/', optionalAuth, ProductsController.getProductsList);
router.get('/:id', optionalAuth, ProductsController.getProductById);
router.post(
  '/',
  [
    auth,
    requireRole(UserRole.ADMIN),
    jsonParser,
    validate(createProductSchema),
  ],
  ProductsController.createProduct,
);
router.put(
  '/:id',
  [
    auth,
    requireRole(UserRole.ADMIN),
    jsonParser,
    validate(updateProductSchema),
  ],
  ProductsController.updateProduct,
);
router.delete(
  '/:id',
  [auth, requireRole(UserRole.ADMIN)],
  ProductsController.deleteProduct,
);

export default router;
