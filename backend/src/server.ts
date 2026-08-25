import http from 'http';
import { Server as SocketServer } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, sequelize } from './config/database';
import { registerAssociations } from './database/models';
import { registerInterviewNamespace } from './sockets/interview.gateway';
import { seedArticulationCurriculum } from './database/seed/seedArticulation';

/**
 * Process entry: DB → seed → Express → HTTP → Socket.IO.
 */
async function bootstrap(): Promise<void> {
  registerAssociations();

  await connectDatabase();
  await sequelize.sync({ alter: env.isDev });
  console.log('[db] Models synchronized');

  await seedArticulationCurriculum();

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketServer(server, {
    cors: {
      origin: env.corsOrigins,
      methods: ['GET', 'POST'],
    },
  });

  registerInterviewNamespace(io.of('/interview'));

  server.listen(env.PORT, env.HOST, () => {
    console.log(`[server] API listening on http://${env.HOST}:${env.PORT}`);
    console.log(`[server] Health: http://127.0.0.1:${env.PORT}/api/v1/health`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
