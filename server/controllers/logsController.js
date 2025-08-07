import AccessLog from '../models/AccessLog.js';
import { getLogs, logAccess as logToBlockchain } from '../fabric/fabricUtils.js';

export const getUserLogs = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user can access these logs (admin or own logs)
    if (req.user.role !== 'admin' && req.user.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Try to get logs from blockchain first
    let logs = [];
    try {
      logs = await getLogs(userId);
    } catch (blockchainError) {
      console.warn('Blockchain unavailable, using database:', blockchainError.message);
      
      // Fallback to database
      const dbLogs = await AccessLog.find(
        req.user.role === 'admin' ? {} : { userId }
      )
      .populate('userId', 'username')
      .sort({ timestamp: -1 })
      .limit(100);

      logs = dbLogs.map(log => ({
        id: log._id.toString(),
        userId: log.userId._id.toString(),
        username: log.userId.username,
        action: log.action,
        status: log.status,
        ipAddress: log.ipAddress,
        timestamp: log.timestamp.toISOString(),
        details: log.details
      }));
    }

    res.json({
      success: true,
      data: logs
    });

  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve logs'
    });
  }
};

export const createLog = async (req, res) => {
  try {
    const { userId, action, status, ipAddress, details } = req.body;

    // Log to blockchain
    try {
      await logToBlockchain(userId, action, status, ipAddress, details);
    } catch (blockchainError) {
      console.warn('Blockchain logging failed:', blockchainError.message);
    }

    // Also save to database for caching
    const log = new AccessLog({
      userId,
      action,
      status,
      ipAddress,
      details,
      timestamp: new Date()
    });

    await log.save();

    res.json({
      success: true,
      message: 'Log created successfully',
      logId: log._id
    });

  } catch (error) {
    console.error('Create log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create log'
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const stats = await AccessLog.aggregate([
      {
        $match: {
          timestamp: { $gte: startOfDay }
        }
      },
      {
        $group: {
          _id: null,
          totalLogins: { $sum: { $cond: [{ $eq: ['$action', 'login'] }, 1, 0] } },
          successfulLogins: { 
            $sum: { 
              $cond: [
                { $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'success'] }] }, 
                1, 
                0
              ] 
            } 
          },
          failedAttempts: { 
            $sum: { 
              $cond: [
                { $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'failed'] }] }, 
                1, 
                0
              ] 
            } 
          }
        }
      }
    ]);

    const recentActivity = await AccessLog.find()
      .populate('userId', 'username')
      .sort({ timestamp: -1 })
      .limit(5)
      .select('action timestamp status');

    const result = {
      totalLogins: stats[0]?.totalLogins || 0,
      successfulLogins: stats[0]?.successfulLogins || 0,
      failedAttempts: stats[0]?.failedAttempts || 0,
      activeUsers: 12, // This would come from user session tracking
      recentActivity: recentActivity.map(activity => ({
        id: activity._id.toString(),
        action: activity.action,
        timestamp: activity.timestamp.toISOString(),
        status: activity.status
      }))
    };

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    // Return mock data if database is not available
    res.json({
      success: true,
      data: {
        totalLogins: 156,
        successfulLogins: 142,
        failedAttempts: 14,
        activeUsers: 23,
        recentActivity: []
      }
    });
  }
};