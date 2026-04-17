import prisma from '../lib/prisma';
import { NotFoundError } from '../errors';
import { deleteAvatarByUrl, saveAvatar } from '../utils/avatarStorage';
import type { UpdateCurrentUserDto } from '../schemas/users.schema';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true,
};

export const getUsersList = async () => {
  return prisma.user.findMany({
    select: safeUserSelect,
    orderBy: { createdAt: 'desc' },
  });
};

export const getUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: safeUserSelect,
  });
};

export const getCurrentUser = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: safeUserSelect,
  });
};

export const updateCurrentUser = async (
  id: string,
  payload: UpdateCurrentUserDto,
) => {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });
  if (existing === null) {
    throw new NotFoundError('User not found');
  }

  return prisma.user.update({
    where: { id },
    data: payload,
    select: safeUserSelect,
  });
};

export const uploadAvatar = async (
  userId: string,
  file: Express.Multer.File,
) => {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarUrl: true },
  });

  if (currentUser === null) {
    throw new NotFoundError('User not found');
  }

  if (currentUser.avatarUrl !== null) {
    await deleteAvatarByUrl(currentUser.avatarUrl);
  }

  const avatarUrl = await saveAvatar(userId, file);

  await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
  });

  return avatarUrl;
};

export const deleteAvatar = async (userId: string) => {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarUrl: true },
  });

  if (currentUser === null) {
    throw new NotFoundError('User not found');
  }

  if (currentUser.avatarUrl === null) {
    throw new NotFoundError('No avatar to delete');
  }

  await deleteAvatarByUrl(currentUser.avatarUrl);

  await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: null },
  });
};
