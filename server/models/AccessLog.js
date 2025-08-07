import mongoose from 'mongoose';

const accessLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login', 
      'logout', 
      'mfa_verification',
      'password_change',
      'access_dashboard',
      'view_logs',
      'admin_access',
      'user_status_change_active',
      'user_status_change_inactive',
      'user_status_change_locked'
    ]
  },
  status: {
    type: String,
    required: true,
    enum: ['success', 'failed', 'pending']
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    default: 'unknown'
  },
  details: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  blockchainTxId: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for performance
accessLogSchema.index({ userId: 1, timestamp: -1 });
accessLogSchema.index({ action: 1, timestamp: -1 });
accessLogSchema.index({ status: 1, timestamp: -1 });
accessLogSchema.index({ ipAddress: 1, timestamp: -1 });

export default mongoose.model('AccessLog', accessLogSchema);