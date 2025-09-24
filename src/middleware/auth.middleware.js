const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1];
  if (!token && req.query.token) {
    token = req.query.token; // Ahora esto es válido
  }

  if (token == null) {
    return res.status(401).json({ message: 'Acceso denegado. No se proporcionó token.' });
  }


  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido.' });
    }

    req.user = user;

    next();
  });
};


const isAdmin = (req, res, next) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({ message: 'Acceso denegado. Se requiere rol de administrador.' });
  }
  next();
};

const isStudent = (req, res, next) => {
  if (req.user.rol !== 'alumno') {
    return res.status(403).json({ message: 'Acceso denegado. Se requiere rol de alumno.' });
  }
  next();
};

module.exports = { authenticateToken, isAdmin, isStudent};