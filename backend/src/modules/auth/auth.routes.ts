import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate.middleware';
import { authenticate, loadUser } from '../../middleware/auth.middleware';
import {
  signupSchema,
  loginSchema,
  refreshSchema,
  verifyEmailSchema,
} from './auth.schema';
import {
  signupHandler,
  loginHandler,
  refreshHandler,
  logoutHandler,
  verifyEmailHandler,
  meHandler,
} from './auth.controller';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many login attempts. Try again later.' } },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many signups from this IP.' } },
});

router.post('/signup', signupLimiter, validate(signupSchema), signupHandler);
router.post('/login', loginLimiter, validate(loginSchema), loginHandler);
router.post('/refresh', validate(refreshSchema.partial()), refreshHandler);
router.post('/logout', logoutHandler);
router.post('/verify-email', validate(verifyEmailSchema), verifyEmailHandler);
router.get('/me', authenticate, loadUser, meHandler);

export default router;
