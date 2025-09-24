const express = require('express');
const router = express.Router();
const { register, login, connectGoogleClassroom, googleClassroomCallback } = require('../controllers/auth.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/google/connect', [authenticateToken, isAdmin], connectGoogleClassroom);
router.get('/google/callback', googleClassroomCallback);

module.exports = router;