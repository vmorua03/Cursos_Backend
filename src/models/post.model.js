const { pool } = require('../config/db');

const getAllPosts = async () => {
  const query = `
    SELECT p.id, p.titulo, p.contenido, p.imagen_url, p.fecha_publicacion, u.nombre_completo AS autor
    FROM blog_posts AS p
    JOIN usuarios AS u ON p.autor_id = u.id
    ORDER BY p.fecha_publicacion DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
};

const getPostById = async (id) => {
  const query = `
    SELECT p.id, p.titulo, p.contenido, p.imagen_url, p.fecha_publicacion, u.nombre_completo AS autor
    FROM blog_posts AS p
    JOIN usuarios AS u ON p.autor_id = u.id
    WHERE p.id = $1;
  `;
  const values = [id];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const createPost = async (postData) => {
  const { titulo, contenido, imagen_url, autor_id } = postData;
  const query = `
    INSERT INTO blog_posts (titulo, contenido, imagen_url, autor_id)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const values = [titulo, contenido, imagen_url, autor_id];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const updatePostById = async (id, postData) => {
  const { titulo, contenido, imagen_url } = postData;
  const query = `
    UPDATE blog_posts
    SET
      titulo = COALESCE($1, titulo),
      contenido = COALESCE($2, contenido),
      imagen_url = COALESCE($3, imagen_url)
    WHERE id = $4
    RETURNING *;
  `;
  const values = [titulo, contenido, imagen_url, id];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const deletePostById = async (id) => {
  const query = 'DELETE FROM blog_posts WHERE id = $1 RETURNING *;';
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePostById,
  deletePostById
};