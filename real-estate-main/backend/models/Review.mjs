// backend/models/Review.mjs
import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: false, // optional kar diya
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: false, // optional – general feedback ke liye
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },
  clientName: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

export default mongoose.model('Review', reviewSchema);