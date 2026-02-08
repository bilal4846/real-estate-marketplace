// backend/routes/inquiry.js
import express from 'express';
import { createInquiry, getInquiriesByAgent, updateInquiryStatus,replyToInquiry,getInquiriesByBuyer,getInquiryById, 
  buyerReplyToInquiry } from '../controllers/inquiryController.mjs';
import { protect } from '../middleware/authMiddleware.mjs';

const router = express.Router();

router.post('/', protect, createInquiry);
router.get('/', protect, getInquiriesByAgent);
router.put('/:id/status', protect, updateInquiryStatus);
router.put('/:id/reply', protect, replyToInquiry);

////
router.get('/buyer', protect, getInquiriesByBuyer);
router.get('/:id', protect, getInquiryById);
router.put('/:id/buyer-reply', protect, buyerReplyToInquiry);




export default router;