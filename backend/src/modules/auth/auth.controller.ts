import { Request, Response } from 'express';
import * as authService from './auth.service';
import { asyncHandler } from '../../utils/asyncHandler';

export const signupHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.signup(req.body);

  res.status(201).json({
    success: true,
    data: {
      userId: result.userId,
      message: 'Account created. Please check your email to verify.',
    },
  });
});

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  const userAgent = req.headers['user-agent'] || 'unknown';

  const result = await authService.login(req.body, ip, userAgent);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth',
  });

  res.json({
    success: true,
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (!refreshToken) {
    res.status(401).json({ success: false, error: { code: 'NO_REFRESH_TOKEN', message: 'Refresh token missing' } });
    return;
  }

  const tokens = await authService.refreshTokens(refreshToken);

  res.cookie('refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth',
  });

  res.json({ success: true, data: { accessToken: tokens.accessToken } });
});

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (refreshToken) {
    await authService.logout(refreshToken);
  }
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  res.json({ success: true, data: { message: 'Logged out' } });
});

export const verifyEmailHandler = asyncHandler(async (req: Request, res: Response) => {
  await authService.verifyEmail(req.body.token);
  res.json({ success: true, data: { message: 'Email verified successfully' } });
});

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: { user: req.userDoc } });
});
