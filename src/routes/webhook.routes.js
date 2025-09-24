const express = require('express');
const router = express.Router();
const { handleOpenpayWebhook } = require('../controllers/webhook.controller');

router.post('/openpay', handleOpenpayWebhook);

module.exports = router;