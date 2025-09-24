const express = require('express');
const router = express.Router();
const { createTestimonial, getAllTestimonials, deleteTestimonial, updateTestimonial } = require('../controllers/testimonial.controller');
const { authenticateToken, isStudent } = require('../middleware/auth.middleware');

// Ruta para que un alumno cree un nuevo testimonio
router.post('/', [authenticateToken, isStudent], createTestimonial);
router.get('/', getAllTestimonials);
router.delete('/:id', authenticateToken, deleteTestimonial);
router.put('/:id', authenticateToken, updateTestimonial);


module.exports = router;