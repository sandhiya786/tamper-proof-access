import express from 'express';
import {
  register,
  login,
  verifyMFA,
  verifyToken,
  logout
} from '../controllers/authController.js';
import { verifyTokenMiddleware } from '../middleware/verifyToken.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-mfa', verifyMFA);
router.get('/verify', verifyTokenMiddleware, verifyToken);
router.post('/logout', verifyTokenMiddleware, logout);

export default router;