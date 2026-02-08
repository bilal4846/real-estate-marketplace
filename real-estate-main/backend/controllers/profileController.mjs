import User from "../models/User.mjs";

// AGENT PROFILE UPDATE
export const updateAgentProfile = async (req, res) => {
  try {
    console.log('AGENT UPDATE BODY:', req.body);

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'agent') {
      return res.status(403).json({ msg: 'Access denied - Agent only' });
    }

    const { phone, city, areas, profilePhoto, bio, age } = req.body;
    if (phone !== undefined) user.phone = phone;
    if (city) user.city = city;
    if (Array.isArray(areas)) user.areas = areas;
    if (profilePhoto) user.profilePhoto = profilePhoto;
    if (bio !== undefined) user.bio = bio;
    if (age !== undefined) user.age = Number(age) || 0;

    user.agentInfo = user.agentInfo || {};
    const {
      yearsExperience, specialties, serviceLocations,
      companyName, languages, totalDealsClosed,
      officeAddress, responseTime, gallery
    } = req.body;

    if (yearsExperience !== undefined) user.agentInfo.yearsExperience = Number(yearsExperience) || 0;
    if (Array.isArray(specialties)) user.agentInfo.specialties = specialties;
    if (Array.isArray(serviceLocations)) user.agentInfo.serviceLocations = serviceLocations;
    else if (Array.isArray(areas)) user.agentInfo.serviceLocations = areas;
    if (companyName !== undefined) user.agentInfo.companyName = companyName;
    if (Array.isArray(languages)) user.agentInfo.languages = languages;
    if (totalDealsClosed !== undefined) user.agentInfo.totalDealsClosed = Number(totalDealsClosed) || 0;
    if (officeAddress !== undefined) user.agentInfo.officeAddress = officeAddress;
    if (responseTime) user.agentInfo.responseTime = responseTime;
    if (Array.isArray(gallery)) user.agentInfo.gallery = gallery;

    // Completion
    let completed = 0;
    const totalFields = 11;
    if (user.phone) completed++;
    if (user.city) completed++;
    if (user.areas?.length > 0) completed++;
    if (user.profilePhoto) completed++;
    if (user.bio?.trim()) completed++;
    if (user.age > 0) completed++;
    if (user.agentInfo?.specialties?.length > 0) completed++;
    if (user.agentInfo?.yearsExperience > 0) completed++;
    if (user.agentInfo?.companyName?.trim()) completed++;
    if (user.agentInfo?.languages?.length > 0) completed++;
    if (user.agentInfo?.totalDealsClosed > 0) completed++;

    user.completionPercentage = Math.round((completed / totalFields) * 100);
    user.profileCompleted = user.completionPercentage >= 75;

    await user.save();

    const freshUser = await User.findById(user._id).select('-password');
    res.json({ success: true, message: 'Agent profile updated', user: freshUser });

  } catch (error) {
    console.error('AGENT PROFILE ERROR:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

// SELLER PROFILE UPDATE - FIXED & TESTED
export const updateSellerProfile = async (req, res) => {
  try {
    console.log('SELLER UPDATE FULL BODY:', req.body);

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'seller') {
      return res.status(403).json({ msg: 'Access denied - Seller only' });
    }

    const { bio, profilePhoto, areas, city, age, phone, sellerType, companyName, numProperties, preferredContact, availability, gallery } = req.body;

    // Common fields
    if (bio !== undefined) user.bio = bio?.trim() || '';
    if (profilePhoto) user.profilePhoto = profilePhoto;
    if (Array.isArray(areas)) user.areas = areas;
    if (city) user.city = city;
    if (age !== undefined) user.age = Number(age) || 0;
    if (phone !== undefined) user.phone = phone;

    // Seller specific fields
    user.sellerInfo = user.sellerInfo || {};
    if (sellerType) user.sellerInfo.sellerType = sellerType;
    if (companyName !== undefined) user.sellerInfo.companyName = companyName?.trim() || '';
    if (numProperties !== undefined) user.sellerInfo.numProperties = Number(numProperties) || 0;
    if (preferredContact) user.sellerInfo.preferredContact = preferredContact;
    if (availability) user.sellerInfo.availability = availability?.trim() || '';
    if (Array.isArray(gallery)) user.sellerInfo.gallery = gallery;

    // Completion percentage
    let completed = 0;
    if (user.profilePhoto) completed++;
    if (user.bio?.trim()) completed++;
    if (user.areas?.length > 0) completed++;
    if (user.city) completed++;
    if (user.sellerInfo.sellerType) completed++;
    if (user.sellerInfo.numProperties > 0) completed++;
    if (user.sellerInfo.preferredContact) completed++;
    if (user.sellerInfo.availability?.trim()) completed++;
    if (user.sellerInfo.gallery?.length > 0) completed++;

    user.completionPercentage = Math.round((completed / 9) * 100);
    user.profileCompleted = user.completionPercentage >= 75;

    await user.save();

    console.log('FINAL SAVED SELLERINFO:', user.sellerInfo);

    const freshUser = await User.findById(user._id).select('-password');
    res.json({ success: true, message: 'Seller profile updated successfully!', user: freshUser });

  } catch (error) {
    console.error('SELLER PROFILE UPDATE ERROR:', error);
    res.status(500).json({ msg: 'Server error', error: error.message });
  }
};



// backend/controllers/profileController.mjs (add this function)

export const updateBuyerProfile = async (req, res) => {
  try {
    console.log('BUYER UPDATE BODY:', req.body);

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'buyer') {
      return res.status(403).json({ msg: 'Access denied - Buyer only' });
    }

    const {
      bio, profilePhoto, areas, city, age, phone,
      buyerType, purpose, budgetMin, budgetMax,
      propertyTypes, bedrooms, bathrooms,
      timeline, financing, preferredContact
    } = req.body;

    // Common fields
    if (bio !== undefined) user.bio = bio?.trim() || '';
    if (profilePhoto) user.profilePhoto = profilePhoto;
    if (Array.isArray(areas)) user.areas = areas;
    if (city) user.city = city;
    if (age !== undefined) user.age = Number(age) || 0;
    if (phone !== undefined) user.phone = phone;

    // Buyer specific
    user.buyerInfo = user.buyerInfo || {};
    if (buyerType) user.buyerInfo.buyerType = buyerType;
    if (purpose) user.buyerInfo.purpose = purpose;
    if (budgetMin !== undefined) user.buyerInfo.budgetMin = Number(budgetMin);
    if (budgetMax !== undefined) user.buyerInfo.budgetMax = Number(budgetMax);
    if (Array.isArray(propertyTypes)) user.buyerInfo.propertyTypes = propertyTypes;
    if (bedrooms !== undefined) user.buyerInfo.bedrooms = Number(bedrooms) || 0;
    if (bathrooms !== undefined) user.buyerInfo.bathrooms = Number(bathrooms) || 0;
    if (timeline) user.buyerInfo.timeline = timeline;
    if (financing) user.buyerInfo.financing = financing;
    if (preferredContact) user.buyerInfo.preferredContact = preferredContact;

    // Completion percentage
    let completed = 0;
    const totalFields = 11;
    if (user.profilePhoto) completed++;
    if (user.bio?.trim()) completed++;
    if (user.city) completed++;
    if (user.areas?.length > 0) completed++;
    if (user.buyerInfo.budgetMin > 0 && user.buyerInfo.budgetMax > 0) completed++;
    if (user.buyerInfo.propertyTypes?.length > 0) completed++;
    if (user.buyerInfo.bedrooms > 0) completed++;
    if (user.buyerInfo.purpose) completed++;
    if (user.buyerInfo.timeline) completed++;
    if (user.buyerInfo.financing) completed++;
    if (user.buyerInfo.preferredContact) completed++;

    user.completionPercentage = Math.round((completed / totalFields) * 100);
    user.profileCompleted = user.completionPercentage >= 75;

    await user.save();

    const freshUser = await User.findById(user._id).select('-password');
    res.json({ success: true, message: 'Buyer profile updated!', user: freshUser });

  } catch (error) {
    console.error('BUYER PROFILE ERROR:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};