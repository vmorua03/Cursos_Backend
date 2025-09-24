const { pool } = require('../config/db');

const createTestimonial = async (testimonialData) => {
  const { calificacion, comentario, autor_id, curso_id } = testimonialData;
  const query = `
    INSERT INTO testimonios (calificacion, comentario, autor_id, curso_id)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const values = [calificacion, comentario, autor_id, curso_id];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const getAllTestimonials = async ({ courseId }) => {
  let query = `
    SELECT t.id, t.calificacion, t.comentario, t.fecha_publicacion, u.nombre_completo AS autor
    FROM testimonios AS t
    JOIN usuarios AS u ON t.autor_id = u.id
  `;
  const values = [];

  // Si se proporciona un courseId, lo añadimos como filtro
  if (courseId) {
    query += ' WHERE t.curso_id = $1';
    values.push(courseId);
  }

  query += ' ORDER BY t.fecha_publicacion DESC;';

  const { rows } = await pool.query(query, values);
  return rows;
};

const getTestimonialById = async (id) => {
  const query = 'SELECT * FROM testimonios WHERE id = $1';
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

const deleteTestimonialById = async (id) => {
  const query = 'DELETE FROM testimonios WHERE id = $1 RETURNING *;';
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

const updateTestimonialById = async (id, data) => {
  const { calificacion, comentario } = data;
  const query = `
    UPDATE testimonios
    SET
      calificacion = COALESCE($1, calificacion),
      comentario = COALESCE($2, comentario)
    WHERE id = $3
    RETURNING *;
  `;
  const values = [calificacion, comentario, id];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

module.exports = {
  createTestimonial,
  getAllTestimonials,
  getTestimonialById,
  deleteTestimonialById,
  updateTestimonialById
};