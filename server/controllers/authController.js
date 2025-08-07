import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import User from '../models/User.js';
import { logAccessEvent } from '../fabric/fabricUtils.js';

export const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate MFA secret
    const mfaSecret = speakeasy.generateSecret({
      name: `${process.env.MFA_ISSUER || 'TamperProofAccess'}:${username}`,
      issuer: process.env.MFA_ISSUER || 'TamperProofAccess'
    });

    // Create user
    const user = new User({
      username,
      email,
      password: hashedPassword,
      role: role || 'user',
      mfaSecret: mfaSecret.base32,
      mfaEnabled: true
    });

    await user.save();

    // Generate QR code
    const qrCodeDataUrl = await QRCode.toDataURL(mfaSecret.otpauth_url);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      qrCode: qrCodeDataUrl,
      secret: mfaSecret.base32
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

    const user = await User.findOne({ username });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      // Log failed attempt
      await logAccessEvent(username, 'login', 'failed', clientIP, 'Invalid credentials');
      
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (user.status !== 'active') {
      await logAccessEvent(user._id.toString(), 'login', 'failed', clientIP, 'Account locked or inactive');
      
      return res.status(401).json({
        success: false,
        message: 'Account is locked or inactive'
      });
    }

    // Store user info in session for MFA verification
    req.session = { userId: user._id.toString() };

    res.json({
      success: true,
      message: 'Credentials verified, proceed with MFA',
      requiresMFA: true
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const verifyMFA = async (req, res) => {
  try {
    const { username, otp } = req.body;
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify OTP
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: otp,
      window: 2
    });

    if (!verified) {
      await logAccessEvent(user._id.toString(), 'mfa_verification', 'failed', clientIP, 'Invalid MFA token');
      
      return res.status(401).json({
        success: false,
        message: 'Invalid MFA token'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { 
        userId: user._id,
        username: user.username,
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Log successful login
    await logAccessEvent(user._id.toString(), 'login', 'success', clientIP, 'Successful login with MFA');

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('MFA verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const verifyToken = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -mfaSecret');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const logout = async (req, res) => {
  try {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    
    // Log logout event
    await logAccessEvent(req.user.userId, 'logout', 'success', clientIP, 'User logged out');

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};