import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import { env } from '../../config/env';
import { redis } from '../../config/redis';
import { UnauthorizedError } from '../../utils/errors';
import { generateSecureToken } from '../../utils/encryption';

export interface AccessPayload extends JwtPayload {
  sub: string;
  role: 'parent' | 'dentist' | 'admin' | 'super_admin';
  email: string;
  sid: string;
}

export interface RefreshPayload extends JwtPayload {
  sub: string;
  sid: string;
  jti: string;
}

const REFRESH_PREFIX = 'refresh:';
const BLOCKLIST_PREFIX = 'blocklist:';

export function signAccessToken(payload: Omit<AccessPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY,
    issuer: 'dentibuddy',
    audience: 'dentibuddy-client',
  } as SignOptions);
}

export async function signRefreshToken(userId: string, sessionId: string): Promise<string> {
  const jti = generateSecureToken(16);

  const token = jwt.sign({ sub: userId, sid: sessionId, jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
    issuer: 'dentibuddy',
  } as SignOptions);

  const ttlSeconds = parseExpiryToSeconds(env.JWT_REFRESH_EXPIRY);
  await redis.set(`${REFRESH_PREFIX}${jti}`, userId, 'EX', ttlSeconds);

  return token;
}

export function verifyAccessToken(token: string): AccessPayload {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: 'dentibuddy',
      audience: 'dentibuddy-client',
    }) as AccessPayload;
  } catch {
    throw new UnauthorizedError('Invalid or expired access token');
  }
}

export async function verifyRefreshToken(token: string): Promise<RefreshPayload> {
  let decoded: RefreshPayload;
  try {
    decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, { issuer: 'dentibuddy' }) as RefreshPayload;
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const stored = await redis.get(`${REFRESH_PREFIX}${decoded.jti}`);
  if (!stored || stored !== decoded.sub) {
    throw new UnauthorizedError('Refresh token revoked or replayed');
  }
  return decoded;
}

export async function revokeRefreshToken(jti: string): Promise<void> {
  await redis.del(`${REFRESH_PREFIX}${jti}`);
}

export async function blocklistAccessToken(jti: string, expiresInSec: number): Promise<void> {
  await redis.set(`${BLOCKLIST_PREFIX}${jti}`, '1', 'EX', expiresInSec);
}

export async function isAccessTokenBlocklisted(jti: string): Promise<boolean> {
  const exists = await redis.exists(`${BLOCKLIST_PREFIX}${jti}`);
  return exists === 1;
}

function parseExpiryToSeconds(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return value * multipliers[unit];
}
