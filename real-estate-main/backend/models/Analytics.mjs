// backend/models/Analytics.mjs
import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
    index: true, // For fast queries
  },
  views: {
    type: Number,
    default: 1,
  },
  inquiries: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

// Compound index for performance
analyticsSchema.index({ agentId: 1, date: -1 });
analyticsSchema.index({ propertyId: 1, date: -1 });

export default mongoose.model('Analytics', analyticsSchema);