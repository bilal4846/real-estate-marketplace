// src/routes/contactRoutes.mjs
import express from 'express';
import { protect } from '../middleware/authMiddleware.mjs';
import { contactLimiter } from '../middleware/rateLimit.mjs';
import {
  trackCall,
  trackWhatsApp,
  trackEmail,
} from '../controllers/contactController.mjs';
import ContactAction from '../models/ContactAction.mjs';


const router = express.Router();

// All routes protected + rate limited
router.post('/call', protect, contactLimiter, trackCall);
router.post('/whatsapp', protect, contactLimiter, trackWhatsApp);
router.post('/email', protect, contactLimiter, trackEmail);


router.get('/analytics', protect, async (req, res) => {
  const { agentId } = req.query;
  if (req.user.role !== 'admin' && req.user._id.toString() !== agentId) {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }

  const stats = await ContactAction.aggregate([
    { $match: { agentId: new mongoose.Types.ObjectId(agentId) } },
    { $group: { _id: '$actionType', count: { $sum: 1 } } }
  ]);

  res.json({ success: true, stats });
});

export default router;