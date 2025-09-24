const testimonialModel = require('../models/testimonial.model');
const enrollmentModel = require('../models/enrollment.model'); // ¡Importante!

const createTestimonial = async (req, res) => {
  try {
    const { calificacion, comentario, curso_id } = req.body;
    const autor_id = req.user.id;

    if (!calificacion || !curso_id) {
      return res.status(400).json({ message: 'La calificación y el ID del curso son obligatorios.' });
    }

    // --- REGLA DE NEGOCIO ---
    // Verificamos si el usuario está realmente inscrito en el curso.
    const enrollment = await enrollmentModel.findEnrollment(autor_id, curso_id);
    if (!enrollment) {
      return res.status(403).json({ message: 'No puedes dejar un testimonio de un curso en el que no estás inscrito.' });
    }
    // Podríamos añadir una lógica extra: if (enrollment.estado_pago !== 'pagado') { ... }

    const newTestimonial = await testimonialModel.createTestimonial({
      calificacion,
      comentario,
      autor_id,
      curso_id,
    });

    res.status(201).json({ message: 'Testimonio creado exitosamente.', testimonial: newTestimonial });
  } catch (error) {
    // Manejo de error para la restricción UNIQUE de la base de datos
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Ya has dejado un testimonio para este curso.' });
    }
    console.error('Error al crear el testimonio:', error);
    res.status(500).json({ message: 'Error al crear el testimonio.' });
  }
};

const getAllTestimonials = async (req, res) => {
  try {
    // Leemos el filtro opcional ?courseId=... de la URL
    const { courseId } = req.query;
    const testimonials = await testimonialModel.getAllTestimonials({ courseId });
    res.status(200).json(testimonials);
  } catch (error) {
    console.error('Error al obtener los testimonios:', error);
    res.status(500).json({ message: 'Error al obtener los testimonios.' });
  }
};

const deleteTestimonial = async (req, res) => {
  try {
    const { id: testimonialId } = req.params;
    const { id: userId, rol: userRol } = req.user;

    const testimonial = await testimonialModel.getTestimonialById(testimonialId);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonio no encontrado.' });
    }

    // Verificación de Permisos: Debe ser el autor O un administrador
    if (testimonial.autor_id !== userId && userRol !== 'administrador') {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este testimonio.' });
    }

    await testimonialModel.deleteTestimonialById(testimonialId);
    res.status(200).json({ message: 'Testimonio eliminado exitosamente.' });
  } catch (error) {
    console.error('Error al eliminar el testimonio:', error);
    res.status(500).json({ message: 'Error al eliminar el testimonio.' });
  }
};

const updateTestimonial = async (req, res) => {
  try {
    const { id: testimonialId } = req.params;
    const { id: userId } = req.user; // ID del usuario logueado

    const testimonial = await testimonialModel.getTestimonialById(testimonialId);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonio no encontrado.' });
    }

    // Verificación de Permiso: Solo el autor original puede editar.
    if (testimonial.autor_id !== userId) {
      return res.status(403).json({ message: 'No tienes permiso para editar este testimonio.' });
    }

    const updatedTestimonial = await testimonialModel.updateTestimonialById(testimonialId, req.body);
    res.status(200).json({ message: 'Testimonio actualizado.', testimonial: updatedTestimonial });
  } catch (error) {
    console.error('Error al actualizar el testimonio:', error);
    res.status(500).json({ message: 'Error al actualizar el testimonio.' });
  }
};



module.exports = {
  createTestimonial,  
  createTestimonial,
  getAllTestimonials, 
  deleteTestimonial,
  updateTestimonial
};