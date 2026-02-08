// backend/routes/buyer/buyerRoutes.mjs
import User from '../models/User.mjs'
import express from 'express';
import { protect } from '../middleware/authMiddleware.mjs';
import { getBuyerDashboardSummary, getSavedProperties,saveSearchHistory,getTopAgents ,getFilteredAgents} from '../controllers/buyer/buyerController.mjs';
import { getRecentActivity } from '../controllers/buyer/activityController.mjs';
import { getMarketInsights } from '../controllers/agent/marketInsightsController.mjs';
const router = express.Router();

// Sab buyer routes yahan hongi — clean & separate
router.get('/dashboard/summary', protect, getBuyerDashboardSummary);
router.get('/saved-properties', protect, getSavedProperties);

///Agent route
router.get('/top-agents', protect, getTopAgents);
///
//activity routes
router.get('/recent-activity', protect, getRecentActivity);
////

///////Market insight route
router.get('/market-insights', protect, getMarketInsights);
////////
router.get('/agents',getFilteredAgents);





router.post('/save-search', protect, saveSearchHistory);
// Save property
router.post('/save-property', protect, async (req, res) => {
  const { propertyId } = req.body;
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { savedProperties: propertyId }
  });
  res.json({ success: true, message: 'Property saved' });
});

// Unsave property
router.delete('/save-property/:propertyId', protect, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { savedProperties: req.params.propertyId }
  });
  res.json({ success: true, message: 'Property removed' });
});

export default router;