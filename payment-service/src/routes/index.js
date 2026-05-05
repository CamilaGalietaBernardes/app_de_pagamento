const express = require('express');
const paymentController = require('../controllers/paymentController');

const router = express.Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.post('/transactions', paymentController.create);
router.get('/transactions', paymentController.list);
router.get('/transactions/:id', paymentController.getById);

module.exports = router;
