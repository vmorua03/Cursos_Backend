const { sendContactEmail } = require('../services/email.service');

const handleContactForm = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validación básica
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Todos los campos (nombre, email y mensaje) son obligatorios.' });
    }

    // Llamamos a nuestro servicio para que envíe el correo
    await sendContactEmail({ name, email, message });

    res.status(200).json({ message: 'Mensaje enviado correctamente. Nos pondremos en contacto contigo pronto.' });
  } catch (error) {
    console.error('Error al procesar el formulario de contacto:', error);
    res.status(500).json({ message: 'Hubo un error al enviar el mensaje.' });
  }
};

module.exports = {
  handleContactForm,
};