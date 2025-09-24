const axios = require('axios');
const enrollmentModel = require('../models/enrollment.model');
const courseModel = require('../models/course.model'); 

const { google } = require('googleapis');
const oAuth2Client = require('../services/google.service');
const emailService = require('../services/email.service');
const userModel = require('../models/user.model');


const { findUserById } = require('../models/user.model');

const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    if (!courseId) {
      return res.status(400).json({ message: 'Se requiere el ID del curso (courseId).' });
    }

    const courseExists = await courseModel.getCourseById(courseId);
    if (!courseExists) {
      return res.status(404).json({ message: 'El curso en el que intentas inscribirte no existe.' });
    }

    const existingEnrollment = await enrollmentModel.findEnrollment(userId, courseId);
    if (existingEnrollment) {
      return res.status(409).json({ message: 'Ya te encuentras inscrito en este curso.' });
    }

    const newEnrollment = await enrollmentModel.createEnrollment(userId, courseId);

    const student = await userModel.findUserById(userId);
    if (student &&courseExists){
      await emailService.sendEnrollmentConfirmationEmail(student, courseExists);
    }

    res.status(201).json({ message: 'Inscripción realizada exitosamente.', enrollment: newEnrollment });

  } catch (error) {
    console.error('Error en la inscripción:', error)            
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const createPaymentIntent = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user.id;

    // --- Validaciones (estas se quedan igual) ---
    const enrollment = await enrollmentModel.findEnrollmentById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ message: 'Inscripción no encontrada.' });
    }
    if (enrollment.usuario_id !== userId) {
      return res.status(403).json({ message: 'No tienes permiso para pagar esta inscripción.' });
    }
    if (enrollment.estado_pago !== 'pendiente') {
      return res.status(409).json({ message: `Esta inscripción ya tiene un estado de '${enrollment.estado_pago}'.` });
    }
    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    // --- Lógica de Pago con la API de Openpay ---

    // 1. Definimos la URL del endpoint de Checkout de Openpay (Sandbox)
    const openpayUrl = `https://sandbox-api.openpay.mx/v1/${process.env.OPENPAY_MERCHANT_ID}/checkouts`;

    // 2. Creamos el cuerpo de la petición (el payload) según la documentación
    const checkoutData = {
      amount: parseFloat(enrollment.precio_curso), 
      currency: 'MXN', 
      description: `Inscripcion para el curso en Sitio web`,
      order_id: `enrollment-${enrollment.id}-${Date.now()}`,
      redirect_url: 'http://localhost:5173/payment-success', // URL del frontend a la que volverá el usuario
      customer: {
        name: user.nombre_completo,
        email: user.correo,
      }
    };

    // 3. Configuramos la autenticación. La Llave Privada se usa para la autenticación básica.
    const config = {
      headers: {
        'Content-Type': 'application/json',
        // El 'user' para la autenticación es la Llave Privada, y la contraseña se deja vacía.
        'Authorization': `Basic ${Buffer.from(process.env.OPENPAY_PRIVATE_KEY + ':').toString('base64')}`
      }
    };

    console.log('Enviando este payload a Openpay:', JSON.stringify(checkoutData, null, 2));
    // 4. Hacemos la petición POST usando axios
    const response = await axios.post(openpayUrl, checkoutData, config);
    const checkoutResponse = response.data;

    // 5. Devolvemos la URL de pago que viene en la respuesta
    res.status(200).json({ paymentUrl: checkoutResponse.url });

  } catch (error) {
    // Manejo de errores mejorado para axios
    console.error('Error al crear el checkout de Openpay:', error.response ? error.response.data : error.message);
    res.status(500).json({ 
      message: 'Error al comunicarse con el servicio de pagos.',
      error: error.response ? error.response.data : 'Error desconocido'
    });
  }
};

const getStudentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await enrollmentModel.findEnrollmentsByUserId(userId);
    res.status(200).json(history);
  } catch (error) {
    console.error('Error al obtener el historial del alumno:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};


const verifyClassroomCompletion = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const studentUserId = req.user.id;

    const adminUser = await userModel.findAdmin();
    if (!adminUser) {
      return res.status(500).json({ message: "Error de configuración: No se encontró un administrador con cuenta de Google conectada." });
    }

    const enrollment = await enrollmentModel.findEnrollmentById(enrollmentId);
    if (!enrollment || enrollment.usuario_id !== studentUserId) {
      return res.status(404).json({ message: 'Inscripción no válida o no encontrada.' });
    }
    if (!enrollment.classroom_id) {
        return res.status(404).json({ message: "Este curso no está sincronizado con Google Classroom (falta el classroom_id)." });
    }

    const studentUser = await userModel.findUserById(studentUserId);
    if (!studentUser) {
        return res.status(404).json({ message: "No se encontró el perfil del estudiante." });
    }

    // Decodificamos el ID de Classroom de Base64 a un string normal
    const decodedClassroomId = Buffer.from(enrollment.classroom_id, 'base64').toString('ascii');
    console.log(`ID de Classroom decodificado para la API: ${decodedClassroomId}`);

    oAuth2Client.setCredentials({
      refresh_token: adminUser.google_refresh_token,
    });
    const classroom = google.classroom({ version: 'v1', auth: oAuth2Client });

    const courseWorkResponse = await classroom.courses.courseWork.list({
      courseId: decodedClassroomId,
    });

    const finalAssignment = courseWorkResponse.data.courseWork?.find(
      (cw) => cw.title === 'Entrega Final para Certificado'
    );

    if (!finalAssignment) {
      return res.status(404).json({ message: "No se encontró la tarea 'Entrega Final para Certificado' en el curso de Classroom." });
    }

    const submissionResponse = await classroom.courses.courseWork.studentSubmissions.list({
      courseId: decodedClassroomId,
      courseWorkId: finalAssignment.id,
      userId: studentUser.correo,
    });

    const submission = submissionResponse.data.studentSubmissions?.[0];

    if (submission && (submission.state === 'TURNED_IN' || submission.state === 'RETURNED')) {
      res.status(200).json({ isCompleted: true, message: '¡Felicidades! Se ha verificado la finalización del curso.' });
    } else {
      res.status(200).json({ isCompleted: false, message: 'Aún no se registra la entrega de la tarea final en Google Classroom.' });
    }

  } catch (error) {
    const googleError = error.response?.data?.error;
    const errorMessage = googleError ? `Error de Google API: ${googleError.message} (Status: ${googleError.status})` : error.message;
    console.error('Error detallado al verificar con Google Classroom:', errorMessage);
    res.status(500).json({ 
      message: 'Hubo un error al comunicarse con la API de Google Classroom.',
      error_details: errorMessage 
    });
  }
};

const uploadCertificatecon = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    // Si no se subió ningún archivo, multer no lo procesará y req.file no existirá
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha subido ningún archivo.' });
    }

    // Construimos la URL pública del archivo
    // req.file.filename es el nombre único que generamos en la configuración de multer
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/certificates/${req.file.filename}`;

    // Guardamos la URL en la base de datos
    const updatedEnrollment = await enrollmentModel.updateCertificateUrl(enrollmentId, fileUrl);

    if (!updatedEnrollment) {
      return res.status(404).json({ message: 'Inscripción no encontrada.' });
    }

    const student = await userModel.findUserById(updatedEnrollment.usuario_id);
    const course = await courseModel.getCourseById(updatedEnrollment.curso_id);
    await emailService.sendFileUploadNotificationEmail(student, 'Certificado', course.nombre);

    res.status(200).json({ 
      message: 'Certificado subido exitosamente.', 
      enrollment: updatedEnrollment 
    });

  } catch (error) {
    console.error('Error al subir el certificado:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const uploadInvoicecon = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'No se ha subido ningún archivo.' });
    }

    // Construimos la URL pública del archivo, incluyendo la subcarpeta
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/invoices/${req.file.filename}`;

    // Guardamos la URL en la base de datos
    const updatedEnrollment = await enrollmentModel.updateInvoiceUrl(enrollmentId, fileUrl);

    if (!updatedEnrollment) {
      return res.status(404).json({ message: 'Inscripción no encontrada.' });
    }

    const student = await userModel.findUserById(updatedEnrollment.usuario_id);
    const course = await courseModel.getCourseById(updatedEnrollment.curso_id);
    await emailService.sendFileUploadNotificationEmail(student, 'Factura', course.nombre);

    res.status(200).json({ 
      message: 'Factura subida exitosamente.', 
      enrollment: updatedEnrollment 
    });

  } catch (error) {
    console.error('Error al subir la factura:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};




module.exports = {
  enrollInCourse,
  createPaymentIntent,
  getStudentHistory,
  verifyClassroomCompletion,
  uploadCertificatecon,
  uploadInvoicecon
};