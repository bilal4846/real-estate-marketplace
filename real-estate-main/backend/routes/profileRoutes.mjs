// backend/routes/profileRoutes.mjs
import express from "express";
import { protect } from "../middleware/authMiddleware.mjs";
import { updateAgentProfile, updateSellerProfile,updateBuyerProfile } from "../controllers/profileController.mjs";

const router = express.Router();

router.put("/update-profile/agent", protect, updateAgentProfile);
router.put("/seller", protect, updateSellerProfile);
router.put("/buyer", protect, updateBuyerProfile);
export default router;