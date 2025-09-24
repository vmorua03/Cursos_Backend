const { createUser, findUserByEmail } = require('../models/user.model');
const oAuth2Client = require('../services/google.service'); // Importamos nuestro cliente
const userModel = require('../models/user.model'); 
const bcrypt = require('bcrypt'); // Necesario para comparar contraseñas
const jwt = require('jsonwebtoken'); 

//Controlador para el registor de usuario
const register = async (req, res) => {
    try {
        const { nombreCompleto, nombreUsuario, correo, contrasena, confirmarContrasena } = req.body;


        if (!nombreCompleto || !nombreUsuario || !correo || !contrasena || !confirmarContrasena) {
            return res.status(400).json({ message: "Todos los campos son obligatorios" });
        }

        if( contrasena !== confirmarContrasena) {
            return res.status(400).json({ message: 'Lad contrasenas no coinciden. ' })
        }


        const existingUser = await findUserByEmail(correo);
        if (existingUser) {
            return res.status(409).json({ message: 'El correo electronico ya esta registrado' });
        }

        const newUser = await createUser(nombreCompleto, nombreUsuario, correo, contrasena);

        res.status(201).json({
            message: 'Usuario registrado exitosamente.',
            user: newUser
        });

    } catch (error) {
        console.error('Error en el registro:', error);
        res.status(500).json({ message: 'Hubo un error en el servidor.' });
    }
}

//Controlador para el login
const login = async (req, res) => {
    console.log('1. Petición de login recibida.');
    try {
        const { correo, contrasena } = req.body;

        if (!correo || !contrasena) {
        return res.status(400).json({ message: 'El correo y la contraseña son obligatorios.' });
        }

        const user = await findUserByEmail(correo)
        if(!user) {
             console.log('3. Usuario no encontrado.');
            return res.status(401).json({ message: 'Credenciales invalidad.' })
        }

        const isPasswordCorrect = await bcrypt.compare(contrasena, user.contrasena);
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: 'Credenciales invalidas' })
        }

        console.log('Usuario encontrado para el token:', user); 

        const payload = {
            id: user.id,
            rol: user.rol,
        }

        console.log('Payload que se guardará en el token:', payload);
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.status(200).json({
            message: 'Inicio de sesion exitoso.',
            token: token
        });
    }catch (error){
        console.error('Error en el login:', error);
        res.status(500).json({ message: 'Hubo un error en el servidor.' });
    }
}

const connectGoogleClassroom = async (req, res) => {
  // Definimos los permisos que nuestra aplicación necesita
    const scopes = [
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.students',
    'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
    'https://www.googleapis.com/auth/classroom.rosters.readonly'
    ];

  // Generamos la URL de autorización
  const authorizationUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline', // crucial para obtener el refresh_token
    scope: scopes,
    include_granted_scopes: true,
    // Pasamos el ID del admin logueado para saber a quién pertenecen los tokens
    state: req.user.id.toString(),
    prompt: 'consent',  
  });

  // Redirigimos al administrador a esa URL
  res.redirect(authorizationUrl);
};

//Controlador que Google llama después de la autorización (el "callback")
const googleClassroomCallback = async (req, res) => {
  try {
    console.log('--- Inició el Callback de Google ---');

    const { code, state } = req.query;
    console.log('1. Código de autorización recibido de Google:', code);
    console.log('2. State (userId) recibido:', state);

    if (!code) {
      console.error('Error: No se recibió el código de autorización de Google.');
      return res.status(400).send('Error: No se recibió el código de autorización de Google.');
    }

    console.log('3. Intercambiando el código por tokens...');
    const { tokens } = await oAuth2Client.getToken(code);

    // ¡¡ESTE ES EL CONSOLE.LOG MÁS IMPORTANTE!!
    console.log('4. Tokens recibidos de Google:', tokens);

    const userId = parseInt(state);
    if (isNaN(userId)) {
      console.error('Error: El state recibido no es un ID de usuario válido.');
      return res.status(400).send('Error: El state recibido no es un ID de usuario válido.');
    }

    console.log(`5. Intentando guardar tokens para el usuario con ID: ${userId}`);
    const savedUser = await userModel.saveGoogleTokens(userId, tokens);

    console.log('6. Tokens guardados exitosamente en la base de datos para el usuario:', savedUser);

    res.redirect('http://localhost:5173/admin/dashboard?google-auth=success');

  } catch (error) {
    console.error('--- ERROR EN EL CALLBACK DE GOOGLE ---:', error.response?.data || error.message);
    res.status(500).send('Error durante la autenticación con Google. Revisa la consola del servidor.');
  }
};

module.exports = {
    register,
    login,
    googleClassroomCallback,
    connectGoogleClassroom
};