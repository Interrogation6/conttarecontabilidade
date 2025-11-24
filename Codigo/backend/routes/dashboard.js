import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';

const router = express.Router();

// Rota para buscar dados do dashboard
router.get('/stats', getDashboardStats);

export { router as dashboardRouter };
