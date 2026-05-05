const amqp = require('amqplib');
const config = require('../config');
const notificationService = require('../services/notificationService');

let connection;
let channel;

async function start(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      connection = await amqp.connect(config.rabbitmqUrl);
      connection.on('error', (err) => console.error('[rabbitmq] connection error', err));
      connection.on('close', () => console.warn('[rabbitmq] connection closed'));

      channel = await connection.createChannel();
      await channel.assertQueue(config.notificationQueue, { durable: true });
      await channel.prefetch(10);

      console.log('[rabbitmq] consumer ready on queue:', config.notificationQueue);

      channel.consume(
        config.notificationQueue,
        (msg) => {
          if (!msg) return;
          try {
            const payload = JSON.parse(msg.content.toString());
            notificationService.notify(payload);
            channel.ack(msg);
          } catch (err) {
            console.error('[rabbitmq] failed to process message', err);
            channel.nack(msg, false, false);
          }
        },
        { noAck: false }
      );

      return;
    } catch (err) {
      console.error(`[rabbitmq] connect attempt ${attempt}/${retries} failed:`, err.message);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function close() {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (err) {
    console.error('[rabbitmq] error on close', err);
  }
}

module.exports = { start, close };
