// backend/models/Inquiry.js
import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
  },
  buyerId: {                              // YE LINE ADD KAR DE
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reply: {
    message: { type: String },
    repliedAt: { type: Date },
  }, 
  buyerName: { type: String, required: true },
  buyerEmail: { type: String, required: true },
  buyerPhone: { type: String },
  message: { type: String, required: true },
  status: { type: String, enum: ['new', 'replied', 'closed'], default: 'new' },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export default mongoose.model('Inquiry', inquirySchema);