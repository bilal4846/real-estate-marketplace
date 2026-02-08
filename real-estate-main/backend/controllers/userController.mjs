import User from '../models/User.mjs';
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.mjs';
import { validationResult } from 'express-validator';

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ msg: 'Server error: ' + error.message });
  }
};

// Register user
export const registerUser = async (req, res) => {
  try {
    // Check validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ msg: 'Invalid input', errors: errors.array() });
    }

    const { name, email, password, role,  } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: ['buyer', 'seller', 'agent'].includes(role) ? role : 'buyer',
    
    });

    // Send response with token
    res.status(201).json({msg:"Registeration successfull",
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
   
      // token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ msg: 'Server error: ' + error.message });
  }
};

// Login user
export const loginUser = async (req, res) => {
  try {
    // Check validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ msg: 'Invalid input', errors: errors.array() });
    }

    const { email, password } = req.body;

    // Check user and password
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ msg: 'Invalid email or password' });
    }

    // Send response with token
    res.status(200).json({msg:"Login successfull",
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePhoto: user.profilePhoto || '',
  phone: user.phone || '',
  profileCompleted: user.profileCompleted || false,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ msg: 'Server error: ' + error.message });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ msg: 'Invalid input', errors: errors.array() });
    }

    const { id } = req.params;
    const { name, email, role, password, phone } = req.body; // ← PHONE ADD KARO YAHAN

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update fields – YE SAB ADD/UPDATE KARO
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone; // ← PHONE UPDATE
    if (role && ['buyer', 'seller', 'agent'].includes(role)) {
      user.role = role;
    }
    // Phone update - optional, validate format
    if (phone !== undefined) {
      const cleanedPhone = phone.replace(/\D/g, ''); // only digits
      if (cleanedPhone && cleanedPhone.length < 10) {
        return res.status(400).json({ msg: 'Phone number must be at least 10 digits' });
      }
      user.phone = cleanedPhone || undefined; // empty string ko undefined kar do
    }
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await user.save();

    // Response mein phone bhi bhejo
    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
   phone: updatedUser.phone || '',
    });
  } catch (error) {
    res.status(500).json({ msg: 'Server error: ' + error.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    await user.deleteOne();
    res.status(200).json({ msg: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ msg: 'Server error: ' + error.message });
  }
};


// backend/controllers/userController.mjs

// COMPLETE updateProfile controller with ALL new fields
// export const updateProfile = async (req, res) => {
//   try {
//     console.log('UPDATE PROFILE CALLED - User ID:', req.user._id);
//     console.log('Body:', req.body);

//     const user = await User.findById(req.user._id);
//     if (!user) {
//       return res.status(404).json({ msg: 'User not found' });
//     }

//     // Safe updates - NO CRASH - ALL FIELDS
//     const {
//       phone, city, areas, profilePhoto, bio, yearsExperience, specialties, serviceLocations,
//       // NEW FIELDS
//       companyName, languages, totalDealsClosed, officeAddress, responseTime, gallery,
//       age // ← AGE FIELD ADD
//     } = req.body;

//     // Common fields (sab roles ke liye)
//     if (phone !== undefined) user.phone = phone;
//     if (city) user.city = city;
//     if (Array.isArray(areas)) user.areas = areas;
//     if (profilePhoto) user.profilePhoto = profilePhoto;
//     if (bio !== undefined) user.bio = bio;
//     if (age !== undefined) user.age = Number(age) || 0; // ← AGE ADD

//     // AGENT SPECIFIC - FULL PROFESSIONAL FIELDS
//     if (user.role === 'agent') {
//       user.agentInfo = user.agentInfo || {};
      
//       // Existing fields
//       if (yearsExperience !== undefined) {
//         user.agentInfo.yearsExperience = Number(yearsExperience) || 0;
//       }
//       if (Array.isArray(specialties)) {
//         user.agentInfo.specialties = specialties;
//       }
//       if (Array.isArray(serviceLocations)) {
//         user.agentInfo.serviceLocations = serviceLocations;
//       } else if (Array.isArray(areas)) {
//         user.agentInfo.serviceLocations = areas; // fallback
//       }

//       // NEW PROFESSIONAL FIELDS
//       if (companyName !== undefined) user.agentInfo.companyName = companyName;
//       if (Array.isArray(languages)) user.agentInfo.languages = languages;
//       if (totalDealsClosed !== undefined) user.agentInfo.totalDealsClosed = Number(totalDealsClosed) || 0;
//       if (officeAddress !== undefined) user.agentInfo.officeAddress = officeAddress;
//       if (responseTime) user.agentInfo.responseTime = responseTime;
//       if (Array.isArray(gallery)) user.agentInfo.gallery = gallery;
//     }

//     // SELLER SPECIFIC (future ke liye ready)
//     if (user.role === 'seller') {
//       user.sellerInfo = user.sellerInfo || {};
//       // Add seller fields later
//     }

//     // BUYER SPECIFIC (future ke liye ready)
//     if (user.role === 'buyer') {
//       user.buyerInfo = user.buyerInfo || {};
//       // Add buyer fields later
//     }

//     // Smart Profile Completion Logic (updated with new fields)
//     let completed = 0;
//     const totalFields = 8; // Updated count
    
//     if (user.phone) completed++;
//     if (user.city) completed++;
//     if (user.areas?.length > 0) completed++;
//     if (user.profilePhoto) completed++;
//     if (user.bio?.trim()) completed++;
//     if (user.age > 0) completed++; // ← NEW

//     if (user.role === 'agent') {
//       if (user.agentInfo?.specialties?.length > 0) completed++;
//       if (user.agentInfo?.yearsExperience > 0) completed++;
//       if (user.agentInfo?.companyName?.trim()) completed++;
//       if (user.agentInfo?.languages?.length > 0) completed++;
//       if (user.agentInfo?.totalDealsClosed > 0) completed++;
//     }

//     user.completionPercentage = Math.round((completed / totalFields) * 100);
//     user.profileCompleted = completed >= 6; // 75% complete

//     await user.save();

//     // Fresh user data with ALL fields (no password)
//     const freshUser = await User.findById(user._id).select('-password');

//     res.json({
//       success: true,
//       message: 'Profile updated successfully!',
//       user: freshUser,
//       completionPercentage: user.completionPercentage
//     });

//   } catch (error) {
//     console.error('PROFILE UPDATE ERROR:', error);
//     res.status(500).json({ 
//       msg: 'Server error', 
//       error: error.message 
//     });
//   }
// };
