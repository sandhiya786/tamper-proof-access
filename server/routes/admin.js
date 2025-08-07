import express from 'express';
import {
  getAllUsers,
  updateUserStatus,
  getSecurityAlerts
} from '../controllers/adminController.js';
import { verifyTokenMiddleware } from '../middleware/verifyToken.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = express.Router();

router.use(verifyTokenMiddleware);
router.use(requireAdmin);

router.get('/users', getAllUsers);
router.patch('/users/:userId/status', updateUserStatus);
router.get('/alerts', getSecurityAlerts);

export default router;