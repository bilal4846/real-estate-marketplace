// backend/controllers/buyer/buyerDashboardController.mjs
import asyncHandler from 'express-async-handler';
import User from '../../models/User.mjs';
import Inquiry from '../../models/Inquiry.mjs';
import Property from '../../models/Property.mjs';
import mongoose from 'mongoose';
import SearchHistory from '../../models/SearchHistory.mjs';

// GET BUYER DASHBOARD SUMMARY
// YE FUNCTION ADD KAR DE (pehle wala getBuyerDashboardSummary hai na? usme replace ya add kar)

const getBuyerDashboardSummary = asyncHandler(async (req, res) => {
  const buyerId = req.user._id;

  const [
    savedCount,
    inquiriesCount,
    recentSearchesCount,
    newListingsLast7Days
  ] = await Promise.all([
    User.findById(buyerId).select('savedProperties').then(u => u?.savedProperties?.length || 0),
    Inquiry.countDocuments({ buyerId }),
    SearchHistory.countDocuments({
      userId: buyerId,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }),
    Property.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      status: 'available'
    })
  ]);

  res.json({
    success: true,
    data: {
      savedProperties: savedCount,
      recentSearches: recentSearchesCount,
      inquiriesSent: inquiriesCount,
      marketAlerts: newListingsLast7Days || 3
    }
  });
});
// GET BUYER'S SAVED PROPERTIES (with full details)
const getSavedProperties = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('savedProperties');
  if (!user || user.savedProperties.length === 0) {
    return res.json({ success: true, data: [] });
  }

  const properties = await Property.find({
    _id: { $in: user.savedProperties }
  }).select('title price location images area bedrooms bathrooms status');

  res.json({ success: true, data: properties });
});

const saveSearchHistory = asyncHandler(async (req, res) => {
  const { query = 'Property Search', filters = {} } = req.body;

  if (!req.user?._id) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  await SearchHistory.create({
    userId: req.user._id,
    query: query.trim(),
    filters,
  });

  res.json({ success: true, message: 'Search saved' });
});


const getTopAgents = asyncHandler(async (req, res) => {
  const agents = await User.find({ role: 'agent' })
    .select('name email phone location rating totalDeals')
    .limit(12)
    .sort({ totalDeals: -1, rating: -1 });

  res.json({
    success: true,
    data: agents.length > 0 ? agents : [
      { _id: '1', name: 'Ahmed Khan', location: 'DHA Karachi', rating: 4.9, totalDeals: 89 },
      { _id: '2', name: 'Sara Ali', location: 'Gulberg Lahore', rating: 4.8, totalDeals: 72 },
      // ... dummy fallback
    ]
  });
});



export const getFilteredAgents = asyncHandler(async (req, res) => {
  const {
    city,
    area,
    minExperience = 0,
    minRating = 0,
    minDeals = 0,
    page = 1,
    limit = 12,
    sort = '-rating' // -rating, deals, experience etc.
  } = req.query;

  // Build query
  let query = { role: 'agent' };

  // Location filters
  if (city) {
    query = { ...query, city: new RegExp(city, 'i') };
  }

  if (area) {
    query = { ...query, areas: new RegExp(area, 'i') };
  }

  // Experience
 if (minExperience && minExperience !== 'none') {
  query = { ...query, 'agentInfo.yearsExperience': { $gte: Number(minExperience) } };
}

if (minRating && minRating !== 'any') {
  query = { ...query, rating: { $gte: Number(minRating) } };
}

if (minDeals && minDeals !== 'any') {
  query = { ...query, 'agentInfo.totalDealsClosed': { $gte: Number(minDeals) } };
}

  // Sorting
  let sortObj = {};
  switch (sort) {
    case 'rating': sortObj = { rating: -1 }; break;
    case 'deals': sortObj = { 'agentInfo.totalDealsClosed': -1 }; break;
    case 'experience': sortObj = { 'agentInfo.yearsExperience': -1 }; break;
    default: sortObj = { rating: -1 };
  }

  const agents = await User.find(query)
    .select('name email phone city areas rating profilePhoto bio agentInfo')
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: agents,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalAgents: total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    }
  });
});
export { getBuyerDashboardSummary, getSavedProperties,saveSearchHistory,getTopAgents };