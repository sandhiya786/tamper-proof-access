import React, { useState, useEffect } from 'react';
import { Activity, Users, Shield, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { logsService } from '../services/api';

interface DashboardProps {
  user: {
    id: string;
    username: string;
    role: string;
  };
}

interface DashboardStats {
  totalLogins: number;
  successfulLogins: number;
  failedAttempts: number;
  activeUsers: number;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    status: string;
  }>;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalLogins: 0,
    successfulLogins: 0,
    failedAttempts: 0,
    activeUsers: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const response = await logsService.getDashboardStats();
      setStats(response);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      // Mock data for demo
      setStats({
        totalLogins: 156,
        successfulLogins: 142,
        failedAttempts: 14,
        activeUsers: 23,
        recentActivity: [
          { id: '1', action: 'Login', timestamp: new Date().toISOString(), status: 'success' },
          { id: '2', action: 'Access Control Panel', timestamp: new Date(Date.now() - 300000).toISOString(), status: 'success' },
          { id: '3', action: 'Failed Login', timestamp: new Date(Date.now() - 600000).toISOString(), status: 'failed' },
          { id: '4', action: 'Password Change', timestamp: new Date(Date.now() - 900000).toISOString(), status: 'success' },
        ]
      });
    }
    setLoading(false);
  };

  const successRate = stats.totalLogins > 0 ? ((stats.successfulLogins / stats.totalLogins) * 100).toFixed(1) : '0';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-slate-800 p-6 rounded-lg h-32"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Security Dashboard</h1>
        <div className="text-slate-400">
          Welcome back, <span className="text-white font-medium">{user.username}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Access Attempts</p>
              <p className="text-3xl font-bold text-white">{stats.totalLogins}</p>
            </div>
            <Activity className="w-12 h-12 text-blue-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-center text-green-400 text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+12% from last week</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Successful Logins</p>
              <p className="text-3xl font-bold text-white">{stats.successfulLogins}</p>
            </div>
            <Shield className="w-12 h-12 text-green-400" />
          </div>
          <div className="mt-4">
            <div className="text-slate-400 text-sm">
              Success Rate: <span className="text-green-400 font-medium">{successRate}%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Failed Attempts</p>
              <p className="text-3xl font-bold text-white">{stats.failedAttempts}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-red-400" />
          </div>
          <div className="mt-4">
            <div className="text-slate-400 text-sm">
              {stats.failedAttempts > 10 ? (
                <span className="text-red-400">High Alert</span>
              ) : (
                <span className="text-green-400">Normal Range</span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Active Users</p>
              <p className="text-3xl font-bold text-white">{stats.activeUsers}</p>
            </div>
            <Users className="w-12 h-12 text-purple-400" />
          </div>
          <div className="mt-4">
            <div className="text-slate-400 text-sm">
              Last 24 hours
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {stats.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-3 bg-slate-700 rounded">
                <div>
                  <p className="text-white font-medium">{activity.action}</p>
                  <p className="text-slate-400 text-sm">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  activity.status === 'success' 
                    ? 'bg-green-900 text-green-300' 
                    : 'bg-red-900 text-red-300'
                }`}>
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">System Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Blockchain Network</span>
              <span className="flex items-center text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Database</span>
              <span className="flex items-center text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Authentication Service</span>
              <span className="flex items-center text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Audit Logging</span>
              <span className="flex items-center text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Recording
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;