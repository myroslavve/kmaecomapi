import express, { Router } from 'express';

import * as UsersController from '../controllers/usersController';
import { auth } from '../middleware/auth';
import { requireRole } from '../middleware/role';
import { upload } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { UserRole } from '../generated/prisma/enums';
import { updateCurrentUserSchema } from '../schemas/users.schema';

const router = Router();
const jsonParser = express.json();

router.get('/me', auth, UsersController.getCurrentUser);
router.put(
  '/me',
  [auth, jsonParser, validate(updateCurrentUserSchema)],
  UsersController.updateCurrentUser,
);
router.post(
  '/me/avatar',
  [auth, upload.single('avatar')],
  UsersController.uploadAvatar,
);
router.delete('/me/avatar', auth, UsersController.deleteAvatar);

router.get(
  '/',
  [auth, requireRole(UserRole.ADMIN)],
  UsersController.getUsersList,
);
router.get(
  '/:id',
  [auth, requireRole(UserRole.ADMIN)],
  UsersController.getUserById,
);

export default router;
