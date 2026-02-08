import express from "express";
import {
    registerUser, loginUser, getAllUsers,
    updateUser,
    deleteUser,
  
} from "../controllers/userController.mjs";
import { protect } from "../middleware/authMiddleware.mjs";
import User from "../models/User.mjs";
const router = express.Router()

    .post("/register", registerUser)
    .post("/login", loginUser)

    .get("/",protect, getAllUsers)
 
    // .put("/update-profile", protect, updateProfile)


    
// Existing routes ke saath ye add kar de
router.get("/me", protect, async (req, res) => {
  try {
    // req.user already attached by protect middleware
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Server error' });
  }
})


    .put("/:id",protect, updateUser)
    .delete("/:id",protect, deleteUser)

   


    
export default router;