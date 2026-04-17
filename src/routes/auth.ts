import express, { Router } from 'express';

import * as AuthController from '../controllers/authController';
import { validate } from '../middleware/validate';
import {
  loginSchema,
  registerSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
} from '../schemas/auth.schema';

const router = Router();
const jsonParser = express.json();

router.post(
  '/register',
  [jsonParser, validate(registerSchema)],
  AuthController.register,
);
router.post(
  '/login',
  [jsonParser, validate(loginSchema)],
  AuthController.login,
);
router.post(
  '/request-password-reset',
  [jsonParser, validate(requestPasswordResetSchema)],
  AuthController.requestPasswordReset,
);
router.post(
  '/reset-password',
  [jsonParser, validate(resetPasswordSchema)],
  AuthController.resetPassword,
);

export default router;
