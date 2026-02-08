import asyncHandler from 'express-async-handler';
import User from '../../models/User.mjs';
import Inquiry from '../../models/Inquiry.mjs';
import SearchHistory from '../../models/SearchHistory.mjs';
// GET RECENT ACTIVITY FOR BUYER
const getRecentActivity = asyncHandler(async (req, res) => {
  const buyerId = req.user._id;

  const [views, saves, inquiries, searches] = await Promise.all([
    // Property views (agar tum track kar rahe ho, warna skip)
    // Yahan ek View model hona chahiye, agar nahi to hum Inquiry + Save + Search se hi bana dete hain
    Promise.resolve([]),

    // Saved properties with timestamp
    User.findById(buyerId)
      .select('savedProperties savedAt')
      .populate({
        path: 'savedProperties',
        select: 'title images',
      }),

    // Recent inquiries
    Inquiry.find({ buyerId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('propertyId', 'title images'),

    // Recent searches
    SearchHistory.find({ userId: buyerId })
      .sort({ createdAt: -1 })
      .limit(5)
  ]);

  const activities = [];

  // Add inquiries
  inquiries.forEach(inq => {
    activities.push({
      type: 'inquiry',
      action: 'Sent inquiry for',
      property: inq.propertyId?.title || 'Unknown Property',
      time: inq.createdAt,
      propertyId: inq.propertyId?._id,
    });
  });

  // Add saved properties (agar savedAt field hai, warna createdAt use karo)
  // Note: Tumhare User model mein savedProperties array hai, lekin timestamp nahi — isliye hum backend se nahi la payenge exact time
  // Solution: Ya to User model mein { propertyId, savedAt } object store karo, ya phir alag SavedProperty model banao
  // Abhi ke liye hum sirf inquiries + searches se bana dete hain

  searches.forEach(search => {
    activities.push({
      type: 'search',
      action: 'Searched for',
      property: search.query || 'Properties',
      time: search.createdAt,
    });
  });

  // Sort by time desc
  activities.sort((a, b) => new Date(b.time) - new Date(a.time));

  // Limit to last 8
  res.json({
    success: true,
    data: activities.slice(0, 8)
  });
});

export { getRecentActivity };