const Transaction = require('../models/transaction');
const paymentService = require('../services/paymentService');

async function create(req, res) {
  try {
    const { userId, amount, currency, description } = req.body || {};
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'userId is required' });
    }
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'amount must be a positive number' });
    }

    const tx = await paymentService.createTransaction({ userId, amount, currency, description });
    return res.status(202).json({
      id: tx.id,
      status: tx.status,
      message: 'Transação recebida e está sendo processada',
    });
  } catch (err) {
    console.error('[paymentController] create error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
}

async function getById(req, res) {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ error: 'transaction_not_found' });
    return res.json(tx);
  } catch (err) {
    console.error('[paymentController] getById error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
}

async function list(_req, res) {
  try {
    const txs = await Transaction.listAll();
    return res.json(txs);
  } catch (err) {
    console.error('[paymentController] list error', err);
    return res.status(500).json({ error: 'internal_error' });
  }
}

module.exports = { create, getById, list };
