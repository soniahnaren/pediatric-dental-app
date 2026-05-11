import { Server as SocketServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../modules/auth/token.service';
import { logger } from '../config/logger';

interface AuthedSocket extends Socket {
  userId?: string;
  role?: string;
}

export function registerSocketHandlers(io: SocketServer): void {
  io.use((socket: AuthedSocket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization as string | undefined)?.slice(7);

      if (!token) return next(new Error('Missing token'));

      const payload = verifyAccessToken(token);
      socket.userId = payload.sub;
      socket.role = payload.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthedSocket) => {
    logger.info({ userId: socket.userId, role: socket.role }, 'Socket connected');

    socket.join(`user:${socket.userId}`);
    socket.join(`role:${socket.role}`);

    socket.on('teledentistry:join', (sessionId: string) => {
      socket.join(`tele:${sessionId}`);
      socket.to(`tele:${sessionId}`).emit('teledentistry:peer-joined', { userId: socket.userId });
    });

    socket.on('teledentistry:signal', (payload: { sessionId: string; signal: unknown }) => {
      socket.to(`tele:${payload.sessionId}`).emit('teledentistry:signal', {
        from: socket.userId,
        signal: payload.signal,
      });
    });

    socket.on('chat:message', (payload: { to: string; message: string }) => {
      io.to(`user:${payload.to}`).emit('chat:message', {
        from: socket.userId,
        message: payload.message,
        at: new Date().toISOString(),
      });
    });

    socket.on('disconnect', (reason) => {
      logger.info({ userId: socket.userId, reason }, 'Socket disconnected');
    });
  });
}

export function emitToUser(io: SocketServer, userId: string, event: string, data: unknown): void {
  io.to(`user:${userId}`).emit(event, data);
}
