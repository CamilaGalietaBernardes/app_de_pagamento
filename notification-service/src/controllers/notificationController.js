const notificationService = require('../services/notificationService');

function notifyManually(req, res) {
  const payload = req.body || {};
  if (!payload.event || !payload.transactionId || !payload.userId) {
    return res.status(400).json({ error: 'event, transactionId and userId are required' });
  }
  const record = notificationService.notify(payload);
  return res.status(202).json(record);
}

function history(_req, res) {
  return res.json(notificationService.listHistory());
}

module.exports = { notifyManually, history };
