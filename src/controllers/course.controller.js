const courseModel = require('../models/course.model');

const createCourse = async (req, res) => {
  try {
    const { nombre, descripcion, imagen_url, codigo_classroom, precio, classroom_id } = req.body;

    // Validación: ahora classroom_id también es obligatorio
    if (!nombre || !descripcion || !codigo_classroom || !precio || !classroom_id) {
      return res.status(400).json({ message: 'Los campos nombre, descripción, código de classroom, precio y classroom_id son obligatorios.' });
    }

    const newCourse = await courseModel.createCourse({
      nombre,
      descripcion,
      imagen_url: imagen_url || null,
      codigo_classroom,
      precio,
      classroom_id, 
    });

    res.status(201).json({ message: 'Curso creado exitosamente', course: newCourse });
  } catch (error) {
    console.error('Error al crear el curso:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const getAllCourses = async (req, res) => {
  try {
    const courses = await courseModel.getAllCourses();
    res.status(200).json(courses);
  } catch (error) {
    console.error('Error al obtener los cursos:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const getCourseById = async (req, res) => {
  try {
    // Obtenemos el ID de los parámetros de la URL (ej: /courses/1 -> id = 1)
    const { id } = req.params;

    const course = await courseModel.getCourseById(id);

    // Si el curso no existe, devolvemos un error 404 "No encontrado"
    if (!course) {
      return res.status(404).json({ message: 'Curso no encontrado.' });
    }

    // Si el curso existe, lo devolvemos
    res.status(200).json(course);
  } catch (error) {
    console.error('Error al obtener el curso por ID:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const courseData = req.body;

    // Primero, verificamos si el curso existe
    const existingCourse = await courseModel.getCourseById(id);
    if (!existingCourse) {
      return res.status(404).json({ message: 'Curso no encontrado.' });
    }

    const updatedCourse = await courseModel.updateCourseById(id, courseData);
    res.status(200).json({ message: 'Curso actualizado exitosamente', course: updatedCourse });
  } catch (error) {
    console.error('Error al actualizar el curso:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCourse = await courseModel.deleteCourseById(id);

    // Si la función del modelo no devolvió nada, significa que no se encontró el curso
    if (!deletedCourse) {
      return res.status(404).json({ message: 'Curso no encontrado.' });
    }

    res.status(200).json({ message: 'Curso eliminado exitosamente', course: deletedCourse });
  } catch (error) {
    console.error('Error al eliminar el curso:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse
};