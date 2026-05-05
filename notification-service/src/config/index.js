module.exports = {
  port: parseInt(process.env.PORT || '3001', 10),
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
  notificationQueue: process.env.NOTIFICATION_QUEUE || 'notification.queue',
};
