// backend/models/Client.mjs
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const clientSchema = new Schema({
  agentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  phone: String,
  email: String,
  type: { type: String, enum: ['buyer', 'seller'], required: true },
  status: { 
    type: String, 
    enum: ['active', 'completed', 'paused'], 
    default: 'active' 
  },
  notes: String,
  lastContact: { type: Date, default: Date.now },
}, { 
  timestamps: true 
});

const Client = model('Client', clientSchema);

export default Client;