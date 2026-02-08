import { Router } from 'express';
import { createProperty, getAllProperties, getPropertyById, updateProperty, deleteProperty } from '../controllers/PropertyController.mjs';
import { protect } from '../middleware/authMiddleware.mjs'; // Assuming you have this
const router = Router();
// Public routes
router.get('/', getAllProperties);
router.get('/:id', getPropertyById);

// Protected routes (Seller/Agent only)
router.post('/', protect, createProperty);
router.put('/:id', protect, updateProperty);
router.delete('/:id', protect, deleteProperty);

export default router;