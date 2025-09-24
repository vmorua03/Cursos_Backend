const express = require('express');
const router = express.Router();
const { getAllPosts, getPostById, createPost, updatePost, deletePost  } = require('../controllers/post.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');



router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.post('/', [authenticateToken, isAdmin], createPost);
router.put('/:id', authenticateToken, updatePost);
router.delete('/:id', authenticateToken, deletePost);

module.exports = router;