import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';

import CONFIG from '../config';
import prisma from '../lib/prisma';
import { UserRole } from '../generated/prisma/enums';
import { sendMail } from '../utils/sendMail';
import type {
  LoginDto,
  RegisterDto,
  RequestPasswordResetDto,
  ResetPasswordDto,
} from '../schemas/auth.schema';

const sanitizeUser = (user: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
}) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
});

export const register = async (
  req: Request<{}, {}, RegisterDto>,
  res: Response,
) => {
  const { name, email, password } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser !== null) {
    return res.status(400).json({ error: 'Email is already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const createdUser = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: UserRole.USER,
    },
  });

  return res.status(201).json({
    data: sanitizeUser(createdUser),
  });
};

export const login = async (req: Request<{}, {}, LoginDto>, res: Response) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (user === null) {
    return res.status(401).json({ error: 'Email or password is incorrect' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Email or password is incorrect' });
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    CONFIG.jwtSecret,
    {
      expiresIn: CONFIG.jwtExpiresIn as StringValue,
    },
  );

  return res.json({
    token,
    user: sanitizeUser(user),
  });
};

export const requestPasswordReset = async (
  req: Request<{}, {}, RequestPasswordResetDto>,
  res: Response,
) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });

  if (user !== null) {
    const token = jwt.sign(
      {
        email: user.email,
        type: 'password_reset',
      },
      CONFIG.jwtSecret,
      {
        expiresIn: '15m',
      },
    );

    await sendMail({
      to: user.email,
      subject: 'Password reset request',
      text: `Use this token to reset your password: ${token}`,
    });
  }

  return res.json({
    message: 'If the email is registered, reset instructions have been sent.',
  });
};

export const resetPassword = async (
  req: Request<{}, {}, ResetPasswordDto>,
  res: Response,
) => {
  const { token, password } = req.body;

  try {
    const decoded = jwt.verify(token, CONFIG.jwtSecret) as {
      email?: string;
      type?: string;
    };

    if (decoded.email === undefined || decoded.type !== 'password_reset') {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const user = await prisma.user.findUnique({
      where: { email: decoded.email },
    });
    if (user === null) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return res.json({ message: 'Password has been reset successfully' });
  } catch {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }
};
