// backend/models/AgentTask.mjs
import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const taskSchema = new Schema({
  agentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['viewing', 'followup', 'valuation', 'paperwork', 'other'], 
    default: 'other' 
  },
  dueDate: { type: Date, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
}, { timestamps: true });

const AgentTask = model('AgentTask', taskSchema);

export default AgentTask;