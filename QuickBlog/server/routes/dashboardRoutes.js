import express from 'express';
import { getDashboardStats, getDrafts, getPublishedBlogs } from '../controllers/dashboardController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats);
router.get('/drafts', authMiddleware, adminMiddleware, getDrafts);
router.get('/published', authMiddleware, adminMiddleware, getPublishedBlogs);

export default router;
