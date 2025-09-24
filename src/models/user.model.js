const { pool } = require('../config/db');
const bcrypt = require('bcrypt');


const createUser = async (nombreCompleto, nombreUsuario, RTCPeerConnectionIceErrorEvent, contrasena) => {
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    const query = `
    INSERT INTO usuarios (nombre_completo, nombre_usuario, correo, contrasena, rol)
    VALUES ($1, $2, $3, $4, 'alumno')
    RETURNING id, nombre_usuario, correo, rol;
    `;

    const values = [nombreCompleto, nombreUsuario, RTCPeerConnectionIceErrorEvent, hashedPassword];

    const { rows } = await pool.query(query, values);

    return rows[0]
};

const findUserById = async (id) => {
    const query = 'SELECT id, nombre_completo, nombre_usuario, correo, rol FROM usuarios WHERE id = $1';
    const values = [id];
    const { rows } = await pool.query(query, values);
    return rows[0];
};

//Funcion para buscar un usuario por su correo electronico
const findUserByEmail = async (correo) => {
  const query = 'SELECT * FROM usuarios WHERE correo = $1';
  const values = [correo];

  const { rows } = await pool.query(query, values);

  // Si encuentra un usuario, lo devuelve. Si no, devuelve undefined.
  return rows[0];
};

//Función para guardar los tokens de Google de un usuario
const saveGoogleTokens = async (userId, tokens) => {
  // Nos aseguramos de tomar ambos tokens del objeto
  const { access_token, refresh_token } = tokens;

  const query = `
    UPDATE usuarios
    SET google_access_token = $1, google_refresh_token = $2
    WHERE id = $3
    RETURNING id, nombre_completo;
  `;

  // Pasamos los dos tokens y el id del usuario en el orden correcto
  const values = [access_token, refresh_token, userId];

  const { rows } = await pool.query(query, values);
  return rows[0];
};

const findAdmin = async () => {
  const query = "SELECT * FROM usuarios WHERE rol = 'administrador' LIMIT 1";
  const { rows } = await pool.query(query);
return rows[0];   
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    saveGoogleTokens,
    findAdmin
};