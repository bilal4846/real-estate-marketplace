import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  totalDeals: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  commissionEarned: { type: Number, default: 0 },
  locations: [String],
  clients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Client' }]
}, { timestamps: true });

export default model('Agent', agentSchema);
