const { findUserById } = require('../models/user.model');

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const userProfile = await findUserById(userId);

    if (!userProfile) {
      return res.status(404).json({ message: 'Perfil de usuario no encontrado.' });
    }

    res.status(200).json(userProfile);
  } catch (error) {
    console.error('Error al obtener el perfil:', error);
    res.status(500).json({ message: 'Hubo un error en el servidor.' });
  }
};

module.exports = { getProfile };