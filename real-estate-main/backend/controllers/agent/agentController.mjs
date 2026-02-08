import asyncHandler from 'express-async-handler';
import Client from '../../models/Client.mjs';
import AgentTask from '../../models/AgentTask.mjs';
import Property from '../../models/Property.mjs';
import User from '../../models/User.mjs';
import mongoose from 'mongoose';
import Review from '../../models/Review.mjs';






export const getAgentDashboard = asyncHandler(async (req, res) => {
  const agentId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [
    activeClientsCount,
    totalProperties,
    agentInfo,
    recentClients,
    upcomingTasks,
    agentListedProperties,
    soldThisMonth,        // NAYA
    newClientsThisMonth,  // NAYA
    scheduledViewings     // NAYA
  ] = await Promise.all([
    Client.countDocuments({ agentId, status: 'active' }),
    Property.countDocuments({ agentId }),
    User.findById(agentId).select('totalDeals commissionEarned rating'),
    Client.find({ agentId })
      .sort({ lastContact: -1 })
      .limit(5)
      .select('name type status lastContact phone'),
    AgentTask.find({
      agentId,
      status: 'pending'
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title type dueDate clientId')
      .populate('clientId', 'name'),
    Property.find({ agentId })
      .select('title price location images area bedrooms bathrooms status createdAt')
      .sort({ createdAt: -1 })
      .limit(10),

    // This month sold properties
    Property.countDocuments({
      agentId,
      status: 'sold',
      updatedAt: { $gte: startOfMonth }
    }),

    // New clients added this month
    Client.countDocuments({
      agentId,
      createdAt: { $gte: startOfMonth }
    }),

    // Scheduled viewings (tasks with type 'viewing')
    AgentTask.countDocuments({
      agentId,
      type: 'viewing',
      dueDate: { $gte: new Date() } // future or today
    })
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        activeClients: activeClientsCount,
        propertiesManaged: totalProperties,
        dealsClosed: agentInfo?.totalDeals || 0,
        commissionEarned: agentInfo?.commissionEarned || 0,
        soldThisMonth: soldThisMonth,           // NAYA
        newClientsThisMonth: newClientsThisMonth, // NAYA
        viewingsScheduled: scheduledViewings     // NAYA
      },
      recentClients: recentClients.map(c => ({
        id: c._id,
        name: c.name,
        type: c.type.charAt(0).toUpperCase() + c.type.slice(1),
        status: c.status,
        lastContact: new Date(c.lastContact).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit'
        })
      })),
      upcomingTasks: upcomingTasks.map(t => ({
        id: t._id,
        task: t.title,
        clientName: t.clientId?.name || 'Unknown',
        time: new Date(t.dueDate).toLocaleDateString('en-US', {
          weekday: 'short',
          hour: 'numeric',
          minute: '2-digit'
        }),
        type: t.type
      })),
      properties: agentListedProperties.map(p => ({
        _id: p._id,
        id: p._id,
        title: p.title || 'Untitled Property',
        price: p.price || 0,
        location: p.location || 'Location not set',
        images: p.images || [],
        area: p.area || 0,
        bedrooms: p.bedrooms || 0,
        bathrooms: p.bathrooms || 0,
        status: p.status || 'active'
      }))
    }
  });
});




// GET RECENT NOTIFICATIONS FOR AGENT
export const getAgentNotifications = asyncHandler(async (req, res) => {
  const agentId = req.user._id;

  // Last 20 inquiries jo is agent ko aayi hain
  const recentInquiries = await Inquiry.find({ agentId })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('buyerName message propertyId createdAt')
    .populate('propertyId', 'title');

  const notifications = recentInquiries.map(inq => ({
    id: inq._id,
    title: `New inquiry from ${inq.buyerName}`,
    body: inq.message,
    property: inq.propertyId?.title || 'Unknown Property',
    timestamp: inq.createdAt,
    isRead: false // future mein read/unread track kar sakte ho
  }));

  res.json({ success: true, data: notifications });
});


