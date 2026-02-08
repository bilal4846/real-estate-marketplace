// backend/controllers/PropertyController.mjs
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import Property from '../models/Property.mjs';
import User from '../models/User.mjs';
import cloudinary from 'cloudinary';
import fs from 'fs'; // YE LINE ADD KAR DE

// Cloudinary config
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private (Seller/Agent)
const createProperty = asyncHandler(async (req, res) => {
  const {
    title,
    price,
    location,
    type,
    bedrooms,
    bathrooms,
    area,
    description,
    images,
    videos, // ← YE MISSING THA!
    featured,
    status,
    agentName,
    agentPhone,
    coordinates
  } = req.body;

  console.log('Request Body (with videos):', req.body); // ← DEBUG
  console.log('Videos received:', videos); // ← DEBUG

  // Role-based check
  if (!req.user || !['seller', 'agent'].includes(req.user.role)) {
    res.status(StatusCodes.FORBIDDEN);
    throw new Error('Only sellers or agents can create properties');
  }

  // Validate required fields
  if (!title || !price || !location || !type || !area || !description || !agentName || !agentPhone) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('All required fields must be provided');
  }

  const property = await Property.create({
    title,
    price,
    location,
    type,
    bedrooms,
    bathrooms,
    area,
    description,
    images: Array.isArray(images) ? images : [],
    videos: Array.isArray(videos) ? videos : [], // ← YE ZAROORI THA
    featured: featured || false,
    status: status || 'available',
    agentId: req.user._id,
    agentName,
    agentPhone,
    coordinates,
  });

  console.log('Property saved with videos:', property.videos); // ← FINAL CHECK

  res.status(StatusCodes.CREATED).json({
    success: true,
    data: property,
  });
});

// @desc    Get all properties
// @route   GET /api/properties
// @access  Public
// backend/controllers/PropertyController.mjs
// const getAllProperties = asyncHandler(async (req, res) => {
//   const { agentId } = req.query;

//   // YE FIX ADD KIYA – "undefined" string ya invalid ID ko handle karo
//   let query = {};
//   if (agentId && agentId !== 'undefined' && agentId !== '' && agentId.length === 24) {
//     query.agentId = agentId;
//   }
//   // Agar agentId invalid hai toh ignore kar do – sab properties return honge (ya empty if needed)

//   const properties = await Property.find(query)
//     .select('-agentPhone -agentEmail -__v')
//     .populate('agentId', 'name')
//     .sort({ createdAt: -1 })
//     .lean({ virtuals: true });

//   const serialized = properties.map(p => p.toJSON ? p.toJSON() : p);

//   res.json({
//     success: true,
//     count: serialized.length,
//     data: serialized,
//   });
// });


// backend/controllers/PropertyController.mjs → getAllProperties function mein

const getAllProperties = asyncHandler(async (req, res) => {
  let query = {};

  const agentId = req.query.agentId?.toString().trim();
  if (agentId && agentId.length === 24) {
    query.agentId = agentId;
  }

  const properties = await Property.find(query)
    .select('-agentPhone -agentEmail -__v')
    .populate('agentId', 'name')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    count: properties.length,
    data: properties,
  });
});
// @desc    Get single property by ID
// @route   GET /api/properties/:id
// @access  Public
// @desc    Get single property by ID
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).select('-agentPhone -agentEmail -__v').populate('agentId', 'name');

  if (!property) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Property not found');
  }

  // ONLY INCREMENT VIEW IF NOT THE OWNER (SELLER)
  const isOwner = req.user && property.agentId.toString() === req.user._id.toString();
  if (!isOwner) {
    property.views = (property.views || 0) + 1;
    await property.save();
    console.log(`[VIEWS] Property ID: ${property._id} | Views: ${property.views} | Visitor: ${req.user?.role || 'guest'}`);
  } else {
    console.log(`[VIEWS] Owner accessed own property. Views not incremented.`);
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: property,
  });
});
// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private (Seller/Agent)
const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Property not found');
  }

  // Check if user is the property owner
  if (!req.user || property.agentId.toString() !== req.user._id.toString()) {
    res.status(StatusCodes.FORBIDDEN);
    throw new Error('Not authorized to update this property');
  }

  const updatedProperty = await Property.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  ).select('-__v');

  res.status(StatusCodes.OK).json({
    success: true,
    data: updatedProperty,
  });
});

// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private (Seller/Agent)
const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Property not found');
  }

  // Check if user is the property owner
  if (!req.user || property.agentId.toString() !== req.user._id.toString()) {
    res.status(StatusCodes.FORBIDDEN);
    throw new Error('Not authorized to delete this property');
  }

  await Property.findByIdAndDelete(req.params.id);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Property deleted successfully',
  });
});






export const markPropertySold = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const { finalPrice } = req.body;
  const agentId = req.user._id;

  // Validate input
  if (!finalPrice || isNaN(finalPrice) || finalPrice <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid final price is required',
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Proof upload is required',
    });
  }

  // Find property (must belong to agent)
  const property = await Property.findOne({ _id: propertyId, agentId });
  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Property not found or not owned by you',
    });
  }

  if (property.status === 'sold') {
    return res.status(400).json({
      success: false,
      message: 'Property already marked as sold',
    });
  }

  // Upload proof to Cloudinary
  let proofUrl = '';
  try {
    const uploadResult = await cloudinary.v2.uploader.upload(req.file.path, {
      folder: 'property_proofs',
      resource_type: 'auto',
    });
    proofUrl = uploadResult.secure_url; // YE SAHI HAI

    // Temporary file delete (safe)
    try {
      fs.unlinkSync(req.file.path);
    } catch (cleanupErr) {
      console.log('Temp file cleanup failed:', cleanupErr.message);
    }
  } catch (uploadErr) {
    console.error('Cloudinary upload error:', uploadErr);
    return res.status(500).json({ success: false, message: 'Failed to upload proof' });
  }

  // Calculate commission
  const commissionRate = parseFloat(process.env.COMMISSION_RATE) || 0.02;
  const commission = parseFloat(finalPrice) * commissionRate;

  // Update property
  property.status = 'sold';
  property.finalPrice = parseFloat(finalPrice);
  property.soldAt = new Date();
  property.soldProof = proofUrl; // YE SAHI HAI - uploadResult ki jagah proofUrl
  await property.save();

  // Update agent's stats
  await User.findByIdAndUpdate(agentId, {
    $inc: {
      totalDeals: 1,
      commissionEarned: commission,
    },
  });

  res.json({
    success: true,
    message: 'Property marked as sold successfully',
    data: {
      commissionEarned: commission,
      totalDealsIncreased: 1,
      proofUrl: proofUrl,
    },
  });
});
export { createProperty, getAllProperties, getPropertyById, updateProperty, deleteProperty };