const { google } = require('googleapis');
require('dotenv').config();

// Creamos un cliente de OAuth2 con las credenciales que obtuvimos de Google Cloud
const oAuth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

module.exports = oAuth2Client;