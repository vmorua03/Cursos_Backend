const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

const testConnection = async () => {
  try {
    const response = await pool.query('SELECT NOW()');
    console.log('¡Conexión exitosa a la base de datos!', response.rows[0].now);
  } catch (error) {
    console.error('Error al conectar con la base de datos:', error);
  }
};


module.exports = {
  pool,
  testConnection,
};