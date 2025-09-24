const express = require('express');
const router = express.Router();
const { uploadCertificate, uploadInvoice } = require('../middleware/upload.middleware');
const { uploadInvoicecon , uploadCertificatecon, enrollInCourse , createPaymentIntent, getStudentHistory, verifyClassroomCompletion} = require('../controllers/enrollment.controller');


const { authenticateToken, isStudent, isAdmin } = require('../middleware/auth.middleware');


router.post('/', [authenticateToken, isStudent], enrollInCourse);
router.post('/:enrollmentId/pay', [authenticateToken, isStudent], createPaymentIntent);
router.get('/my-history', [authenticateToken, isStudent], getStudentHistory);
router.post('/:enrollmentId/verify-completion', [authenticateToken, isStudent], verifyClassroomCompletion);
router.post(
  '/:enrollmentId/upload-certificate', 
  [authenticateToken, isAdmin], 
  uploadCertificate.single('certificateFile'), 
  uploadCertificatecon
);

router.post(
  '/:enrollmentId/upload-invoice',
  [authenticateToken, isAdmin],
  uploadInvoice.single('invoiceFile'),
  uploadInvoicecon
);

module.exports = router;