import speakeasy from 'speakeasy';
import { User, IUser } from '../users/user.model';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
} from './token.service';
import { generateSecureToken } from '../../utils/encryption';
import { ConflictError, UnauthorizedError, BadRequestError } from '../../utils/errors';
import { SignupInput, LoginInput } from './auth.schema';
import { logger } from '../../config/logger';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthResult extends AuthTokens {
  user: Pick<IUser, '_id' | 'email' | 'fullName' | 'role' | 'mfaEnabled'>;
}

export async function signup(input: SignupInput): Promise<{ userId: string; verificationToken: string }> {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const verificationToken = generateSecureToken(32);

  const user = await User.create({
    email: input.email,
    passwordHash: input.password,
    fullName: input.fullName,
    phone: input.phone,
    role: input.role,
    status: 'pending',
    emailVerificationToken: verificationToken,
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  logger.info({ userId: user._id, role: user.role }, 'New user registered');

  return { userId: user._id.toString(), verificationToken };
}

export async function login(input: LoginInput, ip: string, userAgent: string): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email }).select(
    '+passwordHash +mfaSecret +emailVerificationToken'
  );

  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  if (user.isLocked()) {
    throw new UnauthorizedError('Account temporarily locked due to failed attempts. Try again later.');
  }

  if (user.status !== 'active') {
    if (user.status === 'pending') {
      throw new UnauthorizedError('Please verify your email before logging in');
    }
    throw new UnauthorizedError('Account suspended');
  }

  const isValid = await user.comparePassword(input.password);
  if (!isValid) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockedUntil = new Date(Date.now() + LOCKOUT_MS);
      logger.warn({ userId: user._id, ip }, 'Account locked after failed attempts');
    }
    await user.save();
    throw new UnauthorizedError('Invalid credentials');
  }

  if (user.mfaEnabled) {
    if (!input.mfaToken) {
      throw new BadRequestError('MFA token required');
    }
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret!,
      encoding: 'base32',
      token: input.mfaToken,
      window: 1,
    });
    if (!verified) throw new UnauthorizedError('Invalid MFA token');
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = undefined;
  user.lastLoginAt = new Date();
  await user.save();

  const sessionId = generateSecureToken(16);

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
    sid: sessionId,
  });
  const refreshToken = await signRefreshToken(user._id.toString(), sessionId);

  logger.info({ userId: user._id, ip, userAgent }, 'User logged in');

  return {
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      mfaEnabled: user.mfaEnabled,
    },
  };
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const payload = await verifyRefreshToken(refreshToken);

  await revokeRefreshToken(payload.jti);

  const user = await User.findById(payload.sub);
  if (!user || user.status !== 'active') {
    throw new UnauthorizedError('User not found or inactive');
  }

  const newAccess = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
    sid: payload.sid,
  });
  const newRefresh = await signRefreshToken(user._id.toString(), payload.sid);

  return { accessToken: newAccess, refreshToken: newRefresh };
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    const payload = await verifyRefreshToken(refreshToken);
    await revokeRefreshToken(payload.jti);
  } catch {
  }
}

export async function verifyEmail(token: string): Promise<void> {
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw new BadRequestError('Invalid or expired verification token');

  user.emailVerified = true;
  user.status = 'active';
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
}
