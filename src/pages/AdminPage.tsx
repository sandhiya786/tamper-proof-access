import React, { useState, useEffect } from 'react';
import { Users, Shield, AlertTriangle, Settings, Plus, Edit, Trash2 } from 'lucide-react';
import { adminService } from '../services/api';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'operator' | 'user';
  status: 'active' | 'inactive' | 'locked';
  lastLogin: string;
  mfaEnabled: boolean;
}

const AdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'alerts' | 'settings'>('users');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [usersResponse, alertsResponse] = await Promise.all([
        adminService.getAllUsers(),
        adminService.getSecurityAlerts()
      ]);
      setUsers(usersResponse);
      setAlerts(alertsResponse);
    } catch (error) {
      console.error('Failed to load admin data:', error);
      // Mock data for demo
      setUsers([
        {
          id: '1',
          username: 'admin',
          email: 'admin@company.com',
          role: 'admin',
          status: 'active',
          lastLogin: new Date(Date.now() - 3600000).toISOString(),
          mfaEnabled: true
        },
        {
          id: '2',
          username: 'operator1',
          email: 'operator1@company.com',
          role: 'operator',
          status: 'active',
          lastLogin: new Date(Date.now() - 7200000).toISOString(),
          mfaEnabled: true
        },
        {
          id: '3',
          username: 'user1',
          email: 'user1@company.com',
          role: 'user',
          status: 'locked',
          lastLogin: new Date(Date.now() - 86400000).toISOString(),
          mfaEnabled: false
        }
      ]);
      setAlerts([
        {
          id: '1',
          type: 'security',
          severity: 'high',
          message: 'Multiple failed login attempts detected from IP 192.168.1.150',
          timestamp: new Date(Date.now() - 900000).toISOString()
        },
        {
          id: '2',
          type: 'system',
          severity: 'medium',
          message: 'User account locked due to suspicious activity',
          timestamp: new Date(Date.now() - 1800000).toISOString()
        }
      ]);
    }
    setLoading(false);
  };

  const handleUserStatusChange = async (userId: string, status: string) => {
    try {
      await adminService.updateUserStatus(userId, status);
      setUsers(users.map(user => 
        user.id === userId ? { ...user, status } : user
      ));
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-900 text-green-300 border-green-500';
      case 'inactive':
        return 'bg-gray-900 text-gray-300 border-gray-500';
      case 'locked':
        return 'bg-red-900 text-red-300 border-red-500';
      default:
        return 'bg-gray-900 text-gray-300 border-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-900 text-red-300 border-red-500';
      case 'medium':
        return 'bg-yellow-900 text-yellow-300 border-yellow-500';
      case 'low':
        return 'bg-blue-900 text-blue-300 border-blue-500';
      default:
        return 'bg-gray-900 text-gray-300 border-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-700 rounded w-1/4 mb-6"></div>
          <div className="bg-slate-800 p-6 rounded-lg h-96"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Administration</h1>

      <div className="bg-slate-800 border border-slate-700 rounded-lg">
        <div className="border-b border-slate-700">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              User Management
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'alerts'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Security Alerts
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              <Settings className="w-4 h-4 inline mr-2" />
              System Settings
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">User Accounts</h3>
                <button className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md">
                  <Plus className="w-4 h-4 mr-2" />
                  Add User
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        MFA
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        Last Login
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-700/50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-white">{user.username}</div>
                            <div className="text-sm text-slate-400">{user.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs font-medium bg-slate-600 text-slate-300 rounded-full">
                            {user.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(user.status)}`}>
                            {user.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {user.mfaEnabled ? (
                            <Shield className="w-5 h-5 text-green-400" />
                          ) : (
                            <Shield className="w-5 h-5 text-red-400" />
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-300">
                          {new Date(user.lastLogin).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button className="text-blue-400 hover:text-blue-300">
                              <Edit className="w-4 h-4" />
                            </button>
                            <select
                              value={user.status}
                              onChange={(e) => handleUserStatusChange(user.id, e.target.value)}
                              className="bg-slate-600 text-white text-xs rounded px-2 py-1"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                              <option value="locked">Locked</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">Security Alerts</h3>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="bg-slate-700 p-4 rounded-lg border border-slate-600">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.toUpperCase()}
                          </span>
                          <span className="ml-2 text-slate-400 text-sm">
                            {new Date(alert.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-white">{alert.message}</p>
                      </div>
                      <button className="text-slate-400 hover:text-white">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">System Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Authentication Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Require MFA</span>
                      <input type="checkbox" className="toggle" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Session Timeout (minutes)</span>
                      <input type="number" defaultValue={60} className="bg-slate-600 text-white px-2 py-1 rounded w-20" />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-700 p-4 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Security Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Max Failed Attempts</span>
                      <input type="number" defaultValue={3} className="bg-slate-600 text-white px-2 py-1 rounded w-20" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Lockout Duration (minutes)</span>
                      <input type="number" defaultValue={15} className="bg-slate-600 text-white px-2 py-1 rounded w-20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;