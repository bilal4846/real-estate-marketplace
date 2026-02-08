// backend/controllers/DashboardController.js
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import Property from '../models/Property.mjs';
import Inquiry from '../models/Inquiry.mjs';
import mongoose from 'mongoose';

// Updated getDashboardStats
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id; // protect middleware se req.user milta hai
  const role = req.user.role;

  if (!userId) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'User ID required',
    });
  }

  const objectId = new mongoose.Types.ObjectId(userId);

  let matchCondition = { agentId: objectId }; // Property model mein agentId use hota hai seller aur agent dono ke liye

  // Active Listings
  const activeListings = await Property.countDocuments({
    ...matchCondition,
    status: 'available',
  });

  // Total Views
  const viewResult = await Property.aggregate([
    { $match: matchCondition },
    { $group: { _id: null, total: { $sum: '$views' } } },
  ]);
  const totalViews = viewResult[0]?.total || 0;

  // Total Inquiries (Inquiry model mein agentId use hota hai)
  const inquiries = await Inquiry.countDocuments({
    agentId: objectId,
  });

  // Average Price
  const priceResult = await Property.aggregate([
    { $match: { ...matchCondition, status: 'available' } },
    { $group: { _id: null, avg: { $avg: '$price' } } },
  ]);
  const avgPrice = priceResult[0]?.avg || 0;

  res.json({
    success: true,
    data: {
      activeListings,
      totalViews,
      inquiries,
      avgPrice: Math.round(avgPrice),
    },
  });
});
//////
// GET PERFORMANCE OVERVIEW
const getPerformanceOverview = asyncHandler(async (req, res) => {
  const { agentId } = req.query;

  if (!agentId || !mongoose.Types.ObjectId.isValid(agentId)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Valid agentId required',
    });
  }

  const objectId = new mongoose.Types.ObjectId(agentId);

  // 1. Current Month Start
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // 2. Total Views This Month
  const monthlyViewsResult = await Property.aggregate([
    { $match: { agentId: objectId } },
    {
      $project: {
        views: 1,
        monthViews: {
          $cond: [
            { $gte: ['$updatedAt', monthStart] },
            '$views',
            0
          ]
        }
      }
    },
    { $group: { _id: null, total: { $sum: '$monthViews' } } }
  ]);
  const monthlyViews = monthlyViewsResult[0]?.total || 0;

  // 3. Inquiries This Week (last 7 days)
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weeklyInquiries = await Inquiry.countDocuments({
    agentId: objectId,
    createdAt: { $gte: weekAgo }
  });

  // 4. Response Rate
  const totalInquiries = await Inquiry.countDocuments({ agentId: objectId });
  const repliedInquiries = await Inquiry.countDocuments({
    agentId: objectId,
    status: 'replied'
  });
  const responseRate = totalInquiries > 0
    ? Math.round((repliedInquiries / totalInquiries) * 100)
    : 0;

  res.json({
    success: true,
    data: {
      monthlyViews,
      weeklyInquiries,
      responseRate
    }
  });
});

//
const getAnalytics= async (req, res) => {
  const { agentId, timeRange = '30d' } = req.query;
  
  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
  const dateFilter = new Date();
  dateFilter.setDate(dateFilter.getDate() - days);

  // Step 1: Get properties
  const properties = await Property.find({ 
    agentId, 
    updatedAt: { $gte: dateFilter }
  }).select('_id title views');

  // Step 2: Get inquiry counts per property
  const inquiryCounts = await Inquiry.aggregate([
    { $match: { agentId: new mongoose.Types.ObjectId(agentId), createdAt: { $gte: dateFilter } } },
    { $group: { _id: '$propertyId', count: { $sum: 1 } } }
  ]);

  // Step 3: Merge
  const propertyMap = {};
  properties.forEach(p => {
    propertyMap[p._id] = { ...p.toObject(), inquiries: 0 };
  });

  inquiryCounts.forEach(ic => {
    if (propertyMap[ic._id]) {
      propertyMap[ic._id].inquiries = ic.count;
    }
  });

  const finalProperties = Object.values(propertyMap);

  const totalViews = finalProperties.reduce((sum, p) => sum + p.views, 0);
  const totalInquiries = finalProperties.reduce((sum, p) => sum + p.inquiries, 0);
  const topProperty = finalProperties.sort((a, b) => b.views - a.views)[0]?.title || 'N/A';

  res.json({
    success: true,
    data: {
      properties: finalProperties,
      summary: {
        totalViews,
        totalInquiries,
        topProperty,
        growth: Math.floor(Math.random() * 20) - 5 // mock growth
      }
    }
  });
}
export { getDashboardStats,getPerformanceOverview,getAnalytics };