// GET AGENT MONTHLY PERFORMANCE
export const getAgentPerformance = asyncHandler(async (req, res) => {
  const agentId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Last 30 days ki inquiries count by date
  const inquiries = await Inquiry.aggregate([
    {
      $match: {
        agentId: new mongoose.Types.ObjectId(agentId),
        createdAt: { $gte: startOfMonth }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Last 30 days ka full array banao (missing dates ko 0 kar do)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const performance = [];

  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const found = inquiries.find(item => item._id === dateStr);
    performance.push({
      date: i,
      inquiries: found ? found.count : 0,
      // Dummy data for demo — baad mein real se replace kar dena
      viewings: Math.floor(Math.random() * 5),
      deals: i % 7 === 0 ? 1 : 0,
    });
  }

  res.json({
    success: true,
    data: {
      performance,
      totalInquiries: performance.reduce((a, b) => a + b.inquiries, 0),
      totalViewings: performance.reduce((a, b) => a + b.viewings, 0),
      totalDeals: performance.reduce((a, b) => a + b.deals, 0),
    }
  });
});


//Market Reports
export const getMarketReports = asyncHandler(async (req, res) => {
  const agentId = req.user._id;

  // Last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Last 6 months for trend
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const pipeline = [
    { $match: { agentId: new mongoose.Types.ObjectId(agentId) } },
  ];

  // Overall Stats
  const overall = await Property.aggregate([
    ...pipeline,
    {
      $group: {
        _id: null,
        totalListed: { $sum: { $cond: [{ $in: ['$status', ['available', 'pending']] }, 1, 0] } },
        totalSold: { $sum: { $cond: [{ $eq: ['$status', 'sold'] }, 1, 0] } },
        avgPrice: { $avg: '$price' },
        totalProperties: { $sum: 1 },
      },
    },
  ]);

  // Last 30 days avg price
  const last30Days = await Property.aggregate([
    ...pipeline,
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: null, avgPrice30Days: { $avg: '$price' } } },
  ]);

  // Monthly trend (last 6 months)
  const monthlyTrend = await Property.aggregate([
    ...pipeline,
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        avgPrice: { $avg: '$price' },
        sold: { $sum: { $cond: [{ $eq: ['$status', 'sold'] }, 1, 0] } },
        listed: { $sum: { $cond: [{ $in: ['$status', ['available', 'pending']] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Top locations
  const topLocations = await Property.aggregate([
    ...pipeline,
    { $group: { _id: '$location', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  const stats = overall[0] || {
    totalListed: 0,
    totalSold: 0,
    avgPrice: 0,
    totalProperties: 0,
  };

  const priceChange = last30Days[0]?.avgPrice30Days && stats.avgPrice
    ? (((last30Days[0].avgPrice30Days - stats.avgPrice) / stats.avgPrice) * 100).toFixed(1)
    : '0';

  res.json({
    success: true,
    data: {
      stats: {
        avgPriceOverall: Math.round(stats.avgPrice || 0),
        avgPriceLast30Days: Math.round(last30Days[0]?.avgPrice30Days || 0),
        priceChange: priceChange + '%',
        totalSold: stats.totalSold,
        totalListed: stats.totalListed,
        marketHealth: stats.totalSold / (stats.totalProperties || 1) > 0.4 ? 'Strong' : 'Moderate',
      },
      monthlyTrend: monthlyTrend.map(m => ({
        month: new Date(m._id + '-01').toLocaleString('default', { month: 'short' }),
        avgPrice: Math.round(m.avgPrice || 0),
        sold: m.sold,
        listed: m.listed,
      })),
      topLocations: topLocations.map(l => ({
        area: l._id || 'Unknown',
        count: l.count,
        avgPrice: Math.round(l.avgPrice || 0),
        demand: Math.round((l.count / (stats.totalProperties || 1)) * 100),
      })),
    },
  });
});


// GET AGENT REVIEWS + STATS
export const getAgentReviews = asyncHandler(async (req, res) => {
  const agentId = req.user._id;

  const reviews = await Review.find({ agentId })
    .sort({ createdAt: -1 })
    .populate('clientId', 'name')
    .populate('propertyId', 'title');

  const totalReviews = reviews.length;
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
    : 0;

  const ratingDistribution = {
    5: reviews.filter(r => r.rating === 5).length,
    4: reviews.filter(r => r.rating === 4).length,
    3: reviews.filter(r => r.rating === 3).length,
    2: reviews.filter(r => r.rating === 2).length,
    1: reviews.filter(r => r.rating === 1).length,
  };

  res.json({
    success: true,
    data: {
      reviews: reviews.map(r => ({
        id: r._id,
        rating: r.rating,
        comment: r.comment,
        clientName: r.clientName,
        propertyTitle: r.propertyId?.title || 'Unknown Property',
        date: r.createdAt,
      })),
      stats: {
        totalReviews,
        avgRating: parseFloat(avgRating),
        ratingDistribution,
      },
    },
  });
});


// agentController.mjs (tumhare file mein add karo)
export const trackAgentContact = asyncHandler(async (req, res) => {
  const { agentId } = req.body;
  const action = req.params.action;

  if (!['call', 'whatsapp'].includes(action)) {
    return res.status(400).json({ success: false, message: 'Invalid action' });
  }

  const agent = await User.findById(agentId);
  if (!agent || agent.role !== 'agent' || !agent.phone) {
    return res.status(404).json({ success: false, message: 'Agent ya phone nahi mila' });
  }

  // Tracking — future mein analytics ke liye
  // agent.contactClicks = (agent.contactClicks || 0) + 1;
  // agent.contactActions = agent.contactActions || [];
  // agent.contactActions.push({ type: action, date: new Date() });
  // await agent.save();

  let redirectUrl = '';
  const fullPhone = `+92${agent.phone}`;

  if (action === 'call') {
    redirectUrl = `tel:${fullPhone}`;
  } else if (action === 'whatsapp') {
    redirectUrl = `https://wa.me/${fullPhone}?text=Hi%20${encodeURIComponent(agent.name)},%20I'm%20interested%20in%20your%20services.%20Can%20we%20discuss?`;
  }

  res.json({
    success: true,
    data: { redirectUrl },
  });
});