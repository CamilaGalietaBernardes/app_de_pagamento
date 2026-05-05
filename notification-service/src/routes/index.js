const express = require('express');
const notificationController = require('../controllers/notificationController');

const router = express.Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.post('/notifications', notificationController.notifyManually);
router.get('/notifications', notificationController.history);

module.exports = router;
