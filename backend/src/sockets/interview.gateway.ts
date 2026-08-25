import { Namespace, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthPayload } from '../shared/middleware/authenticate';
import { interviewService } from '../modules/interview/interview.service';

interface JoinPayload {
  sessionId: number;
}

interface TextAnswerPayload {
  sessionId: number;
  text: string;
}

/**
 * Socket.IO /interview namespace.
 * Primary realtime channel for turn status; answers can also go via REST.
 * Auth: handshake.auth.token = JWT access token.
 */
export function registerInterviewNamespace(nsp: Namespace): void {
  nsp.use((socket, next) => {
    try {
      const token =
        (socket.handshake.auth?.token as string | undefined) ||
        (typeof socket.handshake.headers.authorization === 'string'
          ? socket.handshake.headers.authorization.replace(/^Bearer\s+/i, '')
          : undefined);

      if (!token) {
        next(new Error('Unauthorized'));
        return;
      }

      const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  nsp.on('connection', (socket: Socket) => {
    console.log(`[socket:/interview] connected ${socket.id}`);

    socket.on('session:join', async (payload: JoinPayload) => {
      try {
        const user = socket.data.user as AuthPayload;
        const detail = await interviewService.getSessionDetail(payload.sessionId, user.userId);
        const room = roomName(payload.sessionId);
        await socket.join(room);

        const opening = detail.turns.find((t) => t.role === 'ai');
        socket.emit('session:ready', {
          session: detail.session,
          openingTurn: opening ?? null,
          turns: detail.turns,
        });
      } catch (err) {
        emitError(socket, err);
      }
    });

    socket.on('user:text', async (payload: TextAnswerPayload) => {
      try {
        const user = socket.data.user as AuthPayload;
        const room = roomName(payload.sessionId);
        socket.emit('turn:processing', { status: 'thinking' });

        const result = await interviewService.processAnswer(
          payload.sessionId,
          user.userId,
          payload.text,
        );

        nsp.to(room).emit('turn:result', result);
        if (result.shouldEnd) {
          const detail = await interviewService.getSessionDetail(payload.sessionId, user.userId);
          nsp.to(room).emit('session:ended', { report: detail.report, session: detail.session });
        }
      } catch (err) {
        emitError(socket, err);
      }
    });

    socket.on('session:end', async (payload: JoinPayload) => {
      try {
        const user = socket.data.user as AuthPayload;
        const detail = await interviewService.endSession(payload.sessionId, user.userId);
        nsp.to(roomName(payload.sessionId)).emit('session:ended', {
          report: detail.report,
          session: detail.session,
        });
      } catch (err) {
        emitError(socket, err);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[socket:/interview] disconnected ${socket.id}`);
    });
  });
}

function roomName(sessionId: number): string {
  return `interview:${sessionId}`;
}

function emitError(socket: Socket, err: unknown): void {
  const message = err instanceof Error ? err.message : 'Socket error';
  socket.emit('error', { code: 'INTERVIEW_SOCKET_ERROR', message });
}
