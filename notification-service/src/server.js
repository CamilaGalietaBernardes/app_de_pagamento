const express = require('express');
const config = require('./config');
const routes = require('./routes');
const consumer = require('./messaging/consumer');

async function bootstrap() {
  await consumer.start();

  const app = express();
  app.use(express.json());
  app.use('/', routes);

  const server = app.listen(config.port, () => {
    console.log(`[notification-service] listening on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[notification-service] received ${signal}, shutting down...`);
    server.close();
    await consumer.close();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[notification-service] failed to start', err);
  process.exit(1);
});
