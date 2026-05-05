const express = require('express');
const config = require('./config');
const routes = require('./routes');
const { ensureSchema } = require('./db/pool');
const rabbit = require('./messaging/rabbitmq');

async function bootstrap() {
  await ensureSchema();
  await rabbit.connect();

  const app = express();
  app.use(express.json());
  app.use('/', routes);

  const server = app.listen(config.port, () => {
    console.log(`[payment-service] listening on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[payment-service] received ${signal}, shutting down...`);
    server.close();
    await rabbit.close();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[payment-service] failed to start', err);
  process.exit(1);
});
