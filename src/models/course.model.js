const { pool } = require('../config/db');

// Función para insertar un nuevo curso en la base de datos
const createCourse = async ({ nombre, descripcion, imagen_url, codigo_classroom, precio, classroom_id }) => {
  const query = `
    INSERT INTO cursos (nombre, descripcion, imagen_url, codigo_classroom, precio, classroom_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
  const values = [nombre, descripcion, imagen_url, codigo_classroom, precio, classroom_id];

  const { rows } = await pool.query(query, values);
  return rows[0];
};

const getAllCourses = async () => {
  const query = 'SELECT * FROM cursos ORDER BY id ASC'; // Ordenamos por ID ascendente
  const { rows } = await pool.query(query);
  return rows;
};

const getCourseById = async (id) => {
  const query = 'SELECT * FROM cursos WHERE id = $1';
  const values = [id];

  const { rows } = await pool.query(query, values);
  // rows[0] devolverá el objeto del curso si lo encuentra, o undefined si no.
  return rows[0];
};

const updateCourseById = async (id, courseData) => {
  const { nombre, descripcion, imagen_url, codigo_classroom, precio } = courseData;
  const query = `
    UPDATE cursos
    SET
      nombre = COALESCE($1, nombre),
      descripcion = COALESCE($2, descripcion),
      imagen_url = COALESCE($3, imagen_url),
      codigo_classroom = COALESCE($4, codigo_classroom),
      precio = COALESCE($5, precio)
    WHERE id = $6
    RETURNING *;
  `;
  const values = [nombre, descripcion, imagen_url, codigo_classroom, precio, id];

  const { rows } = await pool.query(query, values);
  return rows[0];
};

const deleteCourseById = async (id) => {
  const query = 'DELETE FROM cursos WHERE id = $1 RETURNING *';
  const values = [id];

  const { rows } = await pool.query(query, values);
  return rows[0];
};


module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourseById,
  deleteCourseById
};