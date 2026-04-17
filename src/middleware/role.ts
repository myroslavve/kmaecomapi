import type { NextFunction, Request, Response } from 'express';

import { UserRole } from '../generated/prisma/enums';
import type { AuthUser } from '../types/auth';

type AuthenticatedRequest = Request & { user?: AuthUser };

export const requireRole = (...roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.user === undefined) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (roles.includes(req.user.role) !== true) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    next();
  };
};
