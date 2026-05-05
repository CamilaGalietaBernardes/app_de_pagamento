const { v4: uuidv4 } = require('uuid');
const Transaction = require('../models/transaction');
const rabbit = require('../messaging/rabbitmq');
const config = require('../config');

async function createTransaction(input) {
  const id = uuidv4();
  const tx = await Transaction.create({
    id,
    userId: input.userId,
    amount: input.amount,
    currency: input.currency,
    description: input.description,
  });

  await rabbit.publish(config.notificationQueue, {
    event: 'TRANSACTION_RECEIVED',
    transactionId: tx.id,
    userId: tx.user_id,
    amount: Number(tx.amount),
    currency: tx.currency,
    status: tx.status,
    occurredAt: new Date().toISOString(),
  });

  setTimeout(() => {
    confirmTransaction(tx.id).catch((err) =>
      console.error('[paymentService] failed to confirm transaction', tx.id, err)
    );
  }, config.confirmationDelayMs);

  return tx;
}

async function confirmTransaction(id) {
  const updated = await Transaction.updateStatus(id, Transaction.STATUS.SUCCESS);
  if (!updated) {
    console.warn('[paymentService] transaction not found for confirmation', id);
    return null;
  }

  await rabbit.publish(config.notificationQueue, {
    event: 'TRANSACTION_CONFIRMED',
    transactionId: updated.id,
    userId: updated.user_id,
    amount: Number(updated.amount),
    currency: updated.currency,
    status: updated.status,
    occurredAt: new Date().toISOString(),
  });

  return updated;
}

module.exports = { createTransaction, confirmTransaction };
