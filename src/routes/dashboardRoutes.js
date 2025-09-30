import { Router } from 'express';
import DashboardController from '../controllers/DashboardController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', authMiddleware, DashboardController.getRelatorio);

export default router;