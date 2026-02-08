// backend/models/Property.js
import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Property title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['house', 'apartment', 'commercial', 'land'],
    required: [true, 'Property type is required'],
  },
  bedrooms: {
    type: Number,
    min: [0, 'Bedrooms cannot be negative'],
  },
  bathrooms: {
    type: Number,
    min: [0, 'Bathrooms cannot be negative'],
  },
  area: {
    type: Number,
    required: [true, 'Area is required'],
    min: [0, 'Area cannot be negative'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters'],
  },
  images: {
    type: [String],
    default: [],
  },
 videos: {
  type: [{
    url: { type: String, required: true },
    thumbnail: { type: String }
  }],
  default: [],
},
views: {
  type: Number,
  default: 0,
},
  featured: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['available', 'pending', 'sold'],
    default: 'available',
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Agent ID is required'],
  },
  agentName: {
    type: String,
    required: [true, 'Agent name is required'],
  },
  agentPhone: {
    type: String,
    required: [true, 'Agent phone is required'],
  },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Index for faster searches
propertySchema.index({ location: 'text', title: 'text' });
propertySchema.index({ price: 1 });
propertySchema.index({ type: 1 });

export default mongoose.model('Property', propertySchema);