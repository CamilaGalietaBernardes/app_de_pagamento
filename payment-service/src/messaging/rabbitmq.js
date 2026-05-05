const amqp = require('amqplib');
const config = require('../config');

let connection;
let channel;

async function connect(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      connection = await amqp.connect(config.rabbitmqUrl);
      connection.on('error', (err) => console.error('[rabbitmq] connection error', err));
      connection.on('close', () => console.warn('[rabbitmq] connection closed'));

      channel = await connection.createChannel();
      await channel.assertQueue(config.notificationQueue, { durable: true });
      console.log('[rabbitmq] connected and queue asserted:', config.notificationQueue);
      return channel;
    } catch (err) {
      console.error(`[rabbitmq] connect attempt ${attempt}/${retries} failed:`, err.message);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function publish(queue, message) {
  if (!channel) throw new Error('RabbitMQ channel is not initialized');
  const payload = Buffer.from(JSON.stringify(message));
  return channel.sendToQueue(queue, payload, { persistent: true, contentType: 'application/json' });
}

async function close() {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (err) {
    console.error('[rabbitmq] error on close', err);
  }
}

module.exports = { connect, publish, close };
