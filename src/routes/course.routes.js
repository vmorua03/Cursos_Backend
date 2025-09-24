const express = require('express');
const router = express.Router();

const { 
    createCourse, 
    getAllCourses, 
    getCourseById, 
    updateCourse, 
    deleteCourse  } = require('../controllers/course.controller');

// Importamos nuestros dos middlewares de seguridad
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');


router.post('/', [authenticateToken, isAdmin], createCourse);
router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.put('/:id', [authenticateToken, isAdmin], updateCourse);
router.delete('/:id', [authenticateToken, isAdmin], deleteCourse);


module.exports = router;