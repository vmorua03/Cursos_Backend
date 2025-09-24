const postModel = require('../models/post.model');

const getAllPosts = async (req, res) => {
  try {
    const posts = await postModel.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los posts.' });
  }
};

const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await postModel.getPostById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado.' });
    }
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el post.' });
  }
};

const createPost = async (req, res) => {
  try {
    const { titulo, contenido, imagen_url } = req.body;
    // El ID del autor lo tomamos del token del usuario autenticado
    const autor_id = req.user.id; 

    if (!titulo || !contenido) {
      return res.status(400).json({ message: 'El título y el contenido son obligatorios.' });
    }

    const newPost = await postModel.createPost({
      titulo,
      contenido,
      imagen_url,
      autor_id,
    });

    res.status(201).json({ message: 'Post creado exitosamente.', post: newPost });
  } catch (error) {
    console.error('Error al crear el post:', error);
    res.status(500).json({ message: 'Error al crear el post.' });
  }
};

const updatePost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { id: userId, rol: userRol } = req.user; // Datos del usuario logueado

    // 1. Primero, obtenemos el post para saber quién es el autor
    const post = await postModel.getPostById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado.' });
    }

    // 2. Verificación de Permisos:
    // El usuario debe ser el autor del post O ser un administrador
    if (post.autor_id !== userId && userRol !== 'administrador') {
      return res.status(403).json({ message: 'No tienes permiso para editar este post.' });
    }

    // 3. Si tiene permiso, procede a actualizar
    const updatedPost = await postModel.updatePostById(postId, req.body);
    res.status(200).json({ message: 'Post actualizado exitosamente.', post: updatedPost });
  } catch (error) {
    console.error('Error al actualizar el post:', error);
    res.status(500).json({ message: 'Error al actualizar el post.' });
  }
};

const deletePost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { id: userId, rol: userRol } = req.user;

    const post = await postModel.getPostById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado.' });
    }

    if (post.autor_id !== userId && userRol !== 'administrador') {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este post.' });
    }

    await postModel.deletePostById(postId);
    res.status(200).json({ message: 'Post eliminado exitosamente.' });
  } catch (error) {
    console.error('Error al eliminar el post:', error);
    res.status(500).json({ message: 'Error al eliminar el post.' });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};