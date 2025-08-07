import express from 'express';
import {
  getUserLogs,
  createLog,
  getDashboardStats
} from '../controllers/logsController.js';
import { verifyTokenMiddleware } from '../middleware/verifyToken.js';

const router = express.Router();

router.use(verifyTokenMiddleware);

router.get('/stats', getDashboardStats);
router.get('/:userId', getUserLogs);
router.post('/', createLog);

export default router;