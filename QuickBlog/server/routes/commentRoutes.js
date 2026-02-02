import express from 'express';
import {
  createComment,
  getCommentsByBlog,
  getAllComments,
  approveComment,
  unapproveComment,
  deleteComment
} from '../controllers/commentController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/:blogId', createComment);
router.get('/blog/:blogId', getCommentsByBlog);

// Admin routes
router.get('/', authMiddleware, adminMiddleware, getAllComments);
router.patch('/:id/approve', authMiddleware, adminMiddleware, approveComment);
router.patch('/:id/unapprove', authMiddleware, adminMiddleware, unapproveComment);
router.delete('/:id', authMiddleware, adminMiddleware, deleteComment);

export default router;
