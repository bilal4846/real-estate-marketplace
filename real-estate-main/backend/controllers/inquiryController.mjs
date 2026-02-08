// backend/controllers/InquiryController.mjs
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import Inquiry from '../models/Inquiry.mjs';
import Property from '../models/Property.mjs';
import mongoose from 'mongoose';

// CREATE INQUIRY — 100% WORKING + REAL-TIME NOTIFICATION
const createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, message, buyerPhone } = req.body;

  if (!propertyId || !message?.trim()) {
    return res.status(400).json(
      { success: false, message: 'Property ID and message required' });
  }

  const property = await Property.findById(propertyId).populate('agentId', 'name');
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found' });
  }

  const inquiry = await Inquiry.create({
    propertyId,
    buyerId: req.user._id,
    buyerName: req.user.name,
    buyerEmail: req.user.email,
    buyerPhone: buyerPhone || '',
    message,
    agentId: property.agentId?._id || null,
  });

  // REAL-TIME NOTIFICATION — SAFE (kabhi 500 nahi aayega)
  if (property.agentId && global.io) {
    try {
      const agentId = property.agentId._id.toString();
      global.io.to(`agent_${agentId}`).emit('new-inquiry', {
        message: `New inquiry from ${req.user.name} for "${property.title}"`,
        fullMessage: message,
        propertyTitle: property.title,
        buyerName: req.user.name,
        inquiryId: inquiry._id,
        timestamp: new Date().toISOString(),
      });
      console.log(`Notification sent to agent_${agentId}`);
    } catch (err) {
      console.log('Socket notification failed (not critical):', err.message);
    }
  }

  res.status(201).json({ success: true, data: inquiry });
});

// BAQI SAB FUNCTIONS BILKUL WAHI RAHENGE — KOI CHANGE NAHI
const getInquiriesByAgent = asyncHandler(async (req, res) => {
  const { agentId } = req.query;
  if (!agentId || !mongoose.Types.ObjectId.isValid(agentId)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Valid agentId required',
    });
  }

  const inquiries = await Inquiry.find({ agentId })
    .populate('propertyId', 'title location price images')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({ success: true, count: inquiries.length, data: inquiries });
});

const replyToInquiry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ success: false, message: 'Reply message required' });
  }

  const inquiry = await Inquiry.findById(id);
  if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

  if (inquiry.agentId?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  inquiry.status = 'replied';
  inquiry.reply = { message, repliedAt: new Date() };
  await inquiry.save();

  res.json({ success: true, data: inquiry });
});

const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });
  if (!inquiry) throw new Error('Inquiry not found');

  res.json({ success: true, data: inquiry });
});

const getInquiriesByBuyer = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find({ buyerId: req.user._id })
    .populate('propertyId', 'title images location price')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: inquiries.length, data: inquiries });
});

const getInquiryById = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id)
    .populate('propertyId', 'title location price images agentName agentPhone');

  if (!inquiry) return res.status(404).json({ success: false, message: 'Not found' });

  const isBuyer = inquiry.buyerId.toString() === req.user._id.toString();
  const isAgent = inquiry.agentId?.toString() === req.user._id.toString();

  if (!isBuyer && !isAgent) {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }

  res.json({ success: true, data: inquiry });
});

const buyerReplyToInquiry = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) return res.status(400).json({ success: false, message: 'Message required' });

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) return res.status(404).json({ success: false, message: 'Not found' });

  if (inquiry.buyerId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not your inquiry' });
  }

  inquiry.reply = { message, repliedAt: new Date() };
  inquiry.status = 'replied';
  await inquiry.save();

  res.json({ success: true, data: inquiry });
});

export {
  createInquiry,
  getInquiriesByAgent,
  replyToInquiry,
  updateInquiryStatus,
  getInquiriesByBuyer,
  getInquiryById,
  buyerReplyToInquiry,
};