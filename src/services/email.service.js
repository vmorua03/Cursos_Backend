const nodemailer = require('nodemailer');
require('dotenv').config();

// 1. Creamos el "transportador" con la configuración de nuestro servicio de correo
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Envía un correo electrónico con el contenido del formulario de contacto.
 * @param {object} contactData - Datos del formulario { name, email, message }
 */


const sendContactEmail = async (contactData) => {
  const { name, email, message } = contactData;

  const mailOptions = {
    from: `"${name}" <${process.env.EMAIL_USER}>`, // El remitente que verá el admin
    to: process.env.EMAIL_USER, // El correo del admin, donde llegarán los mensajes
    subject: `Nuevo mensaje de contacto de: ${name}`,
    html: `
      <h1>Nuevo Mensaje del Formulario de Contacto</h1>
      <p><strong>Nombre:</strong> ${name}</p>
      <p><strong>Correo del remitente:</strong> ${email}</p>
      <hr>
      <p><strong>Mensaje:</strong></p>
      <p>${message}</p>
    `,
  };

  // Enviamos el correo
  await transporter.sendMail(mailOptions);
};


/**
 * Envía un correo de confirmación de inscripción a un curso.
 * @param {object} student - Objeto del usuario estudiante (con email y nombre).
 * @param {object} course - Objeto del curso (con nombre y codigo_classroom).
 */
const sendEnrollmentConfirmationEmail = async (student, course) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: student.correo,
    subject: `¡Felicidades, te has inscrito en ${course.nombre}!`,
    html: `
      <h1>¡Bienvenido/a al curso, ${student.nombre_completo}!</h1>
      <p>Tu inscripción al curso <strong>${course.nombre}</strong> ha sido exitosa.</p>
      <p>Para acceder al material y las clases, por favor únete a nuestro Google Classroom con el siguiente código:</p>
      <h2>${course.codigo_classroom}</h2>
      <p>¡Mucho éxito!</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};


/**
 * Notifica a un usuario que un nuevo archivo está disponible.
 * @param {object} student - Objeto del usuario estudiante.
 * @param {string} fileType - El tipo de archivo ('Certificado' o 'Factura').
 * @param {string} courseName - El nombre del curso asociado.
 */
const sendFileUploadNotificationEmail = async (student, fileType, courseName) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: student.correo,
    subject: `¡Tu ${fileType} para el curso ${courseName} está listo!`,
    html: `
      <h1>Hola, ${student.nombre_completo}</h1>
      <p>Te informamos que tu <strong>${fileType}</strong> relacionado con el curso <strong>${courseName}</strong> ya ha sido subido a la plataforma.</p>
      <p>Puedes iniciar sesión en tu perfil para descargarlo.</p>
      <p>¡Gracias!</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};


module.exports = {
  sendContactEmail,
  sendEnrollmentConfirmationEmail,
  sendFileUploadNotificationEmail
};