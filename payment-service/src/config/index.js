module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  databaseUrl: process.env.DATABASE_URL || 'postgres://payment:payment@localhost:5432/payment_db',
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
  notificationQueue: process.env.NOTIFICATION_QUEUE || 'notification.queue',
  confirmationDelayMs: parseInt(process.env.CONFIRMATION_DELAY_MS || '2000', 10),
};
