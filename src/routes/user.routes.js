const express = require('express');
const router = express.Router();

const { getProfile } = require('../controllers/user.controller');
const { authenticateToken } = require('../middleware/auth.middleware');


router.get('/profile', authenticateToken, getProfile);

module.exports = router;