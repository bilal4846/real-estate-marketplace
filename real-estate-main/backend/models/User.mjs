// backend/models/User.mjs
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'seller', 'agent'], required: true },
  avatar: { type: String, default: '' },
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  properties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  inquiries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inquiry' }],
  stats: {
    views: { type: Number, default: 0 },
    inquiriesSent: { type: Number, default: 0 },
    inquiriesReceived: { type: Number, default: 0 },
    dealsClosed: { type: Number, default: 0 },
  },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  totalDeals: { type: Number, default: 0 },
  commissionEarned: { type: Number, default: 0 },
  clients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Profiling fields with SAFE defaults
  phone: { type: String },
  country: { type: String, default: 'Pakistan' },
  state: { type: String },
  city: { type: String },
  areas: { type: [String], default: [] },
  languages: { type: [String], default: [] },
  timezone: { type: String, default: 'Asia/Karachi' },
  profilePhoto: { type: String, default: '' },
  bio: { type: String, default: '' },

  // Role-specific with defaults
  agentInfo: {
    type: {
      yearsExperience: { type: Number, default: 0 },
      specialties: { type: [String], default: [] },
      serviceLocations: { type: [String], default: [] },
      companyName: { type: String, default: '' },
    languages: { type: [String], default: [] },
    totalDealsClosed: { type: Number, default: 0 },
    officeAddress: { type: String, default: '' },
    responseTime: { 
      type: String, 
      enum: ['Within 1 hour', 'Within 6 hours', 'Within 24 hours', 'Within 48 hours'],
      default: 'Within 24 hours'
    },
    gallery: { type: [String], default: [] },
    },
    default: {}
  },
  sellerInfo: {
    type: {
      sellerType: { type: String, enum: ['individual', 'builder', 'investor'], default: 'individual' },
      numProperties: { type: Number, default: 0 },
      preferredContact: { type: String, enum: ['phone', 'email', 'whatsapp'], default: 'phone' },
      availability: { type: String, default: '' },
    },
    default: {}
  },
  buyerInfo: {
  buyerType: {
    type: String,
    enum: ['first-time', 'upgrading', 'investor', 'relocating','end-user'], // Yeh values daal do
    default: 'first-time'
  },
  purpose: {
    type: String,
    enum: ['own', 'investment', 'rental'],
    default: 'own'
  },
  budgetMin: { type: Number },
  budgetMax: { type: Number },
  propertyTypes: [{ type: String }], // enum nahi chahiye yahan, multiple ho sakte hain
  bedrooms: { type: Number },
  bathrooms: { type: Number },
  timeline: {
    type: String,
    enum: ['immediate', '3months', '6months', '1year', 'flexible'],
    default: 'flexible'
  },
  financing: {
    type: String,
    enum: ['cash', 'loan', 'installment'],
    default: 'cash'
  },
  preferredContact: {
    type: String,
    enum: ['phone', 'whatsapp', 'email'],
    default: 'phone'
  },
},
age: { type: Number, default: 0 },
  profileCompleted: { type: Boolean, default: false },
  completionPercentage: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('User', userSchema);