// src/models/ContactAction.mjs
import mongoose from 'mongoose';

const contactActionSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  actionType: {
    type: String,
    enum: ['call', 'whatsapp', 'email'],
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['initiated', 'completed'],
    default: 'initiated',
  },
}, { timestamps: true });

export default mongoose.model('ContactAction', contactActionSchema);