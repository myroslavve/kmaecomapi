import type { Request, Response } from 'express';

import * as UsersService from '../services/usersService';
import type { AuthUser } from '../types/auth';
import { NotFoundError } from '../errors';
import type { UpdateCurrentUserDto } from '../schemas/users.schema';

type RequestWithUser = Request & { user?: AuthUser };

type UserIdParams = {
  id: string;
};

const getUserFromRequest = (req: RequestWithUser) => {
  if (req.user === undefined) {
    throw new Error('Unauthorized');
  }

  return req.user;
};

export const getCurrentUser = async (req: RequestWithUser, res: Response) => {
  const user = await UsersService.getCurrentUser(getUserFromRequest(req).id);

  if (user === null) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ data: user });
};

export const updateCurrentUser = async (
  req: RequestWithUser & Request<{}, {}, UpdateCurrentUserDto>,
  res: Response,
) => {
  try {
    const user = await UsersService.updateCurrentUser(
      getUserFromRequest(req).id,
      req.body,
    );
    return res.json({ data: user });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    throw error;
  }
};

export const uploadAvatar = async (req: RequestWithUser, res: Response) => {
  if (req.file === undefined) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const avatarUrl = await UsersService.uploadAvatar(
      getUserFromRequest(req).id,
      req.file,
    );
    return res.json({ data: { avatarUrl } });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    throw error;
  }
};

export const deleteAvatar = async (req: RequestWithUser, res: Response) => {
  try {
    await UsersService.deleteAvatar(getUserFromRequest(req).id);
    return res.json({ data: { message: 'Avatar deleted successfully' } });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ error: error.message });
    }

    throw error;
  }
};

export const getUsersList = async (req: Request, res: Response) => {
  const users = await UsersService.getUsersList();
  return res.json({ data: users });
};

export const getUserById = async (
  req: Request<UserIdParams>,
  res: Response,
) => {
  const user = await UsersService.getUserById(req.params.id);

  if (user === null) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ data: user });
};
