const { pool } = require('../config/db');

/**
 * Crea una nueva inscripción en la base de datos.
 * @param {number} userId - El ID del usuario que se inscribe.
 * @param {number} courseId - El ID del curso al que se inscribe.
 * @returns {Promise<object>} El objeto de la inscripción creada.
 * @returns {Promise<Array>} Un arreglo con las inscripciones del usuario.
 */
const createEnrollment = async (userId, courseId) => {
  const query = `
    INSERT INTO inscripciones (usuario_id, curso_id)
    VALUES ($1, $2)
    RETURNING *;
  `;
  const values = [userId, courseId];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

/**
 * Busca una inscripción existente para un usuario y un curso específicos.
 * @param {number} userId - El ID del usuario.
 * @param {number} courseId - El ID del curso.
 * @returns {Promise<object|undefined>} El objeto de la inscripción si existe, de lo contrario undefined.
 */
const findEnrollment = async (userId, courseId) => {
  const query = 'SELECT * FROM inscripciones WHERE usuario_id = $1 AND curso_id = $2';
  const values = [userId, courseId];
  const { rows } = await pool.query(query, values);
  return rows[0];
};


const findEnrollmentById = async (enrollmentId) => {
  const query = `
    SELECT
      i.id,
      i.usuario_id,
      i.curso_id,
      i.estado_pago,
      c.nombre AS nombre_curso,
      c.precio AS precio_curso,
      c.classroom_id
    FROM inscripciones AS i
    JOIN cursos AS c ON i.curso_id = c.id
    WHERE i.id = $1;
  `;
  const values = [enrollmentId];
  const { rows } = await pool.query(query, values);
  return rows[0];
};


const findEnrollmentsByUserId = async (userId) => {
  const query = `
    SELECT
      i.id,
      i.estado_pago,
      i.fecha_inscripcion,
      i.certificado_url, 
      i.factura_url,     
      c.nombre AS nombre_curso,
      c.descripcion AS descripcion_curso,
      c.imagen_url AS imagen_curso
    FROM inscripciones AS i
    JOIN cursos AS c ON i.curso_id = c.id
    WHERE i.usuario_id = $1
    ORDER BY i.fecha_inscripcion DESC;
  `;
  const values = [userId];
  const { rows } = await pool.query(query, values);
  return rows;
};

const updateCertificateUrl = async (enrollmentId, certificatePath) => {
  const query = 'UPDATE inscripciones SET certificado_url = $1 WHERE id = $2 RETURNING *';
  const values = [certificatePath, enrollmentId];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const updateInvoiceUrl = async (enrollmentId, invoicePath) => {
  const query = 'UPDATE inscripciones SET factura_url = $1 WHERE id = $2 RETURNING *';
  const values = [invoicePath, enrollmentId];
  const { rows } = await pool.query(query, values);
  return rows[0];
};



module.exports = {
  createEnrollment,
  findEnrollment,
  findEnrollmentById,
  findEnrollmentsByUserId,
  updateCertificateUrl,
  updateInvoiceUrl
};