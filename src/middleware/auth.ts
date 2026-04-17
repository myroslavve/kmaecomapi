import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import CONFIG from '../config';
import type { AuthUser } from '../types/auth';

type AuthenticatedRequest = Request & { user?: AuthUser };

export const auth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const { authorization } = req.headers;

  if (
    authorization === undefined ||
    authorization.startsWith('Bearer ') !== true
  ) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authorization.slice(7);

  jwt.verify(token, CONFIG.jwtSecret, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const payload = decoded as AuthUser;
    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };

    next();
  });
};

export const optionalAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const { authorization } = req.headers;

  if (authorization === undefined) {
    next();
    return;
  }

  if (authorization.startsWith('Bearer ') !== true) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authorization.slice(7);

  jwt.verify(token, CONFIG.jwtSecret, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const payload = decoded as AuthUser;
    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
    };

    next();
  });
};
