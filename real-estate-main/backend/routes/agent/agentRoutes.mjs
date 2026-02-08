import express from 'express';
import { protect } from '../../middleware/authMiddleware.mjs'; // Tumhara middleware
import User from '../../models/User.mjs';
import { getAgentDashboard,getAgentNotifications,getAgentPerformance,getMarketReports,getAgentReviews ,trackAgentContact} from '../../controllers/agent/agentController.mjs';
import { createTask,getAllTasks,
  updateTask,
  deleteTask } from '../../controllers/agent/taskController.mjs';
import { addClient,getAllClients,
  updateClient,
  deleteClient } from '../../controllers/agent/clientController.mjs';
import upload from '../../middleware/upload.mjs';
import { markPropertySold } from '../../controllers/PropertyController.mjs';
import { contactLimiter } from '../../middleware/rateLimit.mjs';

const router = express.Router();


router.get('/public/:id', async (req, res) => {
  try {
    const agent = await User.findOne({
      _id: req.params.id,
      role: 'agent'
    }).select('-password -__v');

    if (!agent) {
      return res.status(404).json({
        success: false,
        msg: 'Agent not found'
      });
    }

    res.json({
      success: true,
      data: agent
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      msg: 'Server error'
    });
  }
});

router.post('/agent-contact/:action', protect,contactLimiter, trackAgentContact);  // protect middleware se auth
// Pehle protect lagao
router.use(protect);



// Inline role check for agent (tumhare authorize ki jagah ye simple hai)
router.use((req, res, next) => {
  if (req.user.role !== 'agent') {
    return res.status(403).json({ msg: 'Agent access required' });
  }
  next();
});

// DASHBOARD ROUTES

router.get('/dashboard', getAgentDashboard);


router.get('/notifications', getAgentNotifications);

router.get('/performance', getAgentPerformance);

router.get('/market-reports', protect, getMarketReports);

router.get('/reviews', protect, getAgentReviews);


// TASK ROUTES
router.post('/tasks', createTask);
router.get('/tasks', getAllTasks);
router.put('/tasks/:taskId', updateTask);
router.delete('/tasks/:taskId', deleteTask);

// CLIENT ROUTES
router.post('/clients', addClient);
router.get('/clients', getAllClients);
router.put('/clients/:clientId', updateClient);
router.delete('/clients/:clientId', deleteClient);


//SOLD PROPERTY ROUTE
router.post(
  '/properties/:propertyId/sold',
  upload.single('proof'), // 'proof' field name from frontend
  markPropertySold
);



export default router;