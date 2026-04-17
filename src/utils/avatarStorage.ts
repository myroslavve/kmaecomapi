import path from 'node:path';
import fs from 'node:fs/promises';

import CONFIG from '../config';

const avatarsRelativeDir = 'avatars';
const uploadAbsoluteDir = path.resolve(process.cwd(), CONFIG.uploadDir);
const avatarsAbsoluteDir = path.join(uploadAbsoluteDir, avatarsRelativeDir);

const ensureUploadDirectories = async () => {
  await fs.mkdir(avatarsAbsoluteDir, { recursive: true });
};

const getFileExtension = (mimeType: string) => {
  if (mimeType === 'image/jpeg') {
    return 'jpg';
  }

  if (mimeType === 'image/png') {
    return 'png';
  }

  return 'bin';
};

export const saveAvatar = async (userId: string, file: Express.Multer.File) => {
  await ensureUploadDirectories();

  const extension = getFileExtension(file.mimetype);
  const filename = `${userId}-${Date.now()}-${Math.round(Math.random() * 1e5)}.${extension}`;
  const absolutePath = path.join(avatarsAbsoluteDir, filename);

  await fs.writeFile(absolutePath, file.buffer);

  return `/uploads/${avatarsRelativeDir}/${filename}`;
};

export const deleteAvatarByUrl = async (avatarUrl: string) => {
  if (!avatarUrl.startsWith('/uploads/avatars/')) {
    return;
  }

  const fileName = path.basename(avatarUrl);
  const absolutePath = path.join(avatarsAbsoluteDir, fileName);

  try {
    await fs.unlink(absolutePath);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== 'ENOENT') {
      throw error;
    }
  }
};
