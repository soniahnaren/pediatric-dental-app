import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, AccessPayload } from '../modules/auth/token.service';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { User, UserRole } from '../modules/users/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: AccessPayload;
      userDoc?: InstanceType<typeof User>;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing access token'));
  }

  const token = header.slice(7);
  const payload = verifyAccessToken(token);
  req.user = payload;
  next();
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new UnauthorizedError());

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError(`Requires role: ${allowedRoles.join(' or ')}`));
    }
    next();
  };
}

export async function loadUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (!req.user) return next(new UnauthorizedError());

  const user = await User.findById(req.user.sub);
  if (!user || user.status !== 'active') {
    return next(new UnauthorizedError('Account inactive or not found'));
  }
  req.userDoc = user;
  next();
}
