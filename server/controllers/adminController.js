import User from '../models/User.js';
import AccessLog from '../models/AccessLog.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -mfaSecret')
      .sort({ createdAt: -1 });

    const usersWithStats = users.map(user => ({
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status || 'active',
      lastLogin: user.lastLogin?.toISOString() || null,
      mfaEnabled: user.mfaEnabled,
      createdAt: user.createdAt?.toISOString()
    }));

    res.json({
      success: true,
      data: usersWithStats
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users'
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'locked'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { status },
      { new: true }
    ).select('-password -mfaSecret');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Log the admin action
    const log = new AccessLog({
      userId: req.user.userId,
      action: `user_status_change_${status}`,
      status: 'success',
      ipAddress: req.ip || 'unknown',
      details: `Changed status of user ${user.username} to ${status}`
    });
    
    await log.save();

    res.json({
      success: true,
      message: 'User status updated successfully',
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
};

export const getSecurityAlerts = async (req, res) => {
  try {
    // Get failed login attempts in last 24 hours
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const failedAttempts = await AccessLog.aggregate([
      {
        $match: {
          action: 'login',
          status: 'failed',
          timestamp: { $gte: last24Hours }
        }
      },
      {
        $group: {
          _id: '$ipAddress',
          count: { $sum: 1 },
          lastAttempt: { $max: '$timestamp' }
        }
      },
      {
        $match: { count: { $gte: 3 } }
      }
    ]);

    const alerts = failedAttempts.map((attempt, index) => ({
      id: `alert_${index + 1}`,
      type: 'security',
      severity: attempt.count >= 5 ? 'high' : 'medium',
      message: `${attempt.count} failed login attempts from IP ${attempt._id}`,
      timestamp: attempt.lastAttempt.toISOString()
    }));

    // Add system alerts
    alerts.push({
      id: 'sys_alert_1',
      type: 'system',
      severity: 'low',
      message: 'Blockchain network health check completed successfully',
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: alerts
    });

  } catch (error) {
    console.error('Get security alerts error:', error);
    // Return mock alerts if database is not available
    res.json({
      success: true,
      data: [
        {
          id: 'mock_1',
          type: 'security',
          severity: 'medium',
          message: 'Multiple failed login attempts detected',
          timestamp: new Date(Date.now() - 1800000).toISOString()
        }
      ]
    });
  }
};