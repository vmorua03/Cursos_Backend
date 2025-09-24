const express = require('express');
const router = express.Router();
const { handleContactForm } = require('../controllers/contact.controller');

// Esta ruta es pública, no necesita autenticación
router.post('/', handleContactForm);

module.exports = router;