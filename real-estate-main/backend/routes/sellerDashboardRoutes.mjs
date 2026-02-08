// backend/routes/dashboard.js
import express from 'express';
import { getAnalytics, getDashboardStats,getPerformanceOverview } from '../controllers/sellerDashboardController.mjs';
import { protect } from '../middleware/authMiddleware.mjs';

const router = express.Router();

router.get('/stats', protect, getDashboardStats);
router.get('/performance', getPerformanceOverview);
router.get('/analytics',protect ,getAnalytics);
export default router;