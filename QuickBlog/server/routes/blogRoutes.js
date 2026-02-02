import express from 'express';
import {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog
} from '../controllers/blogController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getAllBlogs);
router.get('/:id', getBlogById);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, upload.single('image'), createBlog);
router.put('/:id', authMiddleware, adminMiddleware, upload.single('image'), updateBlog);
router.delete('/:id', authMiddleware, adminMiddleware, deleteBlog);
router.patch('/:id/publish', authMiddleware, adminMiddleware, publishBlog);
router.patch('/:id/unpublish', authMiddleware, adminMiddleware, unpublishBlog);

export default router;